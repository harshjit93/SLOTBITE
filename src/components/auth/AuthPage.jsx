import React, { useState, useMemo } from 'react';
import {
  GraduationCap,
  Store,
  Mail,
  Lock,
  User,
  Phone,
  Hash,
  MapPin,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle
} from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { useResearch } from '../../context/ResearchContext';

/**
 * Evaluates password strength for the Sign Up indicator bar.
 */
function evaluatePasswordStrength(password) {
  if (!password) return { score: 0, label: '', color: '#DCEBE0', textColor: '#55616D' };
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 9) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { score: 25, label: 'Weak', color: '#F4D3D3', textColor: '#7A2E2E' };
  if (score === 2) return { score: 55, label: 'Fair', color: '#F8EDC8', textColor: '#614B15' };
  if (score === 3) return { score: 80, label: 'Good', color: '#DCEBE0', textColor: '#24523F' };
  return { score: 100, label: 'Strong', color: '#2F6F62', textColor: '#24523F' };
}

export function AuthPage() {
  const { demoAccounts, loginWithCredentials, loginAsDemo, signupAccount } = useAppState();
  const { logEvent } = useResearch();

  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [selectedRole, setSelectedRole] = useState('student'); // 'student' | 'vendor'
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Login fields
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Sign up fields
  const [signupForm, setSignupForm] = useState({
    name: '',
    email: '',
    phone: '',
    rollNo: '',
    canteenName: '',
    counterLabel: 'Counter #3',
    counterLocation: '',
    password: '',
    confirmPassword: ''
  });

  const passwordStrength = useMemo(
    () => evaluatePasswordStrength(signupForm.password),
    [signupForm.password]
  );

  const studentDemo = demoAccounts.find(acc => acc.role === 'student');
  const vendorDemo = demoAccounts.find(acc => acc.role === 'vendor');

  const handleRoleSwitch = (nextRole) => {
    setSelectedRole(nextRole);
    setErrorMsg('');
  };

  const handleModeSwitch = (nextMode) => {
    setMode(nextMode);
    setErrorMsg('');
  };

  const handleInstantDemo = (demo) => {
    if (!demo) return;
    setErrorMsg('');
    const res = loginAsDemo(demo.id);
    if (res.success) {
      logEvent('USER_LOGIN', {
        role: demo.role,
        description: `Demo login as ${demo.name} (${demo.role})`
      });
    } else {
      setErrorMsg(res.error || 'Could not sign into demo account.');
    }
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    const res = loginWithCredentials({
      identifier: loginIdentifier,
      password: loginPassword,
      expectedRole: selectedRole
    });
    if (!res.success) {
      setErrorMsg(res.error);
      return;
    }
    logEvent('USER_LOGIN', {
      role: res.account.role,
      description: `Signed in as ${res.account.name} (${res.account.role})`
    });
  };

  const handleSignupSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (signupForm.password !== signupForm.confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    if (selectedRole === 'student' && !signupForm.rollNo.trim()) {
      setErrorMsg('Please enter your roll number.');
      return;
    }

    if (selectedRole === 'vendor' && !signupForm.canteenName.trim()) {
      setErrorMsg('Please enter your canteen or stall name.');
      return;
    }

    const res = signupAccount({
      role: selectedRole,
      ...signupForm
    });

    if (!res.success) {
      setErrorMsg(res.error);
      return;
    }

    logEvent('USER_SIGNUP', {
      role: res.account.role,
      description: `Created ${res.account.role} account: ${res.account.name}`
    });
  };

  return (
    <div className="min-h-screen bg-[#F8F4EC] text-[#1F2A33] relative overflow-hidden flex items-center justify-center p-4 sm:p-6">
      {/* Subtle Pastel Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-32 -left-32 w-[420px] h-[420px] rounded-full opacity-50 blur-3xl"
        style={{ backgroundColor: '#DCEBE0' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-32 -right-32 w-[440px] h-[440px] rounded-full opacity-50 blur-3xl"
        style={{ backgroundColor: '#FBE0CF' }}
      />

      {/* Single Tidy Centered Dialog Card */}
      <div
        className="relative z-10 w-full max-w-[460px] rounded-[24px] p-6 sm:p-8 border border-[rgba(36,48,58,0.1)]"
        style={{
          backgroundColor: '#FFFFFF',
          boxShadow: '0 14px 40px rgba(36, 48, 58, 0.10)'
        }}
      >
        {/* Brand Lockup */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center gap-2">
            <span
              className="w-3 h-3 rounded-full shrink-0"
              style={{ backgroundColor: '#2F6F62' }}
            />
            <span
              className="text-[24px] font-extrabold tracking-tight"
              style={{ color: '#2F6F62' }}
            >
              SlotBite
            </span>
          </div>
          <p className="text-[13px] text-[#55616D] font-medium mt-1">
            {mode === 'login'
              ? 'Sign in to your campus canteen portal'
              : 'Create your Student or Vendor account'}
          </p>
        </div>

        {/* Mode Toggle: Sign in / Sign up */}
        <div
          className="grid grid-cols-2 p-1 rounded-[14px] border border-[rgba(36,48,58,0.1)] mb-4"
          style={{ backgroundColor: '#F8F4EC' }}
          role="tablist"
          aria-label="Authentication mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            onClick={() => handleModeSwitch('login')}
            className={`py-2 rounded-[10px] text-[13px] font-bold transition-all ${
              mode === 'login'
                ? 'btn-teal-primary shadow-xs'
                : 'text-[#55616D] hover:text-[#1F2A33]'
            }`}
            style={
              mode === 'login'
                ? { backgroundColor: '#2F6F62', color: '#FFFFFF' }
                : undefined
            }
          >
            Sign in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            onClick={() => handleModeSwitch('signup')}
            className={`py-2 rounded-[10px] text-[13px] font-bold transition-all ${
              mode === 'signup'
                ? 'btn-teal-primary shadow-xs'
                : 'text-[#55616D] hover:text-[#1F2A33]'
            }`}
            style={
              mode === 'signup'
                ? { backgroundColor: '#2F6F62', color: '#FFFFFF' }
                : undefined
            }
          >
            Sign up
          </button>
        </div>

        {/* Role Selector: Student / Vendor */}
        <div className="grid grid-cols-2 gap-2.5 mb-5">
          <button
            type="button"
            onClick={() => handleRoleSwitch('student')}
            className={`py-2.5 px-3 rounded-[14px] border text-[13px] font-bold transition-all flex items-center justify-center gap-2 ${
              selectedRole === 'student'
                ? 'ring-2 ring-[#2F6F62]'
                : 'hover:border-[#2F6F62]/40'
            }`}
            style={{
              backgroundColor: selectedRole === 'student' ? '#DCEBE0' : '#F8F4EC',
              borderColor: selectedRole === 'student' ? '#2F6F62' : 'rgba(36,48,58,0.1)',
              color: selectedRole === 'student' ? '#24523F' : '#55616D'
            }}
          >
            <GraduationCap className="w-4 h-4 shrink-0" strokeWidth={2.2} />
            <span>Student</span>
          </button>

          <button
            type="button"
            onClick={() => handleRoleSwitch('vendor')}
            className={`py-2.5 px-3 rounded-[14px] border text-[13px] font-bold transition-all flex items-center justify-center gap-2 ${
              selectedRole === 'vendor'
                ? 'ring-2 ring-[#2F6F62]'
                : 'hover:border-[#2F6F62]/40'
            }`}
            style={{
              backgroundColor: selectedRole === 'vendor' ? '#FBE0CF' : '#F8F4EC',
              borderColor: selectedRole === 'vendor' ? '#2F6F62' : 'rgba(36,48,58,0.1)',
              color: selectedRole === 'vendor' ? '#8A4B1F' : '#55616D'
            }}
          >
            <Store className="w-4 h-4 shrink-0" strokeWidth={2.2} />
            <span>Vendor</span>
          </button>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div
            role="alert"
            className="mb-4 p-3 rounded-[12px] border flex items-start gap-2 text-[12.5px] font-semibold"
            style={{
              backgroundColor: '#F4D3D3',
              borderColor: '#E7AFAF',
              color: '#7A2E2E'
            }}
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={2.2} />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* LOGIN FORM */}
        {mode === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="space-y-3.5">
            <div>
              <label
                htmlFor="login-identifier"
                className="block text-[12.5px] font-semibold text-[#55616D] mb-1"
              >
                {selectedRole === 'student' ? 'Email, phone, or roll no.' : 'Vendor email or phone'}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#7E8B97] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-identifier"
                  type="text"
                  required
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  placeholder={
                    selectedRole === 'student' ? 'aarav@campus.edu' : 'vendor@slotbite.edu'
                  }
                  className="w-full h-11 pl-10 pr-4 rounded-[14px] border border-[rgba(36,48,58,0.16)] bg-[#F8F4EC]/60 focus:bg-white text-[#1F2A33] text-[14px] font-semibold focus:outline-none focus:border-[#2F6F62] transition-colors"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-[12.5px] font-semibold text-[#55616D] mb-1"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#7E8B97] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full h-11 pl-10 pr-11 rounded-[14px] border border-[rgba(36,48,58,0.16)] bg-[#F8F4EC]/60 focus:bg-white text-[#1F2A33] text-[14px] font-semibold focus:outline-none focus:border-[#2F6F62] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#7E8B97] hover:text-[#1F2A33] transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn-teal-primary w-full h-11 rounded-[14px] text-[14px] font-bold text-white shadow-xs flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] transition-all mt-1"
              style={{ backgroundColor: '#2F6F62', color: '#FFFFFF' }}
            >
              <span>
                {selectedRole === 'student' ? 'Sign in as Student' : 'Sign in as Vendor'}
              </span>
              <ArrowRight className="w-4 h-4 text-white" strokeWidth={2.5} />
            </button>
          </form>
        ) : (
          /* SIGN UP FORM */
          <form onSubmit={handleSignupSubmit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-semibold text-[#55616D] mb-1">
                  {selectedRole === 'student' ? 'Full name *' : 'Staff name *'}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#7E8B97] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={signupForm.name}
                    onChange={(e) => setSignupForm({ ...signupForm, name: e.target.value })}
                    placeholder={selectedRole === 'student' ? 'Sneha Kulkarni' : 'Ramesh Uncle'}
                    className="w-full h-10 pl-9 pr-3 rounded-[12px] border border-[rgba(36,48,58,0.16)] bg-[#F8F4EC]/60 focus:bg-white text-[#1F2A33] text-[13.5px] font-semibold focus:outline-none focus:border-[#2F6F62]"
                  />
                </div>
              </div>

              {selectedRole === 'student' ? (
                <div>
                  <label className="block text-[12px] font-semibold text-[#55616D] mb-1">
                    Roll no. *
                  </label>
                  <div className="relative">
                    <Hash className="w-4 h-4 text-[#7E8B97] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      required
                      value={signupForm.rollNo}
                      onChange={(e) =>
                        setSignupForm({ ...signupForm, rollNo: e.target.value.toUpperCase() })
                      }
                      placeholder="24CSE1092"
                      className="w-full h-10 pl-9 pr-3 rounded-[12px] border border-[rgba(36,48,58,0.16)] bg-[#F8F4EC]/60 focus:bg-white text-[#1F2A33] text-[13.5px] font-pass-mono font-bold uppercase focus:outline-none focus:border-[#2F6F62]"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-[12px] font-semibold text-[#55616D] mb-1">
                    Canteen name *
                  </label>
                  <div className="relative">
                    <Store className="w-4 h-4 text-[#7E8B97] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      required
                      value={signupForm.canteenName}
                      onChange={(e) =>
                        setSignupForm({ ...signupForm, canteenName: e.target.value })
                      }
                      placeholder="North Block Express"
                      className="w-full h-10 pl-9 pr-3 rounded-[12px] border border-[rgba(36,48,58,0.16)] bg-[#F8F4EC]/60 focus:bg-white text-[#1F2A33] text-[13.5px] font-semibold focus:outline-none focus:border-[#2F6F62]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[12px] font-semibold text-[#55616D] mb-1">
                  Email *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#7E8B97] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={signupForm.email}
                    onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                    placeholder={
                      selectedRole === 'student' ? 'sneha@campus.edu' : 'canteen@slotbite.edu'
                    }
                    className="w-full h-10 pl-9 pr-3 rounded-[12px] border border-[rgba(36,48,58,0.16)] bg-[#F8F4EC]/60 focus:bg-white text-[#1F2A33] text-[13.5px] font-semibold focus:outline-none focus:border-[#2F6F62]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#55616D] mb-1">
                  Phone *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#7E8B97] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="tel"
                    required
                    value={signupForm.phone}
                    onChange={(e) => setSignupForm({ ...signupForm, phone: e.target.value })}
                    placeholder="9876543210"
                    className="w-full h-10 pl-9 pr-3 rounded-[12px] border border-[rgba(36,48,58,0.16)] bg-[#F8F4EC]/60 focus:bg-white text-[#1F2A33] text-[13.5px] font-semibold focus:outline-none focus:border-[#2F6F62]"
                  />
                </div>
              </div>

              {selectedRole === 'vendor' && (
                <>
                  <div>
                    <label className="block text-[12px] font-semibold text-[#55616D] mb-1">
                      Counter label
                    </label>
                    <input
                      type="text"
                      value={signupForm.counterLabel}
                      onChange={(e) =>
                        setSignupForm({ ...signupForm, counterLabel: e.target.value })
                      }
                      placeholder="Counter #3"
                      className="w-full h-10 px-3 rounded-[12px] border border-[rgba(36,48,58,0.16)] bg-[#F8F4EC]/60 focus:bg-white text-[#1F2A33] text-[13.5px] font-semibold focus:outline-none focus:border-[#2F6F62]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-[#55616D] mb-1">
                      Location
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-[#7E8B97] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={signupForm.counterLocation}
                        onChange={(e) =>
                          setSignupForm({ ...signupForm, counterLocation: e.target.value })
                        }
                        placeholder="Block B, Ground"
                        className="w-full h-10 pl-9 pr-3 rounded-[12px] border border-[rgba(36,48,58,0.16)] bg-[#F8F4EC]/60 focus:bg-white text-[#1F2A33] text-[13.5px] font-semibold focus:outline-none focus:border-[#2F6F62]"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-[12px] font-semibold text-[#55616D] mb-1">
                  Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#7E8B97] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={signupForm.password}
                    onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
                    placeholder="Min. 6 chars"
                    className="w-full h-10 pl-9 pr-9 rounded-[12px] border border-[rgba(36,48,58,0.16)] bg-[#F8F4EC]/60 focus:bg-white text-[#1F2A33] text-[13.5px] font-semibold focus:outline-none focus:border-[#2F6F62]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#7E8B97] hover:text-[#1F2A33]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#55616D] mb-1">
                  Confirm *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#7E8B97] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={signupForm.confirmPassword}
                    onChange={(e) =>
                      setSignupForm({ ...signupForm, confirmPassword: e.target.value })
                    }
                    placeholder="Repeat password"
                    className="w-full h-10 pl-9 pr-9 rounded-[12px] border border-[rgba(36,48,58,0.16)] bg-[#F8F4EC]/60 focus:bg-white text-[#1F2A33] text-[13.5px] font-semibold focus:outline-none focus:border-[#2F6F62]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#7E8B97] hover:text-[#1F2A33]"
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {signupForm.password && (
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] font-semibold">
                  <span className="text-[#55616D]">Password strength</span>
                  <span style={{ color: passwordStrength.textColor }}>{passwordStrength.label}</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#F8F4EC] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${passwordStrength.score}%`,
                      backgroundColor: passwordStrength.color
                    }}
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              className="btn-teal-primary w-full h-11 rounded-[14px] text-[14px] font-bold text-white shadow-xs flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] transition-all mt-1"
              style={{ backgroundColor: '#2F6F62', color: '#FFFFFF' }}
            >
              <span>
                {selectedRole === 'student' ? 'Create Student Account' : 'Create Vendor Account'}
              </span>
              <ArrowRight className="w-4 h-4 text-white" strokeWidth={2.5} />
            </button>
          </form>
        )}

        {/* Compact Demo Accounts Strip inside the dialog */}
        <div className="mt-5 pt-4 border-t border-[rgba(36,48,58,0.08)]">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-[11.5px] font-bold uppercase tracking-wider text-[#7E8B97]">
              Instant Demo Access
            </span>
            <span className="text-[11px] font-medium text-[#7E8B97]">1-click login</span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleInstantDemo(studentDemo)}
              className="py-2.5 px-3 rounded-[12px] border text-[12.5px] font-bold flex items-center justify-center gap-1.5 transition-all hover:shadow-xs active:scale-[0.98]"
              style={{
                backgroundColor: '#DCEBE0',
                borderColor: '#BCD5C3',
                color: '#24523F'
              }}
            >
              <GraduationCap className="w-4 h-4 shrink-0" strokeWidth={2.2} />
              <span>Student Demo</span>
            </button>

            <button
              type="button"
              onClick={() => handleInstantDemo(vendorDemo)}
              className="py-2.5 px-3 rounded-[12px] border text-[12.5px] font-bold flex items-center justify-center gap-1.5 transition-all hover:shadow-xs active:scale-[0.98]"
              style={{
                backgroundColor: '#FBE0CF',
                borderColor: '#F5C7A8',
                color: '#8A4B1F'
              }}
            >
              <Store className="w-4 h-4 shrink-0" strokeWidth={2.2} />
              <span>Vendor Demo</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
