"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { POPUP } from "@/lib/site";

/* 첫 화면 팝업 - 내용은 lib/site.ts 의 POPUP 한 곳에서 바꾼다.
   「오늘 하루 보지 않기」는 이 브라우저에만 기억한다(localStorage). */
const KEY = `kuf-popup-hide-${POPUP.id}`;

export default function NoticePopup() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!POPUP.on) return;
    if (POPUP.until && Date.now() > new Date(`${POPUP.until}T23:59:59+09:00`).getTime()) return;
    try {
      const hideUntil = Number(localStorage.getItem(KEY) || 0);
      if (hideUntil > Date.now()) return;
    } catch {}
    setOpen(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!open) return null;

  const hideToday = () => {
    try {
      const end = new Date();
      end.setHours(23, 59, 59, 999);
      localStorage.setItem(KEY, String(end.getTime()));
    } catch {}
    setOpen(false);
  };

  return (
    <div className="popup-back" onClick={() => setOpen(false)}>
      <div
        className="popup-box"
        role="dialog"
        aria-modal="true"
        aria-label={POPUP.title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="popup-head">
          <strong>{POPUP.title}</strong>
          <button type="button" className="popup-x" aria-label="닫기" onClick={() => setOpen(false)}>
            <X size={20} />
          </button>
        </div>
        <div className="popup-scroll">
          {/* 누르면 원본을 새 탭으로 열어 확대해 읽는다 */}
          <a href={POPUP.image} target="_blank" rel="noopener" aria-label="성명 전문 그림을 새 탭에서 크게 보기">
            <picture>
              <source
                media="(max-width:620px)"
                srcSet={POPUP.imageMobile}
                width={POPUP.widthMobile}
                height={POPUP.heightMobile}
              />
              <img src={POPUP.image} alt={POPUP.alt} width={POPUP.width} height={POPUP.height} />
            </picture>
          </a>
        </div>
        <div className="popup-foot">
          <button type="button" onClick={hideToday}>
            오늘 하루 보지 않기
          </button>
          <button type="button" className="popup-close" onClick={() => setOpen(false)}>
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}
