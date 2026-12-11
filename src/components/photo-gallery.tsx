"use client";

import { Children, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

export function PhotoGallery({ backdrop, children }: { backdrop: ReactNode; children: ReactNode }) {
  const slides = Children.toArray(children);
  const viewport = useRef<HTMLDivElement>(null);
  const drag = useRef<{ pointer: number; x: number; left: number; index: number } | null>(null);
  const [active, setActive] = useState(0);

  function show(index: number) {
    const track = viewport.current;
    if (!track) return;
    const target = Math.max(0, Math.min(index, slides.length - 1));
    track.scrollTo({ left: target * track.clientWidth });
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    const target = { ArrowLeft: active - 1, ArrowRight: active + 1, Home: 0, End: slides.length - 1 };
    if (!(event.key in target)) return;
    event.preventDefault();
    show(target[event.key as keyof typeof target]);
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    const track = event.currentTarget;
    drag.current = {
      pointer: event.pointerId, x: event.clientX, left: track.scrollLeft,
      index: Math.round(track.scrollLeft / track.clientWidth),
    };
    track.dataset.dragging = "true";
    track.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (start?.pointer !== event.pointerId) return;
    event.currentTarget.scrollLeft = start.left + start.x - event.clientX;
  }

  function finishDrag(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (start?.pointer !== event.pointerId) return;
    const track = event.currentTarget;
    const distance = start.x - event.clientX;
    const moved = event.type === "pointerup" && Math.abs(distance) >= Math.min(52, track.clientWidth * 0.2);
    drag.current = null;
    delete track.dataset.dragging;
    show(start.index + (moved ? Math.sign(distance) : 0));
  }

  return <section className="photo-gallery" aria-label="Championship photo gallery" onKeyDown={onKeyDown}>
    <div className="photo-gallery-stage">
      {backdrop}
      <div id="hero-photo-sets" className="photo-gallery-track" ref={viewport} tabIndex={0}
        role="group" aria-label="Photo sets. Use the left and right arrow keys to browse."
        onScroll={(event) => {
          const track = event.currentTarget;
          setActive(Math.round(track.scrollLeft / track.clientWidth));
        }}
        onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={finishDrag}
        onPointerCancel={finishDrag} onLostPointerCapture={finishDrag}>
        {slides.map((slide, index) => <div className="photo-gallery-slide" key={index} role="group"
          aria-label={`Photo set ${index + 1} of ${slides.length}`} aria-hidden={active !== index}>
          {slide}
        </div>)}
      </div>
    </div>
    <div className="photo-gallery-dots" role="group" aria-label="Choose a photo set">
      {slides.map((_, index) => <button type="button" key={index}
        aria-controls="hero-photo-sets" aria-pressed={active === index}
        aria-label={`Show photo set ${index + 1} of ${slides.length}`} onClick={() => show(index)} />)}
    </div>
  </section>;
}
