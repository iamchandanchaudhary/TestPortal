import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { HiOutlineClipboardList } from 'react-icons/hi';
import DashboardLayout from '../components/DashboardLayout';
import useTestStats from '../hooks/useTestStats';

export default function ProgressPage() {
  const { stats, loading, error } = useTestStats();

  // Prepare chart data from performance trend
  const progressData = stats?.performanceTrend?.map((item) => ({
    date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    score: item.score,
  })) || [];

  return (
    <DashboardLayout>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 lg:p-6">
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-800 mb-4">Your Progress</h1>
        {loading ? (
          <div className="h-[250px] lg:h-[300px] flex items-center justify-center">
            <p className="text-gray-500">Loading...</p>
          </div>
        ) : error ? (
          <p className="py-4 text-gray-600">Test statistics are unavailable.</p>
        ) : progressData.length > 0 ? (
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={progressData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11 }}
                angle={0}
                textAnchor="end"
                height={50}
              />
              <YAxis
                domain={[0, 100]}
                ticks={[0, 20, 40, 60, 80, 100]}
                tick={{ fontSize: 11 }}
                label={{
                  value: 'Test Score',
                  angle: -90,
                  position: 'insideLeft',
                  style: { fontSize: 12 },
                }}
              />
              <Tooltip />
              <Legend />
              <Bar
                dataKey="score"
                name="Test Scores"
                fill="#3B82F6"
                radius={[4, 4, 0, 0]}
                barSize={30}
              />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-[250px] lg:h-[300px] flex flex-col items-center justify-center">
            <HiOutlineClipboardList className="text-4xl lg:text-5xl text-gray-300 mb-3" />
            <p className="text-gray-500 text-sm lg:text-base text-center px-4">No test data yet. Take a test to see your progress!</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
