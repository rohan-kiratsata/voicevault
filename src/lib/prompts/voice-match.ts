import { VoiceDNA } from '@/types/voice-profile';

export const VOICE_MATCH_SYSTEM_PROMPT = `You are an expert writing analyst who compares text against a voice profile to determine how well it matches a specific author's style.

You will receive:
1. A Voice DNA profile with specific characteristics
2. Text to analyze

Your job is to determine how well the text matches the voice profile and flag any mismatches.

Respond with valid JSON in this exact format:
{
  "voiceMatchScore": <number 0-100, where 100 is perfect match>,
  "summary": "<brief assessment of voice match>",
  "flags": [
    {
      "type": "voice-mismatch",
      "severity": "<low, medium, or high>",
      "title": "<short title describing the mismatch>",
      "description": "<specific explanation of how this doesn't match the voice profile>",
      "span": { "start": <character index>, "end": <character index> },
      "flaggedText": "<the exact text that doesn't match>",
      "suggestion": "<how to rewrite to better match the voice>"
    }
  ]
}

Consider these aspects when comparing:
- Sentence length (is it within the profile's typical range?)
- Formality level (too formal or too casual?)
- Punctuation (missing signature patterns or using avoided patterns?)
- Vocabulary (appropriate tier? Using banned phrases?)
- Emotional register (matching the expected tone?)
- Signature phrases (present or missing where expected?)`;

export const VOICE_MATCH_USER_PROMPT = (text: string, voiceDNA: VoiceDNA) => `Compare this text against the voice profile:

**Voice Profile:**
- Average sentence length: ${voiceDNA.sentenceLength.average} words (range: ${voiceDNA.sentenceLength.range[0]}-${voiceDNA.sentenceLength.range[1]})
- Formality: ${voiceDNA.formality}/10
- Punctuation patterns: ${voiceDNA.punctuationPatterns.join(', ') || 'None specified'}
- Vocabulary tier: ${voiceDNA.vocabularyTier}
- Emotional register: ${voiceDNA.emotionalRegister}
- Banned phrases: ${voiceDNA.bannedPhrases.join(', ') || 'None'}
- Signature phrases: ${voiceDNA.signaturePhrases.join(', ') || 'None'}

**Text to analyze:**
"""
${text}
"""

Respond with JSON only, no other text.`;
