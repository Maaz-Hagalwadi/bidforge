import { useEffect } from 'react';
import { useTheme } from '@/context/ThemeContext';

/**
 * Shows the page in light mode while it's mounted, without changing the
 * user's saved theme preference.
 */
export function useForceLightMode(enabled = true) {
  const { acquireForcedLight } = useTheme();
  useEffect(() => {
    if (!enabled) return;
    return acquireForcedLight();
  }, [enabled, acquireForcedLight]);
}
