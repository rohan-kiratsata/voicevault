'use client';

import { useCallback, useRef } from 'react';
import { useScannerStore } from '@/stores/scanner-store';
import { useProfileStore } from '@/stores/profile-store';
import { Flag } from '@/types/analysis';

export function useStreaming() {
  const seenFlagIds = useRef<Set<string>>(new Set());
  const {
    inputText,
    mode,
    roastMode,
    startAnalysis,
    addFlag,
    setHumanScore,
    setVoiceMatchScore,
    setAstroturfScore,
    setSummary,
    setError,
    finishAnalysis,
    setAbortController,
  } = useScannerStore();

  const { getSelectedProfile } = useProfileStore();

  const runAnalysis = useCallback(async () => {
    if (!inputText.trim()) {
      setError('Please enter some text to analyze');
      return;
    }

    seenFlagIds.current.clear();
    startAnalysis();

    const controller = new AbortController();
    setAbortController(controller);

    try {
      // Run AI detection
      const analyzeResponse = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: inputText, roastMode }),
        signal: controller.signal,
      });

      if (!analyzeResponse.ok) {
        throw new Error('Analysis request failed');
      }

      const reader = analyzeResponse.body?.getReader();
      if (!reader) throw new Error('No response body');

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = JSON.parse(line.slice(6));

            if (data.type === 'score' && data.humanScore !== undefined) {
              setHumanScore(data.humanScore);
            }

            if (data.type === 'flag') {
              const flag = data.flag as Flag;
              if (!seenFlagIds.current.has(flag.id)) {
                seenFlagIds.current.add(flag.id);
                addFlag(flag);
              }
            }

            if (data.type === 'complete') {
              setHumanScore(data.result.humanScore);
              setSummary(data.result.summary);
              // Add any flags we might have missed
              for (const flag of data.result.flags) {
                if (!seenFlagIds.current.has(flag.id)) {
                  seenFlagIds.current.add(flag.id);
                  addFlag(flag);
                }
              }
            }

            if (data.type === 'error') {
              setError(data.error);
              return;
            }
          }
        }
      }

      // Run voice match if a profile is selected
      const selectedProfile = getSelectedProfile();
      if (selectedProfile) {
        const voiceMatchResponse = await fetch('/api/voice-match', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: inputText,
            voiceDNA: selectedProfile.voiceDNA,
          }),
          signal: controller.signal,
        });

        if (voiceMatchResponse.ok) {
          const vmReader = voiceMatchResponse.body?.getReader();
          if (vmReader) {
            let vmBuffer = '';
            while (true) {
              const { done, value } = await vmReader.read();
              if (done) break;

              vmBuffer += decoder.decode(value, { stream: true });
              const lines = vmBuffer.split('\n\n');
              vmBuffer = lines.pop() || '';

              for (const line of lines) {
                if (line.startsWith('data: ')) {
                  const data = JSON.parse(line.slice(6));

                  if (data.type === 'score') {
                    setVoiceMatchScore(data.voiceMatchScore);
                  }

                  if (data.type === 'complete') {
                    setVoiceMatchScore(data.result.voiceMatchScore);
                    for (const flag of data.result.flags || []) {
                      if (!seenFlagIds.current.has(flag.id)) {
                        seenFlagIds.current.add(flag.id);
                        addFlag(flag);
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }

      // Run astroturf analysis if in authenticity mode
      if (mode === 'authenticity') {
        const astroturfResponse = await fetch('/api/astroturf', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: inputText }),
          signal: controller.signal,
        });

        if (astroturfResponse.ok) {
          const atReader = astroturfResponse.body?.getReader();
          if (atReader) {
            let atBuffer = '';
            while (true) {
              const { done, value } = await atReader.read();
              if (done) break;

              atBuffer += decoder.decode(value, { stream: true });
              const lines = atBuffer.split('\n\n');
              atBuffer = lines.pop() || '';

              for (const line of lines) {
                if (line.startsWith('data: ')) {
                  const data = JSON.parse(line.slice(6));

                  if (data.type === 'score') {
                    setAstroturfScore(data.astroturfScore);
                  }

                  if (data.type === 'complete') {
                    setAstroturfScore(data.result.astroturfScore);
                  }
                }
              }
            }
          }
        }
      }

      finishAnalysis();
    } catch (error) {
      if ((error as Error).name === 'AbortError') {
        // Analysis was cancelled
        return;
      }
      setError((error as Error).message || 'Analysis failed');
    } finally {
      setAbortController(null);
    }
  }, [
    inputText,
    mode,
    roastMode,
    startAnalysis,
    addFlag,
    setHumanScore,
    setVoiceMatchScore,
    setAstroturfScore,
    setSummary,
    setError,
    finishAnalysis,
    setAbortController,
    getSelectedProfile,
  ]);

  return { runAnalysis };
}
