/* Subscriber cost: what a run costs someone on a $100-or-more plan rather than
   on the API.

   Most readers of this board pay a flat subscription, not list rates, and a
   subscription's weekly allowance holds many times its fee in API-priced usage
   - about 52 times for Claude, and 16–49 for measured OpenAI models - so a list-rate dollar figure
   ranks two subscriptions against each other wrongly. This is the other
   reading of the same column: the run's cost_usd divided by its plan's
   multiplier, the share of the fee the run uses.

   THE MULTIPLIERS ARE THE ONE HAND-KEPT INPUT ON THIS SITE. They live in
   data/subscriber-rates.json with their sources, not in benchmark.json, because
   they are not a measurement of any run here - they are a judgment about the
   plans, drawn from other people's measurements that disagree with each other.
   That is also why the reader can change them, and why the link carries the
   change: a shared view must say which multipliers it was drawn with.

   A multiplier is a $100 plan's figure. A rate whose $200 plan holds more per
   dollar of fee - Google's Ultra $200 holds four times Ultra $100's quota for
   twice the price - carries that step as `plan_factor`, with its reason, and
   the board's plan setting applies it. The step is data, not code, so it is
   printed with the rate on /method like every other figure here.

   Nothing here touches cost_usd. Subscriber cost is stamped beside it as
   `subscriber_cost`, and a run with no subscription rate carries null, which
   every view already knows how to show as a dash. */

import { el, fmtDate } from './format.js?v=c6d89cfeb1';

/** An unavailable or incomplete rates file leaves both pages usable in API mode. */
export async function loadSubscriberRates() {
  try {
    const response = await fetch('/data/subscriber-rates.json', { cache: 'no-cache' });
    if (!response.ok) return null;
    const data = await response.json();
    if (!Number.isFinite(data?.reference_plan_usd_month) || data.reference_plan_usd_month <= 0
      || !Array.isArray(data.rates) || !data.rates.length
      || !data.rates.every((r) => r?.id && r.vendor && r.harness
        && Number.isFinite(r.multiplier) && parseMultiplier(r.multiplier) !== null
        && Object.values(r.plan_factor || {}).every((f) => Number.isFinite(f) && f > 0))) return null;
    // the plans the board can be set to; the reference plan, alone, if the file names none
    const plans = Array.isArray(data.plans_usd_month)
      ? data.plans_usd_month.filter((v) => Number.isFinite(v) && v > 0) : [];
    data.plans_usd_month = plans.includes(data.reference_plan_usd_month)
      ? plans : [data.reference_plan_usd_month];
    return data;
  } catch {
    return null;
  }
}

/** The URL parameter that carries a reader's own multiplier for one rate. Not
    x_: ?x= is a map's log / linear scale, and the two must not read alike. */
export const rateParam = (id) => `rate_${id}`;

/* A multiplier is a ratio of dollars to dollars, so anything that is not a
   positive, finite number is refused - and so is anything absurd, because a
   typo of 5200 for 52 would otherwise redraw the whole board as free. */
const MULT_MIN = 1;
const MULT_MAX = 500;

/** A usable multiplier from a string or number, or null. */
export function parseMultiplier(v) {
  if (v === null || v === undefined || String(v).trim() === '') return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n < MULT_MIN || n > MULT_MAX) return null;
  return n;
}

/** A rate's model prefixes, as a list: one prefix or several. */
const prefixes = (r) => [].concat(r.model_prefix || []).filter(Boolean);

/** The rate that covers a run, or null. A rate covers a run when the vendor and
    the harness both match exactly - Opus through a gateway is not on a Claude
    plan - and, for a rate that names model prefixes, the model too. A rate with
    a prefix beats one without, so Fable is never priced as "other Claude". A
    route whose every rate names prefixes covers only those models: Gemini 4
    Hydrogen in Antigravity CLI has no rate, and shows a dash. */
export function rateFor(run, rates) {
  if (!rates) return null;
  const route = rates.rates.filter((r) => r.vendor === run.vendor && r.harness === run.harness);
  const model = String(run.model || '');
  return route.find((r) => prefixes(r).some((p) => model.startsWith(p)))
    || route.find((r) => !prefixes(r).length)
    || null;
}

/** How much more a rate's multiplier is on `plan` than on the reference plan. */
export function planFactor(rate, rates, plan) {
  if (plan === rates.reference_plan_usd_month) return 1;
  const f = rate.plan_factor?.[String(plan)];
  return Number.isFinite(f) && f > 0 ? f : 1;
}

/** The multiplier in force for a rate on a plan: the reader's (or the file's)
    reference-plan figure, times that plan's step. */
export function multiplierOn(rate, rates, mult, plan) {
  return Number((mult[rate.id] * planFactor(rate, rates, plan)).toPrecision(6));
}

/** A plan, if the file lists it; otherwise the reference plan. */
export function parsePlan(v, rates) {
  const n = Number(v);
  return rates.plans_usd_month.includes(n) ? n : rates.reference_plan_usd_month;
}

const fmtMult = (n) => `×${n}`;
const fmtFactor = (f) => (f === 2 ? 'twice' : `${f} times`);

/** The file's own multipliers, by rate id. */
export function defaultMultipliers(rates) {
  const out = {};
  if (rates) rates.rates.forEach((r) => { out[r.id] = r.multiplier; });
  return out;
}

/** True when any multiplier in force is not the file's own. */
export function isCustom(rates, mult) {
  return Boolean(rates) && rates.rates.some((r) => mult[r.id] !== r.multiplier);
}

/** Stamp `subscriber_cost` on every run, with what it was priced at and its
    share of the reference plan's week - the subscriber's own unit, "this used
    5% of my week" - for the chart tooltip. Recomputed whenever a multiplier
    changes; cost_usd is never written. */
export function stampSubscriberCost(runs, rates, mult, plan) {
  const fee = rates ? plan || rates.reference_plan_usd_month : null;
  const weeklyFee = rates ? fee * 12 / 52 : null;
  runs.forEach((r) => {
    const rate = rateFor(r, rates);
    const has = Number.isFinite(r.cost_usd);
    const m = rate ? multiplierOn(rate, rates, mult, fee) : null;
    const f = rate ? planFactor(rate, rates, fee) : 1;
    r.subscriber_rate = rate ? rate.id : null;
    r.subscriber_cost = rate && has ? r.cost_usd / m : null;
    r.subscriber_basis = rate
      ? `${rate.label} ${fmtMult(m)}${f !== 1 ? ` (${fmtFactor(f)} ${fmtMult(mult[rate.id])}, extrapolated)` : ''}` : null;
    // the share of the week of the plan the board is set to: a run is a quarter
    // of an Ultra $200 week what it is of an Ultra $100 one, but half of a Claude one
    r.subscriber_week = r.subscriber_cost === null ? null : r.subscriber_cost / weeklyFee;
  });
}

export function fmtShare(v) {
  if (v === null || v === undefined) return '—';
  if (v === 0) return '0%';
  const pct = v * 100;
  return `${pct < 0.1 ? '<0.1' : pct < 10 ? pct.toFixed(1) : pct.toFixed(0)}%`;
}

/* The multipliers in force, as the sentence names them. A reader's own figure
   says so beside it, with the file's figure for comparison, so a screenshot of
   a view drawn with someone's own numbers can never pass for the defaults. A
   figure stepped up for the plan says that too, and that the step is
   extrapolated, so a derived figure never passes for a measured one. */
function multiplierList(rates, mult, shown, plan) {
  const ref = rates.reference_plan_usd_month;
  return rates.rates
    .filter((r) => !shown || shown.has(r.id))
    .map((r) => {
      const on = `${r.label} ${fmtMult(multiplierOn(r, rates, mult, plan))}`;
      const f = planFactor(r, rates, plan);
      const custom = mult[r.id] !== r.multiplier;
      if (f === 1) return custom ? `${on} (custom, default ${fmtMult(r.multiplier)})` : on;
      return custom
        ? `${on} (${fmtFactor(f)} a custom $${ref} figure of ${fmtMult(mult[r.id])}, extrapolated; default ${fmtMult(r.multiplier)})`
        : `${on} (${fmtFactor(f)} its $${ref} figure of ${fmtMult(mult[r.id])}, extrapolated)`;
    });
}

/* The routes a rate covers, read from the file so the sentence can never name
   a route it lacks or miss one it gains: a vendor in its harness, or - where
   every rate on a route names its models - those models. */
function routeList(rates) {
  const routes = new Map();
  rates.rates.forEach((r) => {
    const key = `${r.vendor}\u0000${r.harness}`;
    if (!routes.has(key)) routes.set(key, { vendor: r.vendor, harness: r.harness, models: [], all: false });
    const route = routes.get(key);
    if (prefixes(r).length) route.models.push(...prefixes(r));
    else route.all = true;
  });
  return [...routes.values()].map((x) => (x.all
    ? `${x.vendor} in ${x.harness}`
    : `${listWords(sharedLead(x.models))} in ${x.harness}`));
}

/** "Gemini 4 Neon", "Gemini 4 Carbon" -> "Gemini 4 Neon", "Carbon": the words
    every name opens with are said once, on the first. */
function sharedLead(names) {
  if (names.length < 2) return names;
  const words = names.map((n) => n.split(' '));
  let k = 0;
  while (words.every((w) => k < w.length - 1 && w[k] === words[0][k])) k += 1;
  return names.map((n, i) => (i ? words[i].slice(k).join(' ') : n));
}

function listWords(items) {
  if (items.length <= 2) return items.join(' and ');
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

/** What the figure IS, said once for the runs on screen: the definition with
    the multipliers in force, then which runs have no rate. Returns two groups
    of segments - plain text, or text with an href - so the key can render
    links and the PNG export can render the same words flat, and so a chart
    can put the definition with its plot and the rest in its footer. A map
    omits missing estimates, and a logarithmic map also omits genuine zeros. */
export function subscriberSentence(runs, rates, mult, methodLink, scale = null, plan = null) {
  const fee = plan || rates.reference_plan_usd_month;
  const covered = runs.filter((r) => r.subscriber_rate);
  const shown = new Set(covered.map((r) => r.subscriber_rate));
  const names = multiplierList(rates, mult, shown.size ? shown : null, fee);
  const definition = [
    { text: `${rates.definition} Shown for a $${fee}/month plan. Multipliers as of ${fmtDate(rates.as_of)} are ${listWords(names)}` },
    methodLink ? { text: ' (' } : null,
    methodLink ? { text: 'how the multipliers were set', href: methodLink } : null,
    methodLink ? { text: ')' } : null,
    { text: '.' },
  ].filter(Boolean);

  const gaps = [
    [runs.length - covered.length, 'without a matching subscription rate'],
    [covered.filter((r) => r.subscriber_cost === null).length, 'without a recorded API cost'],
    [scale === 'log' ? covered.filter((r) => r.subscriber_cost === 0).length : 0, 'at zero on the logarithmic axis'],
  ].filter(([n]) => n > 0).map(([n, why]) => `${n} run${n === 1 ? '' : 's'} ${why}`);
  const rule = runs.length > covered.length
    ? ` Subscriber cost requires a recorded API cost and a rate for the run’s model and harness (${routeList(rates).join('; ')}).` : '';
  const coverage = gaps.length
    ? [{ text: `${scale ? 'The chart omits' : 'A dash marks'} ${listWords(gaps)}.${rule}` }] : [];
  return { definition, coverage };
}

/** The multiplier fields: one per rate, labelled from the data file, with a
    reset that only exists while something differs from it. A field always
    holds the reference plan's figure, so a link means one thing on either
    plan; where the plan steps a figure up, the figure in force is beside it. */
export function renderRateFields(host, rates, state, onChange) {
  host.textContent = '';
  const ref = rates.reference_plan_usd_month;
  rates.rates.forEach((r) => {
    const input = el('input', {
      type: 'number',
      class: 'costbasis__input',
      min: String(MULT_MIN),
      max: String(MULT_MAX),
      step: 'any',
      inputmode: 'decimal',
      value: String(state.mult[r.id]),
      'aria-label': `${r.name}: API-priced dollars per dollar of a $${ref} plan's fee (default ${r.multiplier})`,
      'data-rate': r.id,
    });
    // live while the figure is usable; put back on leave if it never became one
    input.addEventListener('input', () => {
      const v = parseMultiplier(input.value);
      if (v !== null && v !== state.mult[r.id]) onChange(r.id, v);
    });
    input.addEventListener('blur', () => {
      input.value = String(state.mult[r.id]);
    });
    host.appendChild(el('label', { class: 'costbasis__rate', title: r.plans }, [
      el('span', { class: 'costbasis__name', text: r.label }),
      el('span', { class: 'costbasis__times', text: '×', 'aria-hidden': 'true' }),
      input,
      el('span', { class: 'costbasis__on', 'data-rate-on': r.id, hidden: true }),
    ]));
  });
  const reset = el('button', {
    type: 'button', class: 'linkbtn costbasis__reset', text: 'Reset', hidden: !isCustom(rates, state.mult),
  });
  reset.addEventListener('click', () => onChange(null, null));
  host.appendChild(reset);
}

/** Keep the fields in step with state without rebuilding them, so a reader
    typing into one never loses the caret to a re-render. */
export function syncRateFields(host, rates, mult, plan) {
  host.querySelectorAll('input[data-rate]').forEach((input) => {
    if (document.activeElement === input) return;
    input.value = String(mult[input.dataset.rate]);
  });
  rates.rates.forEach((r) => {
    const on = host.querySelector(`[data-rate-on="${CSS.escape(r.id)}"]`);
    if (!on) return;
    const stepped = planFactor(r, rates, plan) !== 1;
    on.hidden = !stepped;
    on.textContent = stepped ? `= ${fmtMult(multiplierOn(r, rates, mult, plan))} on $${plan}` : '';
  });
  const reset = host.querySelector('.costbasis__reset');
  if (reset) reset.hidden = !isCustom(rates, mult);
}
