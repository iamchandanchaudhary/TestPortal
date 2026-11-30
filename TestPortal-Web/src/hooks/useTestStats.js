import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function useTestStats() {
  const { user } = useAuth();
  const token = user?.token;
  const [state, setState] = useState({ stats: null, loading: true, error: '' });

  useEffect(() => {
    const controller = new AbortController();

    async function loadStats() {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_BACKEND_URL}/api/tests/user/stats`,
          {
            headers: { Authorization: `Bearer ${token}` },
            signal: controller.signal,
          }
        );
        const data = await response.json();
        if (!response.ok || !data.success) {
          throw new Error('Failed to load test statistics.');
        }

        setState({ stats: data.stats, loading: false, error: '' });
      } catch {
        if (!controller.signal.aborted) {
          const message = 'Unable to load test statistics. Please try again.';
          setState({ stats: null, loading: false, error: message });
          toast.error(message, { id: 'load-test-stats' });
        }
      }
    }

    loadStats();
    return () => controller.abort();
  }, [token]);

  return state;
}
