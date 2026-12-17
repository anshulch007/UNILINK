import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  User,
  Building,
  CheckCircle,
  AlertCircle,
  Sun,
  Moon,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  BellRing,
  BookOpen,
  Users
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import './AuthPage.css';

export const AuthPage = ({ initialMode = 'login' }) => {
  const navigate = useNavigate();
  const { loginUser, registerUser } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [mode, setMode] = useState(initialMode);
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [branch, setBranch] = useState('Computer Science & Engineering');
  const [semester, setSemester] = useState('2nd Semester (1st Year)');
  const [studentType, setStudentType] = useState('Hosteller');
  const [hostelBlock, setHostelBlock] = useState('Hostel Block B');
  const [roomNumber, setRoomNumber] = useState('204');
  const [commuteRoute, setCommuteRoute] = useState('University Bus Route #3');
  const [phone, setPhone] = useState('');
  const [bio, setBio] = useState('');

  useEffect(() => {
    setMode(initialMode);
    setStep(1);
    setError('');
    setSuccess('');
  }, [initialMode]);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setStep(1);
    setError('');
    setSuccess('');
    navigate(nextMode === 'login' ? '/login' : '/register');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedEmail = loginEmail.trim();
    if (!trimmedEmail || !loginPassword) {
      setError('Please enter your university email and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await loginUser(trimmedEmail, loginPassword);
      if (!result.success) {
        setError(result.message || 'Invalid email or password.');
        setIsSubmitting(false);
        return;
      }
      navigate('/');
    } catch {
      setError('An unexpected error occurred during sign in. Please try again.');
      setIsSubmitting(false);
    }
  };

  const validateStep1 = () => {
    setError('');
    if (!signupName.trim() || !signupEmail.trim() || !signupPassword) {
      setError('Please complete all required fields.');
      return false;
    }
    if (!signupEmail.includes('@')) {
      setError('Please enter a valid university email address.');
      return false;
    }
    if (signupPassword.length < 6) {
      setError('Password must contain at least 6 characters.');
      return false;
    }
    if (signupPassword !== confirmPassword) {
      setError('Passwords do not match. Please verify your password.');
      return false;
    }
    return true;
  };

  const handleNextStep = () => {
    if (validateStep1()) {
      setStep(2);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateStep1()) {
      setStep(1);
      return;
    }

    setIsSubmitting(true);
    try {
      const user = await registerUser({
        name: signupName.trim(),
        email: signupEmail.trim(),
        password: signupPassword,
        branch,
        semester,
        studentType,
        hostelBlock: studentType === 'Hosteller' ? hostelBlock : null,
        roomNumber: studentType === 'Hosteller' ? roomNumber : null,
        commuteRoute: studentType === 'Day Scholar' ? commuteRoute : null,
        phone: phone.trim(),
        bio: bio.trim() || `${branch} student`
      });

      if (!user) {
        setError('We could not create your account. Please check your details.');
        setIsSubmitting(false);
        return;
      }

      setSuccess('Account registered successfully! Redirecting to campus dashboard...');
      setTimeout(() => navigate('/'), 800);
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <button
        className="auth-theme-switch"
        type="button"
        onClick={toggleTheme}
        aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      >
        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      <section className="auth-showcase">
        <div className="auth-showcase-top">
          <div className="auth-brand-lockup">
            <div className="auth-brand-seal">
              <GraduationCap size={22} strokeWidth={2.2} />
            </div>
            <div>
              <div className="auth-brand-title">UniLink</div>
              <div className="auth-brand-subtitle">Campus Life Platform</div>
            </div>
          </div>
        </div>

        <div className="auth-showcase-content">
          <div className="auth-badge-kicker">
            <ShieldCheck size={14} /> Official Campus Network
          </div>
          <h1>The unified digital space for your university life.</h1>
          <p>
            Connect with campus communities, receive instant residential notices, register
            for events, and collaborate with your peers in one verified platform.
          </p>

          <div className="auth-pillars-grid">
            <div className="auth-pillar-card">
              <div className="auth-pillar-icon">
                <BellRing size={16} />
              </div>
              <div className="auth-pillar-text">
                <strong>HostelConnect Notices</strong>
                <span>Verified circulars targeted to your residential hostel block in real time.</span>
              </div>
            </div>

            <div className="auth-pillar-card">
              <div className="auth-pillar-icon">
                <Users size={16} />
              </div>
              <div className="auth-pillar-text">
                <strong>Clubs & Communities</strong>
                <span>Discover societies, technical fests, hackathons, and cultural events.</span>
              </div>
            </div>

            <div className="auth-pillar-card">
              <div className="auth-pillar-icon">
                <BookOpen size={16} />
              </div>
              <div className="auth-pillar-text">
                <strong>Study Groups & Discussions</strong>
                <span>Organize course circles, share exam notes, and message in real time.</span>
              </div>
            </div>
          </div>
        </div>

        <div className="auth-showcase-footer">
          <span className="auth-status-dot" />
          <span>Encrypted Session • University Information System</span>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-form-card">
          <div className="auth-nav-tabs">
            <button
              type="button"
              className={`auth-nav-tab ${mode === 'login' ? 'active' : ''}`}
              onClick={() => switchMode('login')}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`auth-nav-tab ${mode === 'register' ? 'active' : ''}`}
              onClick={() => switchMode('register')}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div className="auth-alert auth-alert-error" role="alert">
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
              <div>{error}</div>
            </div>
          )}

          {success && (
            <div className="auth-alert auth-alert-success" role="status">
              <CheckCircle size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
              <div>{success}</div>
            </div>
          )}

          {mode === 'login' ? (
            <>
              <div className="auth-header">
                <h2>Welcome back</h2>
                <p>Sign in with your university credentials to continue.</p>
              </div>

              <form onSubmit={handleLogin} className="auth-form" noValidate>
                <div className="auth-field">
                  <label htmlFor="login-email">University Email</label>
                  <div className="auth-input-container">
                    <Mail size={16} className="auth-input-icon" />
                    <input
                      id="login-email"
                      type="email"
                      className="auth-input"
                      placeholder="e.g. aarav.sharma@campus.edu"
                      autoComplete="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      disabled={isSubmitting}
                    />
                  </div>
                </div>

                <div className="auth-field">
                  <label htmlFor="login-password">Password</label>
                  <div className="auth-input-container">
                    <LockKeyhole size={16} className="auth-input-icon" />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      className="auth-input"
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      disabled={isSubmitting}
                    />
                    <button
                      type="button"
                      className="auth-eye-btn"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', color: 'var(--text-muted)' }}>
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      style={{ accentColor: 'var(--primary-accent)' }}
                    />
                    Remember my session
                  </label>
                </div>

                <button
                  type="submit"
                  className="auth-submit-btn"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Verifying Credentials...' : 'Sign In to UniLink'}
                  {!isSubmitting && <ArrowRight size={16} />}
                </button>
              </form>

              <div className="auth-footer-prompt">
                First time using UniLink?{' '}
                <button
                  type="button"
                  className="auth-link-btn"
                  onClick={() => switchMode('register')}
                >
                  Create student account
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="auth-header">
                <h2>Create your student account</h2>
                <p>
                  {step === 1
                    ? 'Step 1 of 2: Set up your campus credentials.'
                    : 'Step 2 of 2: Confirm your department and residential status.'}
                </p>
              </div>

              <div className="auth-step-indicator">
                <div className={`auth-step-pill ${step >= 1 ? 'active' : ''}`}>1</div>
                <span>Account Credentials</span>
                <span style={{ color: 'var(--border-strong)' }}>—</span>
                <div className={`auth-step-pill ${step >= 2 ? 'active' : ''}`}>2</div>
                <span>Campus Profile</span>
              </div>

              {step === 1 ? (
                <div className="auth-form">
                  <div className="auth-field">
                    <label htmlFor="signup-name">Full Name</label>
                    <div className="auth-input-container">
                      <User size={16} className="auth-input-icon" />
                      <input
                        id="signup-name"
                        type="text"
                        className="auth-input"
                        placeholder="e.g. Aman Sharma"
                        autoComplete="name"
                        required
                        value={signupName}
                        onChange={(e) => setSignupName(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="auth-field">
                    <label htmlFor="signup-email">University Email</label>
                    <div className="auth-input-container">
                      <Mail size={16} className="auth-input-icon" />
                      <input
                        id="signup-email"
                        type="email"
                        className="auth-input"
                        placeholder="e.g. aman.s@campus.edu"
                        autoComplete="email"
                        required
                        value={signupEmail}
                        onChange={(e) => setSignupEmail(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="auth-field">
                    <label htmlFor="signup-password">
                      <span>Password</span>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-subtle)', fontWeight: 400 }}>Min 6 characters</span>
                    </label>
                    <div className="auth-input-container">
                      <LockKeyhole size={16} className="auth-input-icon" />
                      <input
                        id="signup-password"
                        type={showPassword ? 'text' : 'password'}
                        className="auth-input"
                        placeholder="Create a strong password"
                        autoComplete="new-password"
                        required
                        value={signupPassword}
                        onChange={(e) => setSignupPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        className="auth-eye-btn"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </div>

                  <div className="auth-field">
                    <label htmlFor="confirm-password">Confirm Password</label>
                    <div className="auth-input-container">
                      <LockKeyhole size={16} className="auth-input-icon" />
                      <input
                        id="confirm-password"
                        type={showConfirmPassword ? 'text' : 'password'}
                        className="auth-input"
                        placeholder="Repeat your password"
                        autoComplete="new-password"
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        className="auth-eye-btn"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                      >
                        {showConfirmPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="auth-submit-btn"
                    onClick={handleNextStep}
                  >
                    Continue to Academic Profile <ArrowRight size={16} />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSignup} className="auth-form">
                  <div className="form-grid-2">
                    <div className="auth-field">
                      <label>Department / Branch</label>
                      <select
                        className="form-select"
                        value={branch}
                        onChange={(e) => setBranch(e.target.value)}
                      >
                        <option>Computer Science & Engineering</option>
                        <option>Computer Science & Engineering (AI & ML)</option>
                        <option>Electronics & Communication</option>
                        <option>Information Technology</option>
                        <option>Mechanical Engineering</option>
                        <option>Civil Engineering</option>
                        <option>Management Studies (MBA)</option>
                      </select>
                    </div>

                    <div className="auth-field">
                      <label>Semester</label>
                      <select
                        className="form-select"
                        value={semester}
                        onChange={(e) => setSemester(e.target.value)}
                      >
                        <option>1st Semester (1st Year)</option>
                        <option>2nd Semester (1st Year)</option>
                        <option>3rd Semester (2nd Year)</option>
                        <option>4th Semester (2nd Year)</option>
                        <option>5th Semester (3rd Year)</option>
                        <option>6th Semester (3rd Year)</option>
                        <option>7th Semester (4th Year)</option>
                        <option>8th Semester (4th Year)</option>
                      </select>
                    </div>
                  </div>

                  <div className="auth-field">
                    <label>Residential Status</label>
                    <div className="residence-segment-grid">
                      <div
                        className={`residence-segment-card ${studentType === 'Hosteller' ? 'selected' : ''}`}
                        onClick={() => setStudentType('Hosteller')}
                      >
                        <Building size={18} style={{ color: studentType === 'Hosteller' ? 'var(--primary-accent)' : 'var(--text-muted)' }} />
                        <div>
                          <strong>Hosteller</strong>
                          <small>Campus resident</small>
                        </div>
                      </div>

                      <div
                        className={`residence-segment-card ${studentType === 'Day Scholar' ? 'selected' : ''}`}
                        onClick={() => setStudentType('Day Scholar')}
                      >
                        <User size={18} style={{ color: studentType === 'Day Scholar' ? 'var(--primary-accent)' : 'var(--text-muted)' }} />
                        <div>
                          <strong>Day Scholar</strong>
                          <small>Daily commuter</small>
                        </div>
                      </div>
                    </div>
                  </div>

                  {studentType === 'Hosteller' ? (
                    <div className="form-grid-2">
                      <div className="auth-field">
                        <label>Hostel Block</label>
                        <select
                          className="form-select"
                          value={hostelBlock}
                          onChange={(e) => setHostelBlock(e.target.value)}
                        >
                          <option>Hostel Block A</option>
                          <option>Hostel Block B</option>
                          <option>Hostel Block C</option>
                          <option>Hostel Block D</option>
                        </select>
                      </div>

                      <div className="auth-field">
                        <label>Room Number</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="e.g. 204"
                          value={roomNumber}
                          onChange={(e) => setRoomNumber(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="auth-field">
                      <label>Commute Route</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. University Bus Route #3 or Metro line"
                        value={commuteRoute}
                        onChange={(e) => setCommuteRoute(e.target.value)}
                      />
                    </div>
                  )}

                  <div className="form-grid-2">
                    <div className="auth-field">
                      <label>Phone Number</label>
                      <input
                        type="tel"
                        className="form-input"
                        placeholder="+91 98765 43210"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                    </div>

                    <div className="auth-field">
                      <label>Short Bio</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. Tech enthusiast, coder"
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setStep(1)}
                      disabled={isSubmitting}
                      style={{ flex: '0 0 auto' }}
                    >
                      <ArrowLeft size={16} /> Back
                    </button>
                    <button
                      type="submit"
                      className="auth-submit-btn"
                      disabled={isSubmitting}
                      style={{ flex: 1, marginTop: 0 }}
                    >
                      {isSubmitting ? 'Registering Account...' : 'Complete Registration'}
                      {!isSubmitting && <CheckCircle size={16} />}
                    </button>
                  </div>
                </form>
              )}

              <div className="auth-footer-prompt">
                Already registered?{' '}
                <button
                  type="button"
                  className="auth-link-btn"
                  onClick={() => switchMode('login')}
                >
                  Sign in here
                </button>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
};
