"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { POPUPS } from "@/lib/site";

/* 첫 화면 팝업 - 내용은 lib/site.ts 의 POPUPS 한 곳에서 바꾼다.
   여러 장이면 옆으로 넘겨 본다(화살표, 점, 손가락으로 밀기, 좌우 방향키).
   「오늘 하루 보지 않기」는 이 브라우저에만 기억한다(localStorage). */
type Item = (typeof POPUPS)[number];

const live = (p: Item) =>
  p.on && !(p.until && Date.now() > new Date(`${p.until}T23:59:59+09:00`).getTime());

export default function NoticePopup() {
  const [items, setItems] = useState<Item[]>([]);
  const [open, setOpen] = useState(false);
  const [idx, setIdx] = useState(0);
  const track = useRef<HTMLDivElement>(null);

  /* 떠 있는 글의 묶음이 달라지면 열쇠도 달라져, 새 글이 들어오면 다시 뜬다 */
  const key = `kuf-popup-hide-${items.map((p) => p.id).join("+")}`;

  useEffect(() => {
    const list = POPUPS.filter(live);
    if (!list.length) return;
    try {
      const k = `kuf-popup-hide-${list.map((p) => p.id).join("+")}`;
      if (Number(localStorage.getItem(k) || 0) > Date.now()) return;
    } catch {}
    setItems(list);
    setOpen(true);
  }, []);

  const go = useCallback(
    (i: number) => {
      const el = track.current;
      if (!el) return;
      const n = Math.max(0, Math.min(items.length - 1, i));
      el.scrollTo({ left: n * el.clientWidth, behavior: "smooth" });
    },
    [items.length],
  );

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "ArrowRight") go(idx + 1);
      if (e.key === "ArrowLeft") go(idx - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, idx, go]);

  if (!open || !items.length) return null;

  const many = items.length > 1;
  const cur = items[Math.min(idx, items.length - 1)];

  const onScroll = () => {
    const el = track.current;
    if (!el || !el.clientWidth) return;
    const n = Math.round(el.scrollLeft / el.clientWidth);
    if (n !== idx) setIdx(n);
  };

  const hideToday = () => {
    try {
      const end = new Date();
      end.setHours(23, 59, 59, 999);
      localStorage.setItem(key, String(end.getTime()));
    } catch {}
    setOpen(false);
  };

  return (
    <div className="popup-back" onClick={() => setOpen(false)}>
      <div
        className="popup-box"
        role="dialog"
        aria-modal="true"
        aria-label={cur.title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="popup-head">
          <strong>{cur.title}</strong>
          <button type="button" className="popup-x" aria-label="닫기" onClick={() => setOpen(false)}>
            <X size={20} />
          </button>
        </div>
        <div className="popup-stage">
          <div className="popup-track" ref={track} onScroll={onScroll}>
            {items.map((p, i) => (
              <div
                className="popup-slide"
                key={p.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} / ${items.length}`}
              >
                {/* 누르면 원본을 새 탭으로 열어 확대해 읽는다 */}
                <a href={p.image} target="_blank" rel="noopener" aria-label="성명 전문 그림을 새 탭에서 크게 보기">
                  <picture>
                    <source
                      media="(max-width:620px)"
                      srcSet={p.imageMobile}
                      width={p.widthMobile}
                      height={p.heightMobile}
                    />
                    <img
                      src={p.image}
                      alt={p.alt}
                      width={p.width}
                      height={p.height}
                      loading={i === 0 ? "eager" : "lazy"}
                    />
                  </picture>
                </a>
              </div>
            ))}
          </div>
          {many && idx > 0 && (
            <button type="button" className="popup-nav prev" aria-label="이전 글" onClick={() => go(idx - 1)}>
              <ChevronLeft size={22} />
            </button>
          )}
          {many && idx < items.length - 1 && (
            <button type="button" className="popup-nav next" aria-label="다음 글" onClick={() => go(idx + 1)}>
              <ChevronRight size={22} />
            </button>
          )}
        </div>
        <div className="popup-foot">
          <button type="button" onClick={hideToday}>
            오늘 하루 보지 않기
          </button>
          {many && (
            <div className="popup-dots">
              {items.map((p, i) => (
                <button
                  type="button"
                  key={p.id}
                  className={i === idx ? "on" : ""}
                  aria-label={`${i + 1}번째 글 보기`}
                  aria-current={i === idx}
                  onClick={() => go(i)}
                />
              ))}
              <span>
                {idx + 1} / {items.length}
              </span>
            </div>
          )}
          <button type="button" className="popup-close" onClick={() => setOpen(false)}>
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}
