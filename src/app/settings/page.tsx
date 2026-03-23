'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Save, Check, X } from 'lucide-react';

interface SettingsData {
  settings: {
    claudeModel: string;
    maxFilesPerScan: number;
    fileExtensions: string[];
    ignorePaths: string[];
  };
  hasGithubToken: boolean;
  hasAnthropicKey: boolean;
}

export default function SettingsPage() {
  const [data, setData] = useState<SettingsData | null>(null);
  const [model, setModel] = useState('');
  const [maxFiles, setMaxFiles] = useState(50);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.json())
      .then((d) => {
        setData(d);
        setModel(d.settings.claudeModel);
        setMaxFiles(d.settings.maxFilesPerScan);
      });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ claudeModel: model, maxFilesPerScan: maxFiles }),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  if (!data) return null;

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-2xl font-bold">Configuración</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">API Keys</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm">GitHub Token</span>
            {data.hasGithubToken ? (
              <Badge variant="secondary" className="gap-1">
                <Check className="h-3 w-3" /> Configurado
              </Badge>
            ) : (
              <Badge variant="destructive" className="gap-1">
                <X className="h-3 w-3" /> Falta
              </Badge>
            )}
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">Claude Code CLI</span>
            <Badge variant="secondary" className="gap-1">
              <Check className="h-3 w-3" /> Usa tu suscripción
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">
            Los análisis de código usan Claude Code CLI (tu suscripción actual). El GitHub Token se configura en <code>.env.local</code>.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Análisis</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="model">Modelo de Claude</Label>
            <Input
              id="model"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="claude-sonnet-4-20250514"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="maxFiles">Máximo de archivos por scan</Label>
            <Input
              id="maxFiles"
              type="number"
              value={maxFiles}
              onChange={(e) => setMaxFiles(parseInt(e.target.value, 10) || 50)}
            />
          </div>
          <Button onClick={handleSave} disabled={saving}>
            {saved ? (
              <>
                <Check className="h-4 w-4 mr-2" /> Guardado
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" /> Guardar
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
