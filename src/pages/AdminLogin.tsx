import { useState } from "react";
import { useNavigate } from "react-router";
import { Shield, Mail, Lock, ArrowLeft } from "lucide-react";
import { trpc } from "@/providers/trpc";
import { toast } from "@/hooks/useToast";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const loginMutation = trpc.localAuth.login.useMutation({
    onSuccess: (data) => {
      localStorage.setItem("local_auth_token", data.token);
      toast("Admin access granted!", "success");
      window.location.href = "/admin";
    },
    onError: (err) => {
      toast(err.message, "error");
    },
  });

  const signupMutation = trpc.localAuth.signup.useMutation({
    onSuccess: (data) => {
      localStorage.setItem("local_auth_token", data.token);
      toast("Account created! Contact admin for role assignment.", "success");
      window.location.href = "/admin";
    },
    onError: (err) => {
      toast(err.message, "error");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "login") {
      loginMutation.mutate({ email, password });
    } else {
      if (password !== confirmPassword) {
        toast("Passwords do not match", "error");
        return;
      }
      signupMutation.mutate({ email, password });
    }
  };

  const isPending = loginMutation.isPending || signupMutation.isPending;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Back to Shop */}
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-gray-400 hover:text-white text-sm mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Shop
        </button>

        {/* Login Card */}
        <div className="bg-[#111] border border-white/[0.06] rounded-2xl p-8">
          {/* Icon */}
          <div className="w-16 h-16 bg-[#ff0022]/10 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse-glow">
            <Shield className="w-8 h-8 text-[#ff0022]" />
          </div>

          <h1 className="font-display text-2xl font-bold text-center mb-1">
            {mode === "login" ? "Admin Login" : "Admin Signup"}
          </h1>
          <p className="text-gray-400 text-xs text-center mb-6">
            Restricted to authorized administrators
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                required
                className="w-full bg-[#1a1a1a] border border-white/[0.08] rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder:text-gray-500 focus:border-[#ff0022] focus:outline-none transition-colors"
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                required
                className="w-full bg-[#1a1a1a] border border-white/[0.08] rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder:text-gray-500 focus:border-[#ff0022] focus:outline-none transition-colors"
              />
            </div>

            {mode === "signup" && (
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm Password"
                  required
                  className="w-full bg-[#1a1a1a] border border-white/[0.08] rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder:text-gray-500 focus:border-[#ff0022] focus:outline-none transition-colors"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={isPending}
              className="w-full bg-[#ff0022] hover:bg-[#ff0022]/90 disabled:opacity-50 text-white font-display font-semibold py-3.5 rounded-xl shadow-[0_4px_15px_rgba(255,0,34,0.4)] transition-all flex items-center justify-center gap-2"
            >
              <Shield className="w-4 h-4" />
              {isPending ? "..." : mode === "login" ? "ACCESS ADMIN PANEL" : "CREATE ACCOUNT"}
            </button>
          </form>

          <p className="text-center text-sm text-gray-400 mt-4">
            {mode === "login" ? "Need an account?" : "Already have an account?"}{" "}
            <button
              onClick={() => setMode(mode === "login" ? "signup" : "login")}
              className="text-[#ff0022] font-semibold"
            >
              {mode === "login" ? "Sign up" : "Sign in"}
            </button>
          </p>
        </div>

        <p className="text-center text-xs text-gray-600 mt-6">
          This area is restricted to authorized administrators only.
        </p>
      </div>
    </div>
  );
}
