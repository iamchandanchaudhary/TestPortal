import { useState } from "react";
import { FaPlus } from "react-icons/fa";
import { useAdminAuth } from "../context/AdminAuthContext";
import useSubjects from "../hooks/useSubjects";

export default function AddSubjectPage() {
  const { token } = useAdminAuth();
  const { subjects, loading, error, reload, addSubject } = useSubjects(token);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saved, setSaved] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaveError("");
    setSaved(false);
    setSaving(true);

    try {
      await addSubject(name.trim());
      setName("");
      setSaved(true);
    } catch (error) {
      setSaveError(error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="max-w-4xl px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-800">
        Add <span className="bg-linear-to-r from-[#01275f] to-[#3476d9] bg-clip-text text-transparent">Subject</span>
      </h1>
      <p className="mt-2 mb-6 text-sm text-gray-500">Create subjects to use when setting up tests.</p>

      <form onSubmit={handleSubmit} className="mb-6 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
        <label htmlFor="subject-name" className="mb-2 block text-sm font-medium text-gray-700">
          Subject name
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            id="subject-name"
            type="text"
            required
            maxLength={100}
            value={name}
            disabled={saving}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g., Physics"
            className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none focus:border-[#3475d9] focus:ring-2 focus:ring-blue-100"
          />
          <button
            type="submit"
            disabled={saving || loading || !name.trim()}
            className="flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-linear-to-r from-[#01275f] to-[#3476d9] px-5 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FaPlus aria-hidden="true" />
            {saving ? "Adding…" : "Add Subject"}
          </button>
        </div>
        {saveError && <p role="alert" className="mt-3 text-sm text-red-600">{saveError}</p>}
        {saved && <p role="status" className="mt-3 text-sm text-green-600">Subject added.</p>}
      </form>

      <section aria-labelledby="saved-subjects" className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
        <h2 id="saved-subjects" className="mb-3 text-lg font-bold text-gray-800">Saved Subjects</h2>
        {loading && <p role="status" className="text-sm text-gray-500">Loading subjects…</p>}
        {error && (
          <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
            <p role="alert" className="text-red-600">{error}</p>
            <button type="button" disabled={saving} onClick={reload} className="cursor-pointer font-medium text-blue-600 underline">
              Retry
            </button>
          </div>
        )}
        {subjects.length > 0 && (
          <ul className="divide-y divide-gray-200">
            {subjects.map(({ _id, name }) => (
              <li key={_id} className="break-words py-2.5 text-sm text-gray-700">{name}</li>
            ))}
          </ul>
        )}
        {!loading && !error && subjects.length === 0 && (
          <p className="text-sm text-gray-500">No subjects yet.</p>
        )}
      </section>
    </main>
  );
}
