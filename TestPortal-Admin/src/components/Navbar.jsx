import { useState } from "react";
import { FiBell, FiMoon, FiSearch, FiSun } from "react-icons/fi";
import { AdminBreadcrumb } from "./AdminSidebar";
import { useAdminAuth } from "../context/AdminAuthContext";

const iconButtonClass =
  "grid size-10 shrink-0 cursor-pointer place-items-center rounded-full border border-gray-200 bg-gray-50 text-lg text-gray-700 shadow-sm hover:bg-blue-50 hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-blue-500";

export default function Navbar({ theme, onToggleTheme }) {
  const { admin } = useAdminAuth();
  const [areNotificationsOpen, setAreNotificationsOpen] = useState(false);

  const accountLabel = admin?.name || "Administrator";
  const avatar = (admin?.name || admin?.email || "A").charAt(0).toUpperCase();
  const isDark = theme === "dark";
  const navbarActions = [
    {
      label: "Notifications",
      Icon: FiBell,
      buttonProps: {
        "aria-expanded": areNotificationsOpen,
        "aria-controls": "admin-notifications",
        onClick: () => setAreNotificationsOpen((open) => !open),
        onBlur: () => setAreNotificationsOpen(false),
        onKeyDown: (event) => {
          if (event.key === "Escape") setAreNotificationsOpen(false);
        },
      },
    },
    {
      label: "Dark mode",
      Icon: isDark ? FiSun : FiMoon,
      buttonProps: {
        "aria-pressed": isDark,
        title: isDark ? "Switch to light mode" : "Switch to dark mode",
        onClick: onToggleTheme,
      },
    },
  ];

  return (
    <header className="relative z-30 border-b border-gray-200 bg-linear-to-r from-[#bbdcfc] via-[#e9e4fc] to-[#d6d6fe] dark:from-[#0f172a] dark:via-[#0f172a] dark:to-[#0f172a] md:sticky md:top-0">
      <div className="grid min-h-20 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-3 py-3 sm:gap-x-4 sm:px-6 lg:grid-cols-[minmax(11rem,1fr)_minmax(11rem,25rem)_auto]">
        <AdminBreadcrumb />

        <div className="relative col-span-2 row-start-2 min-w-0 lg:col-span-1 lg:col-start-2 lg:row-start-1">
          <FiSearch aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-4 my-auto text-lg text-gray-500" />
          <input
            type="search"
            aria-label="Search"
            placeholder="Search"
            disabled
            className="h-11 w-full rounded-full border border-gray-200 bg-gray-50 pr-4 pl-11 text-sm opacity-100 shadow-inner placeholder:text-gray-500"
          />
        </div>

        <div className="col-start-2 row-start-1 flex items-center gap-2 lg:col-start-3">
          <div className="relative flex items-center gap-2">
            {navbarActions.map(({ label, Icon, buttonProps }) => (
              <button key={label} type="button" aria-label={label} className={iconButtonClass} {...buttonProps}>
                <Icon aria-hidden="true" />
              </button>
            ))}
            <section
              id="admin-notifications"
              aria-label="Notifications"
              hidden={!areNotificationsOpen}
              className="absolute top-full -right-8 mt-3 w-64 max-w-[calc(100vw-1.5rem)] rounded-xl border border-gray-200 bg-white p-4 shadow-lg sm:right-12"
            >
              <h2 className="text-sm font-semibold text-gray-900">Notifications</h2>
              <p className="mt-2 text-sm text-gray-600">No notifications.</p>
            </section>
          </div>
          <div className="flex min-w-0 items-center gap-2 border-l border-gray-200 pl-2 sm:pl-3" title={admin?.email || accountLabel}>
            <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-linear-to-br from-[#01275f] to-[#3476d9] text-sm font-bold text-white">
              {avatar}
            </span>
            <div className="sr-only max-w-32 sm:not-sr-only xl:max-w-52">
              <span className="block truncate text-sm font-semibold text-gray-900">{accountLabel}</span>
              {admin?.email && <span className="block truncate text-xs text-gray-500">{admin.email}</span>}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
