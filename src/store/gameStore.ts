import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Locale } from '../locales';

interface GameState {
  locale: Locale;
  stage: 1 | 2 | 3 | 4; // 4 = solved
  activeEvidenceId: string;
  checkedEvidences: string[];
  discoveredNoteIds: string[];
  hintIndex: number;
  hintsUsed: number;
  stage2HintShown: boolean;
  soundEnabled: boolean;
  startedAt: number;
  completedAt: number | null;
  setActiveEvidence: (id: string) => void;
  unlockStage2: () => void;
  discoverNote: (noteId: string, unlocksStage3?: boolean) => void;
  solveCase: () => void;
  revealNextHint: (maxHints: number) => void;
  showStage2Hint: () => void;
  toggleSound: () => void;
  resetProgress: (firstEvidenceId: string) => void;
}

export const useGameStore = create<GameState>()(
  persist(
    (set) => ({
      locale: 'fa',
      stage: 1,
      activeEvidenceId: 'ev_desk',
      checkedEvidences: ['ev_desk'],
      discoveredNoteIds: [],
      hintIndex: -1,
      hintsUsed: 0,
      stage2HintShown: false,
      soundEnabled: true,
      startedAt: Date.now(),
      completedAt: null,

      setActiveEvidence: (id) =>
        set((state) => ({
          activeEvidenceId: id,
          checkedEvidences: state.checkedEvidences.includes(id)
            ? state.checkedEvidences
            : [...state.checkedEvidences, id],
        })),

      unlockStage2: () =>
        set((state) => ({
          stage: state.stage < 2 ? 2 : state.stage,
          activeEvidenceId: 'ev_access',
          checkedEvidences: state.checkedEvidences.includes('ev_access')
            ? state.checkedEvidences
            : [...state.checkedEvidences, 'ev_access'],
        })),

      discoverNote: (noteId, unlocksStage3) =>
        set((state) => ({
          discoveredNoteIds: state.discoveredNoteIds.includes(noteId)
            ? state.discoveredNoteIds
            : [...state.discoveredNoteIds, noteId],
          stage: unlocksStage3 && state.stage < 3 ? 3 : state.stage,
        })),

      solveCase: () =>
        set((state) => ({
          stage: 4,
          completedAt: state.completedAt ?? Date.now(),
        })),

      revealNextHint: (maxHints) =>
        set((state) => {
          const next = Math.min(state.hintIndex + 1, maxHints - 1);
          const increased = next > state.hintIndex ? 1 : 0;
          return {
            hintIndex: next,
            hintsUsed: state.hintsUsed + increased,
          };
        }),

      showStage2Hint: () =>
        set((state) => ({
          stage2HintShown: true,
          hintsUsed: state.stage2HintShown ? state.hintsUsed : state.hintsUsed + 1,
        })),

      toggleSound: () => set((state) => ({ soundEnabled: !state.soundEnabled })),

      resetProgress: (firstEvidenceId) =>
        set({
          stage: 1,
          activeEvidenceId: firstEvidenceId,
          checkedEvidences: [firstEvidenceId],
          discoveredNoteIds: [],
          hintIndex: -1,
          hintsUsed: 0,
          stage2HintShown: false,
          startedAt: Date.now(),
          completedAt: null,
        }),
    }),
    { name: 'radkaav-engine-v2' }
  )
);