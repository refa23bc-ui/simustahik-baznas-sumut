"use client";

import { useState } from "react";
import { MessageCircle, Send, X } from "lucide-react";
import { ADMIN_WA_DISPLAY, getAdminWaLink } from "@/lib/constants/contact-config";

const QUICK_TOPICS = [
  {
    label: "Syarat berkas fisik sesuai program",
    message:
      "Assalamu'alaikum Admin BAZNAS Sumut, saya ingin menanyakan syarat berkas fisik untuk pengajuan bantuan.",
  },
  {
    label: "Kendala isi formulir / Kode Tiket",
    message:
      "Assalamu'alaikum Admin BAZNAS Sumut, saya mengalami kendala saat mengisi formulir pengajuan online.",
  },
  {
    label: "Jadwal loket penyerahan berkas",
    message:
      "Assalamu'alaikum Admin BAZNAS Sumut, saya ingin memastikan jadwal loket penyerahan berkas fisik di kantor.",
  },
];

export function AdminWaWidget() {
  const [open, setOpen] = useState(false);
  const [customMessage, setCustomMessage] = useState("");

  const handleSendCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const url = getAdminWaLink(customMessage.trim() || undefined);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 sm:bottom-6 sm:right-6">
      {open && (
        <div className="mb-3 w-[calc(100vw-2rem)] max-w-sm rounded-2xl border border-[#DCE5D5] bg-white shadow-xl overflow-hidden">
          <div className="flex items-center justify-between bg-[#0A4627] px-4 py-3 text-white">
            <div>
              <p className="text-sm font-bold leading-tight">
                Tanya Admin SiMustahik
              </p>
              <p className="text-[11px] text-emerald-100">
                BAZNAS Sumut • WA {ADMIN_WA_DISPLAY}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup pop-up WhatsApp Admin"
              className="rounded-lg p-1.5 text-emerald-100 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="p-4 space-y-3">
            <p className="text-xs font-semibold text-slate-600">
              Pilih topik cepat atau tulis pertanyaan Anda:
            </p>

            <div className="space-y-1.5">
              {QUICK_TOPICS.map((topic) => (
                <a
                  key={topic.label}
                  href={getAdminWaLink(topic.message)}
                  target="_blank"
                  rel="noreferrer"
                  className="block rounded-xl border border-[#E2E8DF] bg-[#F7F9F5] px-3 py-2 text-xs font-medium text-slate-800 hover:border-[#0A4627] hover:bg-[#EAF2E3] transition-colors"
                >
                  {topic.label} →
                </a>
              ))}
            </div>

            <form onSubmit={handleSendCustom} className="space-y-2 pt-1">
              <textarea
                rows={2}
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                placeholder="Tulis pertanyaan lain (opsional)..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0A4627]"
              />
              <button
                type="submit"
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#65A30D] px-4 text-xs font-bold text-white hover:bg-[#4D7C0F] transition-colors cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                Chat Admin di WhatsApp
              </button>
            </form>
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex h-12 items-center gap-2 rounded-full bg-[#0A4627] px-5 text-sm font-bold text-white shadow-lg hover:bg-[#08381F] transition-colors cursor-pointer"
        >
          {open ? (
            <>
              <X className="h-4 w-4" />
              <span>Tutup</span>
            </>
          ) : (
            <>
              <MessageCircle className="h-4 w-4 text-[#84CC16]" />
              <span>Tanya Admin</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
