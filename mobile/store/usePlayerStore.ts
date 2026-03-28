import { create } from 'zustand';
import type { Summary } from '../api/publicApi';

interface PlayerState {
  summary: Summary | null;
  currentSection: number;
  isPlaying: boolean;
  rate: number;
  setSummary: (summary: Summary) => void;
  setCurrentSection: (index: number) => void;
  setIsPlaying: (playing: boolean) => void;
  setRate: (rate: number) => void;
  clear: () => void;
}

export const usePlayerStore = create<PlayerState>((set) => ({
  summary: null,
  currentSection: 0,
  isPlaying: false,
  rate: 1,
  setSummary: (summary) => set({ summary, currentSection: 0, isPlaying: false }),
  setCurrentSection: (index) => set({ currentSection: index }),
  setIsPlaying: (playing) => set({ isPlaying: playing }),
  setRate: (rate) => set({ rate }),
  clear: () => set({ summary: null, currentSection: 0, isPlaying: false }),
}));
