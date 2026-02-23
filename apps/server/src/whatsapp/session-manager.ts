import makeWASocket, {
  useMultiFileAuthState,
  makeCacheableSignalKeyStore,
  fetchLatestBaileysVersion,
  DisconnectReason,
  type WASocket,
  type BaileysEventMap,
} from 'baileys';
import { Boom } from '@hapi/boom';
import path from 'node:path';
import fs from 'node:fs';
import { config } from '../config.js';
import * as db from '../db/queries.js';
import { qrManager } from './qr-manager.js';
import { handleIncomingMessage } from './message-handler.js';
import { logger } from '../logger.js';
import type { AgentConfig } from '@loomi/shared';

const activeSockets = new Map<string, WASocket>();
const reconnectAttempts = new Map<string, number>();
const MAX_RECONNECT_ATTEMPTS = 5;

function getAuthDir(orgId: string): string {
  return path.resolve(config.BAILEYS_AUTH_DIR, orgId);
}

export const sessionManager = {
  getSocket(orgId: string): WASocket | undefined {
    return activeSockets.get(orgId);
  },

  async connect(orgId: string): Promise<void> {
    // Don't create duplicate connections
    if (activeSockets.has(orgId)) {
      logger.warn({ orgId }, 'Ya existe una conexión activa para esta org');
      return;
    }

    const authDir = getAuthDir(orgId);
    fs.mkdirSync(authDir, { recursive: true });

    const { state, saveCreds } = await useMultiFileAuthState(authDir);
    const { version } = await fetchLatestBaileysVersion();

    const socket = makeWASocket({
      version,
      auth: {
        creds: state.creds,
        keys: makeCacheableSignalKeyStore(state.keys, logger as any),
      },
      printQRInTerminal: config.NODE_ENV === 'development',
      logger: logger as any,
      generateHighQualityLinkPreview: false,
      markOnlineOnConnect: true,
    });

    activeSockets.set(orgId, socket);

    // Handle credential updates
    socket.ev.on('creds.update', saveCreds);

    // Handle connection updates
    socket.ev.on('connection.update', async (update) => {
      const { connection, lastDisconnect, qr } = update;

      if (qr) {
        await qrManager.saveQR(orgId, qr);
        logger.info({ orgId }, 'Nuevo QR code generado');
      }

      if (connection === 'close') {
        activeSockets.delete(orgId);
        const boom = lastDisconnect?.error as Boom | undefined;
        const statusCode = boom?.output?.statusCode ?? 0;
        const shouldReconnect = statusCode !== DisconnectReason.loggedOut;

        logger.info(
          { orgId, statusCode, shouldReconnect },
          'Conexión WhatsApp cerrada'
        );

        if (shouldReconnect) {
          const attempts = reconnectAttempts.get(orgId) ?? 0;
          if (attempts < MAX_RECONNECT_ATTEMPTS) {
            reconnectAttempts.set(orgId, attempts + 1);
            const delay = Math.min(1000 * Math.pow(2, attempts), 30000);
            logger.info({ orgId, attempt: attempts + 1, delay }, 'Reconectando...');
            setTimeout(() => sessionManager.connect(orgId), delay);
          } else {
            logger.error({ orgId }, 'Máximo de intentos de reconexión alcanzado');
            await db.upsertWhatsAppSession(orgId, { status: 'disconnected' });
            reconnectAttempts.delete(orgId);
          }
        } else {
          // Logged out — clean up auth state
          await db.upsertWhatsAppSession(orgId, {
            status: 'disconnected',
            qr_code: null,
            phone_number: null,
          });
          reconnectAttempts.delete(orgId);
          // Remove auth files
          try {
            fs.rmSync(authDir, { recursive: true, force: true });
          } catch {
            // Ignore cleanup errors
          }
        }
      }

      if (connection === 'open') {
        reconnectAttempts.delete(orgId);
        await qrManager.clearQR(orgId);

        const phoneNumber = socket.user?.id?.split(':')[0] ?? null;
        await db.upsertWhatsAppSession(orgId, {
          status: 'connected',
          phone_number: phoneNumber ? `+${phoneNumber}` : null,
          last_connected_at: new Date().toISOString(),
          qr_code: null,
        });

        logger.info({ orgId, phoneNumber }, 'WhatsApp conectado');
      }
    });

    // Handle incoming messages
    socket.ev.on('messages.upsert', async (upsert) => {
      if (upsert.type !== 'notify') return;

      // Load agent config for this org
      const agentConfig = await db.getAgentConfig(orgId);
      if (!agentConfig) {
        logger.warn({ orgId }, 'No hay configuración de agente para esta org');
        return;
      }

      for (const msg of upsert.messages) {
        // Skip messages from self
        if (msg.key.fromMe) continue;

        // Extract text content
        const messageText =
          msg.message?.conversation ??
          msg.message?.extendedTextMessage?.text ??
          null;

        if (!messageText) continue;

        // Extract sender info
        const remoteJid = msg.key.remoteJid;
        if (!remoteJid) continue;

        // Only handle individual chats (not groups)
        if (remoteJid.endsWith('@g.us')) continue;

        const phoneNumber = '+' + remoteJid.split('@')[0];
        const contactName = msg.pushName ?? null;
        const whatsappMessageId = msg.key.id ?? '';

        await handleIncomingMessage(
          {
            orgId,
            phoneNumber,
            contactName,
            messageText,
            whatsappMessageId,
          },
          agentConfig,
          async (to, text) => {
            await socket.sendMessage(remoteJid, { text });
          }
        );
      }
    });

    // Mark session as connecting in DB
    await db.upsertWhatsAppSession(orgId, { status: 'connecting' });
    logger.info({ orgId }, 'Iniciando conexión WhatsApp...');
  },

  async disconnect(orgId: string): Promise<void> {
    const socket = activeSockets.get(orgId);
    if (socket) {
      await socket.logout();
      activeSockets.delete(orgId);
    }
    reconnectAttempts.delete(orgId);

    await db.upsertWhatsAppSession(orgId, {
      status: 'disconnected',
      qr_code: null,
    });

    logger.info({ orgId }, 'WhatsApp desconectado');
  },

  async restoreAllSessions(): Promise<void> {
    try {
      const sessions = await db.getAllConnectedSessions();
      logger.info({ count: sessions.length }, 'Restaurando sesiones WhatsApp...');

      for (const session of sessions) {
        const authDir = getAuthDir(session.organization_id);
        if (fs.existsSync(authDir)) {
          try {
            await sessionManager.connect(session.organization_id);
          } catch (error) {
            logger.error(
              { error, orgId: session.organization_id },
              'Error al restaurar sesión'
            );
          }
        } else {
          logger.warn(
            { orgId: session.organization_id },
            'Directorio de auth no encontrado, marcando como desconectado'
          );
          await db.upsertWhatsAppSession(session.organization_id, {
            status: 'disconnected',
          });
        }
      }
    } catch (error) {
      logger.error({ error }, 'Error al restaurar sesiones');
    }
  },

  async sendMessage(orgId: string, phoneNumber: string, text: string): Promise<void> {
    const socket = activeSockets.get(orgId);
    if (!socket) {
      throw new Error('No hay conexión WhatsApp activa para esta organización');
    }

    // Convert phone number to WhatsApp JID format
    const jid = phoneNumber.replace('+', '') + '@s.whatsapp.net';
    await socket.sendMessage(jid, { text });
  },
};
