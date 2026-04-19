import { BottomNav } from "./BottomNav";
import type { ReactNode } from "react";

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white pb-20">
      {children}
      <BottomNav />
    </div>
  );
}
