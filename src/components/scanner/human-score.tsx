'use client';

import { useScannerStore } from '@/stores/scanner-store';
import { cn } from '@/lib/utils';

export function HumanScore() {
  const { humanScore, isAnalyzing } = useScannerStore();

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-primary'; // Green - human
    if (score >= 60) return 'text-yellow-400';
    if (score >= 40) return 'text-orange-400';
    return 'text-destructive'; // Red - AI slop
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Likely Human';
    if (score >= 60) return 'Mixed Signals';
    if (score >= 40) return 'AI Detected';
    return 'Heavy AI Slop';
  };

  return (
    <div className="text-center">
      <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2">
        Human Score
      </p>
      <div className="relative">
        {isAnalyzing && humanScore === null ? (
          <div className="h-24 flex items-center justify-center">
            <div className="w-16 h-16 border-4 border-primary/30 border-t-primary animate-spin" />
          </div>
        ) : (
          <>
            <p
              className={cn(
                'text-7xl font-bold score-number transition-colors',
                humanScore !== null ? getScoreColor(humanScore) : 'text-muted-foreground/30'
              )}
            >
              {humanScore !== null ? humanScore : '—'}
            </p>
            {humanScore !== null && (
              <p className={cn('text-sm mt-1', getScoreColor(humanScore))}>
                {getScoreLabel(humanScore)}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
