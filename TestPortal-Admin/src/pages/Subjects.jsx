import { useEffect, useRef, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import {
  Atom, BookOpen, Briefcase, Calculator, FlaskConical, Globe, ImagePlus,
  Landmark, Leaf, Monitor, Palette, Pencil, Plus, Trash2,
} from "lucide-react";
import { useAdminAuth } from "../context/AdminAuthContext";
import useSubjects from "../hooks/useSubjects";

const suggestedLogos = [
  { id: "book", label: "Book", Icon: BookOpen },
  { id: "math", label: "Math", Icon: Calculator },
  { id: "physics", label: "Physics", Icon: Atom },
  { id: "chemistry", label: "Chemistry", Icon: FlaskConical },
  { id: "biology", label: "Biology", Icon: Leaf },
  { id: "computing", label: "Computing", Icon: Monitor },
  { id: "geography", label: "Geography", Icon: Globe },
  { id: "history", label: "History", Icon: Landmark },
  { id: "art", label: "Art", Icon: Palette },
  { id: "business", label: "Business", Icon: Briefcase },
];

const blankSubject = { name: "", about: "", logo: null };
const imageTypes = ["image/png", "image/jpeg", "image/webp"];
const editorToasterId = "subject-editor";
const fieldClass = "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none focus:border-[#3475d9] focus:ring-2 focus:ring-blue-100";
const secondaryButton = "cursor-pointer rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50";
const primaryButton = "inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-linear-to-r from-[#01275f] to-[#3476d9] px-5 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50";

function readLogo(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read the logo image."));
    reader.readAsDataURL(file);
  });
}

function SubjectLogo({ logo, file }) {
  const image = useRef(null);
  const preset = suggestedLogos.find(({ id }) => id === logo?.preset);

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    image.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <div className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl border border-blue-200 bg-blue-50 text-blue-600">
      {file || logo?.url ? (
        <img ref={image} src={file ? undefined : logo.url} alt="" className="size-full object-contain" />
      ) : preset ? (
        <preset.Icon size={22} aria-hidden="true" />
      ) : (
        <BookOpen size={22} aria-hidden="true" />
      )}
    </div>
  );
}

export default function SubjectPage() {
  const { token } = useAdminAuth();
  const { subjects, loading, error, reload, saveSubject, deleteSubject } = useSubjects(token);
  const [form, setForm] = useState(blankSubject);
  const [editingId, setEditingId] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const nameInput = useRef(null);
  const editorDialog = useRef(null);
  const deleteDialog = useRef(null);
  const busy = saving || deleting;

  const resetForm = () => {
    setForm(blankSubject);
    setEditingId(null);
    setLogoFile(null);
    toast.removeAll(editorToasterId);
  };

  const openEditor = (subject) => {
    setEditingId(subject?._id ?? null);
    setForm(subject ? { name: subject.name, about: subject.about || "", logo: subject.logo || null } : blankSubject);
    setLogoFile(null);
    editorDialog.current.showModal();
    nameInput.current.focus();
  };

  const selectLogo = (logo) => {
    setForm((current) => ({ ...current, logo }));
    setLogoFile(null);
  };

  const chooseFile = (event) => {
    const [file] = event.target.files;
    event.target.value = "";
    if (!file) return;
    if (!imageTypes.includes(file.type) || !file.size || file.size > 2 * 1024 * 1024) {
      toast.error("Choose a PNG, JPG, or WebP image up to 2 MB.", { toasterId: editorToasterId });
      return;
    }
    setLogoFile(file);
    setForm((current) => ({ ...current, logo: null }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);

    try {
      const logo = logoFile ? { image: await readLogo(logoFile) } : form.logo;
      await saveSubject({
        name: form.name.trim(),
        about: form.about.trim(),
        logo: logo?.url ? undefined : logo,
      }, editingId);
      editorDialog.current?.close();
      toast.success(editingId ? "Subject updated." : "Subject added.");
    } catch (error) {
      toast.error(error.message, { toasterId: editorToasterId });
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);

    try {
      await deleteSubject(deleteTarget._id);
      deleteDialog.current?.close();
      toast.success("Subject deleted.");
    } catch (error) {
      deleteDialog.current?.close();
      toast.error(error.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <main className="max-w-7xl px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">Subjects <span className="bg-linear-to-r from-[#01275f] to-[#3476d9] bg-clip-text text-transparent">List</span></h2>
          <p className="mt-2 text-sm text-gray-500">Manage the subjects available when setting up tests.</p>
        </div>
        <button type="button" disabled={busy || loading} onClick={() => openEditor()} className={primaryButton}>
          <Plus size={16} aria-hidden="true" />
          Add Subject
        </button>
      </header>

      <section aria-labelledby="saved-subjects" className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
        <h2 id="saved-subjects" className="mb-3 text-lg font-bold text-gray-800">Saved Subjects</h2>
        {loading && <p role="status" className="text-sm text-gray-500">Loading subjects…</p>}
        {error && (
          <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
            <p className="text-gray-600">Subjects are unavailable.</p>
            <button type="button" disabled={busy} onClick={reload} className="cursor-pointer font-medium text-blue-600 underline">Retry</button>
          </div>
        )}
        {subjects.length > 0 && (
          <ul className="divide-y divide-gray-200">
            {subjects.map((subject) => (
              <li key={subject._id} className="flex flex-wrap items-start gap-3 py-4 sm:items-center">
                <SubjectLogo logo={subject.logo} />
                <div className="min-w-0 flex-1">
                  <h3 className="wrap-break-word text-sm font-semibold text-gray-800">{subject.name}</h3>
                  {subject.about && <p className="mt-1 wrap-break-word whitespace-pre-line text-sm text-gray-500">{subject.about}</p>}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    aria-label={"Edit " + subject.name}
                    onClick={() => openEditor(subject)}
                    className={secondaryButton + " inline-flex items-center gap-1.5"}
                  >
                    <Pencil size={14} aria-hidden="true" />
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    aria-label={"Delete " + subject.name}
                    onClick={() => {
                      setDeleteTarget(subject);
                      deleteDialog.current.showModal();
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        {!loading && !error && subjects.length === 0 && <p className="text-sm text-gray-500">No subjects yet.</p>}
      </section>

      <dialog
        ref={editorDialog}
        aria-labelledby="subject-editor-title"
        onClose={resetForm}
        onCancel={(event) => { if (saving) event.preventDefault(); }}
        className="m-auto w-[calc(100%-2rem)] max-w-2xl overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl backdrop:bg-black/50"
      >
        <Toaster
          toasterId={editorToasterId}
          position="top-center"
          containerStyle={{ position: "absolute" }}
          toastOptions={{ error: { ariaProps: { role: "alert", "aria-live": "assertive" } } }}
        />
        <form onSubmit={handleSubmit} className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-4 sm:p-6">
          <h2 id="subject-editor-title" className="mb-5 text-xl font-bold text-gray-800">
            {editingId ? "Edit Subject" : "Add Subject"}
          </h2>
          <fieldset disabled={busy} className="min-w-0 space-y-5">
            <div>
              <label htmlFor="subject-name" className="mb-2 block text-sm font-medium text-gray-700">Subject name</label>
              <input
                id="subject-name"
                ref={nameInput}
                required
                maxLength={100}
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="e.g., Physics"
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor="subject-about" className="mb-2 block text-sm font-medium text-gray-700">
                About <span className="font-normal text-gray-500">(optional)</span>
              </label>
              <textarea
                id="subject-about"
                maxLength={500}
                rows={3}
                value={form.about}
                onChange={(event) => setForm({ ...form, about: event.target.value })}
                placeholder="Describe the subject in a few sentences"
                className={fieldClass}
              />
            </div>
            <div>
              <h2 className="mb-2 text-sm font-medium text-gray-700">
                Logo <span className="font-normal text-gray-500">(optional)</span>
              </h2>
              <div className="mb-3 flex flex-wrap items-center gap-3">
                <SubjectLogo logo={form.logo} file={logoFile} />
                <label className={secondaryButton + " inline-flex items-center gap-2 focus-within:ring-2 focus-within:ring-blue-500"}>
                  <ImagePlus size={16} aria-hidden="true" />
                  Upload image
                  <input type="file" accept={imageTypes.join(",")} onChange={chooseFile} className="sr-only" />
                </label>
                {(form.logo || logoFile) && (
                  <button type="button" onClick={() => selectLogo(null)} className="cursor-pointer text-sm font-medium text-red-600 hover:underline">
                    Remove logo
                  </button>
                )}
                <p className="min-w-0 break-all text-xs text-gray-500">{logoFile?.name || "PNG, JPG, or WebP up to 2 MB."}</p>
              </div>
              <div role="group" aria-label="Suggested logos" className="flex flex-wrap gap-2">
                {suggestedLogos.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={form.logo?.preset === preset.id}
                    onClick={() => selectLogo({ preset: preset.id })}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 px-2.5 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 aria-pressed:border-blue-500 aria-pressed:bg-blue-50 aria-pressed:text-blue-600"
                  >
                    <preset.Icon size={16} aria-hidden="true" />
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap justify-end gap-3">
              <button type="button" onClick={() => editorDialog.current.close()} className={secondaryButton}>Cancel</button>
              <button
                type="submit"
                disabled={loading || !form.name.trim()}
                className={primaryButton}
              >
                {editingId ? <Pencil size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
                {saving ? "Saving…" : editingId ? "Save Changes" : "Add Subject"}
              </button>
            </div>
          </fieldset>
        </form>
      </dialog>

      <dialog
        ref={deleteDialog}
        aria-labelledby="delete-subject-title"
        aria-describedby="delete-subject-description"
        onClose={() => setDeleteTarget(null)}
        onCancel={(event) => { if (deleting) event.preventDefault(); }}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-gray-200 bg-white p-6 shadow-xl backdrop:bg-black/50"
      >
        <h2 id="delete-subject-title" className="wrap-break-word text-lg font-bold text-gray-800">Delete {deleteTarget?.name}?</h2>
        <p id="delete-subject-description" className="mt-2 text-sm text-gray-600">This removes the subject from the list for new tests. Existing tests keep their saved subject names.</p>
        <div className="mt-5 flex justify-end gap-3">
          <button type="button" autoFocus disabled={deleting} onClick={() => deleteDialog.current.close()} className={secondaryButton}>Cancel</button>
          <button
            type="button"
            onClick={confirmDelete}
            disabled={deleting}
            className="cursor-pointer rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
          >
            {deleting ? "Deleting…" : "Delete Subject"}
          </button>
        </div>
      </dialog>
    </main>
  );
}
