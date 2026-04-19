import { useState } from "react";
import { useNavigate } from "react-router";
import { User, LogOut, Coins, Ticket, ChevronRight, Shield, Zap } from "lucide-react";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/useToast";

export default function Profile() {
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [couponCode, setCouponCode] = useState("");
  const utils = trpc.useUtils();

  const redeemCoupon = trpc.credit.redeem.useMutation({
    onSuccess: (data) => {
      toast(`Redeemed ${data.credits} credits!`, "success");
      setCouponCode("");
      utils.credit.getBalance.invalidate();
      utils.order.list.invalidate();
    },
    onError: (err) => {
      toast(err.message, "error");
    },
  });

  const { data: balance } = trpc.credit.getBalance.useQuery();

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen px-4 py-6">
        <div className="max-w-sm mx-auto">
          <h1 className="font-display text-2xl font-bold gradient-text mb-6">PROFILE</h1>

          {/* Sign In Options */}
          <div className="bg-[#111] border border-white/[0.06] rounded-2xl p-6 text-center mb-4">
            <div className="w-16 h-16 bg-[#ff0022]/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <User className="w-8 h-8 text-[#ff0022]" />
            </div>
            <h2 className="font-display font-bold text-lg mb-2">Sign In Required</h2>
            <p className="text-gray-400 text-sm mb-4">Sign in to access your profile, credits, and orders</p>
          </div>

          {/* Local Auth Forms */}
          <AuthForms />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-6">
      <div className="max-w-lg mx-auto">
        <h1 className="font-display text-2xl font-bold gradient-text mb-6">PROFILE</h1>

        {/* User Card */}
        <div className="bg-[#111] border border-white/[0.06] rounded-2xl p-6 mb-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#ff0022] to-[#ff6b9d] flex items-center justify-center text-white font-display font-bold text-xl">
              {(user?.name || "U").charAt(0).toUpperCase()}
            </div>
            <div className="flex-1">
              <h2 className="font-display font-bold text-lg">{user?.name || "User"}</h2>
              <p className="text-gray-400 text-sm">{user?.email}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs bg-[#ff0022]/20 text-[#ff0022] px-2 py-0.5 rounded-full font-semibold">
                  {user?.source === "oauth" ? "OAuth" : "Local"}
                </span>
                {isAdmin && (
                  <span className="text-xs bg-yellow-500/20 text-yellow-400 px-2 py-0.5 rounded-full font-semibold flex items-center gap-1">
                    <Shield className="w-3 h-3" /> Admin
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Credits Card */}
        <div className="bg-[#111] border border-white/[0.06] rounded-2xl p-6 mb-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-[#ff0022]/10 rounded-full flex items-center justify-center">
              <Coins className="w-5 h-5 text-[#ff0022]" />
            </div>
            <div>
              <p className="text-xs text-gray-400">Credit Balance</p>
              <p className="font-mono text-2xl font-bold text-[#ff0022]">{balance?.credits ?? 0}</p>
            </div>
          </div>

          {/* Redeem Coupon */}
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <Ticket className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="text"
                placeholder="Enter coupon code"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                className="w-full bg-[#1a1a1a] border border-white/[0.08] rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder:text-gray-500 focus:border-[#ff0022] focus:outline-none transition-colors"
              />
            </div>
            <button
              onClick={() => redeemCoupon.mutate({ code: couponCode })}
              disabled={!couponCode || redeemCoupon.isPending}
              className="bg-[#ff0022] hover:bg-[#ff0022]/90 disabled:opacity-50 text-white font-semibold px-4 py-3 rounded-xl transition-all"
            >
              {redeemCoupon.isPending ? "..." : "Redeem"}
            </button>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="space-y-2 mb-4">
          <button
            onClick={() => navigate("/orders")}
            className="w-full bg-[#111] border border-white/[0.06] rounded-xl p-4 flex items-center gap-3 hover:border-[#ff0022]/30 transition-all text-left"
          >
            <Zap className="w-5 h-5 text-[#ff0022]" />
            <span className="flex-1 text-sm font-medium">My Orders</span>
            <ChevronRight className="w-4 h-4 text-gray-500" />
          </button>

          {isAdmin && (
            <button
              onClick={() => navigate("/admin")}
              className="w-full bg-[#111] border border-yellow-500/20 rounded-xl p-4 flex items-center gap-3 hover:border-yellow-500/50 transition-all text-left"
            >
              <Shield className="w-5 h-5 text-yellow-400" />
              <span className="flex-1 text-sm font-medium text-yellow-400">Admin Panel</span>
              <ChevronRight className="w-4 h-4 text-gray-500" />
            </button>
          )}
        </div>

        {/* Logout */}
        <button
          onClick={logout}
          className="w-full border border-red-500/30 text-red-400 hover:bg-red-500/10 font-semibold py-3 rounded-xl flex items-center justify-center gap-2 transition-all"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  );
}

function AuthForms() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [name, setName] = useState("");

  const loginMutation = trpc.localAuth.login.useMutation({
    onSuccess: (data) => {
      localStorage.setItem("local_auth_token", data.token);
      toast("Logged in successfully!", "success");
      window.location.reload();
    },
    onError: (err) => {
      toast(err.message, "error");
    },
  });

  const signupMutation = trpc.localAuth.signup.useMutation({
    onSuccess: (data) => {
      localStorage.setItem("local_auth_token", data.token);
      toast("Account created!", "success");
      window.location.reload();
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
      signupMutation.mutate({ email, password, name: name || undefined });
    }
  };

  const isPending = loginMutation.isPending || signupMutation.isPending;

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="bg-[#111] border border-white/[0.06] rounded-2xl p-6">
        <h3 className="font-display font-bold text-lg mb-4">
          {mode === "login" ? "Sign In" : "Create Account"}
        </h3>

        {mode === "signup" && (
          <div className="mb-3">
            <label className="text-xs text-gray-400 mb-1 block">Name (optional)</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="w-full bg-[#1a1a1a] border border-white/[0.08] rounded-xl py-3 px-4 text-sm text-white placeholder:text-gray-500 focus:border-[#ff0022] focus:outline-none"
            />
          </div>
        )}

        <div className="mb-3">
          <label className="text-xs text-gray-400 mb-1 block">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            className="w-full bg-[#1a1a1a] border border-white/[0.08] rounded-xl py-3 px-4 text-sm text-white placeholder:text-gray-500 focus:border-[#ff0022] focus:outline-none"
          />
        </div>

        <div className="mb-3">
          <label className="text-xs text-gray-400 mb-1 block">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Min 6 characters"
            required
            className="w-full bg-[#1a1a1a] border border-white/[0.08] rounded-xl py-3 px-4 text-sm text-white placeholder:text-gray-500 focus:border-[#ff0022] focus:outline-none"
          />
        </div>

        {mode === "signup" && (
          <div className="mb-4">
            <label className="text-xs text-gray-400 mb-1 block">Confirm Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm password"
              required
              className="w-full bg-[#1a1a1a] border border-white/[0.08] rounded-xl py-3 px-4 text-sm text-white placeholder:text-gray-500 focus:border-[#ff0022] focus:outline-none"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="w-full bg-[#ff0022] hover:bg-[#ff0022]/90 disabled:opacity-50 text-white font-display font-semibold py-3 rounded-xl transition-all"
        >
          {isPending ? "..." : mode === "login" ? "SIGN IN" : "CREATE ACCOUNT"}
        </button>
      </div>

      <p className="text-center text-sm text-gray-400">
        {mode === "login" ? "Don't have an account?" : "Already have an account?"}{" "}
        <button
          type="button"
          onClick={() => setMode(mode === "login" ? "signup" : "login")}
          className="text-[#ff0022] font-semibold"
        >
          {mode === "login" ? "Sign up" : "Sign in"}
        </button>
      </p>
    </form>
  );
}
