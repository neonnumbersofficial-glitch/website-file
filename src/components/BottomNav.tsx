import { useLocation, useNavigate } from "react-router";
import { Home, Package, ClipboardList, User, Headphones } from "lucide-react";

const navItems = [
  { path: "/", label: "Home", icon: Home },
  { path: "/packages", label: "Packages", icon: Package },
  { path: "/orders", label: "Orders", icon: ClipboardList },
  { path: "/profile", label: "Profile", icon: User },
  { path: "/support", label: "Support", icon: Headphones },
];

export function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-[#111] border-t border-white/[0.06] pb-safe">
      <div className="flex items-center justify-around max-w-lg mx-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center gap-1 py-2 px-4 transition-colors ${
                isActive ? "text-[#ff0022]" : "text-gray-500 hover:text-gray-300"
              }`}
            >
              <div className="relative">
                <Icon className="w-5 h-5" />
                {isActive && (
                  <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-[#ff0022] rounded-full" />
                )}
              </div>
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
