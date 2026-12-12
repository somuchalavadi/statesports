import { About, Champion, Footer, HeroCollage, Prizes, StatementBand, Ticker, WhenWhere, WhyCards } from "../components/sections";
import { Categories, Countdown, Header, MobileActionBar, StatStrip } from "../components/interactions";
import { Registration } from "../components/registration";
import { RegisterLink } from "../components/register-link";
import { CalendarDays, MapPin } from "lucide-react";
import { copy, event, eventDate, placeYear, registerLabel } from "../config/event";

const schema = {
  "@context": "https://schema.org",
  "@type": "SportsEvent",
  name: event.name,
  description: event.description,
  startDate: event.day,
  ...(event.siteUrl && { url: event.siteUrl, image: new URL("/event-social.png", event.siteUrl).href }),
  location: {
    "@type": "Place",
    name: event.stadium,
    address: {
      "@type": "PostalAddress",
      addressLocality: event.city,
      addressRegion: event.state,
      addressCountry: "IN",
      streetAddress: event.district,
    },
  },
  offers: { "@type": "Offer", price: event.entryFee, priceCurrency: "INR", url: event.registrationFormUrl },
};

function Hero() {
  return (
    <section id="home" className="hero dark">
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <span className="hero-claim">{event.claim}</span>
          <h1>{event.name}<span>{placeYear}</span></h1>
          <p>{event.description}</p>
          <p lang="kn" className="kn">{copy.kn.eventLine}</p>
          <div className="chips"><span><CalendarDays />{eventDate}</span><span><MapPin />{event.stadium}</span></div>
          <p className="hero-prize">{event.prizeMessage}</p>
          <div className="hero-actions"><RegisterLink className="red">{registerLabel}</RegisterLink><a href="#categories" className="cta outline">View categories</a></div>
          <Countdown />
        </div>
        <HeroCollage />
      </div>
    </section>
  );
}

export default function Page() {
  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <Ticker />
      <Header />
      <main id="main">
        <Hero />
        <StatStrip />
        <About />
        <Champion />
        <StatementBand />
        <WhenWhere />
        <WhyCards />
        <Categories />
        <Prizes />
        <Registration />
      </main>
      <Footer />
      <MobileActionBar />
    </>
  );
}
