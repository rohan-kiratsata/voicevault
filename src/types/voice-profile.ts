export interface VoiceDNA {
  sentenceLength: {
    average: number;
    range: [number, number];
  };
  formality: number; // 1-10
  punctuationPatterns: string[];
  vocabularyTier: 'basic' | 'intermediate' | 'advanced' | 'specialized';
  emotionalRegister: string;
  bannedPhrases: string[];
  signaturePhrases: string[];
}

export interface VoiceProfile {
  id: string;
  name: string; // e.g., "Prashasta – LinkedIn"
  voiceDNA: VoiceDNA;
  sampleTexts: string[];
  createdAt: string;
  updatedAt: string;
}

export const createEmptyVoiceDNA = (): VoiceDNA => ({
  sentenceLength: { average: 15, range: [8, 25] },
  formality: 5,
  punctuationPatterns: [],
  vocabularyTier: 'intermediate',
  emotionalRegister: 'neutral',
  bannedPhrases: [],
  signaturePhrases: [],
});

export const createDefaultProfile = (name: string): VoiceProfile => ({
  id: crypto.randomUUID(),
  name,
  voiceDNA: createEmptyVoiceDNA(),
  sampleTexts: [],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});
