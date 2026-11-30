import { Link, useLocation, useNavigate } from 'react-router-dom';
import { HiOutlineUser, HiOutlineLogout, HiOutlineLogin } from 'react-icons/hi';
import { useAuth } from '../context/AuthContext';
import { sidebarItems } from './sidebarItems';

function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, scrollUp } = useAuth();
  const navigation = sidebarItems.filter(({ requiresLogin }) => user || !requiresLogin);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="fixed top-16 bottom-0 left-0 z-40 hidden w-56 flex-col justify-between border-r border-gray-200 bg-[#bbdcfc] shadow-md lg:flex">
      <nav className="flex flex-col py-4">
        {navigation.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.label}
              to={item.path}
              onClick={scrollUp}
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
        {user ? (
          <>
            <Link
              to="/profile"
              onClick={scrollUp}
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
          </>
        ) : (
          <Link to="/login" onClick={scrollUp} className="flex items-center gap-3 px-7 py-3 text-sm font-medium text-gray-900 hover:bg-gray-50/40">
            <HiOutlineLogin aria-hidden="true" className="text-lg" />
            Sign in
          </Link>
        )}
      </div>
    </aside>
  );
}

export default Sidebar;
