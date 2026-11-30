import { Link } from "react-router-dom";
import { Activity, BookOpen, ClipboardList, Plus, Trophy, Users } from "lucide-react";
import { useAdminAuth } from "../context/AdminAuthContext";

const sampleStats = [
  { label: "Total tests", value: "24", to: "/test-list", Icon: ClipboardList },
  { label: "Subjects", value: "8", to: "/subjects", Icon: BookOpen },
  { label: "Registered students", value: "156", to: "/users", Icon: Users },
  { label: "Submitted attempts", value: "342", to: "/test-results", Icon: Trophy },
];

const sampleSubmissions = [
  { day: "Monday", label: "Mon", count: 8 },
  { day: "Tuesday", label: "Tue", count: 12 },
  { day: "Wednesday", label: "Wed", count: 10 },
  { day: "Thursday", label: "Thu", count: 16 },
  { day: "Friday", label: "Fri", count: 21 },
  { day: "Saturday", label: "Sat", count: 14 },
  { day: "Sunday", label: "Sun", count: 11 },
];

const sampleActivity = [
  { title: "Mathematics mock test", detail: "12 attempts submitted", time: "Today", Icon: Trophy },
  { title: "English grammar quiz", detail: "Test created", time: "Yesterday", Icon: ClipboardList },
  { title: "Computer Science", detail: "Subject added", time: "2 days ago", Icon: BookOpen },
];

const weeklyTotal = sampleSubmissions.reduce((total, { count }) => total + count, 0);
const peakSubmissions = Math.max(...sampleSubmissions.map(({ count }) => count));
const panelClass = "min-w-0 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6";
const iconClass = "grid size-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-[#01275f]";
const focusClass = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500";

const Dashboard = () => {
  const { admin } = useAdminAuth();

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
      <header className="flex flex-wrap items-center justify-between gap-5 rounded-2xl bg-linear-to-br from-[#01275f] to-[#224fa5] p-5 text-white shadow-sm sm:p-8">
        <div className="min-w-0">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Admin Dashboard</h1>
          <p className="mt-2 wrap-break-word font-medium text-[#dbeafe]">
            Welcome, {admin?.name || "Administrator"}.
          </p>
          <p className="mt-1 text-[#dbeafe]">Manage your tests, questions, and students from here.</p>
        </div>
        <Link
          to="/add-test"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-slate-50 px-4 py-2.5 text-sm font-semibold text-[#143664] transition hover:bg-[#e0eaff] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          <Plus aria-hidden="true" className="size-4" />
          Add Test
        </Link>
      </header>

      <section aria-labelledby="dashboard-overview">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 id="dashboard-overview" className="text-xl font-semibold text-gray-900">Portal overview</h2>
          <p className="text-sm text-gray-700">Metrics and activity use sample data</p>
        </div>
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          {sampleStats.map(({ label, value, to, Icon }) => (
            <li key={to} className="min-w-0">
              <Link
                to={to}
                className={`flex h-full flex-col items-start rounded-2xl border border-gray-200 bg-white p-3 shadow-sm transition hover:border-blue-600 sm:p-5 ${focusClass}`}
              >
                <span className={iconClass}><Icon aria-hidden="true" className="size-5" /></span>
                <span className="mt-3 text-sm font-medium text-gray-700">{label}</span>
                <span className="mt-1 text-2xl font-bold tabular-nums text-gray-900 sm:text-3xl">{value}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section aria-labelledby="dashboard-submissions" className={panelClass}>
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
            <div>
              <h2 id="dashboard-submissions" className="text-lg font-semibold text-gray-900">Weekly submissions</h2>
              <p className="mt-1 text-sm text-gray-600">Completed attempts by day</p>
            </div>
            <p className="text-sm text-gray-700"><strong className="font-semibold text-gray-900">{weeklyTotal}</strong> attempts</p>
          </div>

          <ul className="mt-5 grid grid-cols-7 gap-1.5 sm:gap-3">
            {sampleSubmissions.map(({ day, label, count }) => (
              <li key={day} className="min-w-0 text-center">
                <div className="flex h-32 flex-col items-center justify-end gap-1 rounded-lg border-b border-gray-200 bg-gray-50 px-1 sm:h-40">
                  <span className="text-xs font-semibold tabular-nums text-gray-700">
                    <span className="sr-only">{day}, </span>{count}
                  </span>
                  <span
                    aria-hidden="true"
                    className="w-full max-w-12 rounded-t-md bg-[#3476d9]"
                    style={{ height: `${(count / peakSubmissions) * 75}%` }}
                  />
                </div>
                <span aria-hidden="true" className="mt-2 block text-xs font-medium text-gray-600 sm:text-sm">{label}</span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="dashboard-activity" className={panelClass}>
          <h2 id="dashboard-activity" className="flex items-center gap-2 text-lg font-semibold text-gray-900">
            <Activity aria-hidden="true" className="size-5 text-blue-600" />
            Recent activity
          </h2>
          <ul className="mt-2 divide-y divide-gray-200">
            {sampleActivity.map(({ title, detail, time, Icon }) => (
              <li key={title} className="flex items-start gap-3 py-3">
                <span className={iconClass}><Icon aria-hidden="true" className="size-4" /></span>
                <div className="flex min-w-0 flex-1 flex-wrap justify-between gap-x-3 gap-y-1">
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{title}</p>
                    <p className="mt-0.5 text-sm text-gray-600">{detail}</p>
                  </div>
                  <p className="text-xs text-gray-600">{time}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
};

export default Dashboard;
