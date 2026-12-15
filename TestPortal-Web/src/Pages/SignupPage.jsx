import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { HiOutlineMail, HiOutlineLockClosed, HiOutlineUser, HiOutlineEye, HiOutlineEyeOff } from 'react-icons/hi';
import { useAuth } from '../context/AuthContext';

import { backendUrl } from '../App';

function SignupPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [verification, setVerification] = useState(null);
  const [otp, setOtp] = useState('');
  const [pendingAction, setPendingAction] = useState(null);
  const loading = pendingAction !== null;
  const { login } = useAuth();
  const navigate = useNavigate();

  const requestCode = async () => {
    const signupEmail = email.trim().toLowerCase();
    setPendingAction('request');

    try {
      const res = await fetch(`${backendUrl}/api/auth/register/request-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: signupEmail }),
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || 'Could not request a verification code.');
        return;
      }

      setVerification({ challengeId: data.challengeId, email: signupEmail, otpBypass: data.otpBypass });
      setOtp('');
      if (!data.otpBypass) toast.success('Verification code sent.');
    } catch {
      toast.error('Could not request a verification code. Please try again.');
    } finally {
      setPendingAction(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!verification) {
      if (!name.trim()) {
        toast.error('Enter your full name.');
        return;
      }
      if (password !== confirmPassword) {
        toast.error('Passwords do not match');
        return;
      }
      await requestCode();
      return;
    }

    setPendingAction('verify');
    try {
      const res = await fetch(`${backendUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, password, otp, email: verification.email, challengeId: verification.challengeId }),
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || 'Registration failed');
        return;
      }

      login(data);
      toast.success('Account created.');
      navigate('/dashboard');
    } catch {
      toast.error('Server error. Please try again.');
    } finally {
      setPendingAction(null);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-linear-to-r from-[#dcecff] via-[#eef4ff] to-[#f3efff] px-4">
      <div className="w-full max-w-md">
        {/* Card with blue top border */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {/* Blue top accent */}
          {/* <div className="h-1.5 bg-[#3475d9]"></div> */}

          <div className="p-8 pt-10">
            <h1 className="text-3xl font-bold text-gray-800 text-center mb-8">
              {verification ? 'Enter Verification Code' : 'Create Your Account'}
            </h1>

            {verification ? (
              <form onSubmit={handleSubmit} className="space-y-5">
                <p id="signup-otp-help" className="text-center text-gray-600">
                  {verification.otpBypass ? 'Enter the configured four-digit verification code.' : (
                    <>
                      Enter the four-digit code sent to{' '}
                      <strong className="break-all">{verification.email}</strong>.
                    </>
                  )}
                </p>
                <div>
                  <label htmlFor="signup-otp" className="mb-2 block font-medium text-gray-700">
                    Verification code
                  </label>
                  <input
                    id="signup-otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]{4}"
                    maxLength={4}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                    aria-describedby="signup-otp-help"
                    required
                    autoFocus
                    className="w-full rounded-lg border border-gray-300 px-4 py-3.5 text-center text-xl tracking-widest text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading || otp.length !== 4}
                  className="w-full py-3.5 bg-linear-to-r from-[#01275f] to-[#3476d9] cursor-pointer text-white font-semibold rounded-lg transition-colors duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {pendingAction === 'verify' ? 'Verifying code…' : 'Verify and Create Account'}
                </button>
                <div className="flex flex-wrap justify-between gap-2 text-sm font-medium">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => {
                      setVerification(null);
                      setOtp('');
                    }}
                    className="cursor-pointer text-[#3475d9] hover:text-blue-700 disabled:opacity-60"
                  >
                    Change email
                  </button>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={requestCode}
                    className="cursor-pointer text-[#3475d9] hover:text-blue-700 disabled:opacity-60"
                  >
                    {pendingAction === 'request'
                      ? 'Requesting code…'
                      : verification.otpBypass ? 'Restart verification' : 'Resend code'}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleSubmit}>
                <fieldset disabled={loading} className="space-y-5">
                  {/* Name */}
                  <div className="relative">
                    <HiOutlineUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl" />
                    <input
                      type="text"
                      placeholder="Full Name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      className="w-full pl-12 pr-4 py-3.5 border border-gray-300 rounded-lg text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    />
                  </div>

                  {/* Email */}
                  <div className="relative">
                    <HiOutlineMail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl" />
                    <input
                      type="email"
                      placeholder="Email address"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="w-full pl-12 pr-4 py-3.5 border border-gray-300 rounded-lg text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    />
                  </div>

                  {/* Password */}
                  <div className="relative">
                    <HiOutlineLockClosed className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      minLength={6}
                      className="w-full pl-12 pr-12 py-3.5 border border-gray-300 rounded-lg text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    />
                    <button
                      type="button"
                      tabIndex={-1}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 text-xl focus:outline-none"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <HiOutlineEyeOff /> : <HiOutlineEye />}
                    </button>
                  </div>

                  {/* Confirm Password */}
                  <div className="relative">
                    <HiOutlineLockClosed className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Confirm Password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      minLength={6}
                      className="w-full pl-12 pr-12 py-3.5 border border-gray-300 rounded-lg text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    />
                    <button
                      type="button"
                      tabIndex={-1}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 text-xl focus:outline-none"
                      onClick={() => setShowConfirmPassword((v) => !v)}
                      aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                    >
                      {showConfirmPassword ? <HiOutlineEyeOff /> : <HiOutlineEye />}
                    </button>
                  </div>

                  {/* Sign Up Button */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 bg-linear-to-r from-[#01275f] to-[#3476d9] cursor-pointer text-white font-semibold rounded-lg transition-colors duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Requesting code…' : 'Continue'}
                  </button>
                </fieldset>
              </form>
            )}

            {/* Login Link */}
            <p className="text-center text-gray-500 mt-6">
              Already have an account?{' '}
              <Link
                to="/login"
                className="text-[#3475d9] hover:text-blue-700 font-medium"
              >
                Login
              </Link>
              .
            </p>
          </div>

          {/* Blue bottom accent */}
          {/* <div className="h-1.5 bg-[#3475d9]"></div> */}
        </div>
      </div>
    </div>
  );
}

export default SignupPage;
