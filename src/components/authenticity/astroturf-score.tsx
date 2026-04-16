'use client';

import { useScannerStore } from '@/stores/scanner-store';
import { cn } from '@/lib/utils';
import { Shield, ShieldAlert, ShieldCheck } from 'lucide-react';

export function AstroturfScore() {
  const { astroturfScore, isAnalyzing, mode } = useScannerStore();

  if (mode !== 'authenticity') {
    return null;
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-primary';
    if (score >= 60) return 'text-yellow-400';
    if (score >= 40) return 'text-orange-400';
    return 'text-destructive';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Authentic';
    if (score >= 60) return 'Possibly Real';
    if (score >= 40) return 'Suspicious';
    return 'Likely Fake';
  };

  const getIcon = (score: number) => {
    if (score >= 60) return ShieldCheck;
    if (score >= 40) return Shield;
    return ShieldAlert;
  };

  const Icon = astroturfScore !== null ? getIcon(astroturfScore) : Shield;

  return (
    <div className="text-center">
      <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2">
        Authenticity
      </p>
      {isAnalyzing && astroturfScore === null ? (
        <div className="h-16 flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-primary/30 border-t-primary animate-spin" />
        </div>
      ) : (
        <>
          <div className="flex items-center justify-center gap-2">
            <Icon
              className={cn(
                'h-6 w-6',
                astroturfScore !== null
                  ? getScoreColor(astroturfScore)
                  : 'text-muted-foreground/30'
              )}
            />
            <p
              className={cn(
                'text-4xl font-bold score-number transition-colors',
                astroturfScore !== null
                  ? getScoreColor(astroturfScore)
                  : 'text-muted-foreground/30'
              )}
            >
              {astroturfScore !== null ? `${astroturfScore}%` : '—'}
            </p>
          </div>
          {astroturfScore !== null && (
            <p className={cn('text-xs mt-1', getScoreColor(astroturfScore))}>
              {getScoreLabel(astroturfScore)}
            </p>
          )}
        </>
      )}
    </div>
  );
}
