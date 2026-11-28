"use client";

import { useState } from "react";
import { PiChatCircle, PiX } from "react-icons/pi";

export default function LiveChatButton() {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-8 right-8 z-50 flex flex-col items-end gap-3">
      {open && (
        <div className="w-80 bg-cream border border-choco shadow-xl">
          <div className="bg-choco text-white px-4 py-3 flex justify-between items-center">
            <span className="btn-label text-sm">LÄYRD Chat</span>
            <button onClick={() => setOpen(false)} aria-label="Close chat">
              <PiX />
            </button>
          </div>
          <div className="p-4 text-sm">
            <p className="bg-white/70 p-3 rounded">
              Hi! 👋 How can we help you today? Ask about flavours, delivery or event orders.
            </p>
            <input
              placeholder="Type a message..."
              className="mt-4 w-full border border-black/30 bg-white px-3 py-2 text-sm outline-none"
            />
          </div>
        </div>
      )}
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-[90px] h-[87px] rounded-full bg-choco text-white flex flex-col items-center justify-center shadow-lg"
        aria-label="Live chat"
      >
        <PiChatCircle className="text-[40px]" />
        <span className="text-[11px]">Live Chat</span>
      </button>
    </div>
  );
}
