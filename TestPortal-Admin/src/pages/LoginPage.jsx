import { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { useAdminAuth } from "../context/AdminAuthContext";
import { FaLock, FaEnvelope, FaEye, FaEyeSlash, FaGraduationCap } from "react-icons/fa";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [verification, setVerification] = useState(null);
  const challenge = verification?.challenge;
  const [otp, setOtp] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login, verifyOtp } = useAdminAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = challenge
        ? await verifyOtp(challenge, otp)
        : await login(email, password);

      if (!result.success) {
        toast.error(result.message || "Sign-in failed");
      } else if (challenge) {
        toast.success("Signed in.");
        navigate("/dashboard");
      } else {
        setPassword("");
        setShowPassword(false);
        setVerification({ challenge: result.challenge, otpBypass: result.otpBypass });
      }
    } catch {
      toast.error("Unable to save the admin session. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-r from-[#bbdcfc] via-[#e9e4fc] to-[#d6d6fe] px-4 py-8">
      <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg w-full max-w-md border border-gray-200">
        <div className="text-center mb-6 sm:mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-linear-to-r from-[#01275f] to-[#3476d9] mb-3 sm:mb-4">
            <FaGraduationCap className="text-white text-xl sm:text-2xl" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
            {challenge ? "Verify Admin Login" : "Admin Login"}
          </h1>
          <p className="text-gray-500 mt-2 text-sm sm:text-base">Test Portal</p>
        </div>

        <form onSubmit={handleSubmit} aria-busy={loading}>
          <fieldset hidden={Boolean(challenge)} disabled={Boolean(challenge) || loading}>
            <div className="mb-6">
              <label className="block text-gray-700 text-sm font-medium mb-2">
                Email Address
              </label>
              <div className="relative">
                <FaEnvelope className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white text-gray-800 pl-10 pr-4 py-3 rounded-lg border border-gray-300 focus:border-[#3475d9] focus:ring-2 focus:ring-blue-100 outline-none transition"
                  placeholder="admin@example.com"
                  required
                />
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-gray-700 text-sm font-medium mb-2">
                Password
              </label>
              <div className="relative">
                <FaLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white text-gray-800 pl-10 pr-12 py-3 rounded-lg border border-gray-300 focus:border-[#3475d9] focus:ring-2 focus:ring-blue-100 outline-none transition"
                  placeholder="Enter password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>
          </fieldset>

          {challenge && (
            <div className="mb-6">
              <p id="admin-otp-help" className="mb-4 text-sm text-gray-600">
                {verification.otpBypass
                  ? "Enter the configured four-digit verification code."
                  : "Enter the four-digit code sent to your admin email. The code expires in five minutes."}
              </p>
              <label htmlFor="admin-otp" className="block text-gray-700 text-sm font-medium mb-2">
                Verification code
              </label>
              <div className="relative">
                <FaLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  id="admin-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{4}"
                  maxLength={4}
                  aria-describedby="admin-otp-help"
                  autoFocus
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ""))}
                  className="w-full bg-white text-gray-800 pl-10 pr-4 py-3 rounded-lg border border-gray-300 focus:border-[#3475d9] focus:ring-2 focus:ring-blue-100 outline-none transition"
                  required
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading || (Boolean(challenge) && otp.length !== 4)}
            className="cursor-pointer w-full bg-linear-to-r from-[#01275f] to-[#3476d9] hover:shadow-lg text-white font-semibold py-3 rounded-lg transition duration-200 disabled:bg-blue-300 disabled:cursor-not-allowed"
          >
            {loading ? "Checking..." : challenge ? "Verify and sign in" : "Continue"}
          </button>
          {challenge && (
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                setVerification(null);
                setOtp("");
              }}
              className="mt-4 w-full text-sm font-medium text-[#01275f] hover:underline disabled:cursor-not-allowed"
            >
              Back to login
            </button>
          )}
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
