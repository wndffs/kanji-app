export const STUDY_READ_SLOW_MS = 7_000;
const STUDY_READ_TIMEOUT_MS = 85_000;

export function startStudyReadDeadline(controller: AbortController) {
  let expired = false;
  const timer = window.setTimeout(() => {
    expired = true;
    controller.abort();
  }, STUDY_READ_TIMEOUT_MS);
  return {
    expired: () => expired,
    clear: () => window.clearTimeout(timer),
  };
}
