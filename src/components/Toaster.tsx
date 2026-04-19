import { useEffect, useState } from "react";
import { subscribeToasts, type Toast } from "@/hooks/useToast";
import { X, CheckCircle, AlertCircle, Info } from "lucide-react";

export function Toaster() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    const unsubscribe = subscribeToasts(setToasts);
    return unsubscribe;
  }, []);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg min-w-[280px] max-w-[400px] animate-fade-in border ${
            t.type === "success"
              ? "bg-[#111] border-green-500/30 text-green-400"
              : t.type === "error"
              ? "bg-[#111] border-red-500/30 text-red-400"
              : "bg-[#111] border-blue-500/30 text-blue-400"
          }`}
        >
          {t.type === "success" ? (
            <CheckCircle className="w-5 h-5 shrink-0" />
          ) : t.type === "error" ? (
            <AlertCircle className="w-5 h-5 shrink-0" />
          ) : (
            <Info className="w-5 h-5 shrink-0" />
          )}
          <span className="text-sm flex-1 text-white">{t.message}</span>
          <button onClick={() => removeToast(t.id)} className="text-gray-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
