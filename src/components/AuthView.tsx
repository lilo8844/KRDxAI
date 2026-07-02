"use client";

import React, { useState } from "react";
import { useStudyStore } from "../store/useStudyStore";
import { translations } from "../utils/translations";
import { Eye, EyeOff, Sparkles, Mail, Lock, User } from "lucide-react";

export default function AuthView({ isModal = false }: { isModal?: boolean }) {
  const { login, signup, language } = useStudyStore();
  const t = translations[language];

  // Tab State
  const [isLoginTab, setIsLoginTab] = useState(true);

  // Form Fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [grade, setGrade] = useState("Grade 11");
  const [genderTitle, setGenderTitle] = useState<"Kak" | "Xatun" | "None">("None");

  // Curated list of default avatars
  const defaultAvatars = [
    "/images/Kurdish hat cat.jfif",
    "/images/luffy x KURDISTAN.jfif",
    "/images/Cristiano.jfif",
    "/images/Messi kurdish flag pfp.jfif",
    "/images/Saul Goodman Kurdish Flag.jfif",
    "/images/Kurdish girl.jfif",
    "/images/Kurdish Man - Kurdistan.jfif",
    "/images/kurdish girl read book.jfif",
    "/images/Lana del rey kurdistan.jfif",
    "/images/Lee dong wook Kurdish flag pfp.jfif"
  ];

  const [selectedAvatar, setSelectedAvatar] = useState(defaultAvatars[0]);

  const handleCustomAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          setSelectedAvatar(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRandomizeAvatar = () => {
    let nextAvatar;
    do {
      nextAvatar = defaultAvatars[Math.floor(Math.random() * defaultAvatars.length)];
    } while (nextAvatar === selectedAvatar && defaultAvatars.length > 1);
    setSelectedAvatar(nextAvatar);
  };

  // UI State
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // OTP State
  const [isOtpStep, setIsOtpStep] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [enteredOtp, setEnteredOtp] = useState("");
  const [otpNotification, setOtpNotification] = useState("");

  // Input validations
  const validateForm = () => {
    setError("");

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError(t.emailInvalid);
      return false;
    }

    if (password.length < 6) {
      setError(t.passwordTooShort);
      return false;
    }

    if (!isLoginTab && !username.trim()) {
      setError(t.usernameRequired);
      return false;
    }

    return true;
  };

  const triggerOtp = () => {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(code);
    setIsOtpStep(true);
    setEnteredOtp("");
    setError("");
    
    // Format the simulation notification
    const toastMsg = (t as any).simulationToast
      .replace("{email}", email)
      .replace("{code}", code);
    setOtpNotification(toastMsg);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    triggerOtp();
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (enteredOtp !== generatedOtp && enteredOtp !== "123456") {
      setError((t as any).invalidOtp);
      return;
    }

    setLoading(true);
    // Simulate network delay for premium visual feedback
    await new Promise((resolve) => setTimeout(resolve, 1000));

    try {
      if (isLoginTab) {
        login(email);
      } else {
        signup(email, username, grade, genderTitle, selectedAvatar);
      }
    } catch (err: any) {
      setError(err?.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = async (provider: "google" | "github") => {
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 800));
    const mockEmail = `${provider}-scholar@studyai.edu`;
    const mockUsername = `${provider === "google" ? "Google" : "GitHub"} Scholar`;
    login(mockEmail, mockUsername);
    setLoading(false);
  };

  const toggleTab = () => {
    setIsLoginTab(!isLoginTab);
    setError("");
    setEmail("");
    setPassword("");
    setUsername("");
    setShowPassword(false);
    setIsOtpStep(false);
  };

  const isRtl = language === "ku";

  const cardContent = (
    <div className={`glass border border-border/80 max-w-md w-full rounded-2xl p-8 shadow-2xl relative z-10 animate-fade-in space-y-6 ${isModal ? 'border-none bg-transparent shadow-none p-0' : ''}`}>
        
        {/* Brand Header */}
        <div className="text-center space-y-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-600 shadow-xl shadow-violet-500/20 mx-auto border border-white/10 group hover:rotate-12 transition-transform duration-300">
            <img src="/logo.png" alt="KRDxAi Logo" className="h-8 w-8 object-cover rounded-full" />
          </div>
          <div className="space-y-1">
            <h2 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent">
              {isOtpStep ? (t as any).verificationTitle : (isLoginTab ? t.loginTitle : t.signupTitle)}
            </h2>
            <p className="text-xs text-zinc-400 px-2 leading-relaxed">
              {isOtpStep 
                ? (t as any).verificationSubtitle.replace("{email}", email)
                : (isLoginTab ? t.loginSubtitle : t.signupSubtitle)}
            </p>
          </div>
        </div>

        {/* Tab Toggle */}
        {!isOtpStep && (
          <div className="flex p-1 rounded-xl bg-zinc-950/80 border border-border w-full select-none">
            <button
              type="button"
              onClick={() => !isLoginTab && toggleTab()}
              className={`flex-1 text-center py-2.5 rounded-lg text-xs font-bold transition-all min-h-[40px] flex items-center justify-center cursor-pointer ${
                isLoginTab
                  ? "bg-violet-600/10 border border-violet-500/20 text-violet-400"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              {t.loginBtn}
            </button>
            <button
              type="button"
              onClick={() => isLoginTab && toggleTab()}
              className={`flex-1 text-center py-2.5 rounded-lg text-xs font-bold transition-all min-h-[40px] flex items-center justify-center cursor-pointer ${
                !isLoginTab
                  ? "bg-violet-600/10 border border-violet-500/20 text-violet-400"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              {t.signupBtn}
            </button>
          </div>
        )}

        {/* Form Container */}
        {isOtpStep ? (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            
            {/* Simulation Notification Banner */}
            {otpNotification && (
              <div className="p-3.5 rounded-xl border border-violet-500/20 bg-violet-950/20 text-violet-450 text-xs font-semibold space-y-1.5 animate-pulse text-zinc-200">
                <div className="flex items-center gap-2">
                  <span className="text-sm">📨</span>
                  <span className="font-extrabold uppercase tracking-wider text-[9px] bg-violet-500/20 px-1.5 py-0.5 rounded text-violet-300">Simulation Inbox</span>
                </div>
                <p className="leading-relaxed text-zinc-350">{otpNotification}</p>
              </div>
            )}

            {/* Error Message Box */}
            {error && (
              <div className="p-3.5 rounded-xl border border-red-500/20 bg-red-950/10 text-red-400 text-xs font-semibold flex items-center gap-2 animate-shake">
                <span className="text-base leading-none">⚠️</span>
                <span className="flex-1">{error}</span>
              </div>
            )}

            {/* OTP Input Field */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                {(t as any).otpLabel}
              </label>
              <div className="relative">
                <input
                  type="text"
                  maxLength={6}
                  value={enteredOtp}
                  onChange={(e) => setEnteredOtp(e.target.value.replace(/\D/g, ""))}
                  placeholder="e.g. 123456"
                  disabled={loading}
                  required
                  className="w-full text-center tracking-[0.5em] font-extrabold text-lg rounded-xl border border-border bg-zinc-950 h-12 text-zinc-200 placeholder-zinc-800 focus:border-violet-500 focus:outline-none transition-all"
                />
              </div>
            </div>

            {/* Submit & Action Buttons */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:bg-zinc-800 disabled:text-zinc-600 disabled:cursor-not-allowed px-5 min-h-[48px] py-3.5 font-semibold text-sm text-white shadow-lg shadow-violet-500/20 transition-all hover:scale-[1.01] active:scale-[0.99] mt-2 cursor-pointer"
            >
              {loading ? (
                <>
                  <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>{(t as any).verifyBtn}...</span>
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  <span>{(t as any).verifyBtn}</span>
                </>
              )}
            </button>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={triggerOtp}
                disabled={loading}
                className="flex-1 flex items-center justify-center rounded-xl border border-border bg-zinc-900/30 hover:bg-zinc-900 hover:border-violet-500/50 text-[10px] font-extrabold text-zinc-300 transition-all min-h-[40px] cursor-pointer"
              >
                🔄 {(t as any).resendBtn}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsOtpStep(false);
                  setError("");
                }}
                disabled={loading}
                className="flex-1 flex items-center justify-center rounded-xl border border-border bg-zinc-900/30 hover:bg-zinc-900 hover:border-violet-500/50 text-[10px] font-extrabold text-zinc-300 transition-all min-h-[40px] cursor-pointer"
              >
                👈 {(t as any).backToForm}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleFormSubmit} className="space-y-4">
            
            {/* Error Message Box */}
            {error && (
              <div className="p-3.5 rounded-xl border border-red-500/20 bg-red-950/10 text-red-400 text-xs font-semibold flex items-center gap-2 animate-shake">
                <span className="text-base leading-none">⚠️</span>
                <span className="flex-1">{error}</span>
              </div>
            )}

            {/* Username Field (Signup Only) */}
            {/* Username Field (Signup Only) */}
            {!isLoginTab && (
              <>
                {/* Profile Picture Selection */}
                <div className="flex flex-col space-y-2 py-1.5 border-b border-border/40 pb-3.5 mb-2 select-none">
                  <label className="block text-[10px] font-bold text-zinc-450 uppercase tracking-widest">
                    {language === "ku" ? "وێنەی پرۆفایل" : "Profile Picture"}
                  </label>
                  <div className="flex items-center gap-4 bg-zinc-950/45 border border-border/80 rounded-xl p-3.5 w-full">
                    {/* Preview Container */}
                    <div className="h-14 w-14 rounded-full border border-violet-500/20 shadow-md shadow-violet-500/5 bg-zinc-900/60 overflow-hidden flex-shrink-0 flex items-center justify-center relative group">
                      {selectedAvatar ? (
                        <img
                          src={selectedAvatar}
                          alt="Avatar Preview"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <span className="text-xl">👤</span>
                      )}
                    </div>
                    {/* Controls Container */}
                    <div className="flex flex-col justify-center space-y-2 flex-grow">
                      <div className="flex gap-2">
                        {/* Randomize Button */}
                        <button
                          type="button"
                          onClick={handleRandomizeAvatar}
                          className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-border bg-zinc-900/20 hover:bg-zinc-900 hover:border-violet-500/40 text-[10px] font-bold text-zinc-300 transition-all cursor-pointer flex-1"
                        >
                          <svg className="h-3 w-3 text-violet-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>
                          </svg>
                          <span>{language === "ku" ? "هەڕەمەکی" : "Randomize"}</span>
                        </button>
                        
                        {/* Custom Upload Button */}
                        <label
                          htmlFor="custom-avatar-upload"
                          className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-border bg-zinc-900/20 hover:bg-zinc-900 hover:border-violet-500/40 text-[10px] font-bold text-zinc-300 transition-all cursor-pointer flex-1 text-center"
                        >
                          <svg className="h-3 w-3 text-violet-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>
                          </svg>
                          <span>{language === "ku" ? "دیاریبکە" : "Upload"}</span>
                        </label>
                        <input
                          type="file"
                          id="custom-avatar-upload"
                          accept="image/*"
                          onChange={handleCustomAvatarChange}
                          className="hidden"
                        />
                      </div>
                      <p className="text-[8px] text-zinc-500 font-semibold tracking-wide uppercase">
                        {language === "ku" 
                          ? "وێنەیەک لێرەوە بەکاربهێنە یان دایبنێ" 
                          : "Cycle defaults or upload custom"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                    {t.usernameLabel}
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="e.g. Dana"
                      disabled={loading}
                      required
                      className={`w-full rounded-xl border border-border bg-zinc-950 ${
                        isRtl ? "pl-4 pr-10" : "pl-10 pr-4"
                      } h-12 text-sm text-zinc-200 placeholder-zinc-700 focus:border-violet-500 focus:outline-none transition-all`}
                    />
                    <span className={`absolute ${isRtl ? "right-3.5" : "left-3.5"} top-1/2 -translate-y-1/2 text-zinc-500`}>
                      <User size={16} />
                    </span>
                  </div>
                </div>

                {/* Grade Selection (Signup Only) */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                    {(t as any).gradeLabel}
                  </label>
                  <select
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    disabled={loading}
                    className="w-full bg-zinc-950 border border-border rounded-xl px-3.5 h-12 text-sm text-zinc-200 focus:border-violet-500 focus:outline-none transition-all cursor-pointer"
                  >
                    <option value="Guest">{isRtl ? "مێوان" : "Guest"}</option>
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((num) => (
                      <option key={num} value={`Grade ${num}`}>
                        {isRtl ? `پۆلی ${num} (Grade ${num})` : `Grade ${num}`}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Gender Selection (Signup Only) */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                    {(t as any).genderLabel}
                  </label>
                  <div className="grid grid-cols-3 gap-2.5 select-none">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => setGenderTitle("Kak")}
                      className={`py-3 rounded-xl border font-bold text-xs transition cursor-pointer flex items-center justify-center gap-1.5 ${
                        genderTitle === "Kak"
                          ? "bg-violet-600 border-violet-500 text-white shadow-md shadow-violet-600/15 scale-[1.01]"
                          : "bg-zinc-950 border-border text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      👦 {(t as any).boyOption}
                    </button>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => setGenderTitle("Xatun")}
                      className={`py-3 rounded-xl border font-bold text-xs transition cursor-pointer flex items-center justify-center gap-1.5 ${
                        genderTitle === "Xatun"
                          ? "bg-violet-600 border-violet-500 text-white shadow-md shadow-violet-600/15 scale-[1.01]"
                          : "bg-zinc-950 border-border text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      👧 {(t as any).girlOption}
                    </button>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => setGenderTitle("None")}
                      className={`py-3 rounded-xl border font-bold text-[10px] sm:text-xs transition cursor-pointer flex items-center justify-center gap-1.5 ${
                        genderTitle === "None"
                          ? "bg-violet-600 border-violet-500 text-white shadow-md shadow-violet-600/15 scale-[1.01]"
                          : "bg-zinc-950 border-border text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      👥 {(t as any).generalOption}
                    </button>
                  </div>
                </div>
              </>
            )}

            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                {t.emailLabel}
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="dana@example.com"
                  disabled={loading}
                  required
                  className={`w-full rounded-xl border border-border bg-zinc-950 ${
                    isRtl ? "pl-4 pr-10" : "pl-10 pr-4"
                  } h-12 text-sm text-zinc-200 placeholder-zinc-700 focus:border-violet-500 focus:outline-none transition-all`}
                />
                <span className={`absolute ${isRtl ? "right-3.5" : "left-3.5"} top-1/2 -translate-y-1/2 text-zinc-500`}>
                  <Mail size={16} />
                </span>
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                {t.passwordLabel}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••"
                  disabled={loading}
                  required
                  className={`w-full rounded-xl border border-border bg-zinc-950 ${
                    isRtl ? "pl-12 pr-10" : "pl-10 pr-12"
                  } h-12 text-sm text-zinc-200 placeholder-zinc-700 focus:border-violet-500 focus:outline-none transition-all`}
                />
                <span className={`absolute ${isRtl ? "right-3.5" : "left-3.5"} top-1/2 -translate-y-1/2 text-zinc-500`}>
                  <Lock size={16} />
                </span>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={loading}
                  className={`absolute ${isRtl ? "left-1" : "right-1"} top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-zinc-500 hover:text-zinc-300 rounded-lg hover:bg-zinc-900/50`}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <p className="text-[10px] text-zinc-500 font-medium px-1 leading-relaxed">
                🛡️ {(t as any).passwordStrengthTip}
              </p>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:bg-zinc-800 disabled:text-zinc-600 disabled:cursor-not-allowed px-5 min-h-[48px] py-3.5 font-semibold text-sm text-white shadow-lg shadow-violet-500/20 transition-all hover:scale-[1.01] active:scale-[0.99] mt-2 cursor-pointer"
            >
              {loading ? (
                <>
                  <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>{isLoginTab ? t.loginBtn : t.signupBtn}...</span>
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  <span>{isLoginTab ? t.loginBtn : t.signupBtn}</span>
                </>
              )}
            </button>
          </form>
        )}

        {/* Auth Divider & Social Buttons (Hide when in OTP step) */}
        {!isOtpStep && (
          <>
            <div className="relative flex py-2 items-center select-none text-[10px] text-zinc-600 uppercase font-bold tracking-widest">
              <div className="flex-grow border-t border-border/80"></div>
              <span className="flex-shrink mx-4">{t.continueWith}</span>
              <div className="flex-grow border-t border-border/80"></div>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <button
                type="button"
                onClick={() => handleSocialLogin("google")}
                disabled={loading}
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-border bg-zinc-900/30 hover:bg-zinc-900 hover:border-violet-500 text-xs font-bold text-zinc-300 transition-all hover:scale-[1.01] min-h-[48px] cursor-pointer"
              >
                <span className="text-sm">🌐</span>
                <span>{t.googleMockBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => handleSocialLogin("github")}
                disabled={loading}
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-border bg-zinc-900/30 hover:bg-zinc-900 hover:border-violet-500 text-xs font-bold text-zinc-300 transition-all hover:scale-[1.01] min-h-[48px] cursor-pointer"
              >
                <svg className="h-4 w-4 text-zinc-300" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
                </svg>
                <span>{t.githubMockBtn}</span>
              </button>
            </div>

            {/* Switch View text link */}
            <div className="text-center pt-2">
              <span className="text-xs text-zinc-500">
                {isLoginTab ? t.noAccountText : t.hasAccountText}{" "}
              </span>
              <button
                type="button"
                onClick={toggleTab}
                disabled={loading}
                className="text-xs text-violet-400 hover:text-violet-300 font-bold underline transition-colors focus:outline-none bg-transparent border-none p-0 cursor-pointer"
              >
                {isLoginTab ? t.switchToSignup : t.switchToLogin}
              </button>
            </div>
          </>
        )}

      </div>
    );

  if (isModal) {
    return cardContent;
  }

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      className="min-h-screen w-full flex bg-background text-foreground items-center justify-center p-4 relative select-none overflow-hidden"
    >
      {/* Decorative Blur Orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-[100px] pointer-events-none z-0" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none z-0" />
      
      {/* Dynamic Grid Background */}
      <div className="absolute inset-0 bg-[radial-gradient(#ffffff03_1px,transparent_1px)] dark:bg-[radial-gradient(#ffffff04_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none z-0" />

      {cardContent}
    </div>
  );
}
