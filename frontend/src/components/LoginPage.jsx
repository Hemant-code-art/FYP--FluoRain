import { useLanguage } from "../context/LanguageContext";
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import PasswordRecovery from './PasswordRecovery';
import { 
  User, 
  Stethoscope, 
  Lock, 
  Mail, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  AlertCircle, 
  FileBadge,
} from 'lucide-react';

export default function LoginPage() {
  const { t: translate } = useLanguage();
  const { login, register, logout } = useAuth();
  const { bookingAfterSignIn, resumeBooking, showToast } = useApp();

  // Role selection: ONLY 'patient' | 'doctor'
  const [selectedRole, setSelectedRole] = useState('patient');
  
  // Auth Mode: 'signin' | 'signup'
  const [isSignUp, setIsSignUp] = useState(false);
  const [resetToken, setResetToken] = useState(() => new URLSearchParams(window.location.hash.slice(1)).get('reset'));
  const [forgotPassword, setForgotPassword] = useState(false);
  const [passwordUpdated, setPasswordUpdated] = useState(false);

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
          resumeBooking(res.user, res.targetDashboard);
        } else {
          setErrorMsg(res.error || 'Failed to create account.');
        }
      } else {
        // Sign In (Admin can also sign in here seamlessly)
        const res = await login(email, password, selectedRole);
        if (res.success) {
          showToast(`Welcome back, ${res.user.fullName}`);
          resumeBooking(res.user, res.targetDashboard);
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

  const backToSignIn = () => {
    if (resetToken !== null) {
      window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
      setResetToken(null);
    }
    setForgotPassword(false);
    setIsSignUp(false);
    setPassword('');
    setErrorMsg('');
  };

  if (forgotPassword || resetToken !== null) {
    return <PasswordRecovery token={resetToken} initialEmail={email} onBack={backToSignIn} onReset={() => {
      logout();
      backToSignIn();
      setPasswordUpdated(true);
    }} />;
  }

  return (
    <div className="fluo-auth-layout">
      <aside className="fluo-auth-intro">
        <h2>{isSignUp ? translate("Start at your own pace.") : translate("Welcome back to a calmer space")}</h2>
        <p>{translate("Sign in or create a FluoRain account to join Chautari (")}<span lang="ne">चौतारी</span>{translate("), save reflections, or book a counselor.")}</p>
        {bookingAfterSignIn && (
          <div className="auth-booking-notice">
            <strong>{translate("Returning to your booking")}</strong>
            <p>{translate("Sign in as a patient to continue booking with")}{' '}{bookingAfterSignIn.name}.</p>
          </div>
        )}
        <div className="auth-role-note">
          <strong>{translate("Where your account takes you")}</strong>
          <p><b>{translate("Patient accounts")}</b>{' '}{translate("open consultations, daily check-ins, Chautari activity, and privacy controls.")}</p>
          <p><b>{translate("Doctor accounts")}</b>{' '}{translate("open the doctor workspace for profiles, appointments, and clinical records.")}</p>
        </div>
      </aside>
      <div className="fluo-auth-form w-full space-y-4">

        <div className="auth-panel bg-white rounded-xl border border-sky-200 p-5 sm:p-8 space-y-5">
          <h1 className="sr-only">{isSignUp ? translate("Create an account") : translate("Sign In")}</h1>
          {passwordUpdated && !isSignUp && <p role="status" className="text-sm text-emerald-800">{translate('Password updated. Sign in with your new password.')}</p>}
          <div className="auth-mode" role="group" aria-label={translate("Account action")}>
            {[['Sign In', false], ['Sign Up', true]].map(([label, registerMode]) => (
              <button key={label} type="button" aria-pressed={isSignUp === registerMode} disabled={loading} onClick={() => {
                setIsSignUp(registerMode);
                setErrorMsg('');
              }}>{translate(label)}</button>
            ))}
          </div>
          <p className="text-sm font-semibold">{translate("Account role")}</p>
          <div className="auth-role-options grid grid-cols-2 gap-3">
            {/* Patient Option */}
            <button
              type="button"
              aria-pressed={selectedRole === "patient"}
              onClick={() => handleRoleChange('patient')}
              className={`flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-xs font-bold transition-all ${
                selectedRole === 'patient'
                  ? 'bg-white text-sky-800 shadow-sm border border-sky-200'
                  : 'text-slate-600 hover:text-sky-700'
              }`}
            >
              <User className="w-4 h-4 text-sky-500" />
              <span>{translate("Patient Account")}</span>
            </button>

            {/* Doctor Option */}
            <button
              type="button"
              aria-pressed={selectedRole === "doctor"}
              onClick={() => handleRoleChange('doctor')}
              className={`flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-xs font-bold transition-all ${
                selectedRole === 'doctor'
                  ? 'bg-white text-sky-800 shadow-sm border border-sky-200'
                  : 'text-slate-600 hover:text-sky-700'
              }`}
            >
              <Stethoscope className="w-4 h-4 text-sky-500" />
              <span>{translate("Doctor / Counselor")}</span>
            </button>
          </div>

          {/* Error Message */}
          {errorMsg && (
            <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-700 flex items-start gap-2.5 animate-fade-in">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <span>{translate(errorMsg)}</span>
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
              <label className="space-y-1.5 text-xs font-bold text-slate-700">{translate("Phone number")}
                <input type="tel" required autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+977 98XXXXXXXX" className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm font-normal focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-400" />
              </label>
              <label className="space-y-1.5 text-xs font-bold text-slate-700">{translate("Age")}
                <input type="number" required min="13" max="120" value={age} onChange={(e) => setAge(e.target.value)} placeholder={translate("Your age")} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm font-normal focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-400" />
              </label>
              <label className="space-y-1.5 text-xs font-bold text-slate-700">{translate("Sex")}
                <select required value={sex} onChange={(e) => setSex(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm font-normal focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-400"><option value="">{translate("Select")}</option><option value={"Female"}>{translate("Female")}</option><option value={"Male"}>{translate("Male")}</option><option value={"Other"}>{translate("Other")}</option><option value={"Prefer not to say"}>{translate("Prefer not to say")}</option></select>
              </label>
              {selectedRole === 'doctor' && <label className="space-y-1.5 text-xs font-bold text-slate-700">{translate("Professional type")}
                <select required value={professionalType} onChange={(e) => setProfessionalType(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm font-normal focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-400"><option value="">{translate("Select your profession")}</option><option value={"Psychiatrist"}>{translate("Psychiatrist")}</option><option value={"Clinical Psychologist"}>{translate("Clinical Psychologist")}</option><option value={"Counseling Psychologist"}>{translate("Counseling Psychologist")}</option><option value={"Mental Health Counselor"}>{translate("Mental Health Counselor")}</option><option value={"Other licensed mental health professional"}>{translate("Other licensed mental health professional")}</option></select>
              </label>}
              <label className="space-y-1.5 text-xs font-bold text-slate-700 sm:col-span-2">{translate("Address")}
                <textarea required rows="2" autoComplete="street-address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder={translate("Street, city, district")} className="mt-1 w-full resize-y rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm font-normal focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-400" />
              </label>
            </div>}

            {/* License Number (Doctor Sign Up only) */}
            {isSignUp && selectedRole === 'doctor' && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  {translate("Nepal Medical / Psychologists Council License (NMC / NPA)")}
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
                {translate("Email Address")}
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
                {translate("Password")}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={translate("Enter your confidential password")}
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

            {!isSignUp && (
              <button type="button" disabled={loading} className="text-sm font-semibold text-sky-700 hover:underline" onClick={() => {
                setPasswordUpdated(false);
                setForgotPassword(true);
              }}>{translate('Forgot password?')}</button>
            )}
            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 px-4 rounded-xl font-bold text-xs sm:text-sm text-white bg-sky-500 hover:bg-sky-600 active:scale-[0.99] transition shadow-md shadow-sky-300/30 flex items-center justify-center gap-2"
            >
              <span>
                {loading 
                  ? translate("Authenticating...")
                  : isSignUp 
                    ? `Register as ${selectedRole === 'doctor' ? 'Doctor' : 'Patient'}` 
                    : translate("Sign In & Continue")}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>


        </div>



      </div>
    </div>
  );
}
