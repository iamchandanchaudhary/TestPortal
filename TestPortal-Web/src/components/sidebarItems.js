import {
  HiOutlineBookOpen,
  HiOutlineChartBar,
  HiOutlineClipboardList,
  HiOutlineViewGrid,
} from 'react-icons/hi';
import { MdOutlineQuiz } from 'react-icons/md';

export const sidebarItems = [
  { label: 'Dashboard', icon: HiOutlineViewGrid, path: '/dashboard' },
  { label: 'Quiz Lists', icon: MdOutlineQuiz, path: '/quiz-list' },
  { label: 'Test Results', icon: HiOutlineClipboardList, path: '/test-results' },
  { label: 'Reports', icon: HiOutlineChartBar, path: '/reports' },
  { label: 'Learning', icon: HiOutlineBookOpen, path: '/learning', requiresLogin: true },
];
