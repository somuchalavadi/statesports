import Image from "next/image";
import { CalendarDays, MapPin, Target, Trophy, UsersRound } from "lucide-react";
import { allCategories, copy, event, eventDate, mapsLink, money, phoneHref, podiumPrizes, venue, weekday, type Photo } from "../config/event";
import { EventActions, FloatingWhatsApp } from "./interactions";
import { DocumentsNotice } from "./documents-notice";
import { PhotoGallery } from "./photo-gallery";
import { RegisterLink } from "./register-link";

export function Ticker() {
  const items = [event.name, eventDate, event.stadium, "First time in Karnataka", "Boys and girls", `Entry only ${money(event.entryFee)}`];
  return <div className="ticker"><span className="sr-only">{items.join(" · ")}</span>
    <div className="ticker-track" aria-hidden="true">
      {[0, 1].map((copy) => <div className="ticker-copy" key={copy}>{items.map((item) => <span key={item}>{item}<b>•</b></span>)}</div>)}
    </div>
  </div>;
}

function EventPhoto({ photo, className, main = false }: { photo: Photo; className: string; main?: boolean }) {
  const path = `/images/${photo.file}`;
  return <div className={`photo ${className}`}>
    <picture>
      <source srcSet={`${path}.avif`} type="image/avif" />
      <Image src={`${path}.webp`} alt={photo.alt} width={photo.width} height={photo.height}
        loading={main ? "eager" : "lazy"} fetchPriority={main ? "high" : undefined} draggable={false} />
    </picture>
  </div>;
}

function CollageSlide({ big, small, main = false }: { big: Photo; small: Photo; main?: boolean }) {
  return <div className="collage">
    <div className="collage-main">
      <EventPhoto photo={big} className="throw-photo" main={main} />
      <span className="photo-date">{eventDate} · {event.city}</span>
    </div>
    <EventPhoto photo={small} className="small-photo" />
  </div>;
}

export function HeroCollage() {
  const trackArt = <svg className="track-art" viewBox="0 0 620 540" fill="none" aria-hidden="true">
      {[110, 145, 180, 215].map((radius) => <ellipse key={radius} cx="325" cy="293" rx={240 + radius / 3} ry={radius} transform="rotate(-26 325 293)" stroke="white" strokeOpacity=".15" />)}
      <path d="M35 414Q220 18 567 50" stroke="#F2B705" strokeDasharray="8 9" strokeWidth="3" />
      <path d="m550 40 17 10-17 11" stroke="#F2B705" strokeWidth="3" />
    </svg>;
  return <PhotoGallery backdrop={trackArt}>
    <CollageSlide big={event.photos.championPortrait} small={event.photos.championTrophy} main />
    <CollageSlide big={event.photos.throw} small={event.photos.smile} />
  </PhotoGallery>;
}

export function About() {
  return <section id="about" className="section wash"><div className="wrap about-grid">
    <h2>State level javelin throw in Karnataka</h2>
    <div><p>Join the {event.name} at {event.stadium}. Boys and girls can compete across {allCategories.length} categories, from the under-10 ball throw to the 35-and-above kids javelin.</p>
    <p>The entry fee is only {money(event.entryFee)}.</p></div>
  </div></section>;
}

export function Champion() {
  return <section id="champion" className="section"><div className="wrap champion-copy">
    <h2>Meet the champion</h2><p className="champion-name">{event.champion.name}</p>
    <p><strong>{event.champion.subtitle}</strong></p><p>{event.champion.bio}</p>
    <ul className="chips light-chips">{event.champion.facts.map((fact) => <li key={fact}>{fact}</li>)}</ul>
    <RegisterLink className="red">Register for the championship</RegisterLink>
  </div></section>;
}

export function StatementBand() {
  return <section className="section statement dark"><div className="wrap">
    <h2>First time in Karnataka.<br />Entry only {money(event.entryFee)}.</h2>
    <p lang="kn" className="kn">{copy.kn.eventLine}</p>
  </div></section>;
}

export function WhenWhere() {
  return <section id="venue" className="section"><div className="wrap">
    <h2>When and where</h2><div className="venue-grid">
      <article className="venue-card dark"><CalendarDays /><h3>When</h3><strong>{weekday}, {eventDate}</strong>
        <p>Reporting time {event.reportingTime}</p><p>Schedule {event.schedule}</p><EventActions />
      </article>
      <article className="venue-card dark"><MapPin /><h3>Where</h3><strong>{event.stadium}</strong>
        <p>{event.city}, {event.district}, {event.state}</p><a href={mapsLink} className="cta outline">Open in Google Maps</a>
      </article>
    </div>
    <DocumentsNotice title="What to bring" />
  </div></section>;
}

export function WhyCards() {
  const reasons = [
    { title: "First in Karnataka", icon: Target, text: "A javelin throw competition." },
    { title: "Prizes", icon: Trophy, text: event.prizeMessage },
    { title: "Boys and girls", icon: UsersRound, text: "Categories for boys and girls from under 10 to 35 and above." },
  ];
  return <section className="section wash"><div className="wrap"><h2>Why throw at Sirsi</h2><div className="why-grid">
    {reasons.map(({ title, icon: Icon, text }) => <article className="card highlight" key={title}><Icon aria-hidden="true" /><h3>{title}</h3><p>{text}</p></article>)}
  </div></div></section>;
}

function Podium() {
  return <ol className="podium" aria-label="Prize money by place">
    {[1, 0, 2].map((index) => <li key={index} className={`podium-${index}`}><Trophy aria-hidden="true" /><strong>{money(podiumPrizes[index])}</strong><span>{["1st", "2nd", "3rd"][index]} place</span></li>)}
  </ol>;
}

export function Prizes() {
  return <section id="prizes" className="section prizes dark"><div className="wrap">
    <div className="prize-summary">
      <Trophy aria-hidden="true" />
      <div>
        <h2>Prizes</h2>
        <p className="prize-message">{event.prizeMessage}</p>
        <a className="cta outline" href="#categories">View categories</a>
      </div>
    </div>
    {event.showPrizeAmounts && <Podium />}
  </div></section>;
}

export function Footer() {
  return <footer id="contact" className="section footer dark"><div className="wrap">
    <h2>Throw far.<br /><em>Aim high.</em></h2>
    <div className="footer-grid"><div><h3>Contact</h3>{event.phones.map((phone) => <a key={phone} href={phoneHref(phone)}>{phone}</a>)}<a href={`mailto:${event.email}`}>{event.email}</a></div>
      <div><h3>Venue</h3><a href={mapsLink}>{venue}</a></div>
      <div><h3>Champion</h3><p>{event.champion.name}</p><p>{event.champion.distinction}</p></div></div>
    <p lang="kn" className="kn">{copy.kn.eventLine}</p>
  </div><FloatingWhatsApp /></footer>;
}
