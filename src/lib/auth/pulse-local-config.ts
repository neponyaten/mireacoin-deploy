export const PULSE_ORIGIN = "https://pulse.mirea.ru";
export const PULSE_LOCAL_ORIGIN = "http://127.0.0.1:3000";
export const PULSE_LOCAL_HOST = new URL(PULSE_LOCAL_ORIGIN).host;
export const PULSE_LAUNCH_COOKIE = "mirea_pulse_launch";
export const PULSE_BROWSER_COOKIE = "mirea_pulse_browser";

export function isPulseLocalEnabled() {
  return process.env.NODE_ENV === "development" && process.env.MIREA_PULSE_LOCAL_MODE === "1";
}
