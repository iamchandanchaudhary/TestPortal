import { useEffect, useState } from 'react';

export default function useSubjects() {
  const [state, setState] = useState({ subjects: [], loading: true, error: false });

  useEffect(() => {
    const controller = new AbortController();

    async function loadSubjects() {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_BACKEND_URL}/api/tests/public/subjects`,
          { signal: controller.signal }
        );
        const data = await response.json();
        if (!response.ok || !data.success || !Array.isArray(data.subjects)) {
          throw new Error('Failed to load subjects.');
        }
        if (!controller.signal.aborted) {
          setState({ subjects: data.subjects, loading: false, error: false });
        }
      } catch {
        if (!controller.signal.aborted) {
          setState({ subjects: [], loading: false, error: true });
        }
      }
    }

    loadSubjects();
    return () => controller.abort();
  }, []);

  return state;
}
