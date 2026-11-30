import { Link } from "react-router-dom";
import { useAdminAuth } from "../context/AdminAuthContext";
import { FaPlus, FaList, FaUsers } from "react-icons/fa";

const Dashboard = () => {
  const { admin } = useAdminAuth();

  return (
    <main className="max-w-7xl px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
      <div className="mb-8 sm:mb-12">
        <h2 className="text-4xl font-bold text-gray-800 mb-2">Admin <span className="bg-linear-to-r from-[#01275f] to-[#3476d9] bg-clip-text text-transparent">Dashboard</span></h2>
        <p className="text-gray-500 text-sm sm:text-base">Manage your tests, questions, and users from here</p>
      </div>


    </main>
  );
};

export default Dashboard;
