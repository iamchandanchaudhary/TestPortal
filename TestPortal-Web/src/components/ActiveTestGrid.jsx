import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  HiOutlineAcademicCap,
  HiOutlineClipboardList,
  HiOutlineClock,
  HiOutlineExclamationCircle,
  HiOutlinePlay,
  HiX,
} from 'react-icons/hi';
import { useAuth } from '../context/AuthContext';

function formatDuration(minutes) {
  if (minutes === 60) return '1 Hour';
  return `${minutes} Minutes`;
}

export default function ActiveTestGrid({ tests }) {
  const [selectedTest, setSelectedTest] = useState(null);
  const navigate = useNavigate();
  const { scrollUp } = useAuth();

  const handleConfirm = () => {
    navigate(`/test/${selectedTest._id}`);
    scrollUp();
  };

  const handleCancel = () => setSelectedTest(null);

  return (
    <>
      <div className="grid gap-4 lg:gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {tests.map((test) => (
          <div
            key={test._id}
            className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 lg:p-6 hover:border-blue-300 transition-all duration-200"
          >
            <div className="flex items-center gap-3 mb-3 lg:mb-4">
              <div className="bg-blue-100 p-2 lg:p-3 rounded-lg">
                <HiOutlineAcademicCap className="text-xl lg:text-2xl text-[#3475d9]" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-base lg:text-lg font-bold text-gray-800 truncate">
                  {test.name}
                </h3>
                <p className="text-xs lg:text-sm text-gray-500 truncate mt-0.5">{test.subject}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 lg:gap-4 mb-3 lg:mb-4 text-xs lg:text-sm text-gray-600">
              <div className="flex items-center gap-1">
                <HiOutlineClipboardList className="text-base lg:text-lg text-[#3475d9]" />
                <span>{test.numberOfQuestions} Questions</span>
              </div>
              <div className="flex items-center gap-1">
                <HiOutlineClock className="text-base lg:text-lg text-[#3475d9]" />
                <span>{formatDuration(test.duration)}</span>
              </div>
              {test.attempted && (
                <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-800">
                  Attempted
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => setSelectedTest(test)}
              className="w-full flex items-center justify-center gap-2 bg-linear-to-r from-[#01275f] to-[#3476d9] text-white font-semibold px-4 py-2.5 lg:py-3 rounded-lg transition-colors duration-200 cursor-pointer text-sm lg:text-base"
            >
              <HiOutlinePlay className="text-lg" />
              Start Quiz
            </button>
          </div>
        ))}
      </div>

      {/* Confirmation Modal */}
      {selectedTest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-start-test-title"
            className="bg-white rounded-lg shadow-2xl w-full max-w-md max-h-full overflow-y-auto"
          >
            {/* Modal Header */}
            <div className="bg-linear-to-r from-[#01275f] to-[#3476d9] px-4 lg:px-6 py-3 lg:py-4 flex items-center justify-between">
              <h3 id="confirm-start-test-title" className="text-base lg:text-lg font-bold text-white">Confirm Start Quiz</h3>
              <button
                type="button"
                aria-label="Close"
                onClick={handleCancel}
                className="text-white/80 hover:text-white transition-colors cursor-pointer"
              >
                <HiX className="text-xl" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="px-4 lg:px-6 py-4 lg:py-6">
              <div className="mb-4">
                <h4 className="text-lg lg:text-xl font-bold text-gray-800">{selectedTest.name}</h4>
                <p className="text-xs lg:text-sm text-gray-500 mt-1">Subject: {selectedTest.subject}</p>
                <div className="flex items-center gap-4 mt-2 text-xs lg:text-sm text-gray-600">
                  <span>{selectedTest.numberOfQuestions} Questions</span>
                  <span>{formatDuration(selectedTest.duration)}</span>
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 lg:p-4 mb-4">
                <h5 className="font-semibold text-amber-800 flex items-center gap-2 mb-2 text-sm">
                  <HiOutlineExclamationCircle className="text-lg" />
                  Instructions
                </h5>
                <ul className="text-xs lg:text-sm text-amber-700 space-y-1">
                  <li>• Each question carries equal marks.</li>
                  <li>• No negative marking in this test.</li>
                  <li>• Test auto-submits when timer expires.</li>
                  <li>• You can navigate between questions.</li>
                  <li>• Do not refresh the page during test.</li>
                </ul>
              </div>

              <div className="flex items-start gap-3 text-xs lg:text-sm text-gray-600">
                <HiOutlineExclamationCircle className="text-lg lg:text-xl text-amber-500 shrink-0 mt-0.5" />
                <p>
                  The timer ({formatDuration(selectedTest.duration)}) will begin immediately.
                  You cannot pause once started.
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-4 lg:px-6 py-3 lg:py-4 bg-gray-50 flex items-center justify-end gap-3">
              <button
                onClick={handleCancel}
                className="px-4 lg:px-5 py-2 lg:py-2.5 rounded-md border border-gray-300 text-gray-700 font-medium hover:bg-gray-100 transition-colors cursor-pointer text-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirm}
                className="px-4 lg:px-5 py-2 lg:py-2.5 rounded-md bg-linear-to-r from-[#01275f] to-[#3476d9] text-white font-medium transition-colors flex items-center gap-2 cursor-pointer text-sm"
              >
                <HiOutlinePlay className="text-lg" />
                Yes, Start Quiz
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
