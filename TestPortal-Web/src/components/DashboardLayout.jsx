import Sidebar from './Sidebar';

function DashboardLayout({ children }) {
  return (
    <div className="flex min-h-screen bg-linear-to-r from-[#dcecff] via-[#eef4ff] to-[#f3efff]">
      <Sidebar />

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 lg:ml-56 lg:p-8">
        {children}
      </main>
    </div>
  );
}

export default DashboardLayout;
