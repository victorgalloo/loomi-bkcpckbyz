'use client';

import { useState, useEffect, useCallback } from 'react';
import { Save, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectItem } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';

interface AgentConfig {
  business_name: string;
  business_description: string | null;
  industry: string | null;
  target_audience: string | null;
  website_url: string | null;
}

const industries = [
  'Tecnología', 'E-commerce', 'Servicios profesionales', 'Salud',
  'Educación', 'Inmobiliaria', 'Restaurantes / Alimentos', 'Automotriz',
  'Finanzas', 'Marketing / Publicidad', 'Manufactura', 'Otro',
];

export function BusinessSettings() {
  const [form, setForm] = useState<AgentConfig>({
    business_name: '',
    business_description: '',
    industry: '',
    target_audience: '',
    website_url: '',
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.get<{ agent_config: AgentConfig }>('/api/settings').then((res) => {
      setForm({
        business_name: res.agent_config.business_name ?? '',
        business_description: res.agent_config.business_description ?? '',
        industry: res.agent_config.industry ?? '',
        target_audience: res.agent_config.target_audience ?? '',
        website_url: res.agent_config.website_url ?? '',
      });
    }).catch(() => {});
  }, []);

  const handleSave = useCallback(async () => {
    setSaving(true);
    try {
      await api.put('/api/settings', form);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {
      // Handle error
    } finally {
      setSaving(false);
    }
  }, [form]);

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="bname">Nombre del negocio</Label>
        <Input
          id="bname"
          value={form.business_name}
          onChange={(e) => setForm((f) => ({ ...f, business_name: e.target.value }))}
          className="mt-1.5"
        />
      </div>

      <div>
        <Label htmlFor="bdesc">Descripción</Label>
        <Textarea
          id="bdesc"
          value={form.business_description ?? ''}
          onChange={(e) => setForm((f) => ({ ...f, business_description: e.target.value }))}
          className="mt-1.5"
          rows={3}
        />
      </div>

      <div>
        <Label>Industria</Label>
        <Select
          value={form.industry ?? ''}
          onValueChange={(v) => setForm((f) => ({ ...f, industry: v }))}
          placeholder="Selecciona una industria"
        >
          {industries.map((ind) => (
            <SelectItem key={ind} value={ind}>{ind}</SelectItem>
          ))}
        </Select>
      </div>

      <div>
        <Label htmlFor="audience">Público objetivo</Label>
        <Input
          id="audience"
          value={form.target_audience ?? ''}
          onChange={(e) => setForm((f) => ({ ...f, target_audience: e.target.value }))}
          className="mt-1.5"
        />
      </div>

      <div>
        <Label htmlFor="website">Sitio web</Label>
        <Input
          id="website"
          value={form.website_url ?? ''}
          onChange={(e) => setForm((f) => ({ ...f, website_url: e.target.value }))}
          placeholder="https://..."
          className="mt-1.5"
        />
      </div>

      <Button onClick={handleSave} disabled={saving} className="mt-4">
        {saving ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Save className="mr-2 h-4 w-4" />
        )}
        {saved ? '¡Guardado!' : 'Guardar cambios'}
      </Button>
    </div>
  );
}
