"use client";

import { useEffect, useRef, useState, type TouchEvent } from "react";
import { CalendarPlus, Medal, Menu, MessageCircle, Phone, Share2, X } from "lucide-react";
import { LazyMotion, domAnimation, m, useReducedMotion } from "framer-motion";
import { ageRules, allCategories, cashPool, dateTarget, event, genders, money, phoneHref, registerLabel, shortName, venue, whatsapp, type Category, type Gender } from "../config/event";
import { DocumentsNotice } from "./documents-notice";
import { RegisterLink } from "./register-link";

const navigation = [
  ["About", "about"], ["Champion", "champion"], ["Categories", "categories"],
  ["Prizes", "prizes"], ["Venue", "venue"], ["Contact", "contact"],
];
const places = ["1st", "2nd", "3rd"];

export function ContactButtons() {
  return <>
    <a className="icon-button" href={phoneHref(event.phones[0])} aria-label="Call"><Phone aria-hidden="true" /></a>
    <a className="icon-button chat" href={whatsapp} aria-label="WhatsApp"><MessageCircle aria-hidden="true" /></a>
  </>;
}

export function MobileDrawer({ onClose }: { onClose: () => void }) {
  const drawer = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = drawer.current;
    dialog?.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.dataset.menuOpen = "true";
    return () => {
      dialog?.close();
      document.body.style.overflow = previousOverflow;
      delete document.documentElement.dataset.menuOpen;
    };
  }, []);
  return <dialog id="mobile-menu" className="drawer" ref={drawer} aria-label="Site menu"
    onCancel={(e) => { e.preventDefault(); onClose(); }}
    onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
    <div className="drawer-content">
      <button type="button" className="icon-button drawer-close" onClick={onClose} aria-label="Close menu" autoFocus><X /></button>
      <nav aria-label="Mobile navigation">{navigation.map(([label, id]) => <a href={`#${id}`} onClick={onClose} key={id}>{label}</a>)}</nav>
      <div className="drawer-actions"><RegisterLink className="red" onClick={onClose}>{registerLabel}</RegisterLink><ContactButtons /></div>
    </div>
  </dialog>;
}

export function Header() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  function close() {
    setOpen(false);
    requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
  }
  return <header className="header"><div className="wrap header-inner">
    <a href="#home" className="brand">
      <svg viewBox="0 0 48 48" aria-hidden="true"><use href="/mark.svg#mark" /></svg>
      <span>{shortName}</span>
    </a>
    <nav className="desktop-nav" aria-label="Main navigation">{navigation.map(([label, id]) => <a href={`#${id}`} key={id}>{label}</a>)}</nav>
    <RegisterLink className="red header-cta">Register now</RegisterLink>
    <button type="button" className="icon-button hamburger" ref={trigger} onClick={() => setOpen(true)} aria-label="Open menu" aria-haspopup="dialog" aria-expanded={open} aria-controls={open ? "mobile-menu" : undefined}><Menu /></button>
    {open && <MobileDrawer onClose={close} />}
  </div></header>;
}

export function Countdown() {
  const [seconds, setSeconds] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setSeconds(Math.max(0, Math.floor((dateTarget.getTime() - Date.now()) / 1000)));
    const timer = window.setInterval(tick, 1000);
    tick();
    return () => window.clearInterval(timer);
  }, []);
  const values = seconds === null ? null : [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];
  return <div className="countdown" role="group" aria-label="Countdown to event day">{["Days", "Hours", "Min", "Sec"].map((label, index) =>
    <div key={label}><strong>{values ? String(values[index]).padStart(2, "0") : "–"}</strong><span>{label}</span></div>)}</div>;
}

export function StatStrip() {
  const strip = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(1);
  const reducedMotion = useReducedMotion();
  useEffect(() => {
    const element = strip.current;
    if (!element || reducedMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      function animate(now: number) {
        const ratio = Math.min((now - start) / 750, 1);
        setProgress(1 - (1 - ratio) ** 3);
        if (ratio < 1) frame = requestAnimationFrame(animate);
      }
      frame = requestAnimationFrame(animate);
    }, { threshold: 0.25 });
    observer.observe(element);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [reducedMotion]);
  const stats = [
    [String(allCategories.length), String(Math.round(allCategories.length * progress)), "Categories"],
    ...(event.showPrizeAmounts ? [[money(cashPool), money(Math.round(cashPool * progress)), "Total cash pool"]] : []),
    ["1st", "1st", "Cash-prize javelin event in Karnataka"],
    [money(event.entryFee), money(event.entryFee), "Entry fee"],
  ];
  return <section ref={strip} aria-label="Event at a glance"><div className="wrap stats">
    {stats.map(([value, animated, label]) => <div key={label}><strong><span className="sr-only">{value}</span><span aria-hidden="true">{animated}</span></strong><span>{label}</span></div>)}
  </div></section>;
}

export function CategoryCard({ category }: { category: Category }) {
  const amounts = event.showPrizeAmounts ? category.cash : undefined;
  return <article className="card category">
    <div className="category-labels"><span className="age">{category.age}</span><span>{category.cash ? "Cash prize" : "Medals"}</span></div>
    <div><h3>{category.title}</h3><p className="category-age-rule">{category.ageRuleText}</p></div>
    <ol className="prize-tiles">{places.map((place, index) => <li key={place}>
      <strong>{amounts ? money(amounts[index]) : <Medal aria-label="Medal" />}</strong><span>{place}</span>
    </li>)}</ol>
    <RegisterLink className="category-cta">Register for this category</RegisterLink>
  </article>;
}

export function Categories() {
  const [gender, setGender] = useState<Gender>("Boys");
  const reduceMotion = useReducedMotion();
  const start = useRef<{ x: number; y: number } | null>(null);
  function finishSwipe(e: TouchEvent) {
    const touch = e.changedTouches[0];
    if (!start.current || !touch) return;
    const x = touch.clientX - start.current.x;
    const y = touch.clientY - start.current.y;
    start.current = null;
    if (Math.abs(x) >= 55 && Math.abs(x) > Math.abs(y) * 1.45) setGender(x < 0 ? "Girls" : "Boys");
  }
  return <section id="categories" className="section"><div className="wrap">
    <h2>Categories</h2>
    <section className="card age-rules" aria-labelledby="age-rules-heading">
      <h3 id="age-rules-heading">Age rules</h3>
      <dl>{ageRules.map(({ id, age, ageRuleText }) => <div key={id}>
        <dt>{age}</dt><dd>{ageRuleText}</dd>
      </div>)}</dl>
    </section>
    <DocumentsNotice />
    <div className="segments" aria-label="Category division" role="group">{genders.map((choice) =>
      <button type="button" key={choice} aria-pressed={gender === choice} onClick={() => setGender(choice)}>{choice}</button>)}</div>
    <LazyMotion features={domAnimation} strict>
      <m.div className="category-grid" key={gender} initial={reduceMotion ? false : { y: 5 }} animate={{ y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.18 }}
        role="group" aria-label={`${gender} categories`} onTouchStart={(e) => { start.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
        onTouchEnd={finishSwipe} onTouchCancel={() => { start.current = null; }}>
        {allCategories.filter((category) => category.gender === gender).map((category) => <CategoryCard key={category.id} category={category} />)}
      </m.div>
    </LazyMotion>
    <p className="category-note">Competition rules {event.rules}. Confirmation of the 35 and above event label {event.age35Status}.</p>
  </div></section>;
}

export function EventActions() {
  async function share() {
    const url = event.siteUrl ?? window.location.href.split("#")[0];
    if (navigator.share) {
      try { await navigator.share({ title: shortName, url }); return; }
      catch (error) { if (error instanceof DOMException && error.name === "AbortError") return; }
    }
    window.location.assign(`https://wa.me/?text=${encodeURIComponent(`${shortName} ${url}`)}`);
  }
  function addCalendar() {
    const nextDay = new Date(`${event.day}T00:00:00Z`);
    nextDay.setUTCDate(nextDay.getUTCDate() + 1);
    const escape = (value: string) => value.replace(/\\/g, "\\\\").replace(/[,;]/g, "\\$&");
    const stamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, "");
    const lines = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Sirsi Javelin//Event Calendar//EN",
      "BEGIN:VEVENT", `UID:${event.day}-sirsi-javelin@${event.email.split("@")[1]}`, `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${event.day.replaceAll("-", "")}`, `DTEND;VALUE=DATE:${nextDay.toISOString().slice(0, 10).replaceAll("-", "")}`,
      `SUMMARY:${escape(event.name)}`, `LOCATION:${escape(venue)}`, "END:VEVENT", "END:VCALENDAR",
    ];
    const calendar = URL.createObjectURL(new Blob([lines.join("\r\n") + "\r\n"], { type: "text/calendar;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = calendar;
    link.download = "sirsi-javelin.ics";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(calendar), 1000);
  }
  return <div className="event-actions"><button className="cta outline" type="button" onClick={addCalendar}><CalendarPlus />Add to calendar</button>
    <button className="cta outline" type="button" onClick={share}><Share2 />Share on WhatsApp</button></div>;
}

export function MobileActionBar() {
  const [hideBar, setHideBar] = useState(false);
  useEffect(() => {
    const visible = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      setHideBar(visible.size > 0);
    });
    document.querySelectorAll("#register, .documents-notice").forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);
  return <aside className="mobile-bar" aria-label="Quick actions" hidden={hideBar}>
    <RegisterLink className="red">{registerLabel}</RegisterLink><ContactButtons />
  </aside>;
}

export function FloatingWhatsApp() {
  return <a href={whatsapp} className="icon-button chat floating-chat" aria-label="Chat on WhatsApp"><MessageCircle aria-hidden="true" /></a>;
}
