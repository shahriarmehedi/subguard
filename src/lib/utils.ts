import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number | string | null | undefined, currency = 'USD'): string {
  const numAmount = Number(amount) || 0;
  return `$${numAmount.toFixed(2)}`;
}

/**
 * Trigger haptic feedback on supported devices (iOS Safari, Android Chrome)
 * @param style - The style of haptic feedback: 'light', 'medium', 'heavy', 'selection', 'success', 'warning', 'error'
 */
export function triggerHapticFeedback(style: 'light' | 'medium' | 'heavy' | 'selection' | 'success' | 'warning' | 'error' = 'light'): void {
  // Check if the Vibration API is supported
  if (!('vibrate' in navigator)) {
    return;
  }

  // Vibration patterns based on feedback style (in milliseconds)
  const patterns = {
    light: [10],
    medium: [20],
    heavy: [30],
    selection: [5],
    success: [10, 50, 10],
    warning: [20, 100, 20],
    error: [30, 100, 30, 100, 30],
  };

  try {
    navigator.vibrate(patterns[style]);
  } catch (error) {
    // Silently fail if vibration is not supported or permission denied
    console.debug('Haptic feedback not available:', error);
  }
}
