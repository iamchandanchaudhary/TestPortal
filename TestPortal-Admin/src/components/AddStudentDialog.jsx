import { useRef, useState } from "react";

const inputClass = "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none focus:border-[#3475d9] focus:ring-2 focus:ring-blue-100";

export default function AddStudentDialog({ dialogRef, token, onCreated }) {
  const formRef = useRef(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;

    const fields = new FormData(event.currentTarget);
    const name = fields.get("name").trim();
    const email = fields.get("email").trim();
    const password = fields.get("password");
    if (!name) {
      setError("Enter the student's name.");
      return;
    }
    if (password !== fields.get("confirmPassword")) {
      setError("Passwords do not match.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.student) {
        setError(data?.message || "Unable to create the student. Please try again.");
        return;
      }
      onCreated(data.student);
      dialogRef.current?.close();
    } catch {
      setError("Unable to create the student. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="add-student-title"
      onCancel={(event) => { if (saving) event.preventDefault(); }}
      onClose={() => { formRef.current?.reset(); setError(""); }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-xl border border-gray-200 bg-white p-5 text-gray-800 shadow-xl backdrop:bg-black/50 sm:p-6"
    >
      <h2 id="add-student-title" className="text-xl font-bold">Add Student</h2>
      <form ref={formRef} onSubmit={handleSubmit} className="mt-4">
        <fieldset disabled={saving} className="space-y-3">
          <label className="block space-y-1 text-sm font-medium">
            <span>Full name</span>
            <input name="name" type="text" autoComplete="off" className={inputClass} required />
          </label>
          <label className="block space-y-1 text-sm font-medium">
            <span>Email address</span>
            <input name="email" type="email" autoComplete="off" className={inputClass} required />
          </label>
          <label className="block space-y-1 text-sm font-medium">
            <span>Password</span>
            <input name="password" type="password" autoComplete="new-password" minLength={6} className={inputClass} required />
          </label>
          <label className="block space-y-1 text-sm font-medium">
            <span>Confirm password</span>
            <input name="confirmPassword" type="password" autoComplete="new-password" minLength={6} className={inputClass} required />
          </label>
        </fieldset>
        {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            disabled={saving}
            className="cursor-pointer rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="cursor-pointer rounded-lg bg-[#3475d9] px-4 py-2 text-sm font-semibold text-white hover:bg-[#236ddb] disabled:opacity-60"
          >
            {saving ? "Creating…" : "Create Student"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
