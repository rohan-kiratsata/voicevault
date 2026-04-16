export type FlagType =
  | 'metronomic-rhythm'
  | 'binary-contrast'
  | 'throat-clearing'
  | 'em-dash-abuse'
  | 'hedging-stack'
  | 'ai-vocabulary'
  | 'list-obsession'
  | 'corporate-speak'
  | 'structural-regularity'
  | 'voice-mismatch';

export type FlagSeverity = 'low' | 'medium' | 'high';

export interface Flag {
  id: string;
  type: FlagType;
  severity: FlagSeverity;
  title: string;
  description: string;
  span: {
    start: number;
    end: number;
  };
  suggestion?: string;
  flaggedText: string;
}

export interface AnalysisResult {
  humanScore: number; // 0-100
  flags: Flag[];
  summary: string;
  voiceMatchScore?: number; // 0-100, only when a profile is selected
  voiceMatchFlags?: Flag[];
}

export interface StreamingAnalysisState {
  isStreaming: boolean;
  humanScore: number | null;
  voiceMatchScore: number | null;
  flags: Flag[];
  summary: string;
  error: string | null;
}

export const FLAG_TYPE_LABELS: Record<FlagType, string> = {
  'metronomic-rhythm': 'Metronomic Rhythm',
  'binary-contrast': 'Binary Contrast',
  'throat-clearing': 'Throat-Clearing Opener',
  'em-dash-abuse': 'Em Dash Abuse',
  'hedging-stack': 'Hedging Stack',
  'ai-vocabulary': 'AI Vocabulary',
  'list-obsession': 'List Obsession',
  'corporate-speak': 'Corporate Speak',
  'structural-regularity': 'Structural Regularity',
  'voice-mismatch': 'Voice Mismatch',
};

export const FLAG_TYPE_DESCRIPTIONS: Record<FlagType, string> = {
  'metronomic-rhythm': 'Sentences with uniform, robotic rhythm lacking natural variation',
  'binary-contrast': 'Overuse of "It\'s not X, it\'s Y" constructions',
  'throat-clearing': 'Generic opening phrases that add no value',
  'em-dash-abuse': 'Excessive use of em dashes (>3 per 500 words)',
  'hedging-stack': 'Piling up words like "might potentially perhaps"',
  'ai-vocabulary': 'Words AI models overuse: delve, tapestry, multifaceted, etc.',
  'list-obsession': 'Converting prose into unnecessary bullet points',
  'corporate-speak': 'Buzzwords like revolutionize, game-changing, synergy',
  'structural-regularity': 'Every paragraph or section is suspiciously similar length',
  'voice-mismatch': 'Text doesn\'t match the selected voice profile',
};
