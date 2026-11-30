import { Link } from 'react-router-dom';
import { FiEdit } from 'react-icons/fi';
import { HiOutlineClipboardList } from 'react-icons/hi';
import { Atom, BookOpen, Briefcase, Calculator, FlaskConical, Globe, Landmark, Leaf, Monitor, Palette } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import useSubjects from '../hooks/useSubjects';
import useTestStats from '../hooks/useTestStats';

const subjectIcons = new Map([
  ['math', Calculator],
  ['physics', Atom],
  ['chemistry', FlaskConical],
  ['biology', Leaf],
  ['computing', Monitor],
  ['geography', Globe],
  ['history', Landmark],
  ['art', Palette],
  ['business', Briefcase],
]);

function Dashboard() {
  const { user, scrollUp } = useAuth();
  const { stats, loading, error } = useTestStats();
  const { subjects, loading: subjectsLoading, error: subjectsError } = useSubjects();

  // Format date to relative time
  const getRelativeTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;
    return date.toLocaleDateString();
  };

  // Recent activity from recent tests
  const recentActivity = stats?.recentTests?.map((test) => ({
    id: test.id,
    title: test.testName,
    score: `${test.score}%`,
    time: getRelativeTime(test.date),
  })) || [];

  return (
    <DashboardLayout>
      {/* Welcome Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 lg:mb-8 gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-800">
            {user?.name ? `Welcome back, ${user.name.split(' ')[0]}!` : 'Welcome to Test Portal!'}
          </h1>
          <p className="text-gray-500 mt-1 text-sm lg:text-base">
            {user ? 'Welcome to Test Portal!' : 'Browse practice tests by subject.'}
          </p>
        </div>
        <Link
          to="/quiz-list"
          onClick={scrollUp}
          className="flex items-center justify-center gap-2 bg-linear-to-r from-[#01275f] to-[#3476d9] text-white font-semibold px-4 lg:px-6 py-2.5 lg:py-3 rounded-lg transition-colors duration-200 text-sm lg:text-base"
        >
          <HiOutlineClipboardList className="text-lg" />
          View All Tests
        </Link>
      </div>

      <section aria-labelledby="subjects-heading" className="mb-6 lg:mb-8">
        <h2 id="subjects-heading" className="text-lg lg:text-xl font-bold text-gray-800 mb-4">
          Browse by Subject
        </h2>
        {subjectsLoading ? (
          <p role="status" className="text-gray-500 py-4">Loading subjects...</p>
        ) : subjectsError ? (
          <p role="status" className="py-4 text-gray-600">Subjects are unavailable.</p>
        ) : subjects.length > 0 ? (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {subjects.map(({ _id, name, about, logo }) => {
              const Icon = subjectIcons.get(logo?.preset) ?? BookOpen;
              return (
                <li key={_id} className="min-w-0">
                  <Link
                    to={{ pathname: '/quiz-list', search: new URLSearchParams({ subject: name }).toString() }}
                    onClick={scrollUp}
                    className="flex h-full items-start gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:border-blue-400 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 lg:p-5"
                  >
                    <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-lg bg-blue-100 text-[#01275f]">
                      {logo?.url ? (
                        <img src={logo.url} alt="" loading="lazy" className="size-full object-contain" />
                      ) : (
                        <Icon aria-hidden="true" className="size-6" />
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="block wrap-break-word font-semibold text-gray-800">{name}</span>
                      {about && <span className="mt-1 line-clamp-2 wrap-break-word text-sm text-gray-600">{about}</span>}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-gray-500">
            No subjects have been added yet.
          </p>
        )}
      </section>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 lg:p-6">
        <h2 className="text-lg lg:text-xl font-bold text-gray-800 mb-4">
          Recent Activity
        </h2>
        {loading ? (
          <p className="text-gray-500 py-4">Loading...</p>
        ) : !user ? (
          <p className="py-4 text-sm text-gray-600">
            <Link to="/login" onClick={scrollUp} className="font-semibold text-[#01275f] underline">Sign in</Link> to see your recent activity.
          </p>
        ) : error ? (
          <p className="py-4 text-gray-600">Test statistics are unavailable.</p>
        ) : recentActivity.length > 0 ? (
          <div className="divide-y divide-gray-100">
            {recentActivity.map((activity) => (
              <div
                key={activity.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between py-3 lg:py-4 gap-2"
              >
                <div className="flex items-center gap-3">
                  <div className="text-blue-500 text-lg lg:text-xl">
                    <FiEdit />
                  </div>
                  <span className="text-gray-700 font-medium text-sm lg:text-base">
                    {activity.title} - Score: {activity.score}
                  </span>
                </div>
                <span className="text-gray-400 text-xs lg:text-sm ml-8 sm:ml-0">{activity.time}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-6 lg:py-8 text-center">
            <p className="text-gray-500 text-sm lg:text-base">No recent activity. Take a test to get started!</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default Dashboard;
