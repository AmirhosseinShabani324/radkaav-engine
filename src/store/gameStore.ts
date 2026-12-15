import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Locale } from '../locales';

interface GameState {
  locale: Locale;
  activeEvidenceId: string;
  checkedEvidences: string[];
  unlockedCaseIds: string[];
  hintIndex: number;
  setActiveEvidence: (id: string) => void;
  unlockCase: (caseId: string) => void;
  revealNextHint: (maxHints: number) => void;
  resetProgress: (firstEvidenceId: string) => void;
}

export const useGameStore = create<GameState>()(
  persist(
    (set) => ({
      locale: 'fa',
      activeEvidenceId: 'ev_desk',
      checkedEvidences: ['ev_desk'],
      unlockedCaseIds: [],
      hintIndex: -1,

      setActiveEvidence: (id) =>
        set((state) => ({
          activeEvidenceId: id,
          checkedEvidences: state.checkedEvidences.includes(id)
            ? state.checkedEvidences
            : [...state.checkedEvidences, id],
        })),

      unlockCase: (caseId) =>
        set((state) => ({
          unlockedCaseIds: state.unlockedCaseIds.includes(caseId)
            ? state.unlockedCaseIds
            : [...state.unlockedCaseIds, caseId],
        })),

      revealNextHint: (maxHints) =>
        set((state) => ({
          hintIndex: Math.min(state.hintIndex + 1, maxHints - 1),
        })),

      resetProgress: (firstEvidenceId) =>
        set({
          activeEvidenceId: firstEvidenceId,
          checkedEvidences: [firstEvidenceId],
          unlockedCaseIds: [],
          hintIndex: -1,
        }),
    }),
    { name: 'radkaav-engine-v1' }
  )
);