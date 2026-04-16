'use client';

import { create } from 'zustand';
import { Flag, AnalysisResult } from '@/types/analysis';

export type ScannerMode = 'standard' | 'authenticity';

interface ScannerStore {
  // Input
  inputText: string;
  setInputText: (text: string) => void;

  // Mode
  mode: ScannerMode;
  setMode: (mode: ScannerMode) => void;

  // Roast mode
  roastMode: boolean;
  setRoastMode: (enabled: boolean) => void;

  // Analysis state
  isAnalyzing: boolean;
  humanScore: number | null;
  voiceMatchScore: number | null;
  astroturfScore: number | null;
  flags: Flag[];
  summary: string;
  error: string | null;

  // Streaming
  abortController: AbortController | null;

  // Actions
  startAnalysis: () => void;
  addFlag: (flag: Flag) => void;
  setHumanScore: (score: number) => void;
  setVoiceMatchScore: (score: number) => void;
  setAstroturfScore: (score: number) => void;
  setSummary: (summary: string) => void;
  setError: (error: string | null) => void;
  finishAnalysis: () => void;
  cancelAnalysis: () => void;
  resetAnalysis: () => void;
  setAbortController: (controller: AbortController | null) => void;

  // Rewrite
  selectedFlagId: string | null;
  setSelectedFlagId: (id: string | null) => void;
  rewriteSuggestions: Map<string, string>;
  addRewriteSuggestion: (flagId: string, suggestion: string) => void;
  applyRewrite: (flagId: string) => void;
}

export const useScannerStore = create<ScannerStore>((set, get) => ({
  // Input
  inputText: '',
  setInputText: (text) => set({ inputText: text }),

  // Mode
  mode: 'standard',
  setMode: (mode) => set({ mode }),

  // Roast mode
  roastMode: false,
  setRoastMode: (enabled) => set({ roastMode: enabled }),

  // Analysis state
  isAnalyzing: false,
  humanScore: null,
  voiceMatchScore: null,
  astroturfScore: null,
  flags: [],
  summary: '',
  error: null,

  // Streaming
  abortController: null,

  // Actions
  startAnalysis: () => set({
    isAnalyzing: true,
    humanScore: null,
    voiceMatchScore: null,
    astroturfScore: null,
    flags: [],
    summary: '',
    error: null,
  }),

  addFlag: (flag) => set((state) => ({
    flags: [...state.flags, flag],
  })),

  setHumanScore: (score) => set({ humanScore: score }),
  setVoiceMatchScore: (score) => set({ voiceMatchScore: score }),
  setAstroturfScore: (score) => set({ astroturfScore: score }),
  setSummary: (summary) => set({ summary }),
  setError: (error) => set({ error, isAnalyzing: false }),

  finishAnalysis: () => set({ isAnalyzing: false }),

  cancelAnalysis: () => {
    const { abortController } = get();
    if (abortController) {
      abortController.abort();
    }
    set({ isAnalyzing: false, abortController: null });
  },

  resetAnalysis: () => set({
    isAnalyzing: false,
    humanScore: null,
    voiceMatchScore: null,
    astroturfScore: null,
    flags: [],
    summary: '',
    error: null,
    selectedFlagId: null,
    rewriteSuggestions: new Map(),
    abortController: null,
  }),

  setAbortController: (controller) => set({ abortController: controller }),

  // Rewrite
  selectedFlagId: null,
  setSelectedFlagId: (id) => set({ selectedFlagId: id }),
  rewriteSuggestions: new Map(),
  addRewriteSuggestion: (flagId, suggestion) => set((state) => {
    const newMap = new Map(state.rewriteSuggestions);
    newMap.set(flagId, suggestion);
    return { rewriteSuggestions: newMap };
  }),
  applyRewrite: (flagId) => {
    const state = get();
    const suggestion = state.rewriteSuggestions.get(flagId);
    const flag = state.flags.find((f) => f.id === flagId);

    if (suggestion && flag) {
      const newText =
        state.inputText.slice(0, flag.span.start) +
        suggestion +
        state.inputText.slice(flag.span.end);

      set({ inputText: newText });
    }
  },
}));
