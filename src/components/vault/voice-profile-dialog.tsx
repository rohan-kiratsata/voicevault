'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useVoiceProfiles } from '@/hooks/use-voice-profiles';
import { Loader2 } from 'lucide-react';

interface VoiceProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function VoiceProfileDialog({ open, onOpenChange }: VoiceProfileDialogProps) {
  const [name, setName] = useState('');
  const [sampleText, setSampleText] = useState('');
  const [tab, setTab] = useState<'extract' | 'manual'>('extract');

  const { isExtracting, extractionError, createProfileWithSample } = useVoiceProfiles();

  const handleCreate = async () => {
    if (!name.trim()) return;

    await createProfileWithSample(name, sampleText);
    setName('');
    setSampleText('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Add Client Profile</DialogTitle>
          <DialogDescription>
            Create a voice profile by providing sample text or manually entering voice DNA.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Client Name</Label>
            <Input
              id="name"
              placeholder="e.g., John Smith – LinkedIn"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <Tabs value={tab} onValueChange={(v) => setTab(v as 'extract' | 'manual')}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="extract">Extract from Sample</TabsTrigger>
              <TabsTrigger value="manual">Manual Entry</TabsTrigger>
            </TabsList>

            <TabsContent value="extract" className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="sample">
                  Sample Text <span className="text-muted-foreground">(min 100 characters)</span>
                </Label>
                <Textarea
                  id="sample"
                  placeholder="Paste a sample of your client's writing..."
                  className="min-h-[200px] font-mono text-sm"
                  value={sampleText}
                  onChange={(e) => setSampleText(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  {sampleText.length} characters
                  {sampleText.length > 0 && sampleText.length < 100 && (
                    <span className="text-destructive"> (need at least 100)</span>
                  )}
                </p>
              </div>

              {extractionError && (
                <p className="text-sm text-destructive">{extractionError}</p>
              )}
            </TabsContent>

            <TabsContent value="manual" className="mt-4">
              <p className="text-sm text-muted-foreground">
                Manual voice DNA entry will be available after creating the profile.
                You can edit the voice parameters in the profile detail view.
              </p>
            </TabsContent>
          </Tabs>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleCreate}
              disabled={
                !name.trim() ||
                isExtracting ||
                (tab === 'extract' && sampleText.length > 0 && sampleText.length < 100)
              }
            >
              {isExtracting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Extracting...
                </>
              ) : (
                'Create Profile'
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
