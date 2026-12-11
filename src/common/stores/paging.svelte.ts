import { downloadJson } from "../utils/downloadJson";

export const DEFAULT_SEQUENCE = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];
export const DEFAULT_PAGE_FRAME_COUNT = 3;
export const PLAY_INTERVAL_MS = 600;

export const paging = $state({
  pageFrameCount: DEFAULT_PAGE_FRAME_COUNT,
  sequence: [...DEFAULT_SEQUENCE],
  currentStepIndex: 0,
  isPlaying: false,
  isSettingsOpen: false,
});

export function resetPlayback(): void {
  paging.currentStepIndex = 0;
  paging.isPlaying = false;
}

export function goToPreviousStep(): void {
  if (paging.currentStepIndex > 0) {
    paging.currentStepIndex -= 1;
  }
}

export function goToNextStep(): void {
  if (paging.currentStepIndex < paging.sequence.length - 1) {
    paging.currentStepIndex += 1;
  }
}

export function togglePlayback(): void {
  if (paging.currentStepIndex >= paging.sequence.length - 1) {
    return;
  }
  paging.isPlaying = !paging.isPlaying;
}

export function saveSettings(
  nextPageFrameCount: number,
  nextSequence: number[],
): void {
  paging.pageFrameCount = nextPageFrameCount;
  paging.sequence = nextSequence;
  resetPlayback();
}

export function exportPagingState(
  filename: string,
  context: Record<string, unknown> = {},
): void {
  downloadJson(filename, {
    ...context,
    pageFrameCount: paging.pageFrameCount,
    sequence: paging.sequence,
    currentStepIndex: paging.currentStepIndex,
  });
}
