/**
 * Supabase-backed auth state for Baileys.
 * Persists creds + keys to DB so WhatsApp sessions survive Railway deploys.
 */
import { proto } from 'baileys';
import { initAuthCreds, BufferJSON } from 'baileys';
import type { AuthenticationCreds, AuthenticationState, SignalDataTypeMap } from 'baileys';
import { getSupabase } from '../db/client.js';
import { logger } from '../logger.js';

const sb = () => getSupabase();

export async function useSupabaseAuthState(orgId: string): Promise<{
  state: AuthenticationState;
  saveCreds: () => Promise<void>;
}> {
  // Load creds from DB
  const { data: session } = await sb()
    .from('whatsapp_sessions')
    .select('auth_creds, auth_keys')
    .eq('organization_id', orgId)
    .single();

  let creds: AuthenticationCreds;
  if (session?.auth_creds) {
    creds = JSON.parse(JSON.stringify(session.auth_creds), BufferJSON.reviver);
  } else {
    creds = initAuthCreds();
  }

  const keys: Record<string, any> = session?.auth_keys || {};

  const saveCreds = async () => {
    const serialized = JSON.parse(JSON.stringify(creds, BufferJSON.replacer));
    await sb()
      .from('whatsapp_sessions')
      .update({ auth_creds: serialized })
      .eq('organization_id', orgId);
  };

  const saveKeys = async () => {
    await sb()
      .from('whatsapp_sessions')
      .update({ auth_keys: keys })
      .eq('organization_id', orgId);
  };

  // Debounce key saves (they happen very frequently)
  let keysSaveTimer: ReturnType<typeof setTimeout> | null = null;
  const debouncedSaveKeys = () => {
    if (keysSaveTimer) clearTimeout(keysSaveTimer);
    keysSaveTimer = setTimeout(saveKeys, 2000);
  };

  return {
    state: {
      creds,
      keys: {
        get: (type: string, ids: string[]) => {
          const data: Record<string, any> = {};
          for (const id of ids) {
            const key = `${type}-${id}`;
            const value = keys[key];
            if (value) {
              if (type === 'app-state-sync-key') {
                data[id] = proto.Message.AppStateSyncKeyData.fromObject(value);
              } else {
                // Restore Buffers that were serialized to JSON (e.g. tctoken)
                data[id] = JSON.parse(JSON.stringify(value), BufferJSON.reviver);
              }
            }
          }
          return data;
        },
        set: (data: Record<string, Record<string, any>>) => {
          for (const [type, entries] of Object.entries(data)) {
            for (const [id, value] of Object.entries(entries || {})) {
              const key = `${type}-${id}`;
              if (value) {
                // Serialize Buffers so they survive JSON storage in Supabase
                keys[key] = JSON.parse(JSON.stringify(value, BufferJSON.replacer));
              } else {
                delete keys[key];
              }
            }
          }
          debouncedSaveKeys();
        },
      },
    },
    saveCreds,
  };
}
