"use client";

import { useRef, useState } from "react";
import { CORPORATE_FORM as F, CORPORATE_PAGE } from "@/data/content";
import { corporateLink } from "@/lib/corporate";
import { Field } from "../../form/Field";
import Magnetic from "../../Magnetic";
import styles from "./Corporate.module.css";

/** Lunch boxes drawn under the headcount: one per person up to this many, then "+N". */
const BOXES = 30;
/** Digits only, no leading zeros, at most `max` of them (headcount 5, budget per person 7). */
const digits = (v: string, max: number) => v.replace(/\D/g, "").replace(/^0+/, "").slice(0, max);

/**
 * Corporate lunch boxes: headcount (required), budget per person, dietary needs, name, company.
 * The button is a real WhatsApp link whose message follows the form as it's filled in (so it
 * opens on the same tap, with no popup blocker in the way); with no headcount, the tap is
 * stopped and the error shows under the field.
 */
export default function CorporateForm() {
  const [headcount, setHeadcount] = useState("");
  const [budget, setBudget] = useState("");
  const [dietary, setDietary] = useState("");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [error, setError] = useState("");
  const headcountInput = useRef<HTMLInputElement>(null);

  const people = Number(headcount) || 0;
  const href = corporateLink({ headcount: people, budget: Number(budget) || null, dietary, name, company });

  function setPeople(v: string) {
    setHeadcount(digits(v, 5));
    if (error) setError("");
  }

  function send(e: React.MouseEvent<HTMLAnchorElement>) {
    if (people >= 1) return; // a normal link: WhatsApp opens in a new tab
    e.preventDefault();
    setError(F.errors.headcount);
    headcountInput.current?.focus();
  }

  return (
    <section className={`wrap ${styles.section}`} aria-labelledby="corporate-form">
      <div className={styles.card}>
        <h2 id="corporate-form" className={styles.title}>
          {F.title}
        </h2>

        <div className={styles.form}>
          <Field name="headcount" label={F.headcount} hint={F.headcountHint} error={error}>
            {(p) => (
              <div className={styles.stepper}>
                <button
                  type="button"
                  className={styles.step}
                  aria-label={F.fewer}
                  disabled={people <= 1}
                  onClick={() => setPeople(String(Math.max(1, people - 1)))}
                >
                  −
                </button>
                <input
                  {...p}
                  ref={headcountInput}
                  className={styles.count}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete="off"
                  value={headcount}
                  onChange={(e) => setPeople(e.target.value)}
                />
                <button type="button" className={styles.step} aria-label={F.more} onClick={() => setPeople(String(people + 1))}>
                  +
                </button>
              </div>
            )}
          </Field>

          {/* The order, packed: one box per person (decorative; the number is in the field). */}
          <div className={styles.boxes} aria-hidden="true">
            {Array.from({ length: BOXES }, (_, i) => (
              <i key={i} data-on={i < people} style={{ "--i": i % 10 } as React.CSSProperties} />
            ))}
            <b data-on={people > BOXES}>+{Math.max(0, people - BOXES)}</b>
          </div>

          <Field name="budget" label={F.budget} hint={F.budgetHint}>
            {(p) => (
              <div className={styles.money}>
                <span aria-hidden="true">₦</span>
                <input
                  {...p}
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  value={budget ? Number(budget).toLocaleString("en-NG") : ""}
                  onChange={(e) => setBudget(digits(e.target.value, 7))}
                />
              </div>
            )}
          </Field>

          <Field name="dietary" label={F.dietary} hint={F.dietaryHint}>
            {(p) => <textarea {...p} rows={3} value={dietary} onChange={(e) => setDietary(e.target.value)} />}
          </Field>

          <div className={styles.pair}>
            <Field name="name" label={F.name}>
              {(p) => <input {...p} type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />}
            </Field>
            <Field name="company" label={F.company}>
              {(p) => (
                <input {...p} type="text" autoComplete="organization" value={company} onChange={(e) => setCompany(e.target.value)} />
              )}
            </Field>
          </div>

          <div className={styles.actions}>
            <Magnetic>
              <a className="btn" href={href} target="_blank" rel="noopener" onClick={send}>
                {CORPORATE_PAGE.cta}
              </a>
            </Magnetic>
            <p className={styles.note}>{F.note}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
