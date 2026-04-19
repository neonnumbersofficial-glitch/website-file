import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import {
  ArrowLeft, Shield, LogOut, ShoppingCart, Package, Ticket, Coins,
  Users, CreditCard, Megaphone, BarChart3, Settings, Search, Trash2,
  Edit, Plus, Copy, RefreshCw,
} from "lucide-react";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/useToast";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

type TabId = "orders" | "packages" | "coupons" | "credits" | "users" | "payments" | "banners" | "analytics" | "settings";

const tabs = [
  { id: "orders" as TabId, label: "Orders", icon: ShoppingCart },
  { id: "packages" as TabId, label: "Packages", icon: Package },
  { id: "coupons" as TabId, label: "Coupons", icon: Ticket },
  { id: "credits" as TabId, label: "Credits", icon: Coins },
  { id: "users" as TabId, label: "Users", icon: Users },
  { id: "payments" as TabId, label: "Payments", icon: CreditCard },
  { id: "banners" as TabId, label: "Banners", icon: Megaphone },
  { id: "analytics" as TabId, label: "Analytics", icon: BarChart3 },
  { id: "settings" as TabId, label: "Settings", icon: Settings },
];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { isAdmin, isLoading: authLoading, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<TabId>("orders");

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      navigate("/admin/login");
    }
  }, [authLoading, isAdmin, navigate]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#ff0022] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAdmin) return null;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#0a0a0a]/95 backdrop-blur border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/")} className="text-gray-400 hover:text-white">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <Shield className="w-5 h-5 text-[#ff0022]" />
            <h1 className="font-display font-bold">Admin Panel</h1>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-2 text-gray-400 hover:text-red-400 text-sm transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </header>

      {/* Tab Navigation */}
      <div className="border-b border-white/[0.06] overflow-x-auto">
        <div className="max-w-7xl mx-auto px-4 flex gap-1 py-2 min-w-max">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                  activeTab === tab.id
                    ? "bg-[#ff0022] text-white"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {activeTab === "orders" && <OrdersTab />}
        {activeTab === "packages" && <PackagesTab />}
        {activeTab === "coupons" && <CouponsTab />}
        {activeTab === "credits" && <CreditsTab />}
        {activeTab === "users" && <UsersTab />}
        {activeTab === "payments" && <PaymentsTab />}
        {activeTab === "banners" && <BannersTab />}
        {activeTab === "analytics" && <AnalyticsTab />}
        {activeTab === "settings" && <SettingsTab />}
      </main>
    </div>
  );
}

// ===== ORDERS TAB =====
function OrdersTab() {
  const utils = trpc.useUtils();
  const [filter, setFilter] = useState<string>("all");

  const { data: orders, isLoading } = trpc.order.listAdmin.useQuery();
  const markComplete = trpc.order.markComplete.useMutation({
    onSuccess: () => { utils.order.listAdmin.invalidate(); toast("Order completed", "success"); },
  });
  const deleteAll = trpc.order.deleteAll.useMutation({
    onSuccess: () => { utils.order.listAdmin.invalidate(); toast("All orders deleted", "info"); },
  });

  const stats = {
    all: orders?.length || 0,
    pending: orders?.filter((o) => o.status === "pending").length || 0,
    approved: orders?.filter((o) => o.status === "approved").length || 0,
    completed: orders?.filter((o) => o.status === "completed").length || 0,
    rejected: orders?.filter((o) => o.status === "rejected").length || 0,
  };

  const filteredOrders = orders?.filter((o) => filter === "all" || o.status === filter) || [];

  const statusColors: Record<string, { bg: string; text: string }> = {
    pending: { bg: "bg-yellow-500/10", text: "text-yellow-400" },
    approved: { bg: "bg-green-500/10", text: "text-green-400" },
    completed: { bg: "bg-blue-500/10", text: "text-blue-400" },
    rejected: { bg: "bg-red-500/10", text: "text-red-400" },
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display font-bold text-xl">Manage Orders</h2>
        <div className="flex gap-2">
          <button
            onClick={() => deleteAll.mutate()}
            className="text-xs text-red-400 hover:text-red-300 border border-red-500/20 px-3 py-1.5 rounded-lg"
          >
            Clear All
          </button>
          <button
            onClick={() => utils.order.listAdmin.invalidate()}
            className="text-xs text-gray-400 hover:text-white border border-white/10 px-3 py-1.5 rounded-lg"
          >
            <RefreshCw className="w-3 h-3 inline mr-1" /> Refresh
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-5 gap-2 mb-4">
        {(["all", "pending", "approved", "completed", "rejected"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`p-3 rounded-xl text-center transition-all ${
              filter === s ? "bg-[#ff0022]/20 border border-[#ff0022]/30" : "bg-[#111] border border-white/[0.06]"
            }`}
          >
            <p className="font-mono font-bold text-lg">{stats[s]}</p>
            <p className="text-[10px] text-gray-400 capitalize">{s}</p>
          </button>
        ))}
      </div>

      {/* Orders List */}
      {isLoading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => <div key={i} className="h-20 bg-[#111] rounded-xl animate-pulse" />)}
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <ShoppingCart className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No orders found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOrders.map((order) => {
            const sc = statusColors[order.status] || statusColors.pending;
            return (
              <div key={order.id} className="bg-[#111] border border-white/[0.06] rounded-xl p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-sm">{order.package?.name}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${sc.bg} ${sc.text}`}>
                        {order.status}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 font-mono mt-0.5">{order.trxId}</p>
                  </div>
                  {order.status === "approved" && (
                    <button
                      onClick={() => markComplete.mutate({ id: order.id })}
                      className="text-xs bg-green-500/20 text-green-400 px-3 py-1.5 rounded-lg hover:bg-green-500/30"
                    >
                      Mark Complete
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs text-gray-400">
                  {order.guildId && <div><span className="text-gray-500">Guild:</span> {order.guildId}</div>}
                  {order.telegram && <div><span className="text-gray-500">Telegram:</span> {order.telegram}</div>}
                  {order.whatsapp && <div><span className="text-gray-500">WhatsApp:</span> {order.whatsapp}</div>}
                  <div><span className="text-gray-500">Credits:</span> {order.creditsUsed}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ===== PACKAGES TAB =====
function PackagesTab() {
  const utils = trpc.useUtils();
  const { data: packages, isLoading } = trpc.package.listAdmin.useQuery();
  const toggleMutation = trpc.package.toggle.useMutation({
    onSuccess: () => { utils.package.listAdmin.invalidate(); toast("Package updated", "success"); },
  });
  const deleteMutation = trpc.package.delete.useMutation({
    onSuccess: () => { utils.package.listAdmin.invalidate(); toast("Package deleted", "info"); },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display font-bold text-xl">Manage Packages</h2>
        <button
          className="flex items-center gap-2 bg-[#ff0022] hover:bg-[#ff0022]/90 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-all"
        >
          <Plus className="w-4 h-4" /> Add Package
        </button>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => <div key={i} className="h-16 bg-[#111] rounded-xl animate-pulse" />)}
        </div>
      ) : packages?.length === 0 ? (
        <div className="text-center py-12 text-gray-500">No packages found</div>
      ) : (
        <div className="space-y-2">
          {packages?.map((pkg) => (
            <div key={pkg.id} className="bg-[#111] border border-white/[0.06] rounded-xl p-4 flex items-center gap-4">
              <img src={pkg.image || ""} alt="" className="w-12 h-12 rounded-lg object-cover shrink-0" />
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-sm truncate">{pkg.name}</h3>
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <span className="bg-[#ff0022]/10 text-[#ff0022] px-2 py-0.5 rounded-full">{pkg.serviceType}</span>
                  <span>{pkg.price} Credits</span>
                  <span>{(pkg.features as string[]).length} features</span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => toggleMutation.mutate({ id: pkg.id })}
                  className={`w-10 h-6 rounded-full transition-all ${pkg.enabled ? "bg-[#ff0022]" : "bg-gray-600"}`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full transition-transform mx-0.5 ${pkg.enabled ? "translate-x-4" : "translate-x-0"}`} />
                </button>
                <button className="text-gray-400 hover:text-white p-1">
                  <Edit className="w-4 h-4" />
                </button>
                <button onClick={() => deleteMutation.mutate({ id: pkg.id })} className="text-gray-400 hover:text-red-400 p-1">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ===== COUPONS TAB =====
function CouponsTab() {
  const utils = trpc.useUtils();
  const { data: coupons } = trpc.discountCoupon.list.useQuery();
  const [showAdd, setShowAdd] = useState(false);

  const createMutation = trpc.discountCoupon.create.useMutation({
    onSuccess: () => { utils.discountCoupon.list.invalidate(); setShowAdd(false); toast("Coupon created", "success"); },
  });

  if (!coupons || coupons.length === 0) {
    return (
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-bold text-xl">Discount Coupons</h2>
          <button
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-2 bg-[#ff0022] text-white text-sm font-semibold px-4 py-2 rounded-lg"
          >
            <Plus className="w-4 h-4" /> Create Coupon
          </button>
        </div>
        <div className="text-center py-12 text-gray-500 bg-[#111] rounded-2xl border border-white/[0.06]">
          <Ticket className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No discount coupons yet</p>
        </div>

        {showAdd && (
          <AddCouponForm onClose={() => setShowAdd(false)} onSubmit={(data) => createMutation.mutate(data)} />
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display font-bold text-xl">Discount Coupons</h2>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 bg-[#ff0022] text-white text-sm font-semibold px-4 py-2 rounded-lg"
        >
          <Plus className="w-4 h-4" /> Create Coupon
        </button>
      </div>
      <div className="space-y-2">
        {coupons.map((c) => (
          <div key={c.id} className="bg-[#111] border border-white/[0.06] rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-mono font-bold">{c.code}</h3>
                <p className="text-xs text-gray-400">{c.discountValue}{c.discountType === "percentage" ? "%" : " credits"} off</p>
              </div>
              <span className="text-xs text-gray-500">{c.usedCount}/{c.maxUses} used</span>
            </div>
          </div>
        ))}
      </div>
      {showAdd && <AddCouponForm onClose={() => setShowAdd(false)} onSubmit={(data) => createMutation.mutate(data)} />}
    </div>
  );
}

function AddCouponForm({ onClose, onSubmit }: { onClose: () => void; onSubmit: (data: any) => void }) {
  const [code, setCode] = useState("");
  const [type, setType] = useState<"percentage" | "fixed">("percentage");
  const [value, setValue] = useState("");

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur flex items-center justify-center z-50 p-4">
      <div className="bg-[#111] border border-white/[0.06] rounded-2xl p-6 w-full max-w-md">
        <h3 className="font-display font-bold mb-4">Create Coupon</h3>
        <div className="space-y-3">
          <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Code" className="w-full bg-[#1a1a1a] border border-white/[0.08] rounded-xl py-3 px-4 text-sm" />
          <select value={type} onChange={(e) => setType(e.target.value as any)} className="w-full bg-[#1a1a1a] border border-white/[0.08] rounded-xl py-3 px-4 text-sm text-white">
            <option value="percentage">Percentage</option>
            <option value="fixed">Fixed Amount</option>
          </select>
          <input type="number" value={value} onChange={(e) => setValue(e.target.value)} placeholder="Value" className="w-full bg-[#1a1a1a] border border-white/[0.08] rounded-xl py-3 px-4 text-sm" />
          <div className="flex gap-2">
            <button onClick={onClose} className="flex-1 border border-white/10 py-2 rounded-lg">Cancel</button>
            <button onClick={() => onSubmit({ code, discountType: type, discountValue: Number(value) })} className="flex-1 bg-[#ff0022] py-2 rounded-lg">Create</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ===== CREDITS TAB =====
function CreditsTab() {
  const utils = trpc.useUtils();
  const { data: coupons } = trpc.credit.listCoupons.useQuery();
  const generateMutation = trpc.credit.generateCoupons.useMutation({
    onSuccess: (data) => {
      utils.credit.listCoupons.invalidate();
      toast(`Generated ${data.codes.length} coupons!`, "success");
    },
  });
  const deleteRedeemed = trpc.credit.deleteRedeemed.useMutation({
    onSuccess: () => { utils.credit.listCoupons.invalidate(); toast("Redeemed coupons deleted", "info"); },
  });

  const [credits, setCredits] = useState("");
  const [count, setCount] = useState("");

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display font-bold text-xl">Credit Coupons</h2>
        <button
          onClick={() => deleteRedeemed.mutate()}
          className="text-xs text-red-400 border border-red-500/20 px-3 py-1.5 rounded-lg"
        >
          Delete All Redeemed
        </button>
      </div>

      {/* Generate Form */}
      <div className="bg-[#111] border border-white/[0.06] rounded-xl p-4 mb-4">
        <h3 className="font-semibold text-sm mb-3">Generate Coupons</h3>
        <div className="flex gap-2">
          <input
            type="number"
            value={credits}
            onChange={(e) => setCredits(e.target.value)}
            placeholder="Credit Amount"
            className="flex-1 bg-[#1a1a1a] border border-white/[0.08] rounded-xl py-2.5 px-4 text-sm"
          />
          <input
            type="number"
            value={count}
            onChange={(e) => setCount(e.target.value)}
            placeholder="Number"
            className="w-24 bg-[#1a1a1a] border border-white/[0.08] rounded-xl py-2.5 px-4 text-sm"
          />
          <button
            onClick={() => generateMutation.mutate({ credits: Number(credits), count: Number(count) })}
            disabled={!credits || !count || generateMutation.isPending}
            className="bg-[#ff0022] text-white px-4 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-50"
          >
            Generate
          </button>
        </div>
      </div>

      {/* Coupons List */}
      <div className="space-y-2 max-h-[500px] overflow-y-auto">
        {coupons?.map((c) => (
          <div key={c.id} className="bg-[#111] border border-white/[0.06] rounded-xl p-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => { navigator.clipboard.writeText(c.code); toast("Copied!", "info"); }}
                className="text-gray-400 hover:text-white"
              >
                <Copy className="w-4 h-4" />
              </button>
              <span className="font-mono font-bold text-sm">{c.code}</span>
              <span className="text-xs text-[#ff0022] font-semibold">{c.credits} Credits</span>
            </div>
            <div className="flex items-center gap-2">
              {c.redeemed ? (
                <span className="text-xs text-green-400 bg-green-500/10 px-2 py-0.5 rounded-full">
                  {c.redeemedAt ? new Date(c.redeemedAt).toLocaleDateString() : "Redeemed"}
                </span>
              ) : (
                <span className="text-xs text-gray-500">Available</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ===== USERS TAB =====
function UsersTab() {
  const utils = trpc.useUtils();
  const { data: users } = trpc.user.list.useQuery();
  const { data: stats } = trpc.user.stats.useQuery();
  const [search, setSearch] = useState("");

  const makeAdmin = trpc.user.makeAdmin.useMutation({ onSuccess: () => { utils.user.list.invalidate(); utils.user.stats.invalidate(); toast("User promoted", "success"); } });
  const banUser = trpc.user.ban.useMutation({ onSuccess: () => { utils.user.list.invalidate(); utils.user.stats.invalidate(); toast("User banned", "info"); } });

  const filteredUsers = users?.filter((u) => {
    const q = search.toLowerCase();
    return !q || (u.email?.toLowerCase().includes(q)) || (u.name?.toLowerCase().includes(q));
  }) || [];

  return (
    <div>
      <h2 className="font-display font-bold text-xl mb-4">Manage Users</h2>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-2 mb-4">
        {[
          { label: "Total Users", value: stats?.total || 0 },
          { label: "Admins", value: stats?.admins || 0 },
          { label: "Active", value: stats?.active || 0 },
          { label: "Banned", value: stats?.banned || 0 },
        ].map((s) => (
          <div key={s.label} className="bg-[#111] border border-white/[0.06] rounded-xl p-3 text-center">
            <p className="font-mono font-bold text-xl">{s.value}</p>
            <p className="text-[10px] text-gray-400">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search users..."
          className="w-full bg-[#1a1a1a] border border-white/[0.08] rounded-xl py-3 pl-10 pr-4 text-sm"
        />
      </div>

      {/* Users List */}
      <div className="space-y-2 max-h-[500px] overflow-y-auto">
        {filteredUsers.map((u) => (
          <div key={`${u.source}-${u.id}`} className="bg-[#111] border border-white/[0.06] rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold">{u.name || u.email}</p>
              <p className="text-xs text-gray-400">{u.email}</p>
              <p className="text-xs text-gray-500">{new Date(u.createdAt).toLocaleDateString()}</p>
            </div>
            <div className="flex gap-2">
              {u.role !== "admin" && (
                <button onClick={() => makeAdmin.mutate({ id: u.id, source: u.source as "oauth" | "local" })} className="text-xs bg-yellow-500/20 text-yellow-400 px-3 py-1.5 rounded-lg">
                  Make Admin
                </button>
              )}
              {u.status === "active" ? (
                <button onClick={() => banUser.mutate({ id: u.id, source: u.source as "oauth" | "local" })} className="text-xs bg-red-500/20 text-red-400 px-3 py-1.5 rounded-lg">
                  Ban
                </button>
              ) : (
                <span className="text-xs text-red-400 bg-red-500/10 px-2 py-1 rounded">Banned</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ===== PAYMENTS TAB =====
function PaymentsTab() {
  const [showAdd, setShowAdd] = useState(false);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display font-bold text-xl">Payment Methods</h2>
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 bg-[#ff0022] text-white text-sm px-4 py-2 rounded-lg">
          <Plus className="w-4 h-4" /> Add Method
        </button>
      </div>
      <div className="text-center py-12 text-gray-500 bg-[#111] rounded-2xl border border-white/[0.06]">
        <CreditCard className="w-12 h-12 mx-auto mb-3 opacity-30" />
        <p className="mb-4">No payment methods yet</p>
        <button onClick={() => setShowAdd(true)} className="text-[#ff0022] font-semibold text-sm">
          Add your first payment method
        </button>
      </div>
      {showAdd && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur flex items-center justify-center z-50 p-4">
          <div className="bg-[#111] border border-white/[0.06] rounded-2xl p-6 w-full max-w-md">
            <h3 className="font-display font-bold mb-4">Add Payment Method</h3>
            <p className="text-gray-400 text-sm mb-4">Payment methods will be configurable here.</p>
            <button onClick={() => setShowAdd(false)} className="w-full border border-white/10 py-2 rounded-lg">Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ===== BANNERS TAB =====
function BannersTab() {
  const utils = trpc.useUtils();
  const { data: banners } = trpc.banner.listAdmin.useQuery();
  const toggleMutation = trpc.banner.toggle.useMutation({ onSuccess: () => { utils.banner.listAdmin.invalidate(); toast("Banner updated", "success"); } });
  const deleteMutation = trpc.banner.delete.useMutation({ onSuccess: () => { utils.banner.listAdmin.invalidate(); toast("Banner deleted", "info"); } });
  const createMutation = trpc.banner.create.useMutation({
    onSuccess: () => { utils.banner.listAdmin.invalidate(); setShowAdd(false); toast("Banner created", "success"); },
  });

  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [type, setType] = useState<"info" | "warning" | "success">("info");

  const typeColors: Record<string, string> = { info: "text-blue-400 bg-blue-500/10", warning: "text-yellow-400 bg-yellow-500/10", success: "text-green-400 bg-green-500/10" };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display font-bold text-xl">Announcements & Banners</h2>
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 bg-[#ff0022] text-white text-sm px-4 py-2 rounded-lg">
          <Plus className="w-4 h-4" /> Add Banner
        </button>
      </div>

      <div className="space-y-2">
        {banners?.map((b) => (
          <div key={b.id} className="bg-[#111] border border-white/[0.06] rounded-xl p-4 flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-sm">{b.title}</h3>
                <span className={`text-xs px-2 py-0.5 rounded-full ${typeColors[b.type]}`}>{b.type}</span>
              </div>
              <p className="text-xs text-gray-400 mt-1">{b.content}</p>
              <p className="text-[10px] text-gray-500 mt-1">{new Date(b.createdAt).toLocaleDateString()}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button onClick={() => toggleMutation.mutate({ id: b.id })} className={`w-10 h-6 rounded-full ${b.enabled ? "bg-[#ff0022]" : "bg-gray-600"}`}>
                <div className={`w-4 h-4 bg-white rounded-full transition-transform mx-0.5 ${b.enabled ? "translate-x-4" : "translate-x-0"}`} />
              </button>
              <button onClick={() => deleteMutation.mutate({ id: b.id })} className="text-gray-400 hover:text-red-400">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {showAdd && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur flex items-center justify-center z-50 p-4">
          <div className="bg-[#111] border border-white/[0.06] rounded-2xl p-6 w-full max-w-md">
            <h3 className="font-display font-bold mb-4">Add Banner</h3>
            <div className="space-y-3">
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" className="w-full bg-[#1a1a1a] border border-white/[0.08] rounded-xl py-3 px-4 text-sm" />
              <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="Content" className="w-full bg-[#1a1a1a] border border-white/[0.08] rounded-xl py-3 px-4 text-sm min-h-[80px]" />
              <select value={type} onChange={(e) => setType(e.target.value as any)} className="w-full bg-[#1a1a1a] border border-white/[0.08] rounded-xl py-3 px-4 text-sm text-white">
                <option value="info">Info</option>
                <option value="warning">Warning</option>
                <option value="success">Success</option>
              </select>
              <div className="flex gap-2">
                <button onClick={() => setShowAdd(false)} className="flex-1 border border-white/10 py-2 rounded-lg">Cancel</button>
                <button onClick={() => createMutation.mutate({ title, content, type })} className="flex-1 bg-[#ff0022] py-2 rounded-lg">Create</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ===== ANALYTICS TAB =====
function AnalyticsTab() {
  const { data: dashboard } = trpc.analytics.dashboard.useQuery();
  const { data: weekly } = trpc.analytics.weeklyActivity.useQuery();
  const { data: topPackages } = trpc.analytics.topPackages.useQuery();
  const { data: breakdown } = trpc.analytics.orderBreakdown.useQuery();

  const totalBreakdown = (breakdown?.completed || 0) + (breakdown?.pending || 0) + (breakdown?.approved || 0) + (breakdown?.rejected || 0);

  return (
    <div>
      <h2 className="font-display font-bold text-xl mb-4">Analytics Dashboard</h2>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        {[
          { label: "Total Revenue", value: `${dashboard?.totalRevenue || 0}`, unit: "Credits" },
          { label: "Total Orders", value: dashboard?.totalOrders || 0 },
          { label: "Completed", value: dashboard?.completed || 0 },
          { label: "Total Users", value: dashboard?.totalUsers || 0 },
        ].map((s) => (
          <div key={s.label} className="bg-[#111] border border-white/[0.06] rounded-xl p-4 text-center">
            <p className="font-mono font-bold text-xl text-[#ff0022]">{s.value}</p>
            <p className="text-[10px] text-gray-400 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Weekly Activity Chart */}
        <div className="bg-[#111] border border-white/[0.06] rounded-xl p-4">
          <h3 className="font-semibold text-sm mb-4">Weekly Activity</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={weekly || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#222" />
              <XAxis dataKey="day" tick={{ fill: "#666", fontSize: 12 }} />
              <YAxis tick={{ fill: "#666", fontSize: 12 }} />
              <Tooltip contentStyle={{ background: "#111", border: "1px solid #333", borderRadius: "8px" }} />
              <Bar dataKey="orders" fill="#ff0022" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top Packages */}
        <div className="bg-[#111] border border-white/[0.06] rounded-xl p-4">
          <h3 className="font-semibold text-sm mb-4">Top Packages</h3>
          <div className="space-y-2">
            {topPackages?.map((pkg, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="font-mono font-bold text-[#ff0022] w-6">{i + 1}</span>
                <div className="flex-1">
                  <p className="text-sm">{pkg.name}</p>
                  <div className="h-1.5 bg-white/5 rounded-full mt-1">
                    <div className="h-full bg-[#ff0022] rounded-full" style={{ width: `${Math.min(100, (pkg.orders / (topPackages[0]?.orders || 1)) * 100)}%` }} />
                  </div>
                </div>
                <span className="text-xs text-gray-400">{pkg.orders} orders</span>
              </div>
            )) || <p className="text-gray-500 text-sm">No data yet</p>}
          </div>
        </div>
      </div>

      {/* Order Status Breakdown */}
      <div className="bg-[#111] border border-white/[0.06] rounded-xl p-4 mt-4">
        <h3 className="font-semibold text-sm mb-3">Order Status Breakdown</h3>
        {totalBreakdown > 0 ? (
          <div className="h-4 bg-white/5 rounded-full overflow-hidden flex">
            {breakdown?.completed ? (
              <div className="h-full bg-blue-500" style={{ width: `${(breakdown.completed / totalBreakdown) * 100}%` }} />
            ) : null}
            {breakdown?.pending ? (
              <div className="h-full bg-yellow-500" style={{ width: `${(breakdown.pending / totalBreakdown) * 100}%` }} />
            ) : null}
            {breakdown?.approved ? (
              <div className="h-full bg-green-500" style={{ width: `${(breakdown.approved / totalBreakdown) * 100}%` }} />
            ) : null}
            {breakdown?.rejected ? (
              <div className="h-full bg-red-500" style={{ width: `${(breakdown.rejected / totalBreakdown) * 100}%` }} />
            ) : null}
          </div>
        ) : (
          <div className="h-4 bg-white/5 rounded-full" />
        )}
        <div className="flex gap-4 mt-2 text-xs">
          <span className="text-blue-400">Completed: {breakdown?.completed || 0}</span>
          <span className="text-yellow-400">Pending: {breakdown?.pending || 0}</span>
          <span className="text-green-400">Approved: {breakdown?.approved || 0}</span>
          <span className="text-red-400">Other: {(breakdown?.rejected || 0)}</span>
        </div>
      </div>
    </div>
  );
}

// ===== SETTINGS TAB =====
function SettingsTab() {
  const utils = trpc.useUtils();
  const { data: settings, isLoading } = trpc.settings.get.useQuery();
  const updateMutation = trpc.settings.update.useMutation({
    onSuccess: () => { utils.settings.get.invalidate(); toast("Settings saved!", "success"); },
  });

  const [form, setForm] = useState<Record<string, string>>({});

  useEffect(() => {
    if (settings) {
      setForm({
        siteName: settings.siteName || "",
        tagline: settings.tagline || "",
        supportTelegram: settings.supportTelegram || "",
        supportWhatsapp: settings.supportWhatsapp || "",
        youtubeChannelUrl: settings.youtubeChannelUrl || "",
        telegramChannelUrl: settings.telegramChannelUrl || "",
        normalApiEndpoint: settings.normalApiEndpoint || "",
        vipApiEndpoint: settings.vipApiEndpoint || "",
        freeVisitsPerUserDaily: String(settings.freeVisitsPerUserDaily || 3),
        freeVisitsTotalDaily: String(settings.freeVisitsTotalDaily || 100),
      });
    }
  }, [settings]);

  if (isLoading) return <div className="text-center py-12 text-gray-500">Loading settings...</div>;

  const handleSave = () => {
    updateMutation.mutate({
      ...form,
      freeVisitsPerUserDaily: Number(form.freeVisitsPerUserDaily),
      freeVisitsTotalDaily: Number(form.freeVisitsTotalDaily),
    });
  };

  const inputClass = "w-full bg-[#1a1a1a] border border-white/[0.08] rounded-xl py-3 px-4 text-sm text-white placeholder:text-gray-500 focus:border-[#ff0022] focus:outline-none transition-colors";

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display font-bold text-xl">Site Settings</h2>
        <button onClick={handleSave} className="bg-[#ff0022] hover:bg-[#ff0022]/90 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-all">
          Save Changes
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Branding */}
        <div className="bg-[#111] border border-white/[0.06] rounded-xl p-6">
          <h3 className="font-display font-semibold mb-4">Branding</h3>
          <div className="space-y-3">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Site Name</label>
              <input value={form.siteName || ""} onChange={(e) => setForm({ ...form, siteName: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Tagline</label>
              <input value={form.tagline || ""} onChange={(e) => setForm({ ...form, tagline: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Support Telegram</label>
              <input value={form.supportTelegram || ""} onChange={(e) => setForm({ ...form, supportTelegram: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Support WhatsApp</label>
              <input value={form.supportWhatsapp || ""} onChange={(e) => setForm({ ...form, supportWhatsapp: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">YouTube Channel URL</label>
              <input value={form.youtubeChannelUrl || ""} onChange={(e) => setForm({ ...form, youtubeChannelUrl: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Telegram Channel URL</label>
              <input value={form.telegramChannelUrl || ""} onChange={(e) => setForm({ ...form, telegramChannelUrl: e.target.value })} className={inputClass} />
            </div>
          </div>
        </div>

        {/* API & Limits */}
        <div className="space-y-4">
          <div className="bg-[#111] border border-white/[0.06] rounded-xl p-6">
            <h3 className="font-display font-semibold mb-4">Visit API Configuration</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Normal API Endpoint</label>
                <input value={form.normalApiEndpoint || ""} onChange={(e) => setForm({ ...form, normalApiEndpoint: e.target.value })} className={inputClass} />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">VIP API Endpoint</label>
                <input value={form.vipApiEndpoint || ""} onChange={(e) => setForm({ ...form, vipApiEndpoint: e.target.value })} className={inputClass} />
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-sm">API Enabled</span>
                <button
                  onClick={() => setForm({ ...form, apiEnabled: form.apiEnabled === "true" ? "false" : "true" })}
                  className={`w-10 h-6 rounded-full transition-all ${form.apiEnabled === "true" ? "bg-[#ff0022]" : "bg-gray-600"}`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full transition-transform mx-0.5 ${form.apiEnabled === "true" ? "translate-x-4" : "translate-x-0"}`} />
                </button>
              </div>
            </div>
          </div>

          <div className="bg-[#111] border border-white/[0.06] rounded-xl p-6">
            <h3 className="font-display font-semibold mb-4">Free Trial Limits</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Per User Daily Limit</label>
                <input type="number" value={form.freeVisitsPerUserDaily || ""} onChange={(e) => setForm({ ...form, freeVisitsPerUserDaily: e.target.value })} className={inputClass} />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Total Daily Limit (All Users)</label>
                <input type="number" value={form.freeVisitsTotalDaily || ""} onChange={(e) => setForm({ ...form, freeVisitsTotalDaily: e.target.value })} className={inputClass} />
              </div>
            </div>
          </div>

          {/* Preview */}
          <div className="bg-[#111] border border-white/[0.06] rounded-xl p-6">
            <h3 className="font-display font-semibold mb-2">Preview</h3>
            <p className="font-display text-lg font-bold">{form.siteName || "EXU X MAFU TCP & VISIT & LIKE SERVER"}</p>
            <p className="text-sm text-gray-400">{form.tagline || "FASTEST DELIVERY"}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
