'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { VoiceProfile, VoiceDNA, createDefaultProfile } from '@/types/voice-profile';

interface ProfileStore {
  profiles: VoiceProfile[];
  selectedProfileId: string | null;

  // Actions
  addProfile: (name: string) => VoiceProfile;
  updateProfile: (id: string, updates: Partial<Omit<VoiceProfile, 'id' | 'createdAt'>>) => void;
  deleteProfile: (id: string) => void;
  selectProfile: (id: string | null) => void;
  updateVoiceDNA: (id: string, dna: Partial<VoiceDNA>) => void;
  addSampleText: (id: string, text: string) => void;
  removeSampleText: (id: string, index: number) => void;

  // Getters
  getSelectedProfile: () => VoiceProfile | null;
  getProfileById: (id: string) => VoiceProfile | undefined;
}

export const useProfileStore = create<ProfileStore>()(
  persist(
    (set, get) => ({
      profiles: [],
      selectedProfileId: null,

      addProfile: (name: string) => {
        const newProfile = createDefaultProfile(name);
        set((state) => ({
          profiles: [...state.profiles, newProfile],
          selectedProfileId: newProfile.id,
        }));
        return newProfile;
      },

      updateProfile: (id, updates) => {
        set((state) => ({
          profiles: state.profiles.map((p) =>
            p.id === id
              ? { ...p, ...updates, updatedAt: new Date().toISOString() }
              : p
          ),
        }));
      },

      deleteProfile: (id) => {
        set((state) => ({
          profiles: state.profiles.filter((p) => p.id !== id),
          selectedProfileId: state.selectedProfileId === id ? null : state.selectedProfileId,
        }));
      },

      selectProfile: (id) => {
        set({ selectedProfileId: id });
      },

      updateVoiceDNA: (id, dna) => {
        set((state) => ({
          profiles: state.profiles.map((p) =>
            p.id === id
              ? {
                  ...p,
                  voiceDNA: { ...p.voiceDNA, ...dna },
                  updatedAt: new Date().toISOString(),
                }
              : p
          ),
        }));
      },

      addSampleText: (id, text) => {
        set((state) => ({
          profiles: state.profiles.map((p) =>
            p.id === id
              ? {
                  ...p,
                  sampleTexts: [...p.sampleTexts, text],
                  updatedAt: new Date().toISOString(),
                }
              : p
          ),
        }));
      },

      removeSampleText: (id, index) => {
        set((state) => ({
          profiles: state.profiles.map((p) =>
            p.id === id
              ? {
                  ...p,
                  sampleTexts: p.sampleTexts.filter((_, i) => i !== index),
                  updatedAt: new Date().toISOString(),
                }
              : p
          ),
        }));
      },

      getSelectedProfile: () => {
        const state = get();
        return state.profiles.find((p) => p.id === state.selectedProfileId) || null;
      },

      getProfileById: (id) => {
        return get().profiles.find((p) => p.id === id);
      },
    }),
    {
      name: 'voicevault-profiles',
    }
  )
);
