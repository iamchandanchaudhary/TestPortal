import { useEffect, useState } from "react";
import { useAdminAuth } from "../context/AdminAuthContext";

export default function useTestResults(attemptId) {
  const { token } = useAdminAuth();
  const path = attemptId ? `/test-results/${encodeURIComponent(attemptId)}` : "/test-results";
  const [response, setResponse] = useState(null);
  const [request, setRequest] = useState(0);

  useEffect(() => {
    if (!token) return;

    const controller = new AbortController();
    const fallback = attemptId ? "Unable to load this test attempt." : "Unable to load test results.";

    async function load() {
      try {
        const result = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin${path}`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });
        const payload = await result.json();
        if (!result.ok || !payload.success) {
          setResponse({ path, request, error: payload.message || fallback, status: result.status });
          return;
        }
        setResponse({ path, request, data: attemptId ? payload.result : payload.results });
      } catch {
        if (!controller.signal.aborted) {
          setResponse({ path, request, error: fallback });
        }
      }
    }

    load();
    return () => controller.abort();
  }, [attemptId, path, request, token]);

  const current = response?.path === path && response.request === request ? response : null;
  return {
    data: current?.data,
    error: current?.error,
    loading: !current,
    retry: current?.status === 404 ? undefined : () => setRequest((value) => value + 1),
  };
}
