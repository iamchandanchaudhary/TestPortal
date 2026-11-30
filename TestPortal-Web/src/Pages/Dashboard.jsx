import { Link } from 'react-router-dom';
import { FiEdit } from 'react-icons/fi';
import { HiOutlineClipboardList } from 'react-icons/hi';
import ActiveTestGrid from '../components/ActiveTestGrid';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import useActiveTests from '../hooks/useActiveTests';
import useTestStats from '../hooks/useTestStats';

function Dashboard() {
  const { user, scrollUp } = useAuth();
  const { stats, loading, error } = useTestStats();
  const { tests, loading: testsLoading, error: testsError } = useActiveTests();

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
            Welcome back, {user?.name?.split(' ')[0] || 'User'}!
          </h1>
          <p className="text-gray-500 mt-1 text-sm lg:text-base">
            Welcome to Test Portal!
          </p>
        </div>
        <Link
          to="/start-test"
          onClick={scrollUp}
          className="flex items-center justify-center gap-2 bg-linear-to-r from-[#01275f] to-[#3476d9] text-white font-semibold px-4 lg:px-6 py-2.5 lg:py-3 rounded-lg transition-colors duration-200 text-sm lg:text-base"
        >
          <HiOutlineClipboardList className="text-lg" />
          View All Tests
        </Link>
      </div>

      <section aria-labelledby="latest-tests-heading" className="mb-6 lg:mb-8">
        <h2 id="latest-tests-heading" className="text-lg lg:text-xl font-bold text-gray-800 mb-4">
          Latest Tests
        </h2>
        {testsLoading ? (
          <p className="text-gray-500 py-4">Loading tests...</p>
        ) : testsError ? (
          <p className="py-4 text-gray-600">Tests are unavailable.</p>
        ) : tests.length > 0 ? (
          <ActiveTestGrid tests={tests.slice(0, 6)} />
        ) : (
          <p className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-gray-500">
            No practice tests are available right now.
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
