"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, Eye, EyeOff, CheckCircle2, ShieldCheck, AlertTriangle, Mail } from "lucide-react";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { AuthFormField } from "@/components/auth/AuthFormField";
import { AuthSubmitButton } from "@/components/auth/AuthSubmitButton";
import { authContent } from "@/config/auth-content";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [checking, setChecking] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const init = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const urlError = urlParams.get("error");
      if (urlError) {
        setError(urlError);
        setChecking(false);
        return;
      }

      const tokenHash = urlParams.get("token_hash");
      const type = urlParams.get("type");
      if (tokenHash && type === "recovery") {
        try {
          const { error: verifyError } = await supabase.auth.verifyOtp({
            token_hash: tokenHash,
            type: "recovery",
          });
          if (verifyError) {
            setError(verifyError.message);
          } else {
            setReady(true);
          }
        } catch {
          setError("Failed to verify reset link. Please request a new one.");
        }
        setChecking(false);
        return;
      }

      const code = urlParams.get("code");
      if (code) {
        try {
          const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
          if (exchangeError) {
            setError(exchangeError.message);
          } else {
            setReady(true);
          }
        } catch {
          setError("Failed to verify reset code. Please request a new link.");
        }
        setChecking(false);
        return;
      }

      const hash = window.location.hash.substring(1);
      const hashParams = new URLSearchParams(hash);

      const hashError = hashParams.get("error_description");
      if (hashError) {
        setError(hashError.replace(/\+/g, " "));
        setChecking(false);
        return;
      }

      const accessToken = hashParams.get("access_token");
      const refreshToken = hashParams.get("refresh_token");
      if (accessToken && refreshToken) {
        try {
          const { error: sessionError } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
          if (sessionError) {
            setError(sessionError.message);
          } else {
            setReady(true);
          }
        } catch {
          setError("Failed to verify reset link. Please request a new one.");
        }
        setChecking(false);
        return;
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session) {
        setReady(true);
      } else {
        setError("No active reset session. Please request a new password reset link.");
      }
      setChecking(false);
    };

    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setReady(true);
        setChecking(false);
        setError(null);
      }
    });

    init();
    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        setError(updateError.message);
      } else {
        setSuccess(true);
        await supabase.auth.signOut();
        setTimeout(() => router.push("/login"), 3000);
      }
    } catch {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const passwordToggle = (
    <button
      type="button"
      onClick={() => setShowPassword(!showPassword)}
      className="text-[#4a6080] hover:text-[#00c9a7] transition-colors"
    >
      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
    </button>
  );

  const title = success
    ? authContent.resetPassword.successTitle
    : ready
      ? authContent.resetPassword.newPasswordTitle
      : checking
        ? authContent.resetPassword.verifying
        : authContent.resetPassword.invalidTitle;

  const subtitle = success
    ? authContent.resetPassword.successSubtitle
    : ready
      ? authContent.resetPassword.newPasswordSubtitle
      : undefined;

  const renderContent = () => {
    if (checking) {
      return (
        <div className="flex flex-col items-center gap-4 py-4">
          <div className="w-8 h-8 border-2 border-[#00c9a7] border-t-transparent rounded-full animate-spin" />
        </div>
      );
    }

    if (success) {
      return (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-5 py-2"
        >
          <div className="w-16 h-16 bg-[#00c9a7]/10 border border-[#00c9a7]/20 rounded-full flex items-center justify-center">
            <CheckCircle2 size={32} className="text-[#00c9a7]" />
          </div>
        </motion.div>
      );
    }

    if (!ready) {
      return (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-5 py-2"
        >
          <div className="w-16 h-16 bg-red-500/10 border border-red-500/20 rounded-full flex items-center justify-center">
            <AlertTriangle size={32} className="text-red-400" />
          </div>
          <p className="text-sm text-[#6b8299] text-center max-w-xs">
            {error || "This password reset link has expired or is invalid. Please request a new one."}
          </p>
          <Link
            href="/forgot-password"
            className="auth-btn-gradient w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-white"
          >
            <Mail size={16} />
            {authContent.resetPassword.requestNewLink}
          </Link>
        </motion.div>
      );
    }

    return (
      <form onSubmit={handleUpdate} className="flex flex-col gap-4">
        {error && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-red-500/10 border border-red-500/20 p-3.5 rounded-xl text-red-400 text-sm"
          >
            {error}
          </motion.div>
        )}

        <AuthFormField
          icon={Lock}
          type={showPassword ? "text" : "password"}
          placeholder="New Password"
          value={password}
          onChange={setPassword}
          rightElement={passwordToggle}
        />

        <AuthFormField
          icon={Lock}
          type={showPassword ? "text" : "password"}
          placeholder="Confirm Password"
          value={confirmPassword}
          onChange={setConfirmPassword}
        />

        <AuthSubmitButton loading={loading} loadingText={authContent.resetPassword.loadingLabel}>
          {authContent.resetPassword.submitLabel}
        </AuthSubmitButton>
      </form>
    );
  };

  return (
    <AuthLayout title={title} subtitle={subtitle}>
      {renderContent()}

      {(ready || checking) && !success && (
        <Link
          href="/login"
          className="block text-center text-sm text-[#4a6080] hover:text-[#00c9a7] transition-colors"
        >
          {authContent.resetPassword.backToLogin}
        </Link>
      )}

      <div className="flex items-center justify-center gap-1.5 text-[10px] text-[#4a6080]">
        <ShieldCheck size={12} className="text-[#00c9a7]" />
        <span>{authContent.encryptionBadge}</span>
      </div>
    </AuthLayout>
  );
}
