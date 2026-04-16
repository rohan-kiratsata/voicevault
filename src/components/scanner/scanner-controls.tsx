'use client';

import { useScannerStore, ScannerMode } from '@/stores/scanner-store';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Flame, Sparkles } from 'lucide-react';

export function ScannerControls() {
  const { mode, setMode, roastMode, setRoastMode } = useScannerStore();

  return (
    <div className="flex items-center justify-between gap-4">
      {/* Mode Toggle */}
      <Tabs value={mode} onValueChange={(v) => setMode(v as ScannerMode)}>
        <TabsList>
          <TabsTrigger value="standard" className="gap-2">
            <Sparkles className="h-4 w-4" />
            Standard
          </TabsTrigger>
          <TabsTrigger value="authenticity" className="gap-2">
            Authenticity
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Roast Mode Toggle */}
      <div className="flex items-center gap-2">
        <Switch
          id="roast-mode"
          checked={roastMode}
          onCheckedChange={setRoastMode}
        />
        <Label htmlFor="roast-mode" className="flex items-center gap-1 cursor-pointer">
          <Flame className={`h-4 w-4 ${roastMode ? 'text-orange-500' : 'text-muted-foreground'}`} />
          <span className={roastMode ? 'text-orange-500' : 'text-muted-foreground'}>
            Roast Mode
          </span>
        </Label>
      </div>
    </div>
  );
}
