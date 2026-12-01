import { useEffect, useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useAdminAuth } from "../context/AdminAuthContext";

const labelClass = "mb-1.5 block text-xs font-medium text-gray-700 sm:text-sm";
const searchClass = "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none focus:border-[#3475d9] focus:ring-2 focus:ring-blue-100 disabled:opacity-60";
const loadError = "Unable to load registered students.";

function StudentPicker({ value, onChange, disabled }) {
  const popoverId = useId();
  const { token } = useAdminAuth();
  const [request, setRequest] = useState(0);
  const [response, setResponse] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadStudents() {
      try {
        const result = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/users/student-options`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });
        const data = await result.json();
        if (!result.ok || !data.success) throw new Error(loadError);
        if (!controller.signal.aborted) setResponse({ request, token, students: data.students });
      } catch {
        if (!controller.signal.aborted) setResponse({ request, token, error: loadError });
      }
    }

    loadStudents();
    return () => controller.abort();
  }, [request, token]);

  const current = response?.request === request && response.token === token ? response : null;
  const { students = [], error } = current ?? {};
  const selected = new Set(value);
  const registeredIds = new Set(students.map(({ _id }) => _id));
  const unavailable = current && !error ? value.filter((id) => !registeredIds.has(id)) : [];
  const query = search.trim().toLowerCase();
  const matching = students.filter(({ name, email }) => `${name} ${email}`.toLowerCase().includes(query));
  const toggleStudent = (id, checked) =>
    onChange(checked ? [...value, id] : value.filter((studentId) => studentId !== id));
  const selectionLabel = value.length === 0 ? "Select students" : `${value.length} ${value.length === 1 ? "student" : "students"} selected`;

  return (
    <fieldset disabled={disabled} className="min-w-0">
      <legend className={labelClass}>Students</legend>
      <button
        type="button"
        popoverTarget={popoverId}
        aria-controls={popoverId}
        className={`flex cursor-pointer items-center justify-between gap-3 text-left ${searchClass}`}
      >
        {selectionLabel}
        <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-gray-500" />
      </button>
      <div
        id={popoverId}
        popover="auto"
        className="student-picker-popover inset-auto mx-0 my-1.5 max-h-[min(20rem,calc(50dvh-2.5rem))] w-[calc(100%-2rem)] max-w-xl overflow-y-auto overscroll-contain rounded-lg border border-gray-300 bg-white p-2 text-gray-800 shadow-lg"
      >
        {students.length > 0 && (
          <input
            type="search"
            aria-label="Search students by name or email"
            placeholder="Search by name or email"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => { if (event.key === "Enter") event.preventDefault(); }}
            className={searchClass}
          />
        )}
        {(matching.length > 0 || unavailable.length > 0) && (
          <div className="mt-2 space-y-1">
            {matching.map(({ _id, name, email }) => (
              <label key={_id} className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-1.5 text-sm hover:bg-blue-50">
                <input
                  type="checkbox"
                  checked={selected.has(_id)}
                  onChange={(event) => toggleStudent(_id, event.target.checked)}
                  className="size-4 shrink-0 accent-[#3475d9]"
                />
                <span className="min-w-0 wrap-break-word">
                  <span className="block font-medium text-gray-800">{name}</span>
                  <span className="block text-xs text-gray-600">{email}</span>
                </span>
              </label>
            ))}
            {unavailable.map((id) => (
              <label key={id} className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-1.5 text-sm text-gray-700 hover:bg-blue-50">
                <input
                  type="checkbox"
                  checked
                  onChange={() => toggleStudent(id, false)}
                  className="size-4 shrink-0 accent-[#3475d9]"
                />
                Unavailable student
              </label>
            ))}
          </div>
        )}
        {!current && <p role="status" className="p-2 text-sm text-gray-600">Loading students…</p>}
        {error && (
          <p className="p-2 text-sm text-gray-600">
            {error}{" "}
            <button type="button" onClick={() => setRequest((previous) => previous + 1)} className="cursor-pointer font-medium text-blue-600 underline">
              Retry
            </button>
          </p>
        )}
        {current && !error && students.length === 0 && (
          <p className="p-2 text-sm text-gray-600">No students are registered yet.</p>
        )}
        {students.length > 0 && matching.length === 0 && (
          <p className="p-2 text-sm text-gray-600">No students match your search.</p>
        )}
      </div>
    </fieldset>
  );
}

export default function TestVisibilityFields({ value, onChange, disabled }) {
  const groupName = useId();
  const isRestricted = value !== null;

  return (
    <div className="max-w-xl space-y-4">
      <fieldset disabled={disabled}>
        <legend className={labelClass}>Test visibility</legend>
        <div className="flex flex-wrap gap-x-5 gap-y-1">
          <label className="inline-flex min-h-9 cursor-pointer items-center gap-2 text-sm text-gray-800">
            <input
              type="radio"
              name={groupName}
              value="everyone"
              checked={!isRestricted}
              onChange={() => onChange(null)}
              className="size-4 accent-[#3475d9]"
            />
            All student
          </label>
          <label className="inline-flex min-h-9 cursor-pointer items-center gap-2 text-sm text-gray-800">
            <input
              type="radio"
              name={groupName}
              value="specific"
              checked={isRestricted}
              onChange={() => onChange([])}
              className="size-4 accent-[#3475d9]"
            />
            Specific students
          </label>
        </div>
      </fieldset>
      {isRestricted && <StudentPicker value={value} onChange={onChange} disabled={disabled} />}
    </div>
  );
}
