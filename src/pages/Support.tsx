import { useState } from "react";
import { Headphones, MessageCircle, ExternalLink, Phone, ChevronDown, Shield } from "lucide-react";
import { trpc } from "@/providers/trpc";

const faqs = [
  {
    q: "How do I buy credits?",
    a: "Contact admin on Telegram (@EXUCODR) to purchase credits. We accept bKash, Nagad, and other payment methods.",
  },
  {
    q: "How long does delivery take?",
    a: "Visit services are delivered within 2-8 hours. TCP hosting is set up within 24 hours of order approval.",
  },
  {
    q: "Is it safe to use?",
    a: "Yes, we use anti-ban protection methods. Our services are designed to be safe and secure for your gaming account.",
  },
  {
    q: "What if my order fails?",
    a: "If your order fails, your credits will be refunded automatically. Contact support if you need assistance.",
  },
];

export default function Support() {
  const { data: settings } = trpc.settings.get.useQuery();
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const supportTelegram = settings?.supportTelegram || "@EXUCODR";
  const supportWhatsapp = settings?.supportWhatsapp || "+8801346-498005";
  const telegramChannel = settings?.telegramChannelUrl || "https://t.me/exucodex";

  return (
    <div className="min-h-screen px-4 py-6">
      <div className="max-w-lg mx-auto">
        {/* Title */}
        <h1 className="font-display text-2xl font-bold gradient-text mb-2">SUPPORT CENTER</h1>
        <p className="text-gray-400 text-sm mb-6">Need help? Contact our admin directly</p>

        {/* Contact Cards */}
        <div className="space-y-3 mb-8">
          {/* Live Admin Support */}
          <div className="bg-[#111] border border-white/[0.06] rounded-2xl p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-[#0088cc]/10 rounded-full flex items-center justify-center">
                <MessageCircle className="w-5 h-5 text-[#0088cc]" />
              </div>
              <div>
                <h3 className="font-display font-semibold text-sm">Live Admin Support</h3>
                <p className="text-xs text-gray-400">Chat directly on Telegram</p>
              </div>
            </div>
            <a
              href={`https://t.me/${supportTelegram.replace("@", "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 bg-[#0088cc] hover:bg-[#0088cc]/90 text-white font-semibold py-3 rounded-xl transition-all"
            >
              <MessageCircle className="w-4 h-4" />
              Message Admin on Telegram
            </a>
            <p className="text-center text-xs text-gray-500 mt-2">Telegram: {supportTelegram}</p>
          </div>

          {/* Telegram Channel */}
          <div className="bg-[#111] border border-white/[0.06] rounded-2xl p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-[#0088cc]/10 rounded-full flex items-center justify-center">
                <Shield className="w-5 h-5 text-[#0088cc]" />
              </div>
              <div>
                <h3 className="font-display font-semibold text-sm">Telegram Channel</h3>
                <p className="text-xs text-gray-400">Updates & Announcements</p>
              </div>
            </div>
            <a
              href={telegramChannel}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 border border-[#0088cc]/30 text-[#0088cc] hover:bg-[#0088cc]/10 font-semibold py-3 rounded-xl transition-all"
            >
              <ExternalLink className="w-4 h-4" />
              Join Channel
            </a>
          </div>

          {/* WhatsApp */}
          <div className="bg-[#111] border border-white/[0.06] rounded-2xl p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-green-500/10 rounded-full flex items-center justify-center">
                <Phone className="w-5 h-5 text-green-500" />
              </div>
              <div>
                <h3 className="font-display font-semibold text-sm">WhatsApp</h3>
                <p className="text-xs text-gray-400">{supportWhatsapp}</p>
              </div>
            </div>
            <a
              href={`https://wa.me/${supportWhatsapp.replace(/\+/g, "").replace(/-/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 border border-green-500/30 text-green-500 hover:bg-green-500/10 font-semibold py-3 rounded-xl transition-all"
            >
              <ExternalLink className="w-4 h-4" />
              Message on WhatsApp
            </a>
          </div>
        </div>

        {/* FAQ Section */}
        <div>
          <h2 className="font-display font-bold text-lg mb-4 flex items-center gap-2">
            <Headphones className="w-5 h-5 text-[#ff0022]" />
            Frequently Asked Questions
          </h2>
          <div className="space-y-2">
            {faqs.map((faq, i) => (
              <div
                key={i}
                className="bg-[#111] border border-white/[0.06] rounded-xl overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-4 text-left"
                >
                  <span className="text-sm font-medium pr-4">{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-gray-500 shrink-0 transition-transform ${
                      openFaq === i ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openFaq === i && (
                  <div className="px-4 pb-4 text-sm text-gray-400 border-t border-white/[0.06] pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="h-8" />
      </div>
    </div>
  );
}
