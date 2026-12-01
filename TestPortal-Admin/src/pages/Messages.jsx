import { useEffect, useRef, useState } from "react";
import { Eye, Reply, RotateCw } from "lucide-react";
import { useAdminAuth } from "../context/AdminAuthContext";

const panelClass = "rounded-xl border border-gray-200 bg-white shadow-sm";
const buttonClass = "inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50 disabled:opacity-50 enabled:cursor-pointer";
const formatDate = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });
const fallbackError = "Unable to load messages.";

function replyLink({ email, subject }) {
  const recipient = encodeURIComponent(email).replace("%40", "@");
  return `mailto:${recipient}?subject=${encodeURIComponent(`Re: ${subject}`)}`;
}

export default function Messages() {
  const { token } = useAdminAuth();
  const [page, setPage] = useState(1);
  const [request, setRequest] = useState(0);
  const [response, setResponse] = useState(null);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const messageDialog = useRef(null);

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();

    async function loadMessages() {
      try {
        const result = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/messages?page=${page}`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });
        const data = await result.json().catch(() => null);
        if (controller.signal.aborted) return;
        if (!result.ok || !data?.success) {
          setResponse({ token, page, request, error: data?.message || fallbackError });
          return;
        }
        setResponse({ token, page, request, messages: data.messages, hasNext: data.hasNext });
      } catch {
        if (!controller.signal.aborted) setResponse({ token, page, request, error: fallbackError });
      }
    }

    loadMessages();
    return () => controller.abort();
  }, [page, request, token]);

  const current = response && response.token === token && response.page === page && response.request === request ? response : null;
  const refresh = () => setRequest((previous) => previous + 1);
  const showMessage = (message) => {
    setSelectedMessage(message);
    messageDialog.current.showModal();
  };

  return (
    <main className="mx-auto max-w-7xl px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
      <header className="mb-4 flex flex-wrap items-start justify-between gap-3 sm:mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Messages</h1>
          <p className="mt-1 text-sm text-gray-600">Submissions from the website contact form.</p>
        </div>
        <button type="button" className={buttonClass} onClick={refresh} disabled={!current}>
          <RotateCw aria-hidden="true" className="size-4" />
          Refresh
        </button>
      </header>

      {!current ? (
        <p role="status" className={`${panelClass} p-4 text-sm text-gray-600`}>Loading messages…</p>
      ) : current.error ? (
        <p role="alert" className={`${panelClass} p-4 text-sm text-red-700`}>{current.error}</p>
      ) : current.messages.length === 0 ? (
        <p className={`${panelClass} p-4 text-sm text-gray-600`}>
          {page === 1 ? "No contact messages yet." : "No messages on this page."}
        </p>
      ) : (
        <div className={`${panelClass} overflow-x-auto`} tabIndex={0} role="region" aria-label="Contact messages">
          <table className="w-full min-w-xl text-left text-sm text-gray-600">
            <caption className="sr-only">Website contact submissions</caption>
            <thead className="border-b border-gray-200 bg-gray-50 text-gray-700">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold sm:px-5">Sender</th>
                <th scope="col" className="px-4 py-3 font-semibold sm:px-5">Subject</th>
                <th scope="col" className="px-4 py-3 font-semibold sm:px-5">Received</th>
                <th scope="col" className="px-4 py-3 text-right font-semibold sm:px-5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {current.messages.map((entry) => (
                <tr key={entry._id} className="hover:bg-gray-50">
                  <th scope="row" className="px-4 py-3 font-normal wrap-anywhere sm:px-5">
                    <span className="block font-semibold text-gray-800">{entry.name}</span>
                    <span className="mt-0.5 block">{entry.email}</span>
                  </th>
                  <td className="px-4 py-3 sm:px-5">{entry.subject}</td>
                  <td className="px-4 py-3 whitespace-nowrap sm:px-5">
                    <time dateTime={entry.createdAt}>{formatDate.format(new Date(entry.createdAt))}</time>
                  </td>
                  <td className="px-4 py-3 text-right sm:px-5">
                    <button
                      type="button"
                      aria-haspopup="dialog"
                      onClick={() => showMessage(entry)}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 font-semibold whitespace-nowrap text-blue-600 hover:bg-blue-100 focus-visible:outline-2"
                    >
                      <Eye aria-hidden="true" className="size-4 shrink-0" />
                      Show message
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(page > 1 || current?.hasNext) && (
        <nav aria-label="Message pages" className="mt-4 flex flex-wrap items-center justify-end gap-3">
          <button type="button" className={buttonClass} disabled={!current || page === 1} onClick={() => setPage((previous) => previous - 1)}>
            Previous
          </button>
          <span className="text-sm text-gray-700">Page {page}</span>
          <button type="button" className={buttonClass} disabled={!current?.hasNext} onClick={() => setPage((previous) => previous + 1)}>
            Next
          </button>
        </nav>
      )}

      <dialog
        ref={messageDialog}
        aria-labelledby="contact-message-title"
        onClose={() => setSelectedMessage(null)}
        className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-xl border border-gray-200 bg-white text-gray-800 shadow-xl backdrop:bg-black/50"
      >
        <header className="sticky top-0 flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 bg-white px-4 py-3 sm:px-6">
          <h2 id="contact-message-title" className="text-lg font-bold">Message details</h2>
          <div className="flex items-center gap-2">
            <form method="dialog">
              <button type="submit" className={buttonClass}>Close</button>
            </form>
            {selectedMessage && (
              <a
                href={replyLink(selectedMessage)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#3475d9] px-3 py-2 text-sm font-semibold text-white hover:bg-[#236ddb] focus-visible:outline-2"
              >
                <Reply aria-hidden="true" className="size-4" />
                Reply
              </a>
            )}
          </div>
        </header>
        {selectedMessage && (
          <div className="space-y-5 px-4 py-4 sm:px-6">
            <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
              <div className="min-w-0">
                <dt className="font-medium text-gray-600">Sender</dt>
                <dd className="mt-1 wrap-anywhere">{selectedMessage.name}</dd>
              </div>
              <div className="min-w-0">
                <dt className="font-medium text-gray-600">Email</dt>
                <dd className="mt-1 wrap-anywhere">{selectedMessage.email}</dd>
              </div>
              <div>
                <dt className="font-medium text-gray-600">Subject</dt>
                <dd className="mt-1">{selectedMessage.subject}</dd>
              </div>
              <div>
                <dt className="font-medium text-gray-600">Received</dt>
                <dd className="mt-1">
                  <time dateTime={selectedMessage.createdAt}>{formatDate.format(new Date(selectedMessage.createdAt))}</time>
                </dd>
              </div>
            </dl>
            <div className="border-t border-gray-200 pt-4">
              <h3 className="text-sm font-semibold">Message</h3>
              <p className="mt-2 wrap-anywhere whitespace-pre-wrap text-sm leading-relaxed">{selectedMessage.message}</p>
            </div>
          </div>
        )}
      </dialog>
    </main>
  );
}
