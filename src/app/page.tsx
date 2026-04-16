'use client';

import { useState } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { TextInputPanel } from '@/components/scanner/text-input-panel';
import { HumanScore } from '@/components/scanner/human-score';
import { VoiceMatchScore } from '@/components/scanner/voice-match-score';
import { AstroturfScore } from '@/components/authenticity/astroturf-score';
import { FlagList } from '@/components/scanner/flag-list';
import { HighlightedText } from '@/components/scanner/highlighted-text';
import { RewritePanel } from '@/components/scanner/rewrite-panel';
import { ScannerControls } from '@/components/scanner/scanner-controls';
import { ScoreCard } from '@/components/export/score-card';
import { PDFReport } from '@/components/export/pdf-report';
import { VoiceDNADisplay } from '@/components/vault/voice-dna-display';
import { useScannerStore } from '@/stores/scanner-store';
import { useProfileStore } from '@/stores/profile-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';

export default function Home() {
  const [activeRewriteFlagId, setActiveRewriteFlagId] = useState<string | null>(null);
  const { humanScore, summary, error } = useScannerStore();
  const { selectedProfileId, profiles } = useProfileStore();

  const selectedProfile = profiles.find((p) => p.id === selectedProfileId);

  return (
    <AppShell>
      <div className="flex flex-col h-full">
        {/* Controls Bar */}
        <div className="border-b border-border px-6 py-3">
          <ScannerControls />
        </div>

        {/* Main Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Panel - Input & Preview */}
          <div className="flex-1 flex flex-col border-r border-border">
            <Tabs defaultValue="input" className="flex-1 flex flex-col">
              <div className="border-b border-border px-4">
                <TabsList className="h-10">
                  <TabsTrigger value="input">Input</TabsTrigger>
                  <TabsTrigger value="preview">Preview</TabsTrigger>
                  <TabsTrigger value="export">Export</TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="input" className="flex-1 p-6 overflow-auto">
                <TextInputPanel />
              </TabsContent>

              <TabsContent value="preview" className="flex-1 p-6 overflow-auto">
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                  Text with Highlights
                </h2>
                <HighlightedText />
              </TabsContent>

              <TabsContent value="export" className="flex-1 p-6 overflow-auto space-y-6">
                <div>
                  <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                    Score Card
                  </h2>
                  <ScoreCard />
                </div>

                {selectedProfile && (
                  <div>
                    <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                      Voice Profile Export
                    </h2>
                    <PDFReport />
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Panel - Scores & Flags */}
          <div className="w-96 flex flex-col overflow-hidden shrink-0">
            {/* Scores Section */}
            <div className="p-6 border-b border-border overflow-hidden">
              <div className="grid grid-cols-2 gap-6">
                <HumanScore />
                <div className="space-y-4 overflow-hidden">
                  <VoiceMatchScore />
                  <AstroturfScore />
                </div>
              </div>

              {/* Summary */}
              {summary && (
                <div className="mt-4 p-3 bg-secondary overflow-hidden">
                  <p className="text-sm text-muted-foreground break-words">{summary}</p>
                </div>
              )}

              {/* Error */}
              {error && (
                <div className="mt-4 p-3 bg-destructive/10 border border-destructive/20 overflow-hidden">
                  <p className="text-sm text-destructive break-words">{error}</p>
                </div>
              )}
            </div>

            {/* Selected Profile DNA */}
            {selectedProfile && (
              <div className="p-4 border-b border-border">
                <Card>
                  <CardHeader className="py-3 px-4">
                    <CardTitle className="text-sm font-medium">
                      {selectedProfile.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-4">
                    <VoiceDNADisplay dna={selectedProfile.voiceDNA} />
                  </CardContent>
                </Card>
              </div>
            )}

            <Separator />

            {/* Flags Section */}
            <div className="flex-1 p-4 overflow-hidden">
              <FlagList onRequestRewrite={setActiveRewriteFlagId} />
            </div>
          </div>
        </div>
      </div>

      {/* Rewrite Panel */}
      {activeRewriteFlagId && (
        <RewritePanel
          flagId={activeRewriteFlagId}
          onClose={() => setActiveRewriteFlagId(null)}
        />
      )}
    </AppShell>
  );
}
