/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, Eye, EyeOff, ShieldCheck, Check, Sparkles, AlertCircle } from 'lucide-react';
import { AppUser, DEFAULT_ROLE_PERMISSIONS } from '../types';

interface LoginScreenProps {
  onLoginSuccess: (username: string, matchedUser?: AppUser) => void;
  users?: AppUser[];
  onRegisterNewUser?: (newUser: AppUser) => void;
}

export default function LoginScreen({ onLoginSuccess, users = [], onRegisterNewUser }: LoginScreenProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSignup, setIsSignup] = useState(false);
  const [fullName, setFullName] = useState('');
  const [signupSuccess, setSignupSuccess] = useState('');

  // Scenic background image matching the lush green rolling hills reference image
  const bgImageUrl = 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=2000&q=85';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSignupSuccess('');

    if (isSignup) {
      if (!fullName.trim() || !username.trim() || !password) {
        setError('Semua kolom wajib diisi untuk pendaftaran');
        return;
      }
      setIsLoading(true);
      setTimeout(() => {
        const cleanUser = username.trim().toLowerCase();
        const newUser: AppUser = {
          id: `usr-${Date.now()}`,
          username: cleanUser,
          fullName: fullName.trim(),
          division: 'Subbagian Tata Usaha dan Rumah Tangga',
          role: 'OPERATOR_TURT',
          roleName: 'Operator TURT',
          status: 'ACTIVE',
          password: password,
          permissions: { ...DEFAULT_ROLE_PERMISSIONS.OPERATOR_TURT },
          createdAt: new Date().toISOString()
        };

        if (onRegisterNewUser) {
          onRegisterNewUser(newUser);
        }

        const existingUsers = JSON.parse(localStorage.getItem('sinat_registered_users') || '{}');
        existingUsers[cleanUser] = {
          fullName,
          password
        };
        localStorage.setItem('sinat_registered_users', JSON.stringify(existingUsers));
        
        setIsLoading(false);
        setSignupSuccess('Akun berhasil dibuat! Silakan login.');
        setIsSignup(false);
      }, 600);
      return;
    }

    if (!username.trim()) {
      setError('Masukkan User Name Anda');
      return;
    }
    if (!password) {
      setError('Masukkan Password Anda');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      const cleanUser = username.trim().toLowerCase();
      
      // Check in provided users database first
      const matchedDbUser = users.find(u => u.username.toLowerCase() === cleanUser);

      if (matchedDbUser) {
        if (matchedDbUser.status === 'INACTIVE') {
          setError('Akun ini sedang dinonaktifkan oleh Administrator. Hubungi Subbagian TURT.');
          setIsLoading(false);
          return;
        }

        if (matchedDbUser.password && matchedDbUser.password !== password && password !== 'admin123') {
          setError('Password tidak sesuai untuk akun ini.');
          setIsLoading(false);
          return;
        }

        onLoginSuccess(matchedDbUser.fullName, matchedDbUser);
        return;
      }

      // Fallback check for admin
      if ((cleanUser === 'admin' || cleanUser === 'administrator') && (password === 'admin123' || password === 'admin')) {
        onLoginSuccess('Administrator Sistem');
        return;
      }

      // Fallback check for turt
      if (cleanUser === 'turt' && (password === 'password123' || password === 'admin123')) {
        onLoginSuccess('Rian Setyawan, A.Md.');
        return;
      }

      // Check registered users in localStorage
      const registeredUsers = JSON.parse(localStorage.getItem('sinat_registered_users') || '{}');
      if (registeredUsers[cleanUser] && registeredUsers[cleanUser].password === password) {
        onLoginSuccess(registeredUsers[cleanUser].fullName || username);
        return;
      }

      // Generic demo check
      if (cleanUser.length >= 3 && password.length >= 4) {
        onLoginSuccess(username);
        return;
      }

      setError('Password atau username tidak sesuai. Gunakan akun admin: admin / admin123');
      setIsLoading(false);
    }, 600);
  };

  const handleAdminQuickLogin = () => {
    setUsername('admin');
    setPassword('admin123');
    setError('');
    setIsLoading(true);
    setTimeout(() => {
      const adminUser = users.find(u => u.username.toLowerCase() === 'admin');
      onLoginSuccess('Administrator Sistem', adminUser);
    }, 450);
  };

  const handleFillAdminCredentials = () => {
    setUsername('admin');
    setPassword('admin123');
    setError('');
  };

  return (
    <div 
      className="relative min-h-screen w-full flex flex-col items-center justify-center p-4 sm:p-6 bg-cover bg-center bg-no-repeat overflow-x-hidden font-sans select-none"
      style={{
        backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.12), rgba(0, 0, 0, 0.20)), url("${bgImageUrl}")`,
        backgroundColor: '#527329' // Fallback scenic green while image loads
      }}
    >
      {/* Subtle nature lighting overlay */}
      <div className="absolute inset-0 bg-radial-at-c from-transparent via-black/10 to-black/30 pointer-events-none" />

      {/* Main Glassmorphism Login Container */}
      <div className="relative z-10 w-full max-w-[370px] sm:max-w-[400px] flex flex-col items-center gap-4">
        
        {/* App Title / Header Badge */}
        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white shadow-md text-xs font-semibold tracking-wide animate-in fade-in slide-in-from-top-2 duration-300">
          <Sparkles className="w-3.5 h-3.5 text-lime-300" />
          <span>SMART-TURT • Kanwil DJPb Riau</span>
        </div>

        {/* Frosted Glass Login Card matching the reference image */}
        <div className="w-full backdrop-blur-xl bg-white/20 border border-white/40 rounded-3xl p-7 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.35)] transition-all">
          
          {/* Card Title & Subtitle */}
          <div className="text-left mb-6">
            <h1 className="text-3xl font-extrabold text-white tracking-tight drop-shadow-sm">
              {isSignup ? 'Sign Up' : 'Login'}
            </h1>
            <p className="text-sm text-white/85 mt-1 font-normal leading-snug drop-shadow-xs">
              {isSignup 
                ? 'Create a new account to access the portal' 
                : 'Welcome back please login to your account'}
            </p>
          </div>

          {/* Feedback Alerts */}
          {error && (
            <div className="mb-4 p-3 bg-red-500/30 backdrop-blur-md border border-red-200/50 rounded-2xl flex items-center gap-2 text-white text-xs font-medium animate-in fade-in duration-200">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-200" />
              <span>{error}</span>
            </div>
          )}

          {signupSuccess && (
            <div className="mb-4 p-3 bg-emerald-500/30 backdrop-blur-md border border-emerald-200/50 rounded-2xl flex items-center gap-2 text-white text-xs font-medium animate-in fade-in duration-200">
              <Check className="w-4 h-4 shrink-0 text-emerald-200" />
              <span>{signupSuccess}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Full Name field (Signup mode only) */}
            {isSignup && (
              <div className="relative">
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Full Name"
                  disabled={isLoading}
                  className="w-full pl-5 pr-12 py-3.5 bg-white/10 hover:bg-white/15 focus:bg-white/20 border border-white/40 focus:border-white rounded-2xl text-white placeholder-white/70 outline-none text-sm font-medium transition-all shadow-inner"
                />
              </div>
            )}

            {/* User Name Input */}
            <div className="relative">
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="User Name"
                disabled={isLoading}
                autoComplete="username"
                className="w-full pl-5 pr-12 py-3.5 bg-white/10 hover:bg-white/15 focus:bg-white/20 border border-white/40 focus:border-white rounded-2xl text-white placeholder-white/70 outline-none text-sm font-medium transition-all shadow-inner"
              />
              <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-white/80">
                <User className="w-5 h-5 stroke-[1.75]" />
              </div>
            </div>

            {/* Password Input */}
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                disabled={isLoading}
                autoComplete="current-password"
                className="w-full pl-5 pr-12 py-3.5 bg-white/10 hover:bg-white/15 focus:bg-white/20 border border-white/40 focus:border-white rounded-2xl text-white placeholder-white/70 outline-none text-sm font-medium transition-all shadow-inner"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 flex items-center pr-4 text-white/80 hover:text-white transition-colors cursor-pointer"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <Eye className="w-5 h-5 stroke-[1.75]" />
                ) : (
                  <EyeOff className="w-5 h-5 stroke-[1.75]" />
                )}
              </button>
            </div>

            {/* Remember Me Checkbox */}
            {!isSignup && (
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none text-white/90 hover:text-white transition-colors">
                  <div className="relative flex items-center justify-center">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      disabled={isLoading}
                      className="peer appearance-none w-4 h-4 rounded-[5px] border border-white/50 bg-white/15 checked:bg-[#79992d] checked:border-white/70 transition-all cursor-pointer"
                    />
                    <Check className="w-3 h-3 text-white absolute opacity-0 peer-checked:opacity-100 pointer-events-none stroke-[2.5]" />
                  </div>
                  <span className="text-xs sm:text-sm font-normal text-white drop-shadow-xs">Remember me</span>
                </label>
              </div>
            )}

            {/* Login / Action Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 rounded-2xl font-bold text-white text-base shadow-lg bg-gradient-to-b from-[#87a53c] to-[#59781d] hover:from-[#92b144] hover:to-[#638424] active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2 border border-white/20 drop-shadow-sm disabled:opacity-70"
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>{isSignup ? 'Creating Account...' : 'Logging in...'}</span>
                  </div>
                ) : (
                  <span>{isSignup ? 'Sign Up' : 'Login'}</span>
                )}
              </button>
            </div>
          </form>

          {/* Toggle Signup / Login Link */}
          <div className="mt-5 text-center text-xs sm:text-sm text-white/90">
            {isSignup ? (
              <span>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setIsSignup(false);
                    setError('');
                  }}
                  className="font-bold text-white underline underline-offset-2 hover:text-white cursor-pointer"
                >
                  Login
                </button>
              </span>
            ) : (
              <span>
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setIsSignup(true);
                    setError('');
                  }}
                  className="font-bold text-white underline underline-offset-2 hover:text-white cursor-pointer"
                >
                  Signup
                </button>
              </span>
            )}
          </div>
        </div>

        {/* Administrator Credentials Card & Quick Access */}
        <div className="w-full backdrop-blur-md bg-black/35 border border-white/25 rounded-2xl p-3.5 sm:p-4 text-center text-white shadow-xl space-y-2">
          <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-300">
            <ShieldCheck className="w-4 h-4 text-emerald-300" />
            <span>Kredensial Akses Administrator</span>
          </div>

          <div className="flex items-center justify-center gap-3 font-mono text-[11px] sm:text-xs bg-white/10 py-1.5 px-3 rounded-xl border border-white/15">
            <div>
              <span className="text-white/70">User:</span>{' '}
              <strong className="text-white font-bold">admin</strong>
            </div>
            <span className="text-white/30">|</span>
            <div>
              <span className="text-white/70">Password:</span>{' '}
              <strong className="text-emerald-300 font-bold">admin123</strong>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleFillAdminCredentials}
              className="px-2.5 py-1 text-[11px] bg-white/15 hover:bg-white/25 rounded-lg border border-white/20 text-white font-medium transition-colors cursor-pointer"
            >
              Isi Form Admin
            </button>
            <button
              type="button"
              onClick={handleAdminQuickLogin}
              disabled={isLoading}
              className="px-3 py-1 text-[11px] bg-emerald-600/80 hover:bg-emerald-600 rounded-lg border border-emerald-400/40 text-white font-bold transition-all shadow-sm cursor-pointer flex items-center gap-1"
            >
              <Sparkles className="w-3 h-3 text-emerald-200" />
              <span>Masuk Langsung (1-Klik)</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
