import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  HiOutlineClipboardList,
  HiOutlineFilter,
  HiOutlineSearch,
} from 'react-icons/hi';
import DashboardLayout from '../components/DashboardLayout';
import ActiveTestGrid from '../components/ActiveTestGrid';
import useActiveTests from '../hooks/useActiveTests';

const subjectKey = (name) => name.trim().toLowerCase();

function StartTestPage() {
  const { tests, loading, error } = useActiveTests();
  const [searchTerm, setSearchTerm] = useState('');
  const [searchParams, setSearchParams] = useSearchParams();
  const subjectFilter = searchParams.get('subject')?.trim() ?? '';
  const selectedSubjectKey = subjectKey(subjectFilter);
  const normalizedSearch = searchTerm.toLowerCase().trim();

  const subjects = new Map();
  for (const { subject } of tests) {
    if (subject?.trim()) subjects.set(subjectKey(subject), subject.trim());
  }
  if (subjectFilter) subjects.set(selectedSubjectKey, subjectFilter);

  const subjectTests = selectedSubjectKey
    ? tests.filter(({ subject }) => subjectKey(subject ?? '') === selectedSubjectKey)
    : tests;
  const filteredTests = subjectTests.filter(({ name }) => name.toLowerCase().includes(normalizedSearch));

  const handleSubjectChange = (event) => {
    const subject = subjects.get(event.target.value);
    const nextParams = new URLSearchParams(searchParams);
    if (subject) nextParams.set('subject', subject);
    else nextParams.delete('subject');
    setSearchParams(nextParams);
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-20">
          <div className="text-gray-600 text-lg lg:text-xl">Loading tests...</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-2 md:mb-6 lg:mb-8 flex flex-col md:flex-row justify-between">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-800">Available Tests</h1>
          <p className="text-gray-500 mt-1 text-sm lg:text-base">
            {subjectFilter ? `Practice tests for ${subjectFilter}` : 'Choose a test to begin your practice session'}
          </p>
        </div>

        {!error && (tests.length > 0 || subjectFilter) && (
          <div className="px-0 md:px-4 lg:px-5 py-4 mb-2 md:mb-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 lg:gap-4">
              <div className="relative">
                <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />
                <input
                  type="text"
                  aria-label="Search tests by name"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search tests by name"
                  className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg text-sm lg:text-base focus:outline-none focus:ring-2 focus:ring-[#3475d9]/30 focus:border-[#3475d9]"
                />
              </div>

              <div className="relative">
                <HiOutlineFilter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg pointer-events-none" />
                <select
                  aria-label="Filter by subject"
                  value={selectedSubjectKey}
                  onChange={handleSubjectChange}
                  className="w-full pl-10 pr-8 py-2.5 border border-gray-300 rounded-lg text-sm lg:text-base bg-white focus:outline-none focus:ring-2 focus:ring-[#3475d9]/30 focus:border-[#3475d9] appearance-none"
                >
                  <option value="">All Subjects</option>
                  {[...subjects].map(([key, subject]) => (
                    <option key={key} value={key}>
                      {subject}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {error ? (
        <p className="py-4 text-gray-600">Tests are unavailable.</p>
      ) : subjectTests.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 lg:p-12 text-center">
          <HiOutlineClipboardList className="text-5xl lg:text-6xl text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl lg:text-2xl font-bold text-gray-700 mb-2">No Tests Available</h2>
          <p className="text-gray-500 text-sm lg:text-base">
            {subjectFilter
              ? `There are no active tests for ${subjectFilter} yet.`
              : 'Please check back later for new practice tests.'}
          </p>
        </div>
      ) : filteredTests.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 lg:p-12 text-center">
          <HiOutlineSearch className="text-5xl lg:text-6xl text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl lg:text-2xl font-bold text-gray-700 mb-2">No Matching Tests</h2>
          <p className="text-gray-500 text-sm lg:text-base">
            Try a different search term or subject filter.
          </p>
        </div>
      ) : (
        <ActiveTestGrid tests={filteredTests} />
      )}
    </DashboardLayout>
  );
}

export default StartTestPage;
