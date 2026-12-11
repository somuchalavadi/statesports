"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Copy, Mail, MessageCircle } from "lucide-react";
import { allCategories, event, eventDate, genders, money, whatsapp, type Category, type Gender } from "../config/event";

const draftKey = `sirsi-javelin-${event.day}`;
const empty = { name: "", gender: "", dob: "", category: "", school: "", guardian: "", mobile: "", email: "", consent: false };
type Draft = typeof empty;
type FieldName = keyof Draft;
type TextFieldName = Exclude<FieldName, "gender" | "category" | "consent">;
type Errors = Partial<Record<FieldName, string>>;
const fieldOrder: FieldName[] = ["name", "gender", "dob", "school", "guardian", "category", "mobile", "email", "consent"];

function ageOnEventDay(dob: string) {
  const date = new Date(`${dob}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dob) || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== dob || dob > event.day || dob.startsWith("0000")) return null;
  const yearDifference = Number(event.day.slice(0, 4)) - Number(dob.slice(0, 4));
  return yearDifference - Number(event.day.slice(5) < dob.slice(5));
}

function matchingCategory(draft: Draft) {
  return allCategories.find(({ id, gender }) => gender === draft.gender && id === draft.category);
}

function validate(draft: Draft) {
  const errors: Errors = {};
  const age = ageOnEventDay(draft.dob);
  if (!draft.name.trim()) errors.name = "Enter the participant name.";
  if (!genders.includes(draft.gender as Gender)) errors.gender = "Select Boys or Girls.";
  if (age === null) errors.dob = "Enter a valid date of birth on or before event day.";
  if (!draft.school.trim()) errors.school = "Enter a school, club or city.";
  if (age !== null && age < 18 && !draft.guardian.trim()) errors.guardian = "Enter a parent or guardian name.";
  if (!matchingCategory(draft)) errors.category = "Select a category for this division.";
  if (!/^[6-9]\d{9}$/.test(draft.mobile.trim())) errors.mobile = "Enter a 10-digit Indian mobile number.";
  if (draft.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) errors.email = "Enter a valid email address.";
  if (!draft.consent) errors.consent = "Confirm that the event team may use these details.";
  return errors;
}

function restoreDraft() {
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem(draftKey) ?? "null");
    if (!saved || typeof saved !== "object") return empty;
    const values = saved as Record<string, unknown>;
    const restored = { ...empty };
    for (const field of fieldOrder) {
      if (field === "consent") restored.consent = values.consent === true;
      else if (typeof values[field] === "string") restored[field] = values[field];
    }
    if (!genders.includes(restored.gender as Gender)) restored.gender = "";
    if (!matchingCategory(restored)) restored.category = "";
    return restored;
  } catch { return empty; }
}

function registrationMessage(draft: Draft, category: Category) {
  const lines = [
    `Registration for ${event.name}`, eventDate, `Participant: ${draft.name.trim()}`,
    `Division: ${draft.gender}`, `Date of birth: ${draft.dob}`, `Category: ${category.age} · ${category.title}`,
    `School, club or city: ${draft.school.trim()}`, `Mobile: ${draft.mobile.trim()}`,
  ];
  if (draft.guardian.trim()) lines.push(`Parent or guardian: ${draft.guardian.trim()}`);
  if (draft.email.trim()) lines.push(`Email: ${draft.email.trim()}`);
  return lines.join("\n");
}

function FieldError({ name, error }: { name: FieldName; error?: string }) {
  return error ? <p id={`error-${name}`} className="field-error">{error}</p> : null;
}

function FormCard({ name, children }: { name: string; children: ReactNode }) {
  return <fieldset className="card form-card"><legend>{name}</legend>{children}</fieldset>;
}

export function RegistrationForm() {
  const [draft, setDraft] = useState<Draft>(empty);
  const [hydrated, setHydrated] = useState(false);
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const [message, setMessage] = useState("");
  const [endpointFailed, setEndpointFailed] = useState(false);
  const [sending, setSending] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");
  const errors = validate(draft);
  const age = ageOnEventDay(draft.dob);

  useEffect(() => {
    const frame = requestAnimationFrame(() => { setDraft(restoreDraft()); setHydrated(true); });
    function pick(e: Event) {
      const chosen = (e as CustomEvent<Category>).detail;
      setDraft((current) => ({ ...current, gender: chosen.gender, category: chosen.id }));
      setMessage("");
    }
    window.addEventListener("category-selected", pick);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("category-selected", pick); };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try { window.localStorage.setItem(draftKey, JSON.stringify(draft)); } catch { /* Registration still works. */ }
  }, [draft, hydrated]);

  function touch(name: FieldName) {
    setTouched((current) => ({ ...current, [name]: true }));
  }

  function a11y(name: FieldName) {
    return touched[name] && errors[name]
      ? { "aria-invalid": true, "aria-describedby": `error-${name}` }
      : {};
  }

  function field(name: TextFieldName, label: string, options: Pick<React.ComponentProps<"input">, "type" | "autoComplete" | "inputMode" | "required" | "max" | "maxLength"> = {}) {
    return <div className="field">
      <label htmlFor={`field-${name}`}>{label}</label>
      <input {...options} {...a11y(name)} name={name} id={`field-${name}`} value={draft[name]}
        onBlur={() => touch(name)} onChange={(e) => {
          const value = e.target.value;
          setDraft((current) => ({ ...current, [name]: value }));
        }} />
      <FieldError name={name} error={touched[name] ? errors[name] : undefined} />
    </div>;
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    const firstError = fieldOrder.find((name) => errors[name]);
    const category = matchingCategory(draft);
    if (firstError || !category) {
      const form = e.currentTarget;
      setTouched(Object.fromEntries(fieldOrder.map((name) => [name, true])));
      requestAnimationFrame(() => form.querySelector<HTMLElement>(`[name="${firstError}"], [data-field="${firstError}"]`)?.focus());
      return;
    }
    setCopyStatus("");
    setEndpointFailed(false);
    if (event.formEndpoint) {
      setSending(true);
      try {
        const response = await fetch(event.formEndpoint, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...draft, category: category.title, categoryId: category.id, ageGroup: category.age, eventDate: event.day }),
          signal: AbortSignal.timeout(8000),
        });
        setEndpointFailed(!response.ok);
      } catch { setEndpointFailed(true); }
      finally { setSending(false); }
    }
    setMessage(registrationMessage(draft, category));
    requestAnimationFrame(() => {
      const next = document.getElementById("registration-next");
      next?.focus();
      next?.scrollIntoView({ block: "start" });
    });
  }

  async function copyMessage() {
    try { await navigator.clipboard.writeText(message); setCopyStatus("Registration message copied."); }
    catch { setCopyStatus("Select and copy the registration message below."); }
  }

  return <section id="register" className="section wash"><div className="wrap registration-grid">
    <div><h2>Register</h2><aside className="fee-card dark">
      <span>Entry fee</span><strong>{money(event.entryFee)}</strong><p>Payment method {event.payment}</p>
    </aside></div>
    {message ? <div className="card success" id="registration-next" tabIndex={-1}>
      <h3>Registration details ready</h3>
      {endpointFailed && <p>The online form could not connect. Continue by WhatsApp or email.</p>}
      <p>Review your details and choose how to send them to the event team.</p>
      <div className="success-actions">
        <a className="cta chat" href={`${whatsapp}?text=${encodeURIComponent(message)}`}><MessageCircle />Send on WhatsApp</a>
        <a className="cta category-cta" href={`mailto:${event.email}?subject=${encodeURIComponent(`Registration for ${event.name}`)}&body=${encodeURIComponent(message.replaceAll("\n", "\r\n"))}`}><Mail />Send by email</a>
        <button className="cta category-cta" type="button" onClick={copyMessage}><Copy />Copy message</button>
      </div>
      <p role="status">{copyStatus}</p>
      <details open={copyStatus.startsWith("Select")}><summary>Review registration message</summary><pre>{message}</pre></details>
      <button className="cta category-cta" type="button" onClick={() => {
        setMessage("");
        requestAnimationFrame(() => document.getElementById("field-name")?.focus());
      }}>Edit details</button>
    </div> :
    <form noValidate onSubmit={submit} className="registration-form">
      <FormCard name="Participant">
        {field("name", "Participant name", { autoComplete: "name", required: true, maxLength: 100 })}
        <fieldset className="sub-field"><legend>Gender</legend>
          <div className="radio-grid">{genders.map((gender) => <label key={gender}>
            <input type="radio" name="gender" required checked={draft.gender === gender} {...a11y("gender")} onBlur={() => touch("gender")}
              onChange={() => setDraft((current) => ({ ...current, gender, category: "" }))} />{gender}
          </label>)}</div><FieldError name="gender" error={touched.gender ? errors.gender : undefined} />
        </fieldset>
        {field("dob", "Date of birth", { type: "date", required: true, autoComplete: "bday", max: event.day })}
        {field("school", "School, club or city", { required: true, maxLength: 120 })}
        {field("guardian", `Parent or guardian name (${age !== null && age < 18 ? "required" : "required for under 18s"})`, { required: age !== null && age < 18, maxLength: 100 })}
      </FormCard>
      <FormCard name="Category">
        {!draft.gender ? <p tabIndex={-1} data-field="category" {...a11y("category")}>Choose Boys or Girls to see the categories.</p> :
          <div className="radio-grid">{allCategories.filter((category) => category.gender === draft.gender).map((category) =>
            <label key={category.id}><input type="radio" name="category" required value={category.id} checked={draft.category === category.id}
              {...a11y("category")} onBlur={() => touch("category")} onChange={() => setDraft((current) => ({ ...current, category: category.id }))} />
              <span><strong>{category.age}</strong><br />{category.title}</span>
            </label>)}</div>}
        <FieldError name="category" error={touched.category ? errors.category : undefined} />
      </FormCard>
      <FormCard name="Contact">
        {field("mobile", "Mobile number", { type: "tel", inputMode: "numeric", autoComplete: "tel-national", required: true, maxLength: 10 })}
        {field("email", "Email (optional)", { type: "email", autoComplete: "email", maxLength: 150 })}
        <label className="consent"><input type="checkbox" name="consent" required checked={draft.consent} {...a11y("consent")} onBlur={() => touch("consent")}
          onChange={(e) => { const consent = e.target.checked; setDraft((current) => ({ ...current, consent })); }} />
          I agree to share these details with the event team for this registration.</label>
        <FieldError name="consent" error={touched.consent ? errors.consent : undefined} />
      </FormCard>
      <p className="form-fee"><strong>Entry fee: only {money(event.entryFee)}</strong><br />Payment method {event.payment}</p>
      <button type="submit" disabled={sending} className="cta red">{sending ? "Preparing registration…" : "Prepare registration"}</button>
    </form>}
  </div></section>;
}
