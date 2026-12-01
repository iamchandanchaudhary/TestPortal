import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate, Link } from "react-router-dom";
import { useAdminAuth } from "../context/AdminAuthContext";
import useSubjects from "../hooks/useSubjects";
import TestVisibilityFields from "../components/TestVisibilityFields";
import { FaPlus, FaCheck, FaUpload, FaDownload } from "react-icons/fa";
import exampleQuizUrl from "../assets/example_quiz/Example-Test.json?url&no-inline";
import { normalizeQuiz } from "../utils/quizImport";

const durationSuggestions = [10, 20, 30, 60];
const questionSuggestions = [10, 30, 50, 100];
const questionsPerPage = 100;
const emptyQuestion = { questionText: "", options: ["", "", "", ""], correctAnswer: null };
const isPositiveInteger = (value) => Number.isSafeInteger(value) && value > 0;

const NumberSuggestions = ({ values, unit, onSelect }) => (
  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
    {values.map((value) => (
      <button
        key={value}
        type="button"
        onClick={() => onSelect(String(value))}
        className="cursor-pointer rounded-md border border-blue-200 bg-blue-50 px-2 py-1 text-[#01275f] hover:bg-blue-100"
      >
        {value} {unit}
      </button>
    ))}
  </div>
);

const AddTestPage = () => {
  const { token } = useAdminAuth();
  const navigate = useNavigate();
  const { subjects, loading: subjectsLoading, error: subjectsError, reload: reloadSubjects } = useSubjects(token);

  const [testName, setTestName] = useState("");
  const [subjectName, setSubjectName] = useState("");
  const [assignedStudents, setAssignedStudents] = useState(null);
  const [duration, setDuration] = useState("");
  const [numberOfQuestions, setNumberOfQuestions] = useState("");
  const [questions, setQuestions] = useState({});
  const [importedQuestionCount, setImportedQuestionCount] = useState(0);
  const [questionPage, setQuestionPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const quizInput = useRef(null);

  const subject = subjects.find(({ name }) => name.toLowerCase() === subjectName.toLowerCase())?.name ?? "";
  const durationMinutes = Number(duration);
  const questionCount = Number(numberOfQuestions);
  const displayedQuestionCount = isPositiveInteger(questionCount) ? questionCount : importedQuestionCount;
  const firstQuestion = questionPage * questionsPerPage;
  const visibleQuestionCount = Math.min(questionsPerPage, displayedQuestionCount - firstQuestion);

  const handleNumberOfQuestionsChange = (value) => {
    setNumberOfQuestions(value);
    setQuestionPage(0);
  };

  const handleQuizUpload = async (event) => {
    const [file] = event.target.files;
    event.target.value = "";
    if (!file) return;

    setImporting(true);
    try {
      const contents = (await file.text()).replace(/^\uFEFF/, "");
      const quiz = normalizeQuiz(JSON.parse(contents));
      if (!quiz) {
        toast("Choose a quiz JSON file.");
        return;
      }

      setTestName(quiz.name);
      setSubjectName(quiz.subject);
      setDuration(quiz.duration === null ? "" : String(quiz.duration));
      handleNumberOfQuestionsChange(quiz.numberOfQuestions === null ? "" : String(quiz.numberOfQuestions));
      setQuestions({ ...quiz.questions });
      setImportedQuestionCount(quiz.questions.length);
      toast.success("Quiz loaded into the form.");
    } catch {
      toast("Could not read the quiz. Choose a valid JSON file.");
    } finally {
      setImporting(false);
    }
  };

  const updateQuestion = (index, update) => {
    setQuestions((previous) => ({
      ...previous,
      [index]: update(previous[index] ?? emptyQuestion),
    }));
  };

  const handleOptionChange = (questionIndex, optionIndex, value) => {
    updateQuestion(questionIndex, (question) => ({
      ...question,
      options: question.options.map((option, index) => index === optionIndex ? value : option),
    }));
  };

  const validateForm = () => {
    if (!testName.trim()) {
      toast.error("Test name is required");
      return false;
    }
    if (!subject) {
      toast.error("Select a saved subject.");
      return false;
    }
    if (assignedStudents?.length === 0) {
      toast.error("Select at least one registered student.");
      return false;
    }
    if (!isPositiveInteger(durationMinutes)) {
      toast.error("Enter the duration as a positive whole number of minutes.");
      return false;
    }
    if (!isPositiveInteger(questionCount)) {
      toast.error("Enter a positive whole number of questions.");
      return false;
    }

    for (let i = 0; i < questionCount; i++) {
      const q = questions[i] ?? emptyQuestion;
      if (!q.questionText.trim()) {
        setQuestionPage(Math.floor(i / questionsPerPage));
        toast.error(`Question ${i + 1}: Question text is required`);
        return false;
      }
      for (let j = 0; j < q.options.length; j++) {
        if (!q.options[j].trim()) {
          setQuestionPage(Math.floor(i / questionsPerPage));
          toast.error(`Question ${i + 1}: Option ${j + 1} is required`);
          return false;
        }
      }
      if (q.correctAnswer === null) {
        setQuestionPage(Math.floor(i / questionsPerPage));
        toast.error(`Question ${i + 1}: Please select the correct answer`);
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading || importing || !validateForm()) return;

    setLoading(true);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/api/tests/create`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: testName,
            subject: subject,
            assignedStudents,
            duration: durationMinutes,
            numberOfQuestions: questionCount,
            questions: Array.from({ length: questionCount }, (_, index) => questions[index]),
          }),
        }
      );

      const data = await response.json();

      if (data.success) {
        toast.success("Test created successfully!");
        navigate("/test-list");
      } else {
        toast.error(data.message || "Failed to create test");
      }
    } catch (error) {
      console.error("Create test error:", error);
      toast.error("Connection error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="max-w-7xl px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3 sm:mb-6">
        <div>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">Add <span className="bg-linear-to-r from-[#01275f] to-[#3476d9] bg-clip-text text-transparent">New Test</span></h2>
          <p className="text-gray-500 text-xs sm:text-sm mt-1">Create a new test with questions for students</p>
        </div>
        <div className="flex flex-wrap items-start mt-1 gap-2">
          <div className="flex flex-col items-center">
            <a
              href={exampleQuizUrl}
              download="Example-Test.json"
              className="flex items-center gap-2 rounded-lg border border-blue-200 bg-white px-4 py-2.5 text-sm font-medium text-[#01275f] transition hover:bg-blue-50"
            >
              <FaDownload aria-hidden="true" />
              <span>
                <span className="block">Example Quiz</span>
              </span>
            </a>
            <span className="block text-[10px] mt-1">Download Example Quiz File</span>
          </div>
          <input ref={quizInput} type="file" accept=".json,application/json" onChange={handleQuizUpload} hidden />
          <button
            type="button"
            onClick={() => quizInput.current.click()}
            disabled={loading || importing}
            className="flex cursor-pointer items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-medium text-[#01275f] transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FaUpload aria-hidden="true" />
            {importing ? "Loading quiz…" : "Upload Quiz"}
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Test Configuration */}
        <div className="bg-white border border-gray-200 rounded-xl p-4 sm:p-6 mb-4 sm:mb-6 shadow-sm">
          <h2 className="text-base sm:text-lg font-bold text-gray-800 mb-4 sm:mb-6">Test Configuration</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <div>
              <label className="block text-gray-700 text-xs sm:text-sm font-medium mb-1.5 sm:mb-2">
                Test Name
              </label>
              <input
                type="text"
                value={testName}
                onChange={(e) => setTestName(e.target.value)}
                className="w-full bg-white text-gray-800 px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg border border-gray-300 focus:border-[#3475d9] focus:ring-2 focus:ring-blue-100 outline-none transition text-sm"
                placeholder="e.g., Mock Test 1"
              />
            </div>

            <div>
              <label htmlFor="test-subject" className="block text-gray-700 text-xs sm:text-sm font-medium mb-1.5 sm:mb-2">
                Subject
              </label>
              <select
                id="test-subject"
                value={subject}
                required
                disabled={subjectsLoading || Boolean(subjectsError) || subjects.length === 0}
                onChange={(e) => setSubjectName(e.target.value)}
                className="w-full bg-white text-gray-800 px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg border border-gray-300 focus:border-[#3475d9] focus:ring-2 focus:ring-blue-100 outline-none transition text-sm disabled:opacity-60"
              >
                <option value="">{subjectsLoading ? "Loading subjects…" : "Select Subject"}</option>
                {subjects.map(({ _id, name }) => (
                  <option key={_id} value={name}>
                    {name}
                  </option>
                ))}
              </select>
              {subjectsError && (
                <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                  <p className="text-gray-600">Subjects are unavailable.</p>
                  <button type="button" onClick={reloadSubjects} className="cursor-pointer font-medium text-blue-600 underline">Retry</button>
                </div>
              )}
              {!subjectsLoading && !subjectsError && subjects.length === 0 && (
                <p className="mt-2 text-sm text-gray-500">
                  <Link to="/subjects" className="font-medium text-blue-600 underline">Add a subject</Link> to create a test.
                </p>
              )}
            </div>

            <div>
              <label htmlFor="test-duration" className="block text-gray-700 text-xs sm:text-sm font-medium mb-1.5 sm:mb-2">
                Duration (minutes)
              </label>
              <input
                id="test-duration"
                type="number"
                min={1}
                step={1}
                required
                placeholder="Enter minutes"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full bg-white text-gray-800 px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg border border-gray-300 focus:border-[#3475d9] focus:ring-2 focus:ring-blue-100 outline-none transition text-sm"
              />
              <NumberSuggestions values={durationSuggestions} unit="min" onSelect={setDuration} />
            </div>

            <div>
              <label htmlFor="test-question-count" className="block text-gray-700 text-xs sm:text-sm font-medium mb-1.5 sm:mb-2">
                Number of Questions
              </label>
              <input
                id="test-question-count"
                type="number"
                min={1}
                step={1}
                required
                placeholder="Enter question count"
                value={numberOfQuestions}
                onChange={(e) => handleNumberOfQuestionsChange(e.target.value)}
                className="w-full bg-white text-gray-800 px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg border border-gray-300 focus:border-[#3475d9] focus:ring-2 focus:ring-blue-100 outline-none transition text-sm"
              />
              <NumberSuggestions values={questionSuggestions} unit="Q" onSelect={handleNumberOfQuestionsChange} />
            </div>
          </div>
          <div className="mt-4 sm:mt-6">
            <TestVisibilityFields value={assignedStudents} onChange={setAssignedStudents} disabled={loading} />
          </div>
        </div>

        {/* Questions */}
        {visibleQuestionCount > 0 && (
          <div className="space-y-4 sm:space-y-6">
            <h2 className="text-base sm:text-lg font-bold text-gray-800">
              Questions ({displayedQuestionCount})
            </h2>

            {Array.from({ length: visibleQuestionCount }, (_, index) => {
              const qIndex = firstQuestion + index;
              const question = questions[qIndex] ?? emptyQuestion;
              return (
                <div
                  key={qIndex}
                  className="bg-white border border-gray-200 rounded-xl p-4 sm:p-6 shadow-sm"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3 sm:mb-4 gap-2">
                    <h3 className="text-base sm:text-lg font-semibold text-gray-800">
                      Question {qIndex + 1}
                    </h3>
                    {question.correctAnswer !== null && (
                      <span className="bg-green-50 text-green-600 px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm flex items-center gap-1 border border-green-200 w-fit">
                        <FaCheck className="text-xs" />
                        Answer Selected
                      </span>
                    )}
                  </div>

                  <div className="mb-3 sm:mb-4">
                    <label className="block text-gray-700 text-xs sm:text-sm font-medium mb-1.5 sm:mb-2">
                      Question Text
                    </label>
                    <textarea
                      value={question.questionText}
                      onChange={(e) => {
                        const questionText = e.target.value;
                        updateQuestion(qIndex, (draft) => ({ ...draft, questionText }));
                      }}
                      className="w-full bg-white text-gray-800 px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg border border-gray-300 focus:border-[#3475d9] focus:ring-2 focus:ring-blue-100 outline-none transition resize-none text-sm"
                      rows={2}
                      placeholder="Enter your question here..."
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    {question.options.map((option, oIndex) => (
                      <div key={oIndex} className="flex items-center gap-2 sm:gap-3">
                        <button
                          type="button"
                          onClick={() => updateQuestion(qIndex, (draft) => ({ ...draft, correctAnswer: oIndex }))}
                          className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-bold transition text-sm shrink-0 ${question.correctAnswer === oIndex
                            ? "bg-green-600 text-white"
                            : "bg-gray-100 text-gray-500 hover:bg-gray-200 border border-gray-300"
                            }`}
                        >
                          {String.fromCharCode(65 + oIndex)}
                        </button>
                        <input
                          type="text"
                          value={option}
                          onChange={(e) =>
                            handleOptionChange(qIndex, oIndex, e.target.value)
                          }
                          className="flex-1 bg-white text-gray-800 px-3 sm:px-4 py-2 rounded-lg border border-gray-300 focus:border-[#3475d9] focus:ring-2 focus:ring-blue-100 outline-none transition text-sm min-w-0"
                          placeholder={`Option ${String.fromCharCode(65 + oIndex)}`}
                        />
                      </div>
                    ))}
                  </div>

                  <p className="text-gray-500 text-xs sm:text-sm mt-3 sm:mt-4">
                    Click on A, B, C, or D to mark the correct answer
                  </p>
                </div>
              );
            })}

            {displayedQuestionCount > questionsPerPage && (
              <div className="flex flex-wrap items-center justify-end gap-3 text-sm">
                <span className="text-gray-600">
                  Questions {firstQuestion + 1}–{firstQuestion + visibleQuestionCount} of {displayedQuestionCount}
                </span>
                <button
                  type="button"
                  disabled={questionPage === 0}
                  onClick={() => setQuestionPage(questionPage - 1)}
                  className="cursor-pointer rounded-md border border-gray-300 bg-white px-3 py-2 text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={firstQuestion + visibleQuestionCount === displayedQuestionCount}
                  onClick={() => setQuestionPage(questionPage + 1)}
                  className="cursor-pointer rounded-md border border-gray-300 bg-white px-3 py-2 text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            )}

            {/* Submit Button */}
            <div className="flex flex-col sm:flex-row justify-end gap-3 sm:gap-4 pt-2 sm:pt-4">
              <Link
                to="/dashboard"
                className="px-4 sm:px-6 py-2.5 sm:py-3 bg-white text-gray-700 rounded-lg hover:bg-gray-50 transition border border-gray-300 text-center text-sm"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={loading || importing || subjectsLoading || Boolean(subjectsError) || subjects.length === 0}
                className="cursor-pointer px-6 sm:px-8 py-2.5 sm:py-3 bg-linear-to-r from-[#01275f] to-[#3476d9] text-white rounded-lg hover:bg-[#236ddb] disabled:bg-blue-300 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm hover:shadow-lg transition-all duration-200"
              >
                {loading ? (
                  "Creating..."
                ) : (
                  <>
                    <FaPlus />
                    Create Test
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </form>
    </main>
  );
};

export default AddTestPage;
