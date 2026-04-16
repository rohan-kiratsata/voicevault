'use client';

import { useState } from 'react';
import { useScannerStore } from '@/stores/scanner-store';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Check, Loader2, RefreshCw, X } from 'lucide-react';

interface RewritePanelProps {
  flagId: string;
  onClose: () => void;
}

export function RewritePanel({ flagId, onClose }: RewritePanelProps) {
  const { flags, inputText, rewriteSuggestions, addRewriteSuggestion, applyRewrite } = useScannerStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const flag = flags.find((f) => f.id === flagId);
  const suggestion = rewriteSuggestions.get(flagId);

  if (!flag) return null;

  const fetchRewrite = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Get context around the flagged text
      const contextStart = Math.max(0, flag.span.start - 100);
      const contextEnd = Math.min(inputText.length, flag.span.end + 100);
      const context = inputText.slice(contextStart, contextEnd);

      const response = await fetch('/api/rewrite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          flaggedText: flag.flaggedText,
          flagType: flag.type,
          flagDescription: flag.description,
          context,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate rewrite');
      }

      const data = await response.json();
      addRewriteSuggestion(flagId, data.suggestion);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  // Auto-fetch on mount if no suggestion exists
  if (!suggestion && !isLoading && !error) {
    fetchRewrite();
  }

  return (
    <div className="fixed bottom-4 right-4 w-96 bg-card border border-border shadow-lg p-4 z-50">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold">Rewrite Suggestion</h3>
        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="space-y-3">
        {/* Original */}
        <div>
          <p className="text-xs text-muted-foreground mb-1">Original:</p>
          <div className="p-2 bg-secondary font-mono text-xs">
            {flag.flaggedText}
          </div>
        </div>

        {/* Suggestion */}
        <div>
          <p className="text-xs text-muted-foreground mb-1">Suggested:</p>
          {isLoading ? (
            <div className="flex items-center justify-center h-16">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
            </div>
          ) : error ? (
            <div className="p-2 bg-destructive/10 text-destructive text-sm">
              {error}
            </div>
          ) : suggestion ? (
            <Textarea
              value={suggestion}
              onChange={(e) => addRewriteSuggestion(flagId, e.target.value)}
              className="font-mono text-xs min-h-[60px]"
            />
          ) : null}
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 gap-1"
            onClick={fetchRewrite}
            disabled={isLoading}
          >
            <RefreshCw className="h-3 w-3" />
            Regenerate
          </Button>
          <Button
            size="sm"
            className="flex-1 gap-1"
            onClick={() => {
              applyRewrite(flagId);
              onClose();
            }}
            disabled={!suggestion}
          >
            <Check className="h-3 w-3" />
            Apply
          </Button>
        </div>
      </div>
    </div>
  );
}
