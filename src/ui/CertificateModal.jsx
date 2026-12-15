import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { C } from "../theme.js";
import { certText, drawCertificate } from "./certificate.js";
import { BigButton } from "./controls.jsx";

export function CertificateModal({ id, name, cls, date, score, onClose }) {
  const [url, setUrl] = useState(null);
  const box = useRef(null);
  const t = certText(id);
  const who = name || "LoopLab player";
  const alt = `Certificate: ${who} finished ${t.title}. ${t.line}.`;

  useEffect(() => {
    let made = null;
    let alive = true;
    drawCertificate({ id, name: who, cls, date, score }).then((c) =>
      c.toBlob((b) => {
        if (!alive || !b) return;
        made = URL.createObjectURL(b);
        setUrl(made);
      }, "image/png")
    );
    return () => {
      alive = false;
      if (made) URL.revokeObjectURL(made);
    };
  }, [id, who, cls, date, score]);

  useEffect(() => {
    const before = document.activeElement;
    box.current && box.current.focus();
    const esc = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("keydown", esc);
      before && before.focus && before.focus();
    };
  }, []);

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(10,12,13,0.92)" }}>
        <div ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Your certificate" className="w-full max-w-3xl p-4 outline-none" style={{ background: C.panel, border: `1px solid ${C.line}`, borderRadius: 4, maxHeight: "100%", overflowY: "auto" }}>
          <div style={{ aspectRatio: "1684 / 1191", background: "#fbfaf4" }}>{url && <img src={url} alt={alt} className="w-full" />}</div>
          <div className="mt-4 flex flex-wrap gap-2">
            <BigButton
              color={C.yellow}
              disabled={!url}
              onClick={() => {
                const a = document.createElement("a");
                a.href = url;
                a.download = `looplab-${who}-${t.title}.png`.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
                a.click();
              }}
            >
              Save picture
            </BigButton>
            <BigButton color={C.aqua} disabled={!url} onClick={() => window.print()}>
              Print
            </BigButton>
            <BigButton color={C.violet} onClick={onClose}>
              Close
            </BigButton>
          </div>
        </div>
      </div>
      {/* Printing hides the game and shows only this (studio.css). */}
      {url && createPortal(<img src={url} alt="" className="print-sheet" />, document.body)}
    </>
  );
}
