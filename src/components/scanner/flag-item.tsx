'use client';

import { Flag, FLAG_TYPE_LABELS } from '@/types/analysis';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ChevronDown, ChevronUp, Wand2 } from 'lucide-react';
import { useState } from 'react';

interface FlagItemProps {
  flag: Flag;
  isSelected: boolean;
  onSelect: () => void;
  onRequestRewrite: () => void;
}

export function FlagItem({ flag, isSelected, onSelect, onRequestRewrite }: FlagItemProps) {
  const [expanded, setExpanded] = useState(false);

  const severityColors = {
    low: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    medium: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    high: 'bg-red-500/20 text-red-400 border-red-500/30',
  };

  return (
    <div
      className={cn(
        'flag-animate border p-3 transition-all cursor-pointer',
        isSelected ? 'border-primary bg-primary/5' : 'border-border hover:border-muted-foreground',
      )}
      onClick={onSelect}
    >
      <div className="flex items-start justify-between gap-2 overflow-hidden">
        <div className="flex-1 min-w-0 overflow-hidden">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <Badge variant="outline" className={cn(severityColors[flag.severity], 'shrink-0')}>
              {flag.severity}
            </Badge>
            <span className="text-sm font-medium truncate block">
              {FLAG_TYPE_LABELS[flag.type] || flag.type}
            </span>
          </div>
          <p className="text-sm text-muted-foreground line-clamp-2 break-words">
            {flag.title}
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 shrink-0"
          onClick={(e) => {
            e.stopPropagation();
            setExpanded(!expanded);
          }}
        >
          {expanded ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </Button>
      </div>

      {expanded && (
        <div className="mt-3 space-y-3 overflow-hidden">
          <div className="p-2 bg-secondary font-mono text-xs break-words overflow-hidden">
            "{flag.flaggedText}"
          </div>

          <p className="text-sm text-muted-foreground break-words">
            {flag.description}
          </p>

          {flag.suggestion && (
            <div className="p-2 bg-primary/10 border border-primary/20 overflow-hidden">
              <p className="text-xs text-muted-foreground mb-1">Suggestion:</p>
              <p className="text-sm break-words">{flag.suggestion}</p>
            </div>
          )}

          <Button
            variant="outline"
            size="sm"
            className="w-full gap-2"
            onClick={(e) => {
              e.stopPropagation();
              onRequestRewrite();
            }}
          >
            <Wand2 className="h-3 w-3" />
            Get Rewrite Suggestion
          </Button>
        </div>
      )}
    </div>
  );
}
