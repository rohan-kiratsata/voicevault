'use client';

import { useCallback, useState } from 'react';
import { useProfileStore } from '@/stores/profile-store';
import { VoiceDNA } from '@/types/voice-profile';

export function useVoiceProfiles() {
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractionError, setExtractionError] = useState<string | null>(null);

  const { addProfile, updateVoiceDNA, addSampleText } = useProfileStore();

  const extractVoiceDNA = useCallback(async (
    profileId: string,
    sampleText: string
  ): Promise<VoiceDNA | null> => {
    setIsExtracting(true);
    setExtractionError(null);

    try {
      const response = await fetch('/api/extract-voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: sampleText }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to extract voice DNA');
      }

      const { voiceDNA } = await response.json();

      // Update the profile with the extracted DNA
      updateVoiceDNA(profileId, voiceDNA);
      addSampleText(profileId, sampleText);

      return voiceDNA;
    } catch (error) {
      setExtractionError((error as Error).message);
      return null;
    } finally {
      setIsExtracting(false);
    }
  }, [updateVoiceDNA, addSampleText]);

  const createProfileWithSample = useCallback(async (
    name: string,
    sampleText: string
  ) => {
    const profile = addProfile(name);
    if (sampleText) {
      await extractVoiceDNA(profile.id, sampleText);
    }
    return profile;
  }, [addProfile, extractVoiceDNA]);

  return {
    isExtracting,
    extractionError,
    extractVoiceDNA,
    createProfileWithSample,
  };
}
