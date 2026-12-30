export interface Countdown {
  left: number;
  deadline: number | null;
}

// Accept legacy payloads until the shared OpenAPI schema includes timer_enabled.
export function timerDuration(step: { duration_minutes: number | null }) {
  const minutes = step.duration_minutes;
  return "timer_enabled" in step && step.timer_enabled === true &&
    minutes !== null && Number.isFinite(minutes) && minutes > 0
    ? minutes * 60_000 : 0;
}

export function initialTimer(duration: number): Countdown {
  return { left: duration, deadline: null };
}

export function advance(timer: Countdown, now: number): Countdown {
  if (timer.deadline === null) return timer;
  const left = Math.max(0, Math.min(timer.left, timer.deadline - now));
  return { left, deadline: left ? timer.deadline : null };
}

export function toggle(timer: Countdown, now: number): Countdown {
  if (timer.deadline !== null) return initialTimer(advance(timer, now).left);
  return timer.left ? { ...timer, deadline: now + timer.left } : timer;
}

export function clock(ms: number) {
  const seconds = Math.ceil(ms / 1000);
  return [Math.floor(seconds / 60), seconds % 60]
    .map(n => String(n).padStart(2, "0")).join(":");
}
