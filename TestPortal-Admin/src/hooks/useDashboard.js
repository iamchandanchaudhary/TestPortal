import { useEffect, useState } from "react";
import { useAdminAuth } from "../context/AdminAuthContext";

const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
const fallbackError = "Unable to load the dashboard.";

export default function useDashboard() {
  const { token } = useAdminAuth();
  const [response, setResponse] = useState(null);
  const [request, setRequest] = useState(0);

  useEffect(() => {
    if (!token) return;

    const controller = new AbortController();
    async function load() {
      try {
        const query = new URLSearchParams({ timeZone });
        const result = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/dashboard?${query}`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });
        const payload = await result.json().catch(() => null);
        if (controller.signal.aborted) return;
        if (!result.ok || !payload?.success || !payload.dashboard) {
          setResponse({ token, request, error: payload?.message || fallbackError });
          return;
        }
        setResponse({ token, request, data: payload.dashboard });
      } catch {
        if (!controller.signal.aborted) {
          setResponse({ token, request, error: fallbackError });
        }
      }
    }

    load();
    return () => controller.abort();
  }, [request, token]);

  const current = response && response.token === token && response.request === request ? response : null;
  return {
    data: current?.data,
    error: current?.error,
    loading: !current,
    retry: () => setRequest((value) => value + 1),
  };
}
