"use client";

import { MessageSquareText, Phone, Send, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { WhatsAppIcon } from "@/components/ui/icons";
import { telHref, whatsappHref } from "@/lib/links";

const TEASER_DELAY_MS = 8000;
const TEASER_KEY = "chat-teaser-seen";

type Props = { siteName: string; phone: string; whatsapp: string };

/** Call and WhatsApp buttons, plus a chat box that hands the message over to WhatsApp. */
export function FloatingContact({ siteName, phone, whatsapp }: Props) {
  const [open, setOpen] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const [message, setMessage] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const bubble = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (sessionStorage.getItem(TEASER_KEY)) return;
    const timer = setTimeout(() => {
      if (!sessionStorage.getItem(TEASER_KEY)) setTeaser(true);
    }, TEASER_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  function hideTeaser() {
    setTeaser(false);
    sessionStorage.setItem(TEASER_KEY, "1");
  }

  function toggle(next: boolean) {
    hideTeaser();
    setOpen(next);
    // Wait for the panel to become focusable.
    requestAnimationFrame(() => (next ? input : bubble).current?.focus({ preventScroll: true }));
  }

  function send(event: FormEvent) {
    event.preventDefault();
    if (!message.trim()) return;
    window.open(whatsappHref(whatsapp, message.trim()), "_blank", "noopener");
    setMessage("");
  }

  return (
    <div className="floating">
      <a href={telHref(phone)} aria-label="Call us" title="Call us" className="bg-primary text-white">
        <Phone size={24} strokeWidth={2.2} aria-hidden />
      </a>
      <a href={whatsappHref(whatsapp)} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp" title="Chat on WhatsApp" className="bg-whatsapp text-white">
        <WhatsAppIcon className="h-7 w-7" />
      </a>
      {teaser && !open && (
        <div className="chat-teaser">
          <button type="button" className="chat-teaser-text" onClick={() => toggle(true)}>Questions? Chat with us now</button>
          <button type="button" className="chat-teaser-x" aria-label="Dismiss" onClick={hideTeaser}><X size={14} aria-hidden /></button>
        </div>
      )}
      {open && <div className="chat-scrim" onClick={() => toggle(false)} />}
      <button ref={bubble} type="button" className={`chat-bubble ${open ? "is-open" : ""}`} aria-label={open ? "Close chat" : "Chat with us"} aria-expanded={open} onClick={() => toggle(!open)}>
        <MessageSquareText className="i-chat" size={26} aria-hidden />
        <X className="i-close" size={24} aria-hidden />
      </button>
      <div className={`chat-panel ${open ? "is-open" : ""}`} role="dialog" aria-label={`Chat with ${siteName}`} inert={!open} onKeyDown={(event) => event.key === "Escape" && toggle(false)}>
        <header>
          <span className="chat-av">
            <Image src="/images/idr-builder-logo-1-86857.png" alt="" width={38} height={38} />
            <i className="chat-dot" />
          </span>
          <div className="chat-hd">
            <div className="chat-name">{siteName}</div>
            <div className="chat-sub">Continues on WhatsApp</div>
          </div>
          <button type="button" className="chat-x" aria-label="Close chat" onClick={() => toggle(false)}><X size={20} aria-hidden /></button>
        </header>
        <div className="chat-list">
          <div className="chat-row a"><div className="chat-msg a">Hi! How can we help you today?</div></div>
        </div>
        <form className="chat-form" onSubmit={send}>
          <input ref={input} value={message} onChange={(event) => setMessage(event.target.value)} maxLength={800} placeholder="Write a message…" aria-label="Your message" enterKeyHint="send" dir="auto" />
          <button type="submit" disabled={!message.trim()} aria-label="Send on WhatsApp"><Send size={18} aria-hidden /></button>
        </form>
        <div className="chat-foot">
          <a href={whatsappHref(whatsapp)} target="_blank" rel="noopener noreferrer">Talk to a person on WhatsApp</a>
        </div>
      </div>
    </div>
  );
}
