import { NavLink } from 'react-router-dom';
import { HiOutlineHome, HiOutlineUser, HiOutlineViewGrid } from 'react-icons/hi';
import { MdOutlineQuiz } from 'react-icons/md';
import { useAuth } from '../context/AuthContext';

const mobileLinks = [
  { label: 'Home', path: '/', icon: HiOutlineHome },
  { label: 'Dashboard', path: '/dashboard', icon: HiOutlineViewGrid },
  { label: 'Quiz List', path: '/quiz-list', icon: MdOutlineQuiz },
  { label: 'Profile', path: '/profile', icon: HiOutlineUser },
];

function MobileMenu() {
  const { scrollUp } = useAuth();

  return (
    <nav
      aria-label="Quick navigation"
      className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-md items-center gap-1 rounded-full border border-[#bbdcfc] bg-linear-to-r from-[#dcecff] via-[#eef4ff] to-[#f3efff] p-1.5 shadow-lg lg:hidden"
    >
      {mobileLinks.map(({ label, path, icon: Icon }) => (
        <NavLink
          key={path}
          to={path}
          end
          onClick={scrollUp}
          className={({ isActive }) => `flex min-h-12 min-w-0 items-center justify-center gap-2 rounded-full text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3476d9] ${
            isActive
              ? 'shrink-0 bg-linear-to-r from-[#01275f] to-[#3476d9] px-4 text-white'
              : 'flex-1 px-2 text-[#01275f] hover:bg-[#bbdcfc]'
          }`}
        >
          {({ isActive }) => (
            <>
              <Icon aria-hidden="true" className="size-6 shrink-0" />
              <span className={isActive ? 'whitespace-nowrap' : 'sr-only'}>{label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

export default MobileMenu;
