"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CART_PAGE, CHECKOUT as C } from "@/data/content";
import type { CartLine } from "@/context/cartStore";
import { useCart } from "@/context/CartContext";
import { prefersReducedMotion } from "@/lib/gsap";
import { money } from "@/lib/money";
import { orderLink, whenLines, type Customer, type Method } from "@/lib/order";
import { NOTICE_DAYS, TIME_SLOTS, availableDays, dayLabel } from "@/data/schedule";
import type CalendarComponent from "./Calendar";

// The calendar is downloaded only when the Day field is first opened: a plain import() from the
// click handler. (next/dynamic registered the chunk with the page, which fetched it on load.)
type CalendarType = typeof CalendarComponent;
let calendarModule: Promise<CalendarType> | null = null;
const loadCalendar = () => (calendarModule ??= import("./Calendar").then((m) => m.default));
import { useHydrated } from "@/lib/useHydrated";
import EmptyPlate from "../EmptyPlate";
import Magnetic from "../Magnetic";
import { TransitionLink } from "../TransitionLink";
import Ticker from "../order/Ticker";
import Packing, { PACKED_AT_MS } from "./Packing";
import styles from "./Cart.module.css";

type Sent = { url: string; blocked: boolean };

/**
 * /cart: the lines (quantity, remove, running total, minimums kept), then a 3-step checkout with
 * no account: 1) delivery or pickup + date and time, 2) contact and address, 3) review.
 * "Place order" packs the order (Packing) and opens WhatsApp with the formatted message on the
 * same tap. The cart is cleared only once WhatsApp has opened.
 */
export default function Cart() {
  const hydrated = useHydrated();
  const { lines, total, setQty, remove, clear } = useCart();
  const [sent, setSent] = useState<Sent | null>(null);

  // The saved cart lives in the browser: until it's read, hold the space instead of
  // flashing "Your cart is empty".
  if (!hydrated) return <div className={styles.reserve} aria-hidden="true" />;
  if (sent) return <SentPanel sent={sent} onOpened={() => { clear(); setSent({ ...sent, blocked: false }); }} />;
  if (lines.length === 0) return <Empty />;

  return (
    <div className={`wrap ${styles.grid}`}>
      <section className={styles.lines} aria-labelledby="cart-items">
        <h2 id="cart-items" className="sr-only">
          {C.reviewItems}
        </h2>
        <ul className={styles.list}>
          {lines.map((l) => (
            <Line key={l.key} line={l} onQty={(q) => setQty(l.key, q)} onRemove={() => remove(l.key)} />
          ))}
        </ul>
        <div className={styles.totalRow}>
          <span>{CART_PAGE.totalLabel}</span>
          <Ticker value={total} format={money} className={styles.total} />
        </div>
      </section>

      <Checkout
        lines={lines}
        total={total}
        onSent={(s) => {
          if (!s.blocked) clear();
          setSent(s);
        }}
      />
    </div>
  );
}

/* ───────────── Cart line ───────────── */

function Line({ line, onQty, onRemove }: { line: CartLine; onQty: (q: number) => void; onRemove: () => void }) {
  const atMin = line.qty <= line.min;
  return (
    <li className={styles.line}>
      <div className={styles.lineInfo}>
        <h3 className={styles.lineName}>{line.name}</h3>
        <p className={styles.lineMeta}>
          {line.detail} · {money(line.price)}
          {line.min > 1 && <> · {C.minimum(line.min)}</>}
        </p>
      </div>
      <div className={styles.lineBuy}>
        <div className={styles.qty} role="group" aria-label={C.quantityOf(line.name)}>
          <button type="button" aria-label={C.fewer} disabled={atMin} onClick={() => onQty(line.qty - 1)}>
            −
          </button>
          <span className={styles.qn} aria-live="polite">
            {line.qty}
          </span>
          <button type="button" aria-label={C.more} onClick={() => onQty(line.qty + 1)}>
            +
          </button>
        </div>
        <button type="button" className={styles.remove} aria-label={`${C.remove} ${line.name}`} onClick={onRemove}>
          {C.remove}
        </button>
        <Ticker value={line.price * line.qty} format={money} className={styles.linePrice} />
      </div>
    </li>
  );
}

/* ───────────── Checkout ───────────── */

type Form = Customer;
type Errors = Partial<Record<keyof Form, string>>;

const DRAFT_KEY = "pm-checkout";
const EMPTY_FORM: Form = { method: "delivery", date: "", time: "", name: "", phone: "", address: "", notes: "" };

const isSlot = (id: string) => TIME_SLOTS.some((s) => s.id === id);

/** Restores what was typed this visit. A saved day that's no longer bookable, or a time from the
 *  old free time picker, is dropped: nothing is ever pre-chosen for the customer. */
function loadDraft(): Form {
  try {
    const raw = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || "null");
    if (raw && typeof raw === "object") {
      const f: Form = { ...EMPTY_FORM, ...raw };
      if (!availableDays().includes(f.date)) f.date = "";
      if (!isSlot(f.time)) f.time = "";
      return f;
    }
  } catch {}
  return EMPTY_FORM;
}

function validate(step: number, f: Form): Errors {
  const e: Errors = {};
  if (step === 1) {
    if (!availableDays().includes(f.date)) e.date = C.errors.date;
    if (!isSlot(f.time)) e.time = C.errors.time;
  }
  if (step === 2) {
    if (!f.name.trim()) e.name = C.errors.name;
    if (f.phone.replace(/\D/g, "").length < 7) e.phone = C.errors.phone;
    if (f.method === "delivery" && !f.address.trim()) e.address = C.errors.address;
  }
  return e;
}

/** Opens WhatsApp in a new tab. Returns false if the browser blocked it. */
function openWhatsApp(url: string): boolean {
  const w = window.open(url, "_blank");
  if (!w) return false;
  w.opener = null;
  return true;
}

function Checkout({ lines, total, onSent }: { lines: CartLine[]; total: number; onSent: (s: Sent) => void }) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<Form>(loadDraft); // mounted only after hydration (see Cart)
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState("");
  const [packing, setPacking] = useState<{ lines: { key: string; label: string }[]; total: string } | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const busy = useRef(false);

  // Keep what was typed if the visitor goes back to the menu for one more thing.
  useEffect(() => {
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(form));
    } catch {}
  }, [form]);

  // New step: move focus to its heading (not on first render).
  useEffect(() => {
    if (!moved.current) return;
    heading.current?.focus();
    heading.current?.scrollIntoView({ block: "nearest" });
  }, [step]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) {
      // Fixing a field clears its error, and the count above the button follows (gone at zero).
      const rest = { ...errors, [k]: undefined };
      const left = Object.values(rest).filter(Boolean).length;
      setErrors(rest);
      setStatus(left ? C.errorCount(left) : "");
    }
  };

  function goTo(n: number) {
    moved.current = true;
    setErrors({});
    setStatus("");
    setStep(n);
  }

  function next(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const found = validate(step, form);
    const keys = Object.keys(found) as (keyof Form)[];
    if (keys.length) {
      setErrors(found);
      setStatus(C.errorCount(keys.length));
      // First field that failed takes the focus.
      e.currentTarget.querySelector<HTMLElement>(`[name="${keys[0]}"]`)?.focus();
      return;
    }
    goTo(step + 1);
  }

  function place() {
    if (busy.current) return;
    const url = orderLink(lines, form);
    const finish = (settle: number) => {
      const opened = openWhatsApp(url);
      if (opened) {
        try {
          // Keep contact details for next time; the order-specific fields go.
          sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ ...form, date: "", time: "", notes: "" }));
        } catch {}
      }
      // Let the stamp settle before the screen changes (the cart is cleared in onSent, after opening).
      window.setTimeout(() => {
        busy.current = false;
        onSent({ url, blocked: !opened });
      }, settle);
    };
    if (prefersReducedMotion()) return finish(0);
    busy.current = true;
    setPacking({ lines: lines.map((l) => ({ key: l.key, label: `${l.qty} × ${l.name}` })), total: money(total) });
    // Opened inside the tap's user activation, once the stamp has landed.
    window.setTimeout(() => finish(350), PACKED_AT_MS);
  }

  const stepTitle = C.steps[step - 1];

  return (
    <section className={styles.checkout} aria-labelledby="checkout-step">
      <ol className={styles.steps} aria-label={C.stepsLabel}>
        {C.steps.map((s, i) => (
          <li key={s} aria-current={i + 1 === step ? "step" : undefined} data-done={i + 1 < step}>
            <span className={styles.stepNum}>{i + 1}</span>
            <span className={styles.stepName}>{s}</span>
          </li>
        ))}
      </ol>

      <p className={styles.stepOf}>{C.stepOf(step, C.steps.length)}</p>
      <h2 id="checkout-step" ref={heading} tabIndex={-1} className={styles.stepTitle}>
        {stepTitle}
      </h2>

      {step === 1 && (
        <form noValidate onSubmit={next} className={styles.form}>
          <fieldset className={styles.methods}>
            <legend className={styles.label}>{C.methodLegend}</legend>
            {(["delivery", "pickup"] as Method[]).map((m) => (
              <label key={m} className={styles.method}>
                <input type="radio" name="method" value={m} checked={form.method === m} onChange={() => set("method", m)} />
                <span className={styles.methodName}>{m === "delivery" ? C.delivery : C.pickup}</span>
                <span className={styles.methodHint}>{m === "delivery" ? C.deliveryHint : C.pickupHint}</span>
              </label>
            ))}
          </fieldset>
          <div className={styles.when}>
            <h3 className={styles.whenTitle}>{C.whenTitle[form.method]}</h3>
            <p className={styles.whenHint}>{C.whenHint(NOTICE_DAYS)}</p>
          </div>
          <div className={styles.pair}>
            <DayField value={form.date} error={errors.date} onChange={(v) => set("date", v)} />
            <Field name="time" label={C.timeLabel[form.method]} error={errors.time}>
              {(p) => (
                <select {...p} className={styles.select} data-empty={!form.time} value={form.time} onChange={(e) => set("time", e.target.value)}>
                  {/* Nothing pre-chosen: the placeholder can't be picked back. */}
                  <option value="" disabled>
                    {C.timePlaceholder}
                  </option>
                  {TIME_SLOTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              )}
            </Field>
          </div>
          <Actions status={status}>
            <button type="submit" className="btn">
              {C.next1}
            </button>
          </Actions>
        </form>
      )}

      {step === 2 && (
        <form noValidate onSubmit={next} className={styles.form}>
          <Field name="name" label={C.nameLabel} error={errors.name}>
            {(p) => <input {...p} type="text" autoComplete="name" value={form.name} onChange={(e) => set("name", e.target.value)} />}
          </Field>
          <Field name="phone" label={C.phoneLabel} error={errors.phone}>
            {(p) => (
              <input {...p} type="tel" autoComplete="tel" inputMode="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
            )}
          </Field>
          {form.method === "delivery" && (
            <Field name="address" label={C.addressLabel} error={errors.address}>
              {(p) => (
                <textarea {...p} rows={2} autoComplete="street-address" value={form.address} onChange={(e) => set("address", e.target.value)} />
              )}
            </Field>
          )}
          <Field name="notes" label={C.notesLabel}>
            {(p) => <textarea {...p} rows={2} value={form.notes} onChange={(e) => set("notes", e.target.value)} />}
          </Field>
          <Actions status={status} onBack={() => goTo(1)}>
            <button type="submit" className="btn">
              {C.next2}
            </button>
          </Actions>
        </form>
      )}

      {step === 3 && (
        <div className={styles.form}>
          <dl className={styles.review}>
            <ReviewRow term={C.methodLegend} onEdit={() => goTo(1)}>
              {form.method === "pickup" ? C.pickup : C.delivery}
              {whenLines(form).map(([k, v]) => (
                <span key={k} className={styles.whenLine}>
                  <span className="muted">{k}:</span> {v}
                </span>
              ))}
            </ReviewRow>
            <ReviewRow term={C.steps[1]} onEdit={() => goTo(2)}>
              {form.name}
              <br />
              {form.phone}
              {form.method === "delivery" && (
                <>
                  <br />
                  {form.address}
                </>
              )}
              {form.notes.trim() && (
                <>
                  <br />
                  <span className="muted">{form.notes}</span>
                </>
              )}
            </ReviewRow>
            <ReviewRow term={C.reviewItems}>
              <ul className={styles.reviewItems}>
                {lines.map((l) => (
                  <li key={l.key}>
                    <span>
                      {l.qty} × {l.name} <span className="muted">({l.detail})</span>
                    </span>
                    <span>{money(l.price * l.qty)}</span>
                  </li>
                ))}
              </ul>
            </ReviewRow>
          </dl>
          <div className={styles.reviewTotal}>
            <span>{CART_PAGE.totalLabel}</span>
            <span className={styles.total}>{money(total)}</span>
          </div>
          <p className={styles.note}>{CART_PAGE.note}</p>
          <Actions status="" onBack={() => goTo(2)}>
            <Magnetic>
              <button type="button" className="btn" onClick={place}>
                {CART_PAGE.place}
              </button>
            </Magnetic>
          </Actions>
        </div>
      )}

      {packing && <Packing lines={packing.lines} total={packing.total} />}
    </section>
  );
}

type FieldProps = { id: string; name: string; "aria-invalid"?: boolean; "aria-describedby"?: string };

/** Label above, field, error under it (named by aria-describedby). */
function Field({
  name,
  label,
  error,
  children,
}: {
  name: string;
  label: string;
  error?: string;
  children: (p: FieldProps) => React.ReactNode;
}) {
  const id = useId();
  const errId = `${id}-err`;
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      {children({ id, name, "aria-invalid": error ? true : undefined, "aria-describedby": error ? errId : undefined })}
      {error && (
        <p id={errId} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * "Day": a field-styled button showing the chosen day ("Thu 3 Dec") or "Choose a day". It opens
 * the calendar (loaded on first open); choosing or closing returns focus here.
 */
function DayField({ value, error, onChange }: { value: string; error?: string; onChange: (v: string) => void }) {
  const id = useId();
  const labelId = `${id}-label`;
  const errId = `${id}-err`;
  const [open, setOpen] = useState(false);
  const [Calendar, setCalendar] = useState<CalendarType | null>(null);
  const [loading, setLoading] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const close = () => {
    setOpen(false);
    button.current?.focus();
  };
  async function toggle() {
    if (open) return close();
    if (!Calendar) {
      setLoading(true);
      try {
        const Loaded = await loadCalendar();
        setCalendar(() => Loaded);
      } catch {
        calendarModule = null; // e.g. offline: let the next tap try again
        setLoading(false);
        return;
      }
      setLoading(false);
    }
    setOpen(true);
  }
  return (
    <div className={`${styles.field} ${styles.dayField}`}>
      <label id={labelId} htmlFor={id} className={styles.label}>
        {C.dayLabel}
      </label>
      <button
        ref={button}
        id={id}
        type="button"
        name="date"
        className={styles.picker}
        data-empty={!value}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-labelledby={`${labelId} ${id}`}
        data-invalid={error ? true : undefined}
        aria-describedby={error ? errId : undefined}
        aria-busy={loading || undefined}
        onClick={toggle}
      >
        <span>{value ? dayLabel(value) : C.dayPlaceholder}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
          <path d="M3.5 10h17M8 3v4M16 3v4" />
        </svg>
      </button>
      {error && (
        <p id={errId} className={styles.error}>
          {error}
        </p>
      )}
      {open && Calendar && (
        <Calendar
          value={value}
          onSelect={(k) => {
            onChange(k);
            close();
          }}
          onClose={close}
        />
      )}
    </div>
  );
}

function Actions({ status, onBack, children }: { status: string; onBack?: () => void; children: React.ReactNode }) {
  return (
    <div className={styles.actions}>
      <div className={styles.buttons}>
        {children}
        {onBack && (
          <button type="button" className="btn ghost" onClick={onBack}>
            {C.back}
          </button>
        )}
      </div>
      <p className={styles.status} role="status">
        {status}
      </p>
    </div>
  );
}

function ReviewRow({ term, onEdit, children }: { term: string; onEdit?: () => void; children: React.ReactNode }) {
  return (
    <div className={styles.reviewRow}>
      <dt className={styles.label}>
        {term}
        {onEdit && (
          <button type="button" className={styles.edit} aria-label={`${C.edit}: ${term}`} onClick={onEdit}>
            {C.edit}
          </button>
        )}
      </dt>
      <dd>{children}</dd>
    </div>
  );
}

/* ───────────── Empty and sent ───────────── */

function Empty() {
  return (
    <section className={`wrap ${styles.empty}`}>
      <EmptyPlate />
      <p className={styles.emptyTitle}>{CART_PAGE.empty}</p>
      <Magnetic>
        <TransitionLink href="/order" className="btn">
          {CART_PAGE.browse}
        </TransitionLink>
      </Magnetic>
    </section>
  );
}

function SentPanel({ sent, onOpened }: { sent: Sent; onOpened: () => void }) {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    title.current?.focus();
  }, [sent.blocked]);
  return (
    <section className={`wrap ${styles.empty}`} aria-labelledby="sent-title">
      <h2 id="sent-title" ref={title} tabIndex={-1} className={styles.emptyTitle}>
        {sent.blocked ? C.blockedTitle : C.sentTitle}
      </h2>
      <p className="lead">{sent.blocked ? C.blockedText : C.sentText}</p>
      <div className={styles.buttons}>
        {sent.blocked ? (
          // Cleared only once this tap has opened WhatsApp.
          <a className="btn" href={sent.url} target="_blank" rel="noopener" onClick={onOpened}>
            {C.openWhatsApp}
          </a>
        ) : (
          <>
            <TransitionLink href="/order" className="btn">
              {CART_PAGE.browse}
            </TransitionLink>
            <a className="btn ghost" href={sent.url} target="_blank" rel="noopener">
              {C.openAgain}
            </a>
          </>
        )}
      </div>
    </section>
  );
}
