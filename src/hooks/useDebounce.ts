import { useEffect, useMemo, useState } from 'react';
import debounce from 'lodash/debounce';

/**
 * Debounce a changing value using lodash.debounce.
 * - Updates the debounced value only after the delay has elapsed without further changes.
 * - Cleans up pending debounced calls on unmount or when dependencies change.
 */
export default function useDebounce<T>(value: T, delay = 400): T {
  const [debounced, setDebounced] = useState<T>(value);

  // Memoize the debounced setter so it only recreates when delay changes
  const debouncedSetter = useMemo(() => debounce((val: T) => setDebounced(val), delay), [delay]);

  useEffect(() => {
    debouncedSetter(value);
    return () => {
      // cancel any pending invocation when value or delay changes, or on unmount
      debouncedSetter.cancel();
    };
  }, [value, debouncedSetter]);

  return debounced;
}
