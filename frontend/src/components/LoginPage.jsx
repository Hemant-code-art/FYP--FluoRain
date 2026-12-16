import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { 
  User, 
  Stethoscope, 
  Lock, 
  Mail, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  ArrowLeft, 
  AlertCircle, 
  Shield, 
  FileBadge,
  Sparkles
} from 'lucide-react';

export default function LoginPage() {
  const { login, register } = useAuth();
  const { setCurrentView, showToast } = useApp();

  // Role selection: ONLY 'patient' | 'doctor'
  const [selectedRole, setSelectedRole] = useState('patient');
  
  // Auth Mode: 'signin' | 'signup'
  const [isSignUp, setIsSignUp] = useState(false);

  // Form Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [age, setAge] = useState('');
  const [sex, setSex] = useState('');
  const [professionalType, setProfessionalType] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Status & Feedback
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Handle Role Tab Change
  const handleRoleChange = (role) => {
    setSelectedRole(role);
    setErrorMsg('');
    setIsSignUp(false);
    setEmail('');
    setPassword('');
  };

  // Form Submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      if (isSignUp) {
        // Validation for registration (Patient or Doctor only)
        if (!fullName.trim()) {
          setErrorMsg('Full legal name is required.');
          setLoading(false);
          return;
        }
        if (selectedRole === 'doctor' && !licenseNumber.trim()) {
          setErrorMsg('NMC or NPA Medical Registration License number is required for practitioners.');
          setLoading(false);
          return;
        }

        const res = await register({
          fullName,
          email,
          password,
          role: selectedRole,
          phone,
          address,
          age: Number(age),
          sex,
          professionalType: selectedRole === 'doctor' ? professionalType : undefined,
          license: selectedRole === 'doctor' ? licenseNumber : undefined
        });

        if (res.success) {
          showToast(`Account created! Welcome, ${res.user.fullName}`);
          setCurrentView(res.targetDashboard);
        } else {
          setErrorMsg(res.error || 'Failed to create account.');
        }
      } else {
        // Sign In (Admin can also sign in here seamlessly)
        const res = await login(email, password, selectedRole);
        if (res.success) {
          showToast(`Welcome back, ${res.user.fullName}`);
          setCurrentView(res.targetDashboard);
        } else {
          setErrorMsg(res.error || 'Authentication failed. Please check your email and password.');
        }
      }
    } catch (err) {
      setErrorMsg('An unexpected authentication error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] py-12 px-4 sm:px-6 lg:px-8 bg-[#F0F8FF] flex items-center justify-center">
      <div className="max-w-xl w-full space-y-6">
        
        {/* Top Return Button */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setCurrentView('landing')}
            className="inline-flex items-center gap-2 text-xs font-bold text-sky-700 hover:text-sky-900 bg-white px-3.5 py-2 rounded-xl border border-sky-200 shadow-2xs hover:bg-sky-50 transition"
          >
            <ArrowLeft className="w-4 h-4 text-sky-600" />
            <span>Return to FluoRain Website</span>
          </button>

          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            Protected Platform Access
          </span>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-3xl border border-sky-200/90 shadow-xl p-6 sm:p-10 space-y-6">
          
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-sky-50 border border-sky-200 text-sky-600 mb-1 shadow-2xs">
              {selectedRole === 'patient' && <User className="w-6 h-6" />}
              {selectedRole === 'doctor' && <Stethoscope className="w-6 h-6" />}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F2942] tracking-tight">
              {isSignUp ? `Create ${selectedRole === 'doctor' ? 'Doctor' : 'Patient'} Account` : 'Sign In'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Access your personalized mental health workspace on FluoRain
            </p>
          </div>

          {/* 2 Role Selection Tabs: Patient & Doctor */}
          <div className="grid grid-cols-2 gap-2 p-1.5 bg-sky-50/80 rounded-2xl border border-sky-100">
            {/* Patient Option */}
            <button
              type="button"
              onClick={() => handleRoleChange('patient')}
              className={`flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-xs font-bold transition-all ${
                selectedRole === 'patient'
                  ? 'bg-white text-sky-800 shadow-sm border border-sky-200'
                  : 'text-slate-600 hover:text-sky-700'
              }`}
            >
              <User className="w-4 h-4 text-sky-500" />
              <span>Patient Account</span>
            </button>

            {/* Doctor Option */}
            <button
              type="button"
              onClick={() => handleRoleChange('doctor')}
              className={`flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-xs font-bold transition-all ${
                selectedRole === 'doctor'
                  ? 'bg-white text-sky-800 shadow-sm border border-sky-200'
                  : 'text-slate-600 hover:text-sky-700'
              }`}
            >
              <Stethoscope className="w-4 h-4 text-sky-500" />
              <span>Doctor / Counselor</span>
            </button>
          </div>

          {/* Role Explanatory Banner */}
          {selectedRole === 'doctor' ? (
            <div className="p-3.5 bg-sky-50/80 border border-sky-200 rounded-2xl text-xs text-sky-900 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-sky-800">
                <FileBadge className="w-4 h-4 text-sky-600 shrink-0" />
                <span>NMC / NPA Registered Practitioner Workspace</span>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Licensed psychologists and counselors manage telehealth appointments, clinical session notes, and eSewa balances.
              </p>
            </div>
          ) : (
            <div className="p-3.5 bg-sky-50/80 border border-sky-200 rounded-2xl text-xs text-sky-900 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-sky-800">
                <User className="w-4 h-4 text-sky-600 shrink-0" />
                <span>Confidential Patient Workspace</span>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Manage consultations, log daily mood check-ins, join Chautari peer discussions, and access encrypted video sessions.
              </p>
            </div>
          )}

          {/* Error Message */}
          {errorMsg && (
            <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-700 flex items-start gap-2.5 animate-fade-in">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Full Name (Sign Up only) */}
            {isSignUp && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  {selectedRole === 'doctor' ? 'Full Name & Academic Title' : 'Full Legal Name'}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={selectedRole === 'doctor' ? 'Your professional name' : 'Your full name'}
                    className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-slate-50/60 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-400 focus:bg-white transition"
                  />
                </div>
              </div>
            )}

            {isSignUp && <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5 text-xs font-bold text-slate-700">Phone number
                <input type="tel" required autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+977 98XXXXXXXX" className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm font-normal focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-400" />
              </label>
              <label className="space-y-1.5 text-xs font-bold text-slate-700">Age
                <input type="number" required min="13" max="120" value={age} onChange={(e) => setAge(e.target.value)} placeholder="Your age" className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm font-normal focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-400" />
              </label>
              <label className="space-y-1.5 text-xs font-bold text-slate-700">Sex
                <select required value={sex} onChange={(e) => setSex(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm font-normal focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-400"><option value="">Select</option><option>Female</option><option>Male</option><option>Other</option><option>Prefer not to say</option></select>
              </label>
              {selectedRole === 'doctor' && <label className="space-y-1.5 text-xs font-bold text-slate-700">Professional type
                <select required value={professionalType} onChange={(e) => setProfessionalType(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm font-normal focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-400"><option value="">Select your profession</option><option>Psychiatrist</option><option>Clinical Psychologist</option><option>Counseling Psychologist</option><option>Mental Health Counselor</option><option>Other licensed mental health professional</option></select>
              </label>}
              <label className="space-y-1.5 text-xs font-bold text-slate-700 sm:col-span-2">Address
                <textarea required rows="2" autoComplete="street-address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street, city, district" className="mt-1 w-full resize-y rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm font-normal focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-400" />
              </label>
            </div>}

            {/* License Number (Doctor Sign Up only) */}
            {isSignUp && selectedRole === 'doctor' && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Nepal Medical / Psychologists Council License (NMC / NPA)
                </label>
                <div className="relative">
                  <FileBadge className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={licenseNumber}
                    onChange={(e) => setLicenseNumber(e.target.value)}
                    placeholder="e.g., NMC Reg. #38421 or NPA Reg. #1094"
                    className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-slate-50/60 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-400 focus:bg-white transition"
                  />
                </div>
              </div>
            )}

            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-slate-50/60 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-400 focus:bg-white transition"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your confidential password"
                  className="w-full pl-10 pr-10 py-2.5 text-xs sm:text-sm bg-slate-50/60 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-400 focus:bg-white transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 px-4 rounded-xl font-bold text-xs sm:text-sm text-white bg-sky-500 hover:bg-sky-600 active:scale-[0.99] transition shadow-md shadow-sky-300/30 flex items-center justify-center gap-2"
            >
              <span>
                {loading 
                  ? 'Authenticating...' 
                  : isSignUp 
                    ? `Register as ${selectedRole === 'doctor' ? 'Doctor' : 'Patient'}` 
                    : 'Sign In'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Sign In vs Sign Up Toggle */}
          <div className="text-center pt-2 border-t border-sky-100">
            <p className="text-xs text-slate-500">
              {isSignUp ? 'Already registered?' : `Don't have a ${selectedRole} account yet?`}
              {' '}
              <button
                type="button"
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setErrorMsg('');
                }}
                className="font-bold text-sky-600 hover:text-sky-800 hover:underline transition"
              >
                {isSignUp ? 'Sign In here' : `Create ${selectedRole} Account`}
              </button>
            </p>
          </div>

        </div>

        {/* Footer Note */}
        <div className="text-center text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
          <Shield className="w-3.5 h-3.5 text-sky-500" />
          <span>Encrypted Session Storage • Compliant with Nepal Health Data Standards</span>
        </div>

      </div>
    </div>
  );
}
