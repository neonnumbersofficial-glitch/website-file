import { useNavigate } from "react-router";
import { Zap, Shield, Clock, ChevronRight } from "lucide-react";
import { trpc } from "@/providers/trpc";

export default function Home() {
  const navigate = useNavigate();
  const { data: packages } = trpc.package.list.useQuery();

  const visitPackages = packages?.filter((p) => p.serviceType === "visit" && p.price > 0).slice(0, 2) || [];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex flex-col items-center justify-center px-4 overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-[#ff0022]/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="relative z-10 text-center max-w-lg mx-auto">
          {/* Avatar */}
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-[#ff0022] to-[#ff6b9d] flex items-center justify-center animate-pulse-glow">
            <Zap className="w-10 h-10 text-white" />
          </div>

          {/* Title */}
          <h1 className="font-display text-4xl md:text-5xl font-black mb-2">
            <span className="text-white">EXU GUILD</span>
          </h1>
          <h2 className="font-display text-3xl md:text-4xl font-black text-[#ff0022] mb-4">
            TCP BOT
          </h2>

          {/* Tagline */}
          <p className="text-gray-400 text-sm mb-8">
            Fast &bull; Secure &bull; Credit-Powered Services
          </p>

          {/* CTA Buttons */}
          <button
            onClick={() => navigate("/packages")}
            className="w-full max-w-sm mx-auto flex items-center justify-center gap-2 bg-[#ff0022] hover:bg-[#ff0022]/90 text-white font-display font-semibold py-4 px-8 rounded-2xl shadow-[0_4px_20px_rgba(255,0,34,0.4)] transition-all hover:scale-[1.02] active:scale-[0.98] mb-4"
          >
            <Zap className="w-5 h-5" />
            BROWSE PACKAGES
          </button>

          <div className="flex gap-3 justify-center max-w-sm mx-auto">
            <button
              onClick={() => navigate("/packages")}
              className="flex-1 border border-[#ff0022]/50 text-[#ff0022] hover:bg-[#ff0022]/10 font-display font-semibold py-3 px-4 rounded-xl transition-all text-sm"
            >
              VIEW PACKAGES
            </button>
            <button
              onClick={() => navigate("/support")}
              className="flex-1 border border-[#ff0022]/50 text-[#ff0022] hover:bg-[#ff0022]/10 font-display font-semibold py-3 px-4 rounded-xl transition-all text-sm"
            >
              SUPPORT
            </button>
          </div>

          {/* Stats */}
          <p className="text-[#ff0022] text-xs mt-6 font-medium">
            500+ Orders &bull; 24/7 Support &bull; 100% Secure
          </p>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-4 py-8">
        <h3 className="font-display text-lg font-bold text-center mb-6 gradient-text">
          WHY CHOOSE US
        </h3>
        <div className="grid grid-cols-3 gap-3 max-w-lg mx-auto">
          {[
            { icon: Zap, label: "Fast Delivery", desc: "Instant processing" },
            { icon: Shield, label: "100% Safe", desc: "Anti-ban protection" },
            { icon: Clock, label: "24/7 Online", desc: "Always available" },
          ].map((feat) => (
            <div key={feat.label} className="bg-[#111] border border-white/[0.06] rounded-xl p-4 text-center hover:border-[#ff0022]/30 transition-all">
              <feat.icon className="w-6 h-6 text-[#ff0022] mx-auto mb-2" />
              <p className="text-xs font-semibold text-white">{feat.label}</p>
              <p className="text-[10px] text-gray-500 mt-1">{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Popular Packages Preview */}
      {visitPackages.length > 0 && (
        <section className="px-4 py-8">
          <div className="flex items-center justify-between max-w-lg mx-auto mb-4">
            <h3 className="font-display text-lg font-bold gradient-text">POPULAR PACKAGES</h3>
            <button onClick={() => navigate("/packages")} className="text-[#ff0022] text-xs flex items-center gap-1">
              View All <ChevronRight className="w-3 h-3" />
            </button>
          </div>
          <div className="max-w-lg mx-auto space-y-3">
            {visitPackages.map((pkg) => (
              <div
                key={pkg.id}
                onClick={() => navigate("/packages")}
                className="bg-[#111] border border-white/[0.06] rounded-xl p-4 flex items-center gap-4 cursor-pointer hover:border-[#ff0022]/30 transition-all"
              >
                <img src={pkg.image || ""} alt={pkg.name} className="w-16 h-16 rounded-lg object-cover" />
                <div className="flex-1">
                  <h4 className="font-display font-semibold text-sm">{pkg.name}</h4>
                  <p className="text-[#ff0022] font-mono text-sm font-bold">{pkg.price} Credits</p>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-500" />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Footer spacing */}
      <div className="h-8" />
    </div>
  );
}
