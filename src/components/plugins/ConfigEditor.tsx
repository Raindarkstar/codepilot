'use client';

import { useState, useEffect } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useI18n } from "@/lib/i18n";

interface ConfigEditorProps {
  value: string;
  onSave: (value: string) => void;
  label?: string;
}

export function ConfigEditor({ value, onSave, label }: ConfigEditorProps) {
  const { t } = useI18n();
  const [text, setText] = useState(value);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { setText(value); }, [value]);

  function handleSave() {
    try {
      JSON.parse(text);
      setError(null);
      onSave(text);
    } catch (e) {
      setError(e instanceof Error ? e.message : t("common.invalidJson"));
    }
  }

  function handleFormat() {
    try {
      const parsed = JSON.parse(text);
      setText(JSON.stringify(parsed, null, 2));
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : t("common.invalidJson"));
    }
  }

  return (
    <div className="space-y-2">
      {label && <Label>{label}</Label>}
      <Textarea
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setError(null);
        }}
        className="font-mono text-sm min-h-[200px]"
        placeholder="{}"
      />
      {error && <p className="text-xs text-destructive">{error}</p>}
      <div className="flex gap-2">
        <Button size="sm" onClick={handleSave}>
          {t("common.save")}
        </Button>
        <Button size="sm" variant="outline" onClick={handleFormat}>
          {t("common.format")}
        </Button>
      </div>
    </div>
  );
}
