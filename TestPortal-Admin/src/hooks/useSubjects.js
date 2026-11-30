import { useEffect, useState } from "react";
import toast from "react-hot-toast";

async function requestSubjects(token, options, errorMessage, id) {
  const path = id ? `/${encodeURIComponent(id)}` : "";
  const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/subjects${path}`, {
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

  const saveSubject = async (values, id) => {
    const { subject } = await requestSubjects(token, {
      method: id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    }, id ? "Failed to update the subject." : "Failed to create the subject.", id);

    setSubjects((current) => [...current.filter(({ _id }) => _id !== subject._id), subject]
      .sort((a, b) => a.name.localeCompare(b.name)));
  };

  const deleteSubject = async (id) => {
    await requestSubjects(token, { method: "DELETE" }, "Failed to delete the subject.", id);
    setSubjects((current) => current.filter(({ _id }) => _id !== id));
  };

  return { subjects, loading, error, reload, saveSubject, deleteSubject };
}
