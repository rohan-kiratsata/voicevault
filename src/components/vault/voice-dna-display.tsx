'use client';

import { VoiceDNA } from '@/types/voice-profile';
import { Badge } from '@/components/ui/badge';

interface VoiceDNADisplayProps {
  dna: VoiceDNA;
}

export function VoiceDNADisplay({ dna }: VoiceDNADisplayProps) {
  return (
    <div className="grid grid-cols-2 gap-4">
      {/* Sentence Length */}
      <div className="space-y-1">
        <p className="text-xs text-muted-foreground uppercase tracking-wide">
          Sentence Length
        </p>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold score-number text-primary">
            {dna.sentenceLength.average}
          </span>
          <span className="text-sm text-muted-foreground">avg words</span>
        </div>
        <p className="text-xs text-muted-foreground">
          Range: {dna.sentenceLength.range[0]}–{dna.sentenceLength.range[1]}
        </p>
      </div>

      {/* Formality */}
      <div className="space-y-1">
        <p className="text-xs text-muted-foreground uppercase tracking-wide">
          Formality
        </p>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold score-number text-primary">
            {dna.formality}
          </span>
          <span className="text-sm text-muted-foreground">/10</span>
        </div>
        <p className="text-xs text-muted-foreground">
          {dna.formality <= 3 ? 'Casual' : dna.formality <= 6 ? 'Balanced' : 'Formal'}
        </p>
      </div>

      {/* Vocabulary Tier */}
      <div className="space-y-1">
        <p className="text-xs text-muted-foreground uppercase tracking-wide">
          Vocabulary
        </p>
        <Badge variant="secondary" className="capitalize">
          {dna.vocabularyTier}
        </Badge>
      </div>

      {/* Emotional Register */}
      <div className="space-y-1">
        <p className="text-xs text-muted-foreground uppercase tracking-wide">
          Tone
        </p>
        <Badge variant="secondary" className="capitalize">
          {dna.emotionalRegister}
        </Badge>
      </div>

      {/* Punctuation Patterns */}
      {dna.punctuationPatterns.length > 0 && (
        <div className="col-span-2 space-y-1">
          <p className="text-xs text-muted-foreground uppercase tracking-wide">
            Punctuation Patterns
          </p>
          <div className="flex flex-wrap gap-1">
            {dna.punctuationPatterns.map((pattern, i) => (
              <Badge key={i} variant="outline" className="text-xs">
                {pattern}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Signature Phrases */}
      {dna.signaturePhrases.length > 0 && (
        <div className="col-span-2 space-y-1">
          <p className="text-xs text-muted-foreground uppercase tracking-wide">
            Signature Phrases
          </p>
          <div className="flex flex-wrap gap-1">
            {dna.signaturePhrases.map((phrase, i) => (
              <Badge key={i} variant="default" className="text-xs bg-primary/20 text-primary">
                "{phrase}"
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Banned Phrases */}
      {dna.bannedPhrases.length > 0 && (
        <div className="col-span-2 space-y-1">
          <p className="text-xs text-muted-foreground uppercase tracking-wide">
            Banned Phrases
          </p>
          <div className="flex flex-wrap gap-1">
            {dna.bannedPhrases.map((phrase, i) => (
              <Badge key={i} variant="destructive" className="text-xs">
                "{phrase}"
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
