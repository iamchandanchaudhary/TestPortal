import { useEffect, useState } from "react";
import toast from "react-hot-toast";

async function requestSubjects(token, options, errorMessage) {
  const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/subjects`, {
    ...options,
    headers: { ...options.headers, Authorization: `Bearer ${token}` },
  });
  const data = await response.json().catch(() => null);

  if (!response.ok || !data?.success) {
    throw new Error(data?.message || errorMessage);
  }

  return data;
}

export default function useSubjects(token) {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [requestVersion, setRequestVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    requestSubjects(token, { signal: controller.signal }, "Failed to load subjects.")
      .then(({ subjects }) => {
        if (!controller.signal.aborted) setSubjects(subjects);
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setError(error.message);
          toast.error(error.message, { id: "load-subjects" });
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [token, requestVersion]);

  const reload = () => {
    setLoading(true);
    setError("");
    setRequestVersion((version) => version + 1);
  };

  const addSubject = async (name) => {
    const { subject } = await requestSubjects(token, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    }, "Failed to create the subject.");

    setSubjects((current) => [...current.filter(({ _id }) => _id !== subject._id), subject]
      .sort((a, b) => a._id < b._id ? -1 : Number(a._id > b._id)));
  };

  return { subjects, loading, error, reload, addSubject };
}
