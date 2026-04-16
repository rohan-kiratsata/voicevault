'use client';

import { useMemo } from 'react';
import { useScannerStore } from '@/stores/scanner-store';
import { Flag } from '@/types/analysis';
import { cn } from '@/lib/utils';

export function HighlightedText() {
  const { inputText, flags, selectedFlagId, setSelectedFlagId } = useScannerStore();

  const segments = useMemo(() => {
    if (!inputText || flags.length === 0) {
      return [{ text: inputText, flag: null }];
    }

    // Sort flags by start position
    const sortedFlags = [...flags].sort((a, b) => a.span.start - b.span.start);

    const result: { text: string; flag: Flag | null }[] = [];
    let lastEnd = 0;

    for (const flag of sortedFlags) {
      // Skip invalid spans
      if (flag.span.start < 0 || flag.span.end > inputText.length || flag.span.start >= flag.span.end) {
        continue;
      }

      // Skip overlapping flags
      if (flag.span.start < lastEnd) {
        continue;
      }

      // Add text before this flag
      if (flag.span.start > lastEnd) {
        result.push({
          text: inputText.slice(lastEnd, flag.span.start),
          flag: null,
        });
      }

      // Add flagged text
      result.push({
        text: inputText.slice(flag.span.start, flag.span.end),
        flag,
      });

      lastEnd = flag.span.end;
    }

    // Add remaining text
    if (lastEnd < inputText.length) {
      result.push({
        text: inputText.slice(lastEnd),
        flag: null,
      });
    }

    return result;
  }, [inputText, flags]);

  if (!inputText) {
    return null;
  }

  return (
    <div className="p-4 bg-secondary/50 border border-border min-h-[200px] font-mono text-sm whitespace-pre-wrap break-words">
      {segments.map((segment, index) => {
        if (!segment.flag) {
          return <span key={index}>{segment.text}</span>;
        }

        const isSelected = selectedFlagId === segment.flag.id;
        const severityClass = {
          low: 'flag-highlight-low',
          medium: 'flag-highlight-medium',
          high: 'flag-highlight-high',
        }[segment.flag.severity];

        return (
          <span
            key={index}
            className={cn(
              'cursor-pointer transition-all',
              severityClass,
              isSelected && 'ring-2 ring-primary'
            )}
            onClick={() => setSelectedFlagId(isSelected ? null : segment.flag!.id)}
            title={segment.flag.title}
          >
            {segment.text}
          </span>
        );
      })}
    </div>
  );
}
