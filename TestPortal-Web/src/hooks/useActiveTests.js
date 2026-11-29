import { useEffect, useState } from 'react';

export default function useActiveTests() {
  const [state, setState] = useState({ tests: [], loading: true, error: '' });

  useEffect(() => {
    const controller = new AbortController();

    async function loadTests() {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_BACKEND_URL}/api/tests/public/active`,
          { signal: controller.signal }
        );
        const data = await response.json();
        if (!response.ok || !data.success) {
          throw new Error('Failed to load tests.');
        }

        setState({ tests: data.tests, loading: false, error: '' });
      } catch {
        if (!controller.signal.aborted) {
          setState({ tests: [], loading: false, error: 'Unable to load tests. Please try again.' });
        }
      }
    }

    loadTests();
    return () => controller.abort();
  }, []);

  return state;
}
