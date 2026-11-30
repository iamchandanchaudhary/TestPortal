import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  HiOutlineClipboardList,
  HiOutlineChartBar,
  HiOutlineUser,
  HiOutlineLogout,
  HiOutlineViewGrid,
  HiOutlineBookOpen,
  HiX,
} from 'react-icons/hi';
import { MdOutlineQuiz } from 'react-icons/md';
import { useAuth } from '../context/AuthContext';

const sidebarItems = [
  { label: 'Dashboard', icon: HiOutlineViewGrid, path: '/dashboard' },
  { label: 'Quiz Lists', icon: MdOutlineQuiz, path: '/quiz-list' },
  { label: 'Test Results', icon: HiOutlineClipboardList, path: '/test-results' },
  // { label: 'Progress', icon: HiOutlineClipboardList, path: '/progress' },
  { label: 'Reports', icon: HiOutlineChartBar, path: '/reports' },
  { label: 'Learning', icon: HiOutlineBookOpen, path: '/learning' },
];

function Sidebar({ isOpen, onClose }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, scrollUp } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleNavClick = () => {
    // Close sidebar on mobile when clicking a link
    if (onClose) {
      onClose();
    }
  };

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`w-64 lg:w-56 bg-[#bbdcfc] shadow-md border-r border-gray-200 flex flex-col justify-between fixed top-16 bottom-0 left-0 z-40 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
      >
        {/* Close button for mobile */}
        <button
          onClick={onClose}
          className="lg:hidden absolute top-1/2 right-0 bg-gray-100 py-4 pl-2 cursor-pointer rounded-s-md"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className='h-4 fill-gray-500' viewBox="0 -960 960 960"><path d="M400-80 0-480l400-400 71 71-329 329 329 329-71 71Z" /></svg>
        </button>

        <nav className="flex flex-col py-4 mt-2 lg:mt-0">
          {sidebarItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.label}
                to={item.path}
                onClick={() => { handleNavClick(); scrollUp() }}
                className={`flex items-center gap-3 px-6 py-3 border-l-4 text-sm font-medium transition-colors duration-150 ${isActive
                  ? 'text-[#3475d9] bg-linear-to-r from-[#dcecff] via-[#eef4ff] to-[#f3efff] border-[#3475d9]'
                  : 'text-gray-900 hover:bg-gray-50/40 border-transparent'
                  }`}
              >
                <item.icon className="text-lg" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Bottom sidebar links */}
        <div className="border-t border-gray-500/70 py-4">
          <Link
            to="/profile"
            onClick={() => { handleNavClick(); scrollUp() }}
            className={`flex items-center gap-3 px-6 py-3 border-l-4 text-sm font-medium transition-colors duration-150 ${location.pathname === '/profile'
              ? 'text-[#3475d9] bg-blue-50 border-[#3475d9]'
              : 'text-gray-900 hover:bg-gray-50/40 border-transparent'
              }`}
          >
            <HiOutlineUser className="text-lg" />
            Profile
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center cursor-pointer gap-3 px-6 py-3 text-sm font-medium text-gray-900 hover:text-red-600 hover:bg-red-50 border-l-4 border-transparent hover:border-red-600 w-full transition-colors duration-150"
          >
            <HiOutlineLogout className="text-lg" />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
