import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { Link, NavLink, matchPath, useLocation } from "react-router-dom";
import { FaGraduationCap, FaHome, FaPlus, FaSignOutAlt, FaUsers } from "react-icons/fa";
import { FiBarChart2, FiChevronRight } from "react-icons/fi";
import { HiMenu, HiX } from "react-icons/hi";
import { useAdminAuth } from "../context/AdminAuthContext";
import {
  Activity,
  Book,
  BookOpen,
  ClipboardCheck,
  LayoutDashboard,
  Megaphone,
  MessageCircleQuestionMark,
  MessageSquare,
  Settings,
  Trophy
} from "lucide-react";

const adminNavigation = [
  {
    category: "Overview",
    items: [
      { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { path: "/analysis", label: "Analysis", icon: FiBarChart2 },
      { path: "/activity", label: "Activity", icon: Activity },
    ],
  },
  {
    category: "Tests",
    items: [
      { path: "/add-test", label: "Add Test", icon: FaPlus },
      { path: "/test-list", label: "Test List", icon: ClipboardCheck },
      { path: "/subjects", label: "Subjects", icon: BookOpen },
    ],
  },
  {
    category: "Users",
    items: [
      { path: "/users", label: "Students", icon: FaUsers },
      { path: "/test-results", label: "Test Results", icon: Trophy },
    ],
  },
  {
    category: "Communications",
    items: [
      { path: "/messages", label: "Messages", icon: MessageSquare },
      { path: "/feedback", label: "Feedback", icon: MessageCircleQuestionMark },
      { path: "/announcment", label: "Announcement", icon: Megaphone },
    ],
  },
  {
    category: "System",
    items: [{ path: "/settings", label: "Settings", icon: Settings }],
  },
];

const menuLinkClass = ({ isActive }) =>
  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${isActive ? "bg-white text-[#01275f]" : "text-gray-700 hover:bg-blue-50 hover:text-[#01275f]"
  }`;

export function AdminBreadcrumb() {
  const { pathname } = useLocation();
  const isAttemptDetails = matchPath("/test-results/:attemptId", pathname);
  const currentPage = adminNavigation.flatMap(({ items }) => items).find(({ path }) => matchPath(path, pathname));

  return (
    <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm sm:gap-2">
      {currentPage?.path === "/dashboard" ? (
        <span className="text-gray-500">Admin</span>
      ) : (
        <Link to="/dashboard" className="text-gray-500 hover:text-blue-600">Admin</Link>
      )}
      <FiChevronRight aria-hidden="true" className="shrink-0 text-gray-400" />
      {isAttemptDetails && (
        <>
          <Link to="/test-results" className="shrink-0 text-gray-500 hover:text-blue-600">Test Results</Link>
          <FiChevronRight aria-hidden="true" className="shrink-0 text-gray-400" />
        </>
      )}
      <span aria-current="page" className="truncate font-semibold text-gray-900">
        {isAttemptDetails ? "Attempt Details" : currentPage?.label}
      </span>
    </nav>
  );
}

export default function AdminSidebar() {
  const { admin, logout } = useAdminAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const logoutDialog = useRef(null);

  const handleSignOut = () => {
    logout();
    toast.success("Signed out.");
  };

  return (
    <aside className="sticky top-0 z-40 flex flex-col border-b border-blue-100 bg-linear-to-r from-[#bbdcfc] via-[#e9e4fc] to-[#d6d6fe] dark:from-[#0f172a] dark:via-[#0f172a] dark:to-[#0f172a] shadow-sm md:h-dvh md:w-56 md:shrink-0 md:self-start md:border-r md:border-b-0 lg:w-64">
      <div className="flex shrink-0 items-center justify-between gap-3 px-4 py-3 md:px-5 md:py-5">
        <Link to="/dashboard" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#01275f] text-xl text-white">
            <FaGraduationCap aria-hidden="true" />
          </span>
          <span>
            <span className="block font-bold text-gray-900">Test Portal</span>
            <span className="block text-xs text-gray-600">Admin Panel</span>
          </span>
        </Link>

        <button
          type="button"
          aria-controls="admin-sidebar-menu"
          aria-expanded={isMenuOpen}
          aria-label={isMenuOpen ? "Close admin menu" : "Open admin menu"}
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="cursor-pointer rounded-lg p-2 text-xl text-[#01275f] hover:bg-blue-50 md:hidden"
        >
          {isMenuOpen ? <HiX aria-hidden="true" /> : <HiMenu aria-hidden="true" />}
        </button>
      </div>

      <div
        id="admin-sidebar-menu"
        className={`${isMenuOpen ? "flex" : "hidden"} max-h-[calc(100dvh-4rem)] min-h-0 flex-col md:flex md:max-h-none md:flex-1`}
      >
        <nav aria-label="Admin navigation" className="admin-sidebar-scroll min-h-0 flex-1 space-y-5 overflow-y-auto px-3 py-4 md:px-4">
          {adminNavigation.map(({ category, items }) => (
            <div key={category}>
              <h2 className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-gray-500 uppercase">
                {category}
              </h2>
              <ul className="space-y-1">
                {items.map((item) => (
                  <li key={item.path}>
                    <NavLink to={item.path} end={item.path !== "/test-results"} className={menuLinkClass} onClick={() => setIsMenuOpen(false)}>
                      <item.icon aria-hidden="true" className="size-5 shrink-0" />
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className="shrink-0 border-t border-gray-200 px-3 py-3 md:px-4">
          <div className="mb-2 flex items-center gap-2 px-3 sm:hidden">
            <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold uppercase text-[#01275f]">
              {admin?.email?.charAt(0) || "A"}
            </span>
            <span className="min-w-0 truncate text-sm text-gray-700" title={admin?.email}>
              {admin?.email || "Admin"}
            </span>
          </div>
          <button
            type="button"
            onClick={() => logoutDialog.current.showModal()}
            className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-700 hover:bg-red-50"
          >
            <FaSignOutAlt aria-hidden="true" />
            Sign out
          </button>
        </div>
      </div>

      <dialog
        ref={logoutDialog}
        aria-labelledby="admin-sign-out-title"
        aria-describedby="admin-sign-out-description"
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-gray-200 bg-white p-6 shadow-xl backdrop:bg-black/50"
      >
        <h2 id="admin-sign-out-title" className="text-lg font-bold text-gray-900">Sign out</h2>
        <p id="admin-sign-out-description" className="mt-2 text-sm text-gray-600">
          Are you sure you want to sign out of the admin panel?
        </p>
        <form method="dialog" className="mt-6 flex justify-end gap-3">
          <button className="cursor-pointer rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
            Cancel
          </button>
          <button onClick={handleSignOut} className="cursor-pointer rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700">
            Sign out
          </button>
        </form>
      </dialog>
    </aside>
  );
}
