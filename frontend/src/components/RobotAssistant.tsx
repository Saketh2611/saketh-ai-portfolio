"use client";

import { useEffect, useRef, useState } from "react";
import { ChatWidget } from "@/components/ChatWidget";

const EXPRESSIONS = ["smile", "blink", "curious", "happy"] as const;

type BotPosition = { x: number; y: number };
type DragState = {
  pointerId: number;
  offsetX: number;
  offsetY: number;
  startX: number;
  startY: number;
  originX: number;
  originY: number;
  moved: boolean;
};

export function RobotAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [expression, setExpression] =
    useState<(typeof EXPRESSIONS)[number]>("smile");
  const [position, setPosition] = useState<BotPosition | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const suppressClickRef = useRef(false);

  function handlePointerDown(event: React.PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0) return;

    suppressClickRef.current = false;
    const bounds = event.currentTarget.getBoundingClientRect();
    dragRef.current = {
      pointerId: event.pointerId,
      offsetX: event.clientX - bounds.left,
      offsetY: event.clientY - bounds.top,
      startX: event.clientX,
      startY: event.clientY,
      originX: bounds.left,
      originY: bounds.top,
      moved: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    const deltaX = event.clientX - drag.startX;
    const deltaY = event.clientY - drag.startY;
    if (!drag.moved && Math.hypot(deltaX, deltaY) < 5) return;

    drag.moved = true;
    const bounds = event.currentTarget.getBoundingClientRect();
    const maxX = window.innerWidth - bounds.width;
    const maxY = window.innerHeight - bounds.height;
    setPosition({
      x: Math.max(0, Math.min(maxX, drag.originX + deltaX)),
      y: Math.max(0, Math.min(maxY, drag.originY + deltaY)),
    });
  }

  function handlePointerUp(event: React.PointerEvent<HTMLButtonElement>) {
    if (dragRef.current?.pointerId !== event.pointerId) return;
    suppressClickRef.current = dragRef.current.moved;
    dragRef.current = null;
  }

  function handleClick() {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    setIsOpen((open) => !open);
  }

  useEffect(() => {
    const interval = window.setInterval(() => {
      setExpression((current) => {
        const currentIndex = EXPRESSIONS.indexOf(current);
        return EXPRESSIONS[(currentIndex + 1) % EXPRESSIONS.length];
      });
    }, 2800);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        return;
      }

      if (event.key !== "Tab") return;
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable?.length) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    dialogRef.current?.focus();
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      triggerRef.current?.focus();
    };
  }, [isOpen]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={`robot-assistant-button${position ? " is-positioned" : ""}`}
        style={
          position
            ? {
                left: position.x,
                top: position.y,
                right: "auto",
                bottom: "auto",
              }
            : undefined
        }
        aria-label={isOpen ? "Close chat with Saketh's AI" : "Chat with Saketh's AI"}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          dragRef.current = null;
          suppressClickRef.current = false;
        }}
        onClick={handleClick}
      >
        <svg
          className={`robot-assistant-face expression-${expression}`}
          viewBox="0 0 600 480"
          role="img"
          aria-hidden="true"
        >
          <path
            className="robot-assistant-body"
            d="M82 22 H518 Q530 22 530 34 V118 H565 Q580 118 580 133 V247 Q580 262 565 262 H530 V446 Q530 462 514 462 H389 Q373 462 373 446 V354 H227 V446 Q227 462 211 462 H86 Q70 462 70 446 V262 H35 Q20 262 20 247 V133 Q20 118 35 118 H70 V34 Q70 22 82 22 Z"
          />
          <rect className="robot-assistant-brow robot-brow-left" x="158" y="126" width="40" height="7" />
          <rect className="robot-assistant-brow robot-brow-right" x="402" y="126" width="40" height="7" />
          <rect className="robot-assistant-eye robot-eye-left" x="165" y="146" width="26" height="42" />
          <rect className="robot-assistant-eye robot-eye-right" x="409" y="146" width="26" height="42" />
          <path className="robot-assistant-mouth" d="M254 275 Q300 318 346 275" />
          <path className="robot-assistant-mouth-happy" d="M250 278 Q300 332 350 278" />
          <path className="robot-assistant-mouth-curious" d="M274 298 Q300 282 326 298" />
        </svg>
        <span className="robot-assistant-tooltip" aria-hidden="true">
          Chat with me
        </span>
      </button>

      <div
        className={`robot-chat-backdrop${isOpen ? " is-open" : ""}`}
        aria-hidden={!isOpen}
        inert={!isOpen}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) setIsOpen(false);
        }}
      >
        <section
          ref={dialogRef}
          tabIndex={-1}
          className="robot-chat-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="robot-chat-title"
        >
          <header className="robot-chat-header">
            <div className="flex items-center gap-3">
              <span className="robot-chat-avatar" aria-hidden="true">
                <svg viewBox="0 0 600 480">
                  <path d="M82 22 H518 Q530 22 530 34 V118 H565 Q580 118 580 133 V247 Q580 262 565 262 H530 V446 Q530 462 514 462 H389 Q373 462 373 446 V354 H227 V446 Q227 462 211 462 H86 Q70 462 70 446 V262 H35 Q20 262 20 247 V133 Q20 118 35 118 H70 V34 Q70 22 82 22 Z" />
                  <rect className="robot-assistant-brow robot-brow-left" x="158" y="126" width="40" height="7" />
                  <rect className="robot-assistant-brow robot-brow-right" x="402" y="126" width="40" height="7" />
                  <rect className="robot-assistant-eye robot-eye-left" x="165" y="146" width="26" height="42" />
                  <rect className="robot-assistant-eye robot-eye-right" x="409" y="146" width="26" height="42" />
                  <path d="M254 275 Q300 318 346 275" className="robot-chat-avatar-mouth" />
                </svg>
              </span>
              <div>
                <h2 id="robot-chat-title" className="text-sm font-semibold text-paper">
                  Saketh&apos;s AI assistant
                </h2>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-paper-faint">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Here to answer your questions
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-full p-2 text-paper-muted transition-colors hover:bg-white/10 hover:text-paper"
              aria-label="Close chat"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>
          </header>
          <div className="robot-chat-content">
            <ChatWidget />
          </div>
        </section>
      </div>
    </>
  );
}
