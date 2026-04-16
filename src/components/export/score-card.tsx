'use client';

import { useRef } from 'react';
import { useScannerStore } from '@/stores/scanner-store';
import { useProfileStore } from '@/stores/profile-store';
import { Button } from '@/components/ui/button';
import { Download, Share2 } from 'lucide-react';

export function ScoreCard() {
  const cardRef = useRef<HTMLDivElement>(null);
  const { humanScore, voiceMatchScore, flags } = useScannerStore();
  const { selectedProfileId, profiles } = useProfileStore();

  const selectedProfile = profiles.find((p) => p.id === selectedProfileId);

  const handleDownload = async () => {
    if (!cardRef.current) return;

    try {
      const html2canvas = (await import('html2canvas')).default;
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: '#0F0F0F',
        scale: 2,
      });

      const link = document.createElement('a');
      link.download = `voicevault-score-${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (error) {
      console.error('Failed to generate image:', error);
    }
  };

  const handleShare = async () => {
    if (!cardRef.current) return;

    try {
      const html2canvas = (await import('html2canvas')).default;
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: '#0F0F0F',
        scale: 2,
      });

      canvas.toBlob(async (blob) => {
        if (!blob) return;

        if (navigator.share) {
          const file = new File([blob], 'voicevault-score.png', { type: 'image/png' });
          await navigator.share({
            title: 'VoiceVault Score',
            text: `Human Score: ${humanScore}%`,
            files: [file],
          });
        } else {
          // Fallback to download
          handleDownload();
        }
      });
    } catch (error) {
      console.error('Failed to share:', error);
    }
  };

  if (humanScore === null) {
    return null;
  }

  return (
    <div className="space-y-4">
      {/* Card Preview */}
      <div
        ref={cardRef}
        className="w-full aspect-[1200/630] bg-[#0F0F0F] p-8 flex flex-col justify-between border border-border"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">
              <span className="text-primary">Voice</span>Vault
            </h1>
            <p className="text-sm text-muted-foreground">AI Slop Detection</p>
          </div>
          {selectedProfile && (
            <p className="text-sm text-muted-foreground">
              Profile: {selectedProfile.name}
            </p>
          )}
        </div>

        {/* Scores */}
        <div className="flex items-center justify-center gap-16">
          <div className="text-center">
            <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2">
              Human Score
            </p>
            <p className="text-8xl font-bold score-number text-primary glow-electric">
              {humanScore}
            </p>
          </div>

          {voiceMatchScore !== null && (
            <div className="text-center">
              <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2">
                Voice Match
              </p>
              <p className="text-6xl font-bold score-number text-primary">
                {voiceMatchScore}%
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {flags.length} AI tell{flags.length !== 1 ? 's' : ''} detected
          </p>
          <p className="text-xs text-muted-foreground">
            voicevault.app
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <Button variant="outline" className="flex-1 gap-2" onClick={handleDownload}>
          <Download className="h-4 w-4" />
          Download
        </Button>
        <Button variant="outline" className="flex-1 gap-2" onClick={handleShare}>
          <Share2 className="h-4 w-4" />
          Share
        </Button>
      </div>
    </div>
  );
}
