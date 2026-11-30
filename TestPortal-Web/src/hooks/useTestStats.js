import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const emptyStats = { stats: null, loading: false, error: '' };

export default function useTestStats() {
  const { user, loading: authLoading } = useAuth();
  const token = user?.token;
  const [state, setState] = useState(null);

  useEffect(() => {
    if (!token) return;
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

        if (!controller.signal.aborted) {
          setState({ ...emptyStats, token, stats: data.stats });
        }
      } catch {
        if (!controller.signal.aborted) {
          const message = 'Unable to load test statistics. Please try again.';
          setState({ ...emptyStats, token, error: message });
          toast.error(message, { id: 'load-test-stats' });
        }
      }
    }

    loadStats();
    return () => controller.abort();
  }, [token]);

  if (authLoading || (token && state?.token !== token)) return { ...emptyStats, loading: true };
  return token ? state : emptyStats;
}
