import { useState } from "react";
import { useNavigate } from "react-router";
import { User, Clock, CheckCircle, XCircle, AlertCircle, ClipboardList } from "lucide-react";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";

type StatusFilter = "all" | "pending" | "approved" | "completed" | "rejected";

const statusConfig = {
  pending: { color: "text-yellow-400", bg: "bg-yellow-400/10", border: "border-yellow-400/30", icon: Clock },
  approved: { color: "text-green-400", bg: "bg-green-400/10", border: "border-green-400/30", icon: CheckCircle },
  completed: { color: "text-blue-400", bg: "bg-blue-400/10", border: "border-blue-400/30", icon: CheckCircle },
  rejected: { color: "text-red-400", bg: "bg-red-400/10", border: "border-red-400/30", icon: XCircle },
};

const filters: StatusFilter[] = ["all", "pending", "approved", "completed", "rejected"];

export default function Orders() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [filter, setFilter] = useState<StatusFilter>("all");

  const { data: orders, isLoading } = trpc.order.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const filteredOrders = orders?.filter((o) => filter === "all" || o.status === filter) || [];

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen px-4 py-6 flex flex-col items-center justify-center">
        <div className="max-w-sm mx-auto text-center">
          <div className="w-16 h-16 bg-[#ff0022]/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="w-8 h-8 text-[#ff0022]" />
          </div>
          <h2 className="font-display text-xl font-bold mb-2">Welcome, Gamer!</h2>
          <p className="text-gray-400 text-sm mb-6">
            Sign in to track your orders and manage your credits
          </p>
          <button
            onClick={() => navigate("/profile")}
            className="w-full bg-[#ff0022] text-white font-display font-semibold py-3 rounded-xl"
          >
            SIGN IN / SIGN UP
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-6">
      <div className="max-w-lg mx-auto">
        <h1 className="font-display text-2xl font-bold gradient-text mb-6">MY ORDERS</h1>

        {/* Filter Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-hide">
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                filter === f
                  ? "bg-[#ff0022] text-white"
                  : "bg-[#111] text-gray-400 border border-white/[0.06] hover:text-white"
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {/* Orders List */}
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-[#111] rounded-xl p-4 animate-pulse">
                <div className="h-4 bg-white/5 rounded w-1/3 mb-2" />
                <div className="h-3 bg-white/5 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-12">
            <ClipboardList className="w-12 h-12 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">No orders found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredOrders.map((order) => {
              const config = statusConfig[order.status as keyof typeof statusConfig];
              const StatusIcon = config?.icon || AlertCircle;
              return (
                <div
                  key={order.id}
                  className="bg-[#111] border border-white/[0.06] rounded-xl p-4"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-display font-semibold text-sm">{order.package?.name || "Unknown Package"}</h3>
                      <p className="text-xs text-gray-500 font-mono mt-0.5">{order.trxId}</p>
                    </div>
                    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full ${config.bg} ${config.border} border`}>
                      <StatusIcon className={`w-3 h-3 ${config.color}`} />
                      <span className={`text-xs font-semibold ${config.color}`}>
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs text-gray-400">
                    {order.guildId && (
                      <div><span className="text-gray-500">Guild:</span> {order.guildId}</div>
                    )}
                    {order.telegram && (
                      <div><span className="text-gray-500">Telegram:</span> {order.telegram}</div>
                    )}
                    {order.whatsapp && (
                      <div><span className="text-gray-500">WhatsApp:</span> {order.whatsapp}</div>
                    )}
                  </div>
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/[0.06]">
                    <span className="text-xs text-gray-500">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </span>
                    <span className="font-mono text-sm font-bold text-[#ff0022]">
                      {order.creditsUsed} Credits
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
