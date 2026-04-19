import { useState } from "react";
import { useNavigate } from "react-router";
import { Eye, Wifi, Check, Coins, MapPin, Users, User } from "lucide-react";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/useToast";

type ServiceType = "visit" | "tcp";
type Region = "bd" | "in";
type ConnectionType = "guild" | "friend";

export default function Packages() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: packages } = trpc.package.list.useQuery();
  const createOrder = trpc.order.create.useMutation({
    onSuccess: () => {
      toast("Order placed successfully!", "success");
    },
    onError: (err) => {
      toast(err.message, "error");
    },
  });

  const [serviceType, setServiceType] = useState<ServiceType>("visit");
  const [region, setRegion] = useState<Region>("bd");
  const [connectionType, setConnectionType] = useState<ConnectionType>("guild");
  const [orderingId, setOrderingId] = useState<number | null>(null);

  const filteredPackages = packages?.filter((p) => {
    if (p.serviceType !== serviceType) return false;
    if (serviceType === "visit" && p.region !== region) return false;
    if (serviceType === "tcp" && p.connectionType !== connectionType) return false;
    return true;
  }) || [];

  const handleOrder = async (pkg: typeof packages extends (infer T)[] | undefined ? T : never) => {
    if (!user) {
      toast("Please sign in to place an order", "error");
      navigate("/profile");
      return;
    }
    if (pkg.price > 0 && user.credits < pkg.price) {
      toast("Insufficient credits. Contact admin to purchase credits.", "error");
      return;
    }
    setOrderingId(pkg.id);
    try {
      await createOrder.mutateAsync({
        packageId: pkg.id,
        paymentMethod: "credits",
      });
    } catch {
      // error handled by onError
    }
    setOrderingId(null);
  };

  return (
    <div className="min-h-screen px-4 py-6">
      <div className="max-w-lg mx-auto">
        {/* Title */}
        <h1 className="font-display text-2xl font-bold gradient-text mb-6">SELECT SERVICE</h1>

        {/* Service Type Toggle */}
        <div className="bg-[#111] rounded-xl p-1 flex mb-4 border border-white/[0.06]">
          <button
            onClick={() => setServiceType("visit")}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-semibold transition-all ${
              serviceType === "visit"
                ? "bg-[#ff0022] text-white"
                : "text-gray-400 hover:text-white"
            }`}
          >
            <Eye className="w-4 h-4" /> VISIT
          </button>
          <button
            onClick={() => setServiceType("tcp")}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-semibold transition-all ${
              serviceType === "tcp"
                ? "bg-[#ff0022] text-white"
                : "text-gray-400 hover:text-white"
            }`}
          >
            <Wifi className="w-4 h-4" /> TCP
          </button>
        </div>

        {/* Region Selection (Visit) */}
        {serviceType === "visit" && (
          <div className="bg-[#111] rounded-xl p-1 flex mb-4 border border-white/[0.06]">
            <button
              onClick={() => setRegion("bd")}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
                region === "bd"
                  ? "bg-[#ff0022]/20 text-[#ff0022] border border-[#ff0022]/30"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <MapPin className="w-3.5 h-3.5" /> Bangladesh
            </button>
            <button
              onClick={() => setRegion("in")}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
                region === "in"
                  ? "bg-[#ff0022]/20 text-[#ff0022] border border-[#ff0022]/30"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <MapPin className="w-3.5 h-3.5" /> India
            </button>
          </div>
        )}

        {/* Connection Type (TCP) */}
        {serviceType === "tcp" && (
          <div className="bg-[#111] rounded-xl p-1 flex mb-4 border border-white/[0.06]">
            <button
              onClick={() => setConnectionType("guild")}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
                connectionType === "guild"
                  ? "bg-[#ff0022]/20 text-[#ff0022] border border-[#ff0022]/30"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <Users className="w-3.5 h-3.5" /> Guild
            </button>
            <button
              onClick={() => setConnectionType("friend")}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
                connectionType === "friend"
                  ? "bg-[#ff0022]/20 text-[#ff0022] border border-[#ff0022]/30"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <User className="w-3.5 h-3.5" /> Friend
            </button>
          </div>
        )}

        {/* Breadcrumb */}
        <p className="text-xs text-gray-500 mb-4">
          {serviceType === "visit" ? `Visit > ${region === "bd" ? "Bangladesh" : "India"}` : `TCP > ${connectionType === "guild" ? "Guild" : "Friend"}`}
          {" "}&bull; {filteredPackages.length} packages
        </p>

        {/* Package Cards */}
        <div className="space-y-4">
          {filteredPackages.map((pkg) => (
            <div
              key={pkg.id}
              className="bg-[#111] border border-white/[0.06] rounded-2xl overflow-hidden hover:border-[#ff0022]/30 transition-all group"
            >
              {/* Image */}
              <div className="relative h-40 overflow-hidden">
                <img
                  src={pkg.image || ""}
                  alt={pkg.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#111] to-transparent" />
                <div className="absolute top-3 right-3 bg-[#ff0022] text-white text-xs font-semibold px-3 py-1 rounded-full">
                  {pkg.serviceType === "visit" ? "Visit" : pkg.connectionType === "guild" ? "TCP / Guild" : "TCP / Friend"}
                </div>
              </div>

              {/* Content */}
              <div className="p-4">
                <h3 className="font-display font-bold text-lg mb-1">{pkg.name}</h3>
                <div className="flex items-center gap-2 mb-3">
                  <Coins className="w-4 h-4 text-[#ff0022]" />
                  <span className="font-mono font-bold text-[#ff0022]">
                    {pkg.price === 0 ? "FREE" : `${pkg.price} Credits`}
                  </span>
                  {pkg.priceTaka > 0 && (
                    <span className="text-xs text-gray-500">({pkg.priceTaka} Tk)</span>
                  )}
                </div>

                {/* Features */}
                <ul className="space-y-1.5 mb-4">
                  {(pkg.features as string[]).map((feature, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-gray-300">
                      <Check className="w-3.5 h-3.5 text-[#ff0022] shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>

                {/* Order Button */}
                <button
                  onClick={() => handleOrder(pkg)}
                  disabled={orderingId === pkg.id}
                  className="w-full bg-[#ff0022] hover:bg-[#ff0022]/90 disabled:opacity-50 text-white font-display font-semibold py-3 rounded-xl shadow-[0_4px_15px_rgba(255,0,34,0.3)] transition-all hover:scale-[1.01] active:scale-[0.99]"
                >
                  {orderingId === pkg.id ? "Processing..." : pkg.price === 0 ? "CLAIM FREE" : "ORDER NOW"}
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredPackages.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <PackageIcon className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No packages available for this selection</p>
          </div>
        )}
      </div>
    </div>
  );
}

function PackageIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9" />
    </svg>
  );
}
