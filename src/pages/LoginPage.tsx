import { useState } from 'react';
import { Shield, GraduationCap, Eye, EyeOff, Wifi, Cpu, UserPlus, LogIn } from 'lucide-react';
import type { Role } from '../types';
import { useApp } from '../context/AppContext';

type AuthMode = 'login' | 'register';

const REGISTER_ROLE: Role = 'Student';

const DEPARTMENTS = [
  'Computer Science Engineering',
  'Electronics & Communication',
  'Mechanical Engineering',
  'Civil Engineering',
  'Information Technology',
  'Electrical Engineering',
  'Chemical Engineering',
  'Administration',
  'Other',
];

export default function LoginPage() {
  const { login, register } = useApp();

  // Shared
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [selectedRole, setSelectedRole] = useState<Role>('Student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Register-only
  const [name, setName] = useState('');
  const [enrollmentId, setEnrollmentId] = useState('');
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setName('');
    setEnrollmentId('');
    setDepartment(DEPARTMENTS[0]);
    setError('');
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  const switchMode = (mode: AuthMode) => {
    setAuthMode(mode);
    resetForm();
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    const ok = login(email, password);
    if (!ok) setError('Invalid email or password. Please try again.');
    setLoading(false);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) return setError('Full name is required.');
    if (password.length < 6) return setError('Password must be at least 6 characters.');
    if (password !== confirmPassword) return setError('Passwords do not match.');
    if (!enrollmentId.trim()) return setError('Enrollment / Staff ID is required.');

    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    const result = register(name.trim(), email, password, REGISTER_ROLE, enrollmentId.trim(), department);
    if (!result.success) setError(result.message);
    setLoading(false);
  };

  const inputClass =
    'w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#7B1C1C]/30 focus:border-[#7B1C1C] transition-all';

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#7B1C1C] via-[#9B2335] to-[#6B0F1A] flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-white/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-white/5 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/3 rounded-full blur-3xl" />
      </div>

      {/* Grid pattern overlay */}
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      <div className="relative w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="relative">
              <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center shadow-2xl shadow-black/30">
                <span className="text-3xl font-black text-[#7B1C1C]">PC</span>
              </div>
              <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-400 rounded-full border-2 border-white flex items-center justify-center">
                <Wifi className="w-2.5 h-2.5 text-white" />
              </div>
            </div>
          </div>
          <h1 className="text-4xl font-black text-white tracking-tight">ParulConnect</h1>
          <p className="text-white/60 mt-1 text-sm font-medium tracking-wider uppercase">
            Smart Campus Recovery Platform
          </p>
          <div className="flex items-center justify-center gap-2 mt-3">
            <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-3 py-1">
              <Cpu className="w-3 h-3 text-green-300" />
              <span className="text-xs text-white/80 font-medium">Powered by Gemini AI</span>
            </div>
          </div>
        </div>

        {/* Card */}
        <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl shadow-black/40 overflow-hidden">
          {/* Role Selector — only shown during login */}
          {authMode === 'login' && (
            <div className="bg-gray-50 border-b border-gray-100 p-1.5 m-4 rounded-2xl flex gap-1.5">
              {(['Student', 'Admin'] as Role[]).map((role) => (
                <button
                  key={role}
                  onClick={() => { setSelectedRole(role); setError(''); }}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm transition-all duration-300 ${
                    selectedRole === role
                      ? 'bg-[#7B1C1C] text-white shadow-lg shadow-[#7B1C1C]/30'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {role === 'Student' ? (
                    <GraduationCap className="w-4 h-4" />
                  ) : (
                    <Shield className="w-4 h-4" />
                  )}
                  {role}
                </button>
              ))}
            </div>
          )}

          <div className="px-6 pb-6">
            {/* Title */}
            <div className="mb-5">
              <h2 className="text-xl font-bold text-gray-900">
                {authMode === 'login'
                  ? selectedRole === 'Admin'
                    ? 'Admin Console'
                    : 'Student Portal'
                  : 'Create Account'}
              </h2>
              <p className="text-sm text-gray-500 mt-0.5">
                {authMode === 'login'
                  ? selectedRole === 'Admin'
                    ? 'Platform management & analytics access'
                    : 'Browse and report campus lost & found items'
                  : 'Register as Student to access ParulConnect'}
              </p>
            </div>

            {/* ── LOGIN FORM ── */}
            {authMode === 'login' && (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClass}
                    placeholder="your@paruluniversity.ac.in"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={`${inputClass} pr-12`}
                      placeholder="Enter your password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700 flex items-start gap-2">
                    <span className="mt-0.5">⚠</span>
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#7B1C1C] hover:bg-[#6B0F1A] text-white py-3.5 rounded-xl font-bold text-sm transition-all duration-300 shadow-lg shadow-[#7B1C1C]/30 hover:shadow-[#7B1C1C]/50 hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Signing In...
                    </>
                  ) : (
                    <>
                      <LogIn className="w-4 h-4" />
                      Sign In to {selectedRole === 'Admin' ? 'Console' : 'Portal'}
                    </>
                  )}
                </button>

                {selectedRole === 'Student' && (
                  <p className="text-center text-sm text-gray-500 pt-1">
                    Don't have an account?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('register')}
                      className="text-[#7B1C1C] font-semibold hover:underline"
                    >
                      Register here
                    </button>
                  </p>
                )}
              </form>
            )}

            {/* ── REGISTER FORM ── */}
            {authMode === 'register' && (
              <form onSubmit={handleRegister} className="space-y-4">
                {/* Full Name */}
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={inputClass}
                    placeholder="e.g. Rupesh Devda"
                    required
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClass}
                    placeholder="your@paruluniversity.ac.in"
                    required
                  />
                </div>

                {/* Enrollment ID */}
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">
                    Enrollment ID
                  </label>
                  <input
                    type="text"
                    value={enrollmentId}
                    onChange={(e) => setEnrollmentId(e.target.value)}
                    className={inputClass}
                    placeholder="PU2024CS0142"
                    required
                  />
                </div>

                {/* Department */}
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">
                    Department
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className={inputClass}
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Password */}
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={`${inputClass} pr-12`}
                      placeholder="Min. 6 characters"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className={`${inputClass} pr-12`}
                      placeholder="Re-enter your password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700 flex items-start gap-2">
                    <span className="mt-0.5">⚠</span>
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#7B1C1C] hover:bg-[#6B0F1A] text-white py-3.5 rounded-xl font-bold text-sm transition-all duration-300 shadow-lg shadow-[#7B1C1C]/30 hover:shadow-[#7B1C1C]/50 hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Creating Account...
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" />
                      Create Student Account
                    </>
                  )}
                </button>

                <p className="text-center text-sm text-gray-500 pt-1">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="text-[#7B1C1C] font-semibold hover:underline"
                  >
                    Sign in
                  </button>
                </p>
              </form>
            )}
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-white/40 text-xs mt-6">
          Parul University - Vadodara, Gujarat &bull; Version 2.4.1
        </p>
      </div>
    </div>
  );
}
