'use client';

import { useScannerStore } from '@/stores/scanner-store';
import { useProfileStore } from '@/stores/profile-store';
import { cn } from '@/lib/utils';

export function VoiceMatchScore() {
  const { voiceMatchScore, isAnalyzing } = useScannerStore();
  const { selectedProfileId, profiles } = useProfileStore();

  const selectedProfile = profiles.find((p) => p.id === selectedProfileId);

  if (!selectedProfileId) {
    return (
      <div className="text-center opacity-50">
        <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2">
          Voice Match
        </p>
        <p className="text-3xl font-bold text-muted-foreground/30">—</p>
        <p className="text-xs text-muted-foreground mt-1">
          Select a profile to compare
        </p>
      </div>
    );
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-primary';
    if (score >= 60) return 'text-yellow-400';
    if (score >= 40) return 'text-orange-400';
    return 'text-destructive';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Strong Match';
    if (score >= 60) return 'Partial Match';
    if (score >= 40) return 'Weak Match';
    return 'Voice Mismatch';
  };

  return (
    <div className="text-center">
      <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2">
        Voice Match
      </p>
      {isAnalyzing && voiceMatchScore === null ? (
        <div className="h-16 flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-primary/30 border-t-primary animate-spin" />
        </div>
      ) : (
        <>
          <p
            className={cn(
              'text-4xl font-bold score-number transition-colors',
              voiceMatchScore !== null
                ? getScoreColor(voiceMatchScore)
                : 'text-muted-foreground/30'
            )}
          >
            {voiceMatchScore !== null ? `${voiceMatchScore}%` : '—'}
          </p>
          {voiceMatchScore !== null && (
            <p className={cn('text-xs mt-1', getScoreColor(voiceMatchScore))}>
              {getScoreLabel(voiceMatchScore)}
            </p>
          )}
          {selectedProfile && (
            <p className="text-xs text-muted-foreground mt-2 truncate max-w-[150px] mx-auto">
              vs {selectedProfile.name}
            </p>
          )}
        </>
      )}
    </div>
  );
}
