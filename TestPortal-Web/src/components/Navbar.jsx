import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  HiMenu,
  HiOutlineHome,
  HiOutlineInformationCircle,
  HiOutlineLogin,
  HiOutlineMail,
  HiOutlineUser,
  HiOutlineUserAdd,
  HiX,
} from 'react-icons/hi';
import { FaGraduationCap } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { sidebarItems } from './sidebarItems';

const publicNavigation = [
  { label: 'Home', icon: HiOutlineHome, path: '/' },
  { label: 'About', icon: HiOutlineInformationCircle, path: '/about' },
  { label: 'Contact Us', icon: HiOutlineMail, path: '/contact' },
];

const profileLink = { label: 'Profile', icon: HiOutlineUser, path: '/profile' };

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [profileDropdown, setProfileDropdown] = useState(false);
  const profileDropdownRef = useRef(null);

  const { user, logout, scrollUp } = useAuth();
  const navigate = useNavigate();
  const mobileNavigation = [
    ...publicNavigation,
    ...sidebarItems.filter(({ requiresLogin }) => user || !requiresLogin),
    ...(user ? [profileLink] : []),
  ];

  const handleLogout = () => {
    logout();
    setIsMenuOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `w-max nav-opt relative text-base font-medium transition-colors duration-200 pb-2 after:content-[""] after:absolute after:h-0.5 after:bottom-0 after:inset-x-2/4 after:bg-[#3476d9] ${isActive
      ? 'text-[#3476d9]'
      : 'text-gray-700 hover:text-[#3476d9]'
    }`;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        profileDropdownRef.current &&
        !profileDropdownRef.current.contains(event.target)
      ) {
        setProfileDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <nav className="bg-linear-to-r from-[#bbdcfc] via-[#e9e4fc] to-[#d6d6fe] shadow-sm sticky top-0 z-50">
      <div className="max-w-8xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 min-w-0">
            <FaGraduationCap className="text-[#01275f] text-2xl sm:text-4xl shrink-0" />
            <h1 className="text-lg sm:text-2xl font-bold text-gray-800 truncate">
              Test Portal
            </h1>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden lg:flex items-center gap-8">
            {publicNavigation.map(({ path, label }) => (
              <NavLink key={path} to={path} className={navLinkClass} onClick={scrollUp}>
                {label}
              </NavLink>
            ))}
          </div>

          {/* Auth Buttons */}
          <div className="hidden lg:flex items-center gap-3">
            {user ? (
              <div ref={profileDropdownRef} className="relative cursor-pointer">
                <span onClick={() => setProfileDropdown(!profileDropdown)} className="flex items-center gap-2">
                  <span className="w-9 h-9 rounded-full bg-linear-to-r from-[#01275f] to-[#3476d9] text-white flex items-center justify-center text-sm font-bold uppercase">
                    {user.name?.charAt(0)}
                  </span>
                  <span className="text-gray-700 font-medium text-base hidden lg:block">Hello, {user.name?.split(' ')[0] || 'User'}</span>

                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className={`text-gray-700 transition-transform duration-200 ${profileDropdown ? 'rotate-180' : ''}`}
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </span>

                {/* Dropdown Menu */}
                {profileDropdown && (
                  <div className="absolute top-full mt-2 w-64 right-0 bg-white rounded-xl shadow-xl shadow-slate-200/50 border border-slate-100 py-2 z-50">
                    <div className="px-4 py-3 border-b border-slate-100">
                      <p className="font-semibold text-slate-800">{user?.name}</p>
                      <p className="text-sm text-slate-500 truncate">{user?.email}</p>
                    </div>

                    <div className="py-2">
                      <Link
                        to={"/profile"}
                        onClick={() => {
                          setProfileDropdown(false);
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 transition-colors"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 -960 960 960"
                          className='w-4 h-4 fill-slate-600'
                        >
                          <path d="M234-276q51-39 114-61.5T480-360q69 0 132 22.5T726-276q35-41 54.5-93T800-480q0-133-93.5-226.5T480-800q-133 0-226.5 93.5T160-480q0 59 19.5 111t54.5 93Zm146.5-204.5Q340-521 340-580t40.5-99.5Q421-720 480-720t99.5 40.5Q620-639 620-580t-40.5 99.5Q539-440 480-440t-99.5-40.5ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm100-95.5q47-15.5 86-44.5-39-29-86-44.5T480-280q-53 0-100 15.5T294-220q39 29 86 44.5T480-160q53 0 100-15.5ZM523-537q17-17 17-43t-17-43q-17-17-43-17t-43 17q-17 17-17 43t17 43q17 17 43 17t43-17Zm-43-43Zm0 360Z"
                          />
                        </svg>
                        Profile
                      </Link>

                      <button
                        onClick={logout}
                        className="cursor-pointer w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                          <polyline points="16 17 21 12 16 7" />
                          <line x1="21" y1="12" x2="9" y2="12" />
                        </svg>
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-5 py-2 text-sm font-medium text-gray-700 border border-gray-300 hover:border-[#3476d9] hover:text-[#3476d9] rounded-sm bg-gray-100 hover:bg-gray-50 transition-colors duration-200"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="px-5 py-2 text-sm font-medium text-white rounded-sm bg-linear-to-r from-[#01275f] to-[#3476d9] transition-colors duration-200"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            aria-label={isMenuOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
            className="lg:hidden text-gray-700 text-2xl p-1 cursor-pointer"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <HiX /> : <HiMenu />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div
            id="mobile-navigation"
            className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto bg-linear-to-r from-[#bbdcfc] via-[#e9e4fc] to-[#d6d6fe] px-3 pb-4 shadow-md sm:px-6 lg:hidden"
          >
            <div className="flex flex-col gap-3 pt-2 px-2">
              {mobileNavigation.map(({ path, label, icon: Icon }) => (
                <NavLink
                  key={path}
                  to={path}
                  className={(state) => `${navLinkClass(state)} flex items-center gap-2`}
                  onClick={() => {
                    setIsMenuOpen(false);
                    scrollUp();
                  }}
                >
                  <Icon aria-hidden="true" className="size-4.5 shrink-0" />
                  {label}
                </NavLink>
              ))}
              <div className="flex flex-wrap gap-3 mt-1 pt-3">
                {user ? (
                  <>
                    <span className="flex items-center gap-2 w-full mb-2">
                      <span className="w-8 h-8 rounded-full bg-linear-to-r from-[#01275f] to-[#3476d9] text-white flex items-center justify-center text-sm font-bold uppercase">
                        {user.name?.charAt(0)}
                      </span>
                      <span className="text-gray-700 font-medium text-sm">{user.name}</span>
                    </span>
                    <button
                      onClick={handleLogout}
                      className="cursor-pointer flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-red-600 border border-red-200 hover:border-red-400 rounded-lg bg-red-50 transition-colors duration-200 w-full"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className='w-5 h-5 fill-red-600' viewBox="0 -960 960 960"><path d="M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h280v80H200v560h280v80H200Zm440-160-55-58 102-102H360v-80h327L585-622l55-58 200 200-200 200Z" /></svg>
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium text-gray-700 border-2 border-gray-300 hover:border-[#3476d9] hover:text-[#3476d9] rounded-md bg-gray-50 transition-colors duration-200"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <HiOutlineLogin aria-hidden="true" className="size-4.5 shrink-0" />
                      Login
                    </Link>
                    <Link
                      to="/signup"
                      className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-linear-to-r from-[#01275f] to-[#3476d9] rounded-md transition-colors duration-200"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <HiOutlineUserAdd aria-hidden="true" className="size-4.5 shrink-0" />
                      Sign Up
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
