import { useEffect, useState } from 'react';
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
          setState({ stats: null, loading: false, error: 'Unable to load test statistics. Please try again.' });
        }
      }
    }

    loadStats();
    return () => controller.abort();
  }, [token]);

  return state;
}
