'use client';

import { useScannerStore } from '@/stores/scanner-store';
import { ScrollArea } from '@/components/ui/scroll-area';
import { FlagItem } from './flag-item';
import { AlertTriangle } from 'lucide-react';

interface FlagListProps {
  onRequestRewrite: (flagId: string) => void;
}

export function FlagList({ onRequestRewrite }: FlagListProps) {
  const { flags, selectedFlagId, setSelectedFlagId, isAnalyzing, humanScore } = useScannerStore();

  if (flags.length === 0 && !isAnalyzing && humanScore === null) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-6">
        <AlertTriangle className="h-12 w-12 text-muted-foreground/30 mb-4" />
        <p className="text-muted-foreground">
          No flags yet. Enter text and scan to detect AI tells.
        </p>
      </div>
    );
  }

  if (flags.length === 0 && humanScore !== null) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-6">
        <div className="text-4xl mb-4">✨</div>
        <p className="text-primary font-medium">Clean text!</p>
        <p className="text-sm text-muted-foreground mt-1">
          No AI tells detected.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex items-center justify-between mb-3 shrink-0">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
          Flags Detected
        </h2>
        <span className="text-sm text-muted-foreground">
          {flags.length} issue{flags.length !== 1 ? 's' : ''}
        </span>
      </div>

      <ScrollArea className="flex-1 overflow-hidden">
        <div className="space-y-2 pr-4 overflow-hidden">
          {flags.map((flag) => (
            <FlagItem
              key={flag.id}
              flag={flag}
              isSelected={selectedFlagId === flag.id}
              onSelect={() => setSelectedFlagId(selectedFlagId === flag.id ? null : flag.id)}
              onRequestRewrite={() => onRequestRewrite(flag.id)}
            />
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
