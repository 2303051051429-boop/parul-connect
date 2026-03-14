import { useState, useEffect } from 'react';
import { X, User, Mail, Hash, Building2, Shield, GraduationCap, Camera, Save, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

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

const AVATAR_COLORS = [
  { bg: 'bg-[#7B1C1C]', text: 'text-white', label: 'Maroon' },
  { bg: 'bg-violet-600', text: 'text-white', label: 'Violet' },
  { bg: 'bg-blue-600', text: 'text-white', label: 'Blue' },
  { bg: 'bg-emerald-600', text: 'text-white', label: 'Green' },
  { bg: 'bg-orange-500', text: 'text-white', label: 'Orange' },
  { bg: 'bg-pink-600', text: 'text-white', label: 'Pink' },
  { bg: 'bg-slate-700', text: 'text-white', label: 'Slate' },
  { bg: 'bg-amber-500', text: 'text-white', label: 'Amber' },
];

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function EditProfileModal({ open, onClose }: Props) {
  const { currentUser, updateProfile } = useApp();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [enrollmentId, setEnrollmentId] = useState('');
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [avatarColor, setAvatarColor] = useState(0);
  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});

  // Sync state when modal opens
  useEffect(() => {
    if (open && currentUser) {
      setName(currentUser.name);
      setEmail(currentUser.email);
      setEnrollmentId(currentUser.enrollmentId);
      setDepartment(currentUser.department);
      const stored = localStorage.getItem(`profile_color_${currentUser.id}`);
      setAvatarColor(stored ? parseInt(stored) : 0);
      setSaved(false);
      setErrors({});
    }
  }, [open, currentUser]);

  if (!currentUser) return null;

  const initials = name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || currentUser.avatar;

  const validate = () => {
    const e: typeof errors = {};
    if (!name.trim()) e.name = 'Name is required';
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email)) e.email = 'Valid email is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    localStorage.setItem(`profile_color_${currentUser.id}`, String(avatarColor));
    updateProfile({
      name: name.trim(),
      email: email.trim(),
      enrollmentId: enrollmentId.trim(),
      department,
      avatar: initials,
    });
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 1200);
  };

  const color = AVATAR_COLORS[avatarColor];

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/40 backdrop-blur-sm z-50 transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />

      {/* Slide-in Panel */}
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-white z-50 shadow-2xl transition-transform duration-300 ease-out flex flex-col ${open ? 'translate-x-0' : 'translate-x-full'}`}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#7B1C1C] to-[#9B2335] px-6 py-5 flex items-center justify-between flex-shrink-0">
          <div>
            <h2 className="text-white font-bold text-lg">Edit Profile</h2>
            <p className="text-white/60 text-xs mt-0.5">Update your personal information</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 bg-white/10 hover:bg-white/20 rounded-xl flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4 text-white" />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto">
          {/* Avatar section */}
          <div className="bg-gray-50 border-b border-gray-100 px-6 py-5">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">
              Avatar Color
            </p>
            <div className="flex items-center gap-4">
              {/* Big avatar preview */}
              <div className={`w-16 h-16 ${color.bg} ${color.text} rounded-2xl flex items-center justify-center shadow-lg flex-shrink-0 relative`}>
                <span className="text-xl font-black">{initials}</span>
                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-white rounded-full border-2 border-gray-100 flex items-center justify-center">
                  <Camera className="w-2.5 h-2.5 text-gray-500" />
                </div>
              </div>

              {/* Color swatches */}
              <div className="flex flex-wrap gap-2">
                {AVATAR_COLORS.map((c, i) => (
                  <button
                    key={i}
                    onClick={() => setAvatarColor(i)}
                    title={c.label}
                    className={`w-7 h-7 ${c.bg} rounded-lg transition-transform hover:scale-110 ${avatarColor === i ? 'ring-2 ring-offset-2 ring-gray-600 scale-110' : ''}`}
                  />
                ))}
              </div>
            </div>

            {/* Role badge */}
            <div className="mt-4 flex items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${currentUser.role === 'Admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                {currentUser.role === 'Admin' ? <Shield className="w-3 h-3" /> : <GraduationCap className="w-3 h-3" />}
                {currentUser.role}
              </span>
              <span className="text-xs text-gray-400">Role cannot be changed</span>
            </div>
          </div>

          {/* Form fields */}
          <div className="px-6 py-5 space-y-5">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => { setName(e.target.value); setErrors((p) => ({ ...p, name: undefined })); }}
                  className={`w-full pl-10 pr-4 py-3 bg-gray-50 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#7B1C1C]/30 focus:border-[#7B1C1C] transition-all ${errors.name ? 'border-red-300 bg-red-50' : 'border-gray-200'}`}
                  placeholder="Your full name"
                />
              </div>
              {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setErrors((p) => ({ ...p, email: undefined })); }}
                  className={`w-full pl-10 pr-4 py-3 bg-gray-50 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#7B1C1C]/30 focus:border-[#7B1C1C] transition-all ${errors.email ? 'border-red-300 bg-red-50' : 'border-gray-200'}`}
                  placeholder="your@paruluniversity.ac.in"
                />
              </div>
              {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
            </div>

            {/* Enrollment / Staff ID */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">
                {currentUser.role === 'Admin' ? 'Staff ID' : 'Enrollment ID'}
              </label>
              <div className="relative">
                <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={enrollmentId}
                  onChange={(e) => setEnrollmentId(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#7B1C1C]/30 focus:border-[#7B1C1C] transition-all"
                  placeholder={currentUser.role === 'Admin' ? 'PU-STAFF-001' : 'PU2024CS0142'}
                />
              </div>
            </div>

            {/* Department */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">
                Department
              </label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#7B1C1C]/30 focus:border-[#7B1C1C] transition-all appearance-none"
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Info note */}
            <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 flex items-start gap-2">
              <span className="text-sm mt-0.5">💡</span>
              <p className="text-xs text-amber-700 leading-relaxed">
                Changes are saved locally on this device. If you need to change your password, please log out and register a new account.
              </p>
            </div>
          </div>
        </div>

        {/* Footer with save button */}
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex-shrink-0">
          <button
            onClick={handleSave}
            className={`w-full py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all duration-300 shadow-lg ${
              saved
                ? 'bg-green-500 shadow-green-500/30 text-white'
                : 'bg-[#7B1C1C] hover:bg-[#6B0F1A] shadow-[#7B1C1C]/30 hover:shadow-[#7B1C1C]/50 hover:-translate-y-0.5 text-white'
            }`}
          >
            {saved ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                Profile Saved!
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Save Changes
              </>
            )}
          </button>
          <button
            onClick={onClose}
            className="w-full mt-2 py-2.5 rounded-xl font-medium text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </>
  );
}
