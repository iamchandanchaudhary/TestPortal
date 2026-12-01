import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const initialState = { tests: [], loading: true, error: '' };

export default function useActiveTests() {
  const { user, loading: authLoading } = useAuth();
  const token = user?.token;
  const [state, setState] = useState(null);

  useEffect(() => {
    if (authLoading) return;
    const controller = new AbortController();

    async function loadTests() {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_BACKEND_URL}/api/tests/public/active`,
          {
            headers: token ? { Authorization: `Bearer ${token}` } : undefined,
            signal: controller.signal,
          }
        );
        const data = await response.json();
        if (!response.ok || !data.success) {
          throw new Error('Failed to load tests.');
        }

        if (!controller.signal.aborted) {
          setState({ token, tests: data.tests, loading: false, error: '' });
        }
      } catch {
        if (!controller.signal.aborted) {
          const message = 'Unable to load tests. Please try again.';
          setState({ token, tests: [], loading: false, error: message });
          toast.error(message, { id: 'load-active-tests' });
        }
      }
    }

    loadTests();
    return () => controller.abort();
  }, [authLoading, token]);

  return !authLoading && state && state.token === token ? state : initialState;
}
