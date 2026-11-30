import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';
import { UI_ARTWORK, LaurelBookCrest } from './BrandAssets';
import { BackgroundViewToggle } from './Navigation';
import {
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  UserCheck,
  Users,
  Calendar,
  Code2,
  Cloud,
  TrendingUp,
  Crown,
  ShieldCheck,
  BarChart3
} from 'lucide-react';

export const LoginScreen: React.FC = () => {
  const { login, isSupabaseAuthConfigured, lastAuthError, clearAuthError, backgroundView } = useApp();

  const [selectedOption, setSelectedOption] = useState<UserRole>('owner');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSelectOption = (option: UserRole) => {
    setSelectedOption(option);
    setErrorMessage(null);
    clearAuthError();
    setUsername('');
    setPassword('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!username.trim() || !password) {
      setErrorMessage('Please enter both your username and password.');
      return;
    }

    setIsLoading(true);
    try {
      await login(username, password, selectedOption);
    } catch (error) {
      console.error('Login request failed:', error);
      setErrorMessage('Unable to sign in. Check your network connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const featureChips = [
    {
      label: '180-Day Main Plan',
      icon: Calendar,
      iconColor: 'text-[#D66F5A]',
      iconBg: 'bg-[#FDF0EB]'
    },
    {
      label: 'DSA in C++ (100 Days)',
      icon: Code2,
      iconColor: 'text-[#D66F5A]',
      iconBg: 'bg-[#FDF0EB]'
    },
    {
      label: 'Azure (100 Days)',
      icon: Cloud,
      iconColor: 'text-[#2563EB]',
      iconBg: 'bg-[#EFF6FF]'
    },
    {
      label: 'Track & Analyze Progress',
      icon: TrendingUp,
      iconColor: 'text-[#D66F5A]',
      iconBg: 'bg-[#FDF0EB]'
    }
  ];

  return (
    <div className="min-h-screen bg-[#F6F1E9] text-[#292929] flex flex-col lg:flex-row relative overflow-hidden">
      {/* Top-Right Global Background View Toggle */}
      <div className="fixed top-4 right-4 sm:right-6 z-40">
        <BackgroundViewToggle />
      </div>

      {/* LEFT HERO SCENE */}
      <div className="relative lg:w-[54%] flex flex-col justify-between px-6 sm:px-10 lg:px-12 pt-6 pb-8 lg:py-10 bg-gradient-to-br from-[#FBF7F0] via-[#F6EFE4] to-[#EFE5D7] overflow-hidden">
        {/* Shared scenic mountain & sunset identity backdrop */}
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
          <img
            src={UI_ARTWORK.masterBackground}
            alt=""
            className={`w-full h-full object-cover object-left-bottom select-none transition-opacity duration-300 ${
              backgroundView ? 'opacity-70' : 'opacity-25'
            }`}
          />
          <div
            className={`absolute inset-0 transition-opacity duration-300 ${
              backgroundView
                ? 'bg-gradient-to-b from-[#FBF7F0]/45 via-[#F6EFE4]/30 to-[#EFE5D7]/45'
                : 'bg-gradient-to-b from-[#FBF7F0]/85 via-[#F6EFE4]/70 to-[#EFE5D7]/80'
            }`}
          />
        </div>
        {/* Warm sunlit window glow */}
        <div
          className="pointer-events-none absolute -top-24 right-10 w-80 h-80 rounded-full bg-[#FDE4CE]/55 blur-3xl z-0"
          aria-hidden="true"
        />

        {/* Top-left Logo Lockup */}
        <div className="relative z-10 flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#F4977E] to-[#D66F5A] text-white flex items-center justify-center shadow-sm">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div className="leading-tight">
            <span className="text-sm font-extrabold tracking-tight text-[#292929] block">
              STEEVEN&apos;S
            </span>
            <span className="text-[11px] font-medium text-[#6B655E] block">
              Preparation Tracker
            </span>
          </div>
        </div>

        {/* Hero Typography + Floating Chips */}
        <div className="relative z-10 my-6 lg:my-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="max-w-lg space-y-3">
            <div className="text-xs sm:text-sm font-bold tracking-[0.28em] text-[#785C4D] uppercase">
              STEEVEN&apos;S
            </div>
            <h1 className="text-4xl sm:text-5xl xl:text-[54px] font-extrabold tracking-tight leading-[1.03] text-[#262524]">
              <span className="italic block">180-Day</span>
              <span className="italic text-[#D26B52] block mt-1">Preparation Tracker</span>
            </h1>

            {/* Hand-drawn terracotta accent underline */}
            <svg viewBox="0 0 260 16" className="w-52 h-3.5 -mt-1" aria-hidden="true">
              <path
                d="M4 11 Q120 2 254 8"
                stroke="#D87158"
                strokeWidth="3.5"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M40 14 Q145 8 220 12"
                stroke="#E7826D"
                strokeWidth="1.8"
                strokeLinecap="round"
                fill="none"
                opacity="0.7"
              />
            </svg>

            <p className="text-sm sm:text-base font-semibold text-[#292929] tracking-wide pt-1">
              Plan &nbsp;•&nbsp; Prepare &nbsp;•&nbsp; Track &nbsp;•&nbsp; Analyze &nbsp;•&nbsp; Achieve
            </p>
            <p className="text-xs sm:text-sm text-[#6B655E] leading-relaxed max-w-md">
              A complete, data-driven preparation platform for GenAI, DSA in C++, and Azure mastery.
            </p>
          </div>

          {/* Floating Feature Chips bridging left panel to dark curved edge */}
          <div className="grid grid-cols-2 sm:grid-cols-1 gap-2.5 w-full sm:w-auto lg:-mr-6 z-20 shrink-0">
            {featureChips.map((chip) => {
              const Icon = chip.icon;
              return (
                <div
                  key={chip.label}
                  className="flex items-center gap-2.5 bg-white/95 backdrop-blur-xs border border-[#E7DDD0] rounded-xl px-3.5 py-2.5 shadow-md"
                >
                  <div className={`w-7 h-7 rounded-lg ${chip.iconBg} ${chip.iconColor} flex items-center justify-center shrink-0`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-bold text-[#292929] whitespace-nowrap">
                    {chip.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Desk Scene Illustration */}
        <div className="relative z-10 mt-4 rounded-2xl overflow-hidden border border-[#E5D8CA] shadow-lg bg-[#F6EFE4] max-w-2xl">
          <img
            src={UI_ARTWORK.loginDeskScene}
            alt="Study desk with GenAI, DSA in C++, Azure books and preparation laptop"
            className="w-full h-48 sm:h-56 lg:h-64 object-cover object-center"
          />
          <div className="absolute bottom-3 right-3 px-3 py-1.5 rounded-lg bg-[#FDE68A] border border-[#F59E0B]/50 shadow-md text-center rotate-[-2deg]">
            <span className="text-[10px] font-bold text-[#78350F] block leading-tight">Goal</span>
            <span className="text-xs font-extrabold text-[#292929] block leading-tight">
              8–12 LPA ✓
            </span>
          </div>
        </div>
      </div>

      {/* Organic Terracotta Curve Divider on Desktop */}
      <svg
        viewBox="0 0 80 900"
        preserveAspectRatio="none"
        className="hidden lg:block absolute top-0 bottom-0 left-[52.5%] w-16 h-full z-10 pointer-events-none"
        aria-hidden="true"
      >
        <path
          d="M18 0 C58 260, -10 580, 32 900 L80 900 L80 0 Z"
          fill="#C9644C"
        />
        <path
          d="M34 0 C74 260, 6 580, 48 900 L80 900 L80 0 Z"
          fill="#222120"
        />
      </svg>

      {/* RIGHT ORGANIC DARK AUTH PANEL */}
      <div className="relative lg:w-[46%] bg-[#222120] flex flex-col justify-center items-center px-5 sm:px-8 py-10 lg:py-12 overflow-hidden">
        {/* Shared twilight mountain & climber identity backdrop */}
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
          <img
            src={UI_ARTWORK.masterBackground}
            alt=""
            className={`w-full h-full object-cover object-[85%_center] select-none transition-opacity duration-300 ${
              backgroundView ? 'opacity-75' : 'opacity-25'
            }`}
          />
          <div
            className={`absolute inset-0 transition-opacity duration-300 ${
              backgroundView
                ? 'bg-gradient-to-b from-[#222120]/35 via-[#222120]/25 to-[#222120]/45'
                : 'bg-gradient-to-b from-[#222120]/75 via-[#222120]/65 to-[#222120]/80'
            }`}
          />
        </div>
        {/* Decorative warm blobs */}
        <div
          className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full bg-[#312E2C] opacity-70"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-16 -right-10 w-64 h-44 rounded-full bg-[#D87158]/90 blur-xs"
          aria-hidden="true"
        />

        {/* Cream Login Card */}
        <div
          className={`relative z-20 w-full max-w-[430px] rounded-[28px] p-6 sm:p-8 shadow-2xl transition-all duration-300 ${
            backgroundView
              ? 'bg-[#FCF9F4]/62 backdrop-blur-md border border-white/55'
              : 'bg-[#FCF9F4] border border-[#E7DDD0]'
          }`}
        >
          {/* Crest Header */}
          <div className="text-center space-y-2 mb-6">
            <div className="flex items-center justify-center gap-2">
              <div className="relative flex items-center justify-center">
                <LaurelBookCrest className="w-16 h-11 opacity-85" />
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="px-2.5 py-1 rounded-lg bg-gradient-to-b from-[#D96D54] to-[#BD553E] text-white font-mono font-extrabold text-xs shadow-sm border border-[#F3B09E]/50">
                    180
                  </span>
                </span>
              </div>
            </div>

            <h2 className="text-xl sm:text-[22px] font-extrabold tracking-tight text-[#262524] leading-snug">
              STEEVEN&apos;S 180-DAY
              <br />
              PREPARATION TRACKER
            </h2>
            <p className="text-xs text-[#6B655E]">
              End-to-End Production RAG Learning System
            </p>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#292929] pt-0.5">
              <Calendar className="w-3.5 h-3.5 text-[#D26B52]" />
              <span>23 Nov 2026 - 21 May 2027</span>
            </div>
          </div>

          {/* Role Toggle Pills */}
          <div className="grid grid-cols-2 gap-2 mb-5 p-1 bg-[#EFE8DD] rounded-xl border border-[#E0D6C8]">
            <button
              type="button"
              onClick={() => handleSelectOption('owner')}
              className={`py-2.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                selectedOption === 'owner'
                  ? 'bg-[#232221] text-white shadow-sm ring-1 ring-[#E7826D]/70'
                  : 'text-[#5A5650] hover:text-[#292929]'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Login as Steeven</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectOption('guest')}
              className={`py-2.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                selectedOption === 'guest'
                  ? 'bg-[#232221] text-white shadow-sm ring-1 ring-[#E7826D]/70'
                  : 'text-[#5A5650] hover:text-[#292929]'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Login as Guest</span>
            </button>
          </div>

          <div className="mb-4 pb-3 border-b border-[#EAE2D6]">
            <div className="flex items-center gap-2">
              <Crown className="w-4 h-4 text-[#E7826D]" />
              <h3 className="text-sm font-bold text-[#292929]">
                {selectedOption === 'owner' ? 'Owner Authentication' : 'Guest Preview Authentication'}
              </h3>
            </div>
            <p className="text-xs text-[#6B655E] mt-1">
              {selectedOption === 'owner'
                ? 'Sign in to access your personal preparation schedule and records.'
                : 'Sign in to preview the syllabus, schedule, and application workflow.'}
            </p>
          </div>

          {(errorMessage || lastAuthError) && (
            <div className="mb-4 p-3 rounded-xl bg-[#FEE2E2] border border-[#FCA5A5] text-[#991B1B] text-xs font-medium">
              {errorMessage || lastAuthError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-[#292929] mb-1.5">
                <span>
                  {selectedOption === 'owner' && isSupabaseAuthConfigured
                    ? 'Owner Email or Username'
                    : 'Username'}
                </span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#736E65]">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={
                    selectedOption === 'owner' && isSupabaseAuthConfigured
                      ? 'Enter Supabase Owner email or Steeven'
                      : 'Enter username'
                  }
                  className="w-full pl-10 pr-3.5 py-2.5 bg-white border border-[#DCD3C6] rounded-xl text-[#292929] text-sm placeholder:text-[#9B968D] focus:outline-none focus:border-[#E7826D] focus:ring-1 focus:ring-[#E7826D] transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#292929] mb-1.5">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#736E65]">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full pl-10 pr-10 py-2.5 bg-white border border-[#DCD3C6] rounded-xl text-[#292929] text-sm placeholder:text-[#9B968D] focus:outline-none focus:border-[#E7826D] focus:ring-1 focus:ring-[#E7826D] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#736E65] hover:text-[#292929] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-3.5 px-4 bg-gradient-to-r from-[#D5674E] to-[#E7826D] hover:from-[#C75A41] hover:to-[#D8725B] text-white text-sm font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 uppercase tracking-wide"
            >
              {isLoading ? (
                <span>Authenticating...</span>
              ) : selectedOption === 'owner' ? (
                <>
                  <span>LOGIN AS STEEVEN</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  <span>LOGIN AS GUEST</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-[#EAE2D6] flex items-center justify-center gap-1.5 text-[11px] font-medium text-[#5A5650]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#292929]" />
            <span>Protected Personal Preparation Environment &nbsp;|&nbsp; Asia/Kolkata</span>
          </div>
        </div>
      </div>
    </div>
  );
};
