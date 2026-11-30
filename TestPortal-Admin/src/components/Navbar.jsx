import { useRef, useState } from "react";
import { FiBell, FiChevronRight, FiMoon, FiSearch, FiSun } from "react-icons/fi";
import { Link, matchPath, useLocation, useNavigate } from "react-router-dom";
import { adminNavigation } from "../adminNavigation";
import { useAdminAuth } from "../context/AdminAuthContext";

const iconButtonClass =
  "grid size-10 shrink-0 cursor-pointer place-items-center rounded-full border border-gray-200 bg-gray-50 text-lg text-gray-700 shadow-sm hover:bg-blue-50 hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-blue-500";

export default function Navbar({ theme, onToggleTheme }) {
  const { admin } = useAdminAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [areNotificationsOpen, setAreNotificationsOpen] = useState(false);
  const searchInput = useRef(null);

  const currentPage = adminNavigation.find(({ path }) => matchPath(path, pathname));
  const searchTerms = query.trim().toLowerCase().split(/\s+/);
  const results = adminNavigation.filter(({ label }) =>
    searchTerms.every((term) => label.toLowerCase().includes(term))
  );
  const accountLabel = admin?.name || "Administrator";
  const avatar = (admin?.name || admin?.email || "A").charAt(0).toUpperCase();

  const closeSearch = () => {
    setIsSearchOpen(false);
    setQuery("");
  };

  const submitSearch = (event) => {
    event.preventDefault();
    const firstResult = results[0];
    if (firstResult) {
      closeSearch();
      navigate(firstResult.path);
    }
  };

  return (
    <header className="relative z-30 border-b border-gray-200 bg-white md:sticky md:top-0">
      <div className="grid min-h-20 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-3 py-3 sm:gap-x-4 sm:px-6 lg:grid-cols-[minmax(11rem,1fr)_minmax(11rem,25rem)_auto]">
        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm sm:gap-2">
          {currentPage?.path === "/dashboard" ? (
            <span className="text-gray-500">Admin</span>
          ) : (
            <Link to="/dashboard" className="text-gray-500 hover:text-blue-600">Admin</Link>
          )}
          <FiChevronRight aria-hidden="true" className="shrink-0 text-gray-400" />
          <span aria-current="page" className="truncate font-semibold text-gray-900">
            {currentPage?.label}
          </span>
        </nav>

        <form
          role="search"
          aria-label="Admin pages"
          onSubmit={submitSearch}
          onFocus={() => setIsSearchOpen(true)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setIsSearchOpen(false);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape" && isSearchOpen) {
              event.preventDefault();
              searchInput.current.focus();
              setIsSearchOpen(false);
            }
          }}
          className="relative col-span-2 row-start-2 min-w-0 lg:col-span-1 lg:col-start-2 lg:row-start-1"
        >
          <FiSearch aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-4 my-auto text-lg text-gray-500" />
          <input
            ref={searchInput}
            type="search"
            aria-label="Search the panel"
            aria-controls="admin-search-results"
            autoComplete="off"
            placeholder="Search the panel..."
            value={query}
            onClick={() => setIsSearchOpen(true)}
            onChange={(event) => {
              setQuery(event.target.value);
              setIsSearchOpen(true);
            }}
            className="h-11 w-full rounded-full border border-gray-200 bg-gray-50 pr-4 pl-11 text-sm text-gray-900 shadow-inner outline-none placeholder:text-gray-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
          <div id="admin-search-results" hidden={!isSearchOpen} className="absolute inset-x-0 top-full mt-2 rounded-xl border border-gray-200 bg-white p-1.5 shadow-lg">
            {results.length ? (
              <ul aria-label="Matching admin pages">
                {results.map((item) => (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      onClick={closeSearch}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-700 hover:bg-blue-50 focus-visible:outline-blue-500"
                    >
                      <item.icon aria-hidden="true" className="text-blue-600" />
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p role="status" className="px-3 py-2.5 text-sm text-gray-500">No matching admin pages.</p>
            )}
          </div>
        </form>

        <div className="col-start-2 row-start-1 flex items-center gap-2 lg:col-start-3">
          <div
            className="relative"
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setAreNotificationsOpen(false);
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") setAreNotificationsOpen(false);
            }}
          >
            <button
              type="button"
              aria-label="Notifications"
              aria-expanded={areNotificationsOpen}
              aria-controls="admin-notifications"
              onClick={() => setAreNotificationsOpen(!areNotificationsOpen)}
              className={iconButtonClass}
            >
              <FiBell aria-hidden="true" />
            </button>
            <section
              id="admin-notifications"
              aria-label="Notifications"
              hidden={!areNotificationsOpen}
              className="absolute top-full -right-20 mt-3 w-64 max-w-[calc(100vw-1.5rem)] rounded-xl border border-gray-200 bg-white p-4 shadow-lg sm:right-0"
            >
              <h2 className="text-sm font-semibold text-gray-900">Notifications</h2>
              <p className="mt-2 text-sm text-gray-600">No notifications.</p>
            </section>
          </div>
          <button
            type="button"
            aria-label="Dark mode"
            aria-pressed={theme === "dark"}
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            onClick={onToggleTheme}
            className={iconButtonClass}
          >
            {theme === "dark" ? <FiSun aria-hidden="true" /> : <FiMoon aria-hidden="true" />}
          </button>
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
