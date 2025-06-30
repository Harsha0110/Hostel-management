import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.tsx';
import axiosInstance from '../utils/axios';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<'admin' | 'user'>('user');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      if (isRegistering) {
        if (password !== confirmPassword) {
          setError('Passwords do not match');
          return;
        }
        try {
          await axiosInstance.post('/api/auth/admin/register', {
            email,
            password,
            role: 'admin'
          });
          setIsRegistering(false);
        } catch (error: any) {
          setError(error.response?.data?.message || 'Registration failed. Please try again.');
        }
      } else {
        await login(email, password, role);
        console.log('Login successful, navigating to:', role === 'admin' ? '/admin' : '/user');
        navigate(role === 'admin' ? '/admin' : '/user', { replace: true });
      }
    } catch (error: any) {
      console.error('Form submission error:', error);
      setError(error.message || 'An error occurred');
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left side - Logo and Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-b from-blue-500 to-blue-600 p-12 flex-col justify-center items-center relative">
        <div className="absolute inset-0 bg-blue-600 opacity-10 pattern-grid-lg"></div>
        <div className="relative z-10 flex flex-col items-center">
          <img
            src="/asset/hostel_logo.svg"
            alt="CampusHaven Logo"
            className="w-80 h-80 mb-8"
          />
          <h1 className="text-4xl font-bold text-white text-center mb-4">
            Welcome to CampusHaven!
          </h1>
          <p className="text-xl text-blue-100 text-center max-w-md">
            Your Home Away From Home - Experience comfortable living with modern amenities and a supportive community.
          </p>
        </div>
      </div>

      {/* Right side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-gray-50">
        <div className="w-full max-w-md space-y-8">
          {/* Mobile Logo - Only shown on small screens */}
          <div className="lg:hidden flex flex-col items-center mb-8">
            <img
              src="/asset/hostel_logo.svg"
              alt="CampusHaven Logo"
              className="h-24 w-auto mb-4"
            />
            <h2 className="text-2xl font-bold text-gray-900">Welcome Back</h2>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100">
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  className={`py-2 px-4 rounded-md transition-all duration-200 ${
                    role === 'user'
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                  onClick={() => {
                    setRole('user');
                    setIsRegistering(false);
                  }}
                >
                  Student
                </button>
                <button
                  type="button"
                  className={`py-2 px-4 rounded-md transition-all duration-200 ${
                    role === 'admin'
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                  onClick={() => setRole('admin')}
                >
                  Admin
                </button>
              </div>

              {role === 'admin' && (
                <div className="flex justify-center">
                  <button
                    type="button"
                    className="text-sm text-blue-600 hover:text-blue-500 transition-colors duration-200"
                    onClick={() => setIsRegistering(!isRegistering)}
                  >
                    {isRegistering ? '← Back to Login' : 'Register as Admin'}
                  </button>
                </div>
              )}

              {error && (
                <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-md">
                  <div className="flex">
                    <div className="flex-shrink-0">
                      <svg
                        className="h-5 w-5 text-red-400"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                    <div className="ml-3">
                      <p className="text-sm text-red-700">{error}</p>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  Email address
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {isRegistering && (
                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                    Confirm Password
                  </label>
                  <input
                    id="confirmPassword"
                    type="password"
                    required
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
              )}

              <div>
                <button
                  type="submit"
                  className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
                >
                  {isRegistering ? 'Register' : 'Sign in'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;