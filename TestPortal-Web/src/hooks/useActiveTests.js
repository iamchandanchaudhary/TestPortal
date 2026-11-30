import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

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
          const message = 'Unable to load tests. Please try again.';
          setState({ tests: [], loading: false, error: message });
          toast.error(message, { id: 'load-active-tests' });
        }
      }
    }

    loadTests();
    return () => controller.abort();
  }, []);

  return state;
}
