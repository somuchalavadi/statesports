export const genders = ["Boys", "Girls"] as const;
export type Gender = (typeof genders)[number];
type Cash = readonly [number, number, number];
type AgeRule = { onOrAfter: string } | { after: string; before: string } | { onOrBefore: string };
type CategoryDefinition = {
  id: string;
  age: string;
  ageRule: AgeRule;
  events: Record<Gender, string>;
  cash?: Cash;
};

const cashPrizes = [3000, 2000, 1000] as const;
const categories: CategoryDefinition[] = [
  { id: "u10", age: "U10", ageRule: { onOrAfter: "2016-12-27" }, events: { Boys: "Ball Throw", Girls: "Ball Throw" } },
  { id: "u14", age: "U14", ageRule: { onOrAfter: "2012-12-27" }, events: { Boys: "Kids Javelin", Girls: "Kids Javelin" }, cash: cashPrizes },
  { id: "u16", age: "U16", ageRule: { onOrAfter: "2010-12-27" }, events: { Boys: "600 gm Javelin", Girls: "500 gm Javelin" }, cash: cashPrizes },
  { id: "u18", age: "U18", ageRule: { onOrAfter: "2008-12-27" }, events: { Boys: "700 gm Javelin", Girls: "600 gm Javelin" }, cash: cashPrizes },
  { id: "18-plus", age: "18 and above", ageRule: { after: "1991-12-27", before: "2008-12-27" }, events: { Boys: "800 gm Javelin", Girls: "600 gm Javelin" }, cash: cashPrizes },
  { id: "35-plus", age: "35 and above", ageRule: { onOrBefore: "1991-12-27" }, events: { Boys: "Kids Javelin", Girls: "Kids Javelin" } },
];

const birthDateFormat = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const formatBirthDate = (date: string) => birthDateFormat.format(new Date(date));

function describeAgeRule(rule: AgeRule) {
  if ("onOrAfter" in rule) return `Born on or after ${formatBirthDate(rule.onOrAfter)}`;
  if ("onOrBefore" in rule) return `Born on or before ${formatBirthDate(rule.onOrBefore)}`;
  return `Born after ${formatBirthDate(rule.after)} and before ${formatBirthDate(rule.before)}`;
}

const ageGroups = categories.map(({ ageRule, ...category }) => ({ ...category, ageRuleText: describeAgeRule(ageRule) }));
export const ageRules = ageGroups.map(({ id, age, ageRuleText }) => ({ id, age, ageRuleText }));
const proofDocuments = "your original Aadhaar card or a xerox copy of your marks card";

export type Photo = { file: string; width: number; height: number; alt: string };
export const pending = "[to be announced by the organisers]";

export const event = {
  name: "State Level Javelin Championship",
  city: "Sirsi",
  day: "2026-12-27",
  timeZone: "Asia/Kolkata",
  countdownOffset: "+05:30",
  stadium: "Sirsi Marikamba Stadium",
  district: "Uttara Kannada",
  state: "Karnataka",
  entryFee: 100,
  showPrizeAmounts: false,
  prizeMessage: "Prize money will be given to the winners.",
  email: "rajprithvi6391@gmail.com",
  phones: ["+91 86601 40252", "+91 86601 17658"],
  claim: "First time in Karnataka's history",
  description: "A state level javelin throw competition for boys and girls from under 10 to 35 and above.",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || null, // TODO: production origin
  registrationFormUrl: "https://docs.google.com/forms/d/e/1FAIpQLScpPQ5_MOIAyySL5vRyWrt3A48I-7jugbVDsjv0srFbSkso9g/viewform",
  documentsNotice: `Age proof is compulsory. Bring ${proofDocuments}.`,
  registrationDocumentsNotice: `Bring ${proofDocuments} to the event. This is compulsory.`,
  reportingTime: pending,
  schedule: pending,
  rules: pending,
  age35Status: pending, // TODO: confirm the supplied Kids Javelin event label
  photoCredits: pending,
  photoUsageRights: pending,
  photos: {
    throw: { file: "hero-throw", width: 800, height: 1067, alt: "Athlete in a blue vest and bib 1446 holding a javelin overhead" },
    medal: { file: "hero-medal", width: 800, height: 593, alt: "Athlete biting a medal and raising two fingers in a V sign" },
    championMedal: { file: "champion-1", width: 800, height: 779, alt: "Athlete with a tricolour draped over his shoulders holding up a medal on a Delhi 2010 ribbon" },
    championTrophy: { file: "champion-2", width: 800, height: 799, alt: "Man in a navy blazer and red tie holding a large silver trophy" },
  } satisfies Record<string, Photo>,
  champion: {
    name: "Kashinath Naik",
    subtitle: "Javelin thrower · 2010 Commonwealth Games bronze medallist",
    distinction: "2010 Commonwealth Games bronze medallist",
    bio: "Kashinath Naik is a javelin thrower from Sirsi in Uttara Kannada. He won the javelin bronze at the 2010 Commonwealth Games in Delhi with a throw of 74.29 metres. He serves in the Indian Army and later turned to coaching, training Neeraj Chopra at the Army's Patiala centre from 2015 to 2017.",
    facts: ["From Sirsi, Uttara Kannada", "Bronze, Delhi 2010", "74.29 m at the Games", "Personal best 77.33 m"],
  },
};

export const copy = {
  kn: {
    // needs native-speaker review
    eventLine: "ಕರ್ನಾಟಕದ ಇತಿಹಾಸದಲ್ಲಿ ಮೊದಲ ಬಾರಿಗೆ – ಜಾವೆಲಿನ್ ಸ್ಪರ್ಧೆ",
  },
};

export const allCategories = genders.flatMap((gender) =>
  ageGroups.map(({ events, ...category }) => ({ ...category, gender, title: events[gender] }))
);
export type Category = (typeof allCategories)[number];
export const cashCategories = allCategories.filter((category) => category.cash);
export const medalCategories = allCategories.filter((category) => !category.cash);
export const cashPool = cashCategories.reduce((total, category) => total + (category.cash?.reduce((sum, value) => sum + value, 0) ?? 0), 0);
export const podiumPrizes = cashPrizes;
const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
export const money = (value: number) => rupees.format(value);
export const placeYear = `${event.city} ${event.day.slice(0, 4)}`;
export const shortName = `${event.name}, ${event.city}`;
export const venue = [event.stadium, event.city, event.district, event.state].join(", ");
export const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venue)}`;
export const dateTarget = new Date(`${event.day}T00:00:00${event.countdownOffset}`);
export const eventDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: event.timeZone }).format(dateTarget);
export const weekday = new Intl.DateTimeFormat("en-GB", { weekday: "long", timeZone: event.timeZone }).format(dateTarget);
export const whatsapp = `https://wa.me/${event.phones[0].replace(/\D/g, "")}`;
export const phoneHref = (phone: string) => `tel:${phone.replace(/\s/g, "")}`;
export const registerLabel = `Register now · ${money(event.entryFee)}`;
