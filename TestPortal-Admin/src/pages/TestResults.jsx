import { useState } from "react";
import { Eye, Search, Trophy } from "lucide-react";
import { Link } from "react-router-dom";
import useTestResults from "../hooks/useTestResults";

const submittedDate = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" });

export default function TestResults() {
  const [search, setSearch] = useState("");
  const { data: results = [], error, loading, retry } = useTestResults();
  const query = search.trim().toLowerCase();
  const filtered = results.filter(({ user, testName, subject }) =>
    [user?.name, user?.email, testName, subject].some((value) => value?.toLowerCase().includes(query))
  );

  return (
    <main className="mx-auto max-w-7xl px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
      <header className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Test <span className="bg-linear-to-r from-[#01275f] to-[#3476d9] bg-clip-text text-transparent">Results</span>
          </h1>
          <p className="mt-2 text-sm text-gray-600">Review submitted student attempts and their answers.</p>
        </div>
        <label className="relative block w-full lg:w-72">
          <span className="sr-only">Search by student, test, or subject</span>
          <Search aria-hidden="true" className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search student, test, or subject"
            className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pr-3 pl-9 text-sm text-gray-800 focus-visible:outline-2 focus-visible:outline-blue-600"
          />
        </label>
      </header>

      {loading ? (
        <p role="status" className="rounded-xl border border-gray-200 bg-white p-6 text-center text-sm text-gray-600">Loading test results…</p>
      ) : error ? (
        <div className="rounded-xl border border-gray-200 bg-white p-6 text-center text-sm">
          <p role="alert" className="text-red-600">{error}</p>
          <button type="button" onClick={retry} className="mt-3 cursor-pointer font-semibold text-blue-600 underline">Try again</button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-600">
          <Trophy aria-hidden="true" className="mx-auto mb-3 size-8 text-gray-400" />
          <p>{results.length ? "No attempts match your search." : "No student attempts have been submitted yet."}</p>
          {query && <button type="button" onClick={() => setSearch("")} className="mt-3 cursor-pointer font-semibold text-blue-600 underline">Clear search</button>}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm" tabIndex={0} role="region" aria-label="Test results">
          <table className="w-full min-w-3xl text-left text-sm text-gray-600">
            <caption className="sr-only">Student test attempts</caption>
            <thead className="border-b border-gray-200 bg-gray-50 text-gray-700">
              <tr>
                <th scope="col" className="px-5 py-3 font-semibold">Student</th>
                <th scope="col" className="px-5 py-3 font-semibold">Test</th>
                <th scope="col" className="px-5 py-3 font-semibold">Subject</th>
                <th scope="col" className="px-5 py-3 font-semibold">Score</th>
                <th scope="col" className="px-5 py-3 font-semibold">Submitted</th>
                <th scope="col" className="px-5 py-3 text-center font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filtered.map((result) => (
                <tr key={result._id} className="hover:bg-gray-50">
                  <th scope="row" className="px-5 py-4 font-normal wrap-anywhere">
                    <span className="block font-semibold text-gray-800">{result.user?.name || "Student unavailable"}</span>
                    {result.user?.email && <span className="mt-0.5 block">{result.user.email}</span>}
                  </th>
                  <td className="px-5 py-4 font-medium wrap-anywhere text-gray-800">{result.testName}</td>
                  <td className="px-5 py-4 wrap-anywhere">{result.subject || "Unknown subject"}</td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    <span className="inline-block rounded-full bg-blue-50 px-2.5 py-1 font-semibold text-blue-600">{result.score}%</span>
                    <span className="mt-1 block">{result.correct} / {result.totalQuestions} correct</span>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    <time dateTime={result.createdAt}>{submittedDate.format(new Date(result.createdAt))}</time>
                  </td>
                  <td className="px-5 py-4 text-center">
                    <Link
                      to={`/test-results/${result._id}`}
                      className="inline-flex items-center justify-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 font-semibold whitespace-nowrap text-blue-600 hover:bg-blue-100 focus-visible:outline-2"
                    >
                      <Eye aria-hidden="true" className="size-4 shrink-0" />
                      View details
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
