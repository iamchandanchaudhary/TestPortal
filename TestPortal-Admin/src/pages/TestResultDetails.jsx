import { ArrowLeft } from "lucide-react";
import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import useTestResults from "../hooks/useTestResults";

const submittedDate = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" });

function QuestionReview({ question }) {
  const { questionIndex, questionText, options, correctAnswer, userAnswer, isCorrect } = question;
  const status = userAnswer === null ? "Unanswered" : isCorrect ? "Correct" : "Incorrect";
  const statusStyle = {
    Unanswered: "bg-gray-100 text-gray-700",
    Correct: "bg-green-50 text-green-700",
    Incorrect: "bg-red-50 text-red-700",
  }[status];

  return (
    <li className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="min-w-0 flex-1 basis-48 text-base leading-relaxed font-semibold wrap-break-word whitespace-pre-wrap text-gray-800">
          {questionIndex + 1}. {questionText || "Question text unavailable"}
        </h3>
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyle}`}>{status}</span>
      </div>
      {options.length > 0 && (
        <ol className="mt-3 grid gap-2">
          {options.map((option, index) => {
            const selected = index === userAnswer;
            const correct = index === correctAnswer;
            const optionStyle = correct
              ? "border-green-200 bg-green-50"
              : selected ? "border-red-200 bg-red-50" : "border-gray-200 bg-gray-50";

            return (
              <li key={index} className={`flex flex-wrap items-start gap-x-2 gap-y-1 rounded-lg border px-3 py-2 text-sm ${optionStyle}`}>
                <span className="font-semibold text-gray-600">{String.fromCharCode(65 + index)}.</span>
                <span className="min-w-0 flex-1 basis-32 wrap-break-word whitespace-pre-wrap text-gray-800">{option}</span>
                {selected && <span className="font-semibold text-blue-600">Student answer</span>}
                {correct && <span className="font-semibold text-green-700">Correct answer</span>}
              </li>
            );
          })}
        </ol>
      )}
      {userAnswer !== null && options[userAnswer] === undefined && (
        <p className="mt-3 text-sm text-gray-600">Saved student choice is option {userAnswer + 1}.</p>
      )}
    </li>
  );
}

export default function TestResultDetails() {
  const { attemptId } = useParams();
  const { data: result, error, loading, retry } = useTestResults(attemptId);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [attemptId]);

  return (
    <main className="mx-auto max-w-7xl px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
      <Link to="/test-results" className="mb-4 inline-flex items-center gap-2 rounded text-sm font-semibold text-blue-600 hover:underline">
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to test results
      </Link>

      <h1 className="text-3xl font-bold wrap-break-word text-gray-800">{result?.testName || "Attempt Details"}</h1>
      {loading && <p role="status" className="mt-4 text-sm text-gray-600">Loading attempt details…</p>}
      {error && (
        <div className="mt-4 rounded-xl border border-gray-200 bg-white p-5 text-sm">
          <p role="alert" className="text-red-600">{error}</p>
          {retry && <button type="button" onClick={retry} className="mt-3 cursor-pointer font-semibold text-blue-600 underline">Try again</button>}
        </div>
      )}

      {result && (
        <>
          <p className="mt-2 text-sm text-gray-600">{result.subject || "Unknown subject"}</p>
          <dl aria-label="Attempt summary" className="mt-5 grid grid-cols-2 gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:grid-cols-4 sm:p-5 lg:grid-cols-5">
            <div className="col-span-2 min-w-0 wrap-break-word">
              <dt className="text-sm text-gray-600">Student</dt>
              <dd className="mt-1 font-semibold text-gray-800">{result.user?.name || "Student unavailable"}</dd>
              {result.user?.email && <dd className="text-sm text-gray-600">{result.user.email}</dd>}
            </div>
            {[
              ["Submitted", <time dateTime={result.createdAt}>{submittedDate.format(new Date(result.createdAt))}</time>],
              ["Time taken", `${Math.floor(result.timeTaken / 60)}m ${result.timeTaken % 60}s`],
              ["Score", `${result.score}%`],
              ["Questions", result.totalQuestions],
              ["Correct", result.correct],
              ["Incorrect", result.wrong],
              ["Unanswered", result.unanswered],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm text-gray-600">{label}</dt>
                <dd className="mt-1 font-semibold text-gray-800">{value}</dd>
              </div>
            ))}
          </dl>

          <section aria-labelledby="question-review-heading" className="mt-7">
            <h2 id="question-review-heading" className="mb-3 text-xl font-bold text-gray-800">Questions and answers</h2>
            {result.questionSource === "unavailable" && (
              <p className="mb-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700">
                The original question text and answer key are unavailable. Saved student choices and grading are shown below.
              </p>
            )}
            {result.questionSource === "current" && result.testUpdatedAfterSubmission && (
              <p className="mb-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700">
                The test was updated after submission. The question text, choices, and answer key below come from the current test. Student choices are matched by option position, and grading reflects the saved attempt.
              </p>
            )}
            <ol className="space-y-3">
              {result.questions.map((question) => <QuestionReview key={question.questionIndex} question={question} />)}
            </ol>
          </section>
        </>
      )}
    </main>
  );
}
