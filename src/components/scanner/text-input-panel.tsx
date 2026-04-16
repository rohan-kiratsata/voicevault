'use client';

import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useScannerStore } from '@/stores/scanner-store';
import { useStreaming } from '@/hooks/use-streaming';
import { Loader2, Scan, X } from 'lucide-react';

export function TextInputPanel() {
  const { inputText, setInputText, isAnalyzing, cancelAnalysis, resetAnalysis } = useScannerStore();
  const { runAnalysis } = useStreaming();

  const wordCount = inputText.trim() ? inputText.trim().split(/\s+/).length : 0;
  const charCount = inputText.length;

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
          Input Text
        </h2>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span>{wordCount} words</span>
          <span>{charCount} chars</span>
        </div>
      </div>

      <Textarea
        placeholder="Paste your text here to scan for AI tells..."
        className="flex-1 min-h-[300px] font-mono text-sm resize-none bg-secondary/50 border-border focus:border-primary"
        value={inputText}
        onChange={(e) => setInputText(e.target.value)}
      />

      <div className="flex items-center gap-2 mt-4">
        <Button
          onClick={runAnalysis}
          disabled={isAnalyzing || inputText.length < 50}
          className="flex-1 gap-2"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Scanning...
            </>
          ) : (
            <>
              <Scan className="h-4 w-4" />
              Scan for AI Tells
            </>
          )}
        </Button>

        {isAnalyzing && (
          <Button variant="outline" onClick={cancelAnalysis}>
            <X className="h-4 w-4" />
          </Button>
        )}

        {!isAnalyzing && inputText.length > 0 && (
          <Button variant="outline" onClick={resetAnalysis}>
            Clear
          </Button>
        )}
      </div>

      {inputText.length > 0 && inputText.length < 50 && (
        <p className="text-xs text-muted-foreground mt-2">
          Need at least 50 characters to analyze ({50 - inputText.length} more)
        </p>
      )}
    </div>
  );
}
