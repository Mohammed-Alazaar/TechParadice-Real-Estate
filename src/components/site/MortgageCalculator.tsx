"use client";

import { useState } from "react";
import { aed } from "@/lib/format";

/** Simple monthly-payment estimate. Figures are illustrative, not a lending offer. */
export function MortgageCalculator({ price }: { price: number }) {
  const [down, setDown] = useState(25);
  const [years, setYears] = useState(25);
  const [rate, setRate] = useState(4.5);
  const loan = price * (1 - down / 100);
  const r = rate / 100 / 12;
  const n = years * 12;
  const monthly = r === 0 ? loan / n : (loan * r) / (1 - Math.pow(1 + r, -n));

  const Row = ({ label, value, min, max, step, onChange, suffix }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; suffix: string }) => (
    <label className="flex flex-col gap-3">
      <span className="flex justify-between text-sm"><span className="text-muted">{label}</span><span className="font-semibold">{value}{suffix}</span></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="accent-[#E2B877]" />
    </label>
  );

  return (
    <div className="flex flex-col gap-7 rounded-[28px] border border-bone/12 p-8 md:p-10">
      <h2 className="font-serif text-5xl leading-none">Monthly estimate</h2>
      <Row label="Down payment" value={down} min={20} max={80} step={5} onChange={setDown} suffix="%" />
      <Row label="Term" value={years} min={5} max={25} step={1} onChange={setYears} suffix=" years" />
      <Row label="Interest rate" value={rate} min={2} max={8} step={0.1} onChange={(v) => setRate(Math.round(v * 10) / 10)} suffix="%" />
      <div className="flex items-baseline justify-between border-t border-bone/12 pt-5">
        <span className="text-sm text-muted">Loan {aed(Math.round(loan))}</span>
        <span className="font-serif text-5xl text-gold" aria-live="polite">{aed(Math.round(monthly))}<span className="font-sans text-sm text-muted"> /mo</span></span>
      </div>
      <p className="text-xs text-faint">Illustrative only. Rates and terms depend on your lender.</p>
    </div>
  );
}
