# Subscriber cost — how the multipliers were set

*Written 2026-11-18. The figures in force are the ones in
[`data/subscriber-rates.json`](../data/subscriber-rates.json); this file is the working behind them. Change
the two together, in the same commit, or not at all.*

*Updated 2026-11-20: Google's Gemini 4 rates, and the $100 / $200 plan setting.*

*Updated 2026-12-11: measured Astra 6.3 and Astra 6.2 separately. OpenAI's fallback remains the November 28 Sol measurement.*

The board's **Subscriber cost** divides a run's API cost (`cost_usd`) by its model family's
multiplier. It allocates part of a $100-or-more subscription's fee to the run, assuming the reader
uses the whole weekly allowance. Every multiplier is the **$100 plan's** figure; the board's plan setting
($100 or $200) applies a rate's `plan_factor`, which says how much more its $200 plan holds per dollar
of fee (see [The $200 setting](#the-200-setting)). A multiplier is

> API-priced dollars a full weekly allowance holds ÷ the plan's weekly fee

where the weekly fee is the monthly price × 12 / 52: **$23.08** for a $100 plan, **$46.15** for $200 and
**$115.38** for $500. A plan whose allowance holds $1,200 of API-priced usage a week at $100 a month has a
multiplier of 1,200 / 23.08 = **52**.

Nobody publishes these allowances in dollars. Every figure below is someone's measurement or estimate at
API list prices, and they disagree. The defaults are a judgment across them, which is why the board lets
a reader type their own.

| Rate | Default ($100) | On $200 | Covers |
|---|---|---|---|
| Claude | **×52** | ×52 | Every Claude model but Fable, run in Claude Code |
| Claude Fable | **×20** | ×20 | Fable 5, 5.1, 5.2, run in Claude Code |
| OpenAI Astra 6.3 | **×49** | ×49, extrapolated | GPT-6.3 Astra, run in Codex CLI |
| OpenAI Astra 6.2 | **×16** | ×16, extrapolated | GPT-6.2 Astra, run in Codex CLI |
| OpenAI Sol/fallback | **×21** | ×21, extrapolated | GPT-6.2 Sol measured; other OpenAI Codex CLI models without a specific rate are extrapolated |
| Gemini Neon | **×26** | ×52, extrapolated | Gemini 4 Neon, run in Antigravity CLI |
| Gemini Carbon/Argon | **×8.2** | ×16.4, extrapolated | Gemini 4 Carbon and Argon, run in Antigravity CLI |

Gemini 4 Hydrogen has no rate and shows a dash (see [below](#gemini-4-hydrogen-left-out)).

## Where the figures come from

Two kinds of source, and the difference matters:

- **A research summary compiled on 2026-11-18**, which gathered published estimates from Wokey, AI Coding
  Daily, aiplans, SemiAnalysis, BenchLeader and Extra Headroom, combined repeated tests from one publisher
  into one figure, and averaged the publishers equally. The AI Coding Daily, SemiAnalysis, BenchLeader
  and Extra Headroom figures below are as that summary reported them; those articles were not re-read
  for this file.
- **Sources checked directly** include Wokey's 16 November sample, aiplans' 30 October Pro $200 test,
  the providers' plan documentation, Theo Browne's account measurements, mulletiq's meter logging,
  one Ultra account's request logs written up by Anthony Richter, and InventiveHQ's Codex session logs.

## Claude ×52

Every source converted to a multiplier:

| Source | Plan | API value a week | Multiple |
|---|---|---|---|
| Wokey (18 accounts, 16 Nov) | Ultra $200 | $1,576 | 34× |
| Wokey's Pro figure × Anthropic's stated 5× | Max $100 | $815 | 35× |
| AI Coding Daily (Opus 5.5 effort tests, averaged) | Max $100 | $912 | 40× |
| [Theo Browne](https://x.com/theo/status/2104683186215363058) (three accounts run to 0%: $2,086, $2,442, $2,182) | Ultra $200 | $2,237 | 48× |
| Equal-source average of the research summary | Max $100 | $1,179 | 51× |
| Equal-source average of the research summary | Ultra $200 | $2,383 | 52× |
| [mulletiq](https://mulletiq.com/blog/claude-fable-5-2-usage-limits) (one account) | Ultra $200 | $2,494 | 54× |
| SemiAnalysis (Opus 5.5 agentic workloads) | Max $100 | $1,321 | 57× |
| SemiAnalysis | Ultra $200 | $2,706 | 59× |
| BenchLeader (modelled, ~97% cache reads) | Ultra $200 | $2,868 | 62× |
| BenchLeader | Max $100 | $1,667 | 72× |
| [One Ultra account's request logs](https://anthonyrichter.com/the-order-you-burn-your-claude-limits/) (1.1M requests, Aug 11 – Nov 9) | Ultra $200 | $3,421 | 74× |

Wokey valued its Claude accounts at a common traffic mix with about 92% cache reads. Workloads
with different proportions of cached input and output can yield different API values for the
same share of an allowance. [Wokey's measurement method](https://wokey.ai/coding-plan-comparison)
This board's runs are heavier on cache still: across the 30 Opus 5.5 repo legs in
[`results/repo1-metrics.csv`](../results/repo1-metrics.csv) and
[`results/repo2-metrics.csv`](../results/repo2-metrics.csv), cache reads are 98.8% of recorded tokens.
Cache reads earn API dollars while using relatively little allowance, so Wokey's 34× may understate
the allowance for these runs. The other low readings cannot be judged the same way without their
traffic mix.

The summary rounded its working capacities to $1,200/week on Max and $2,400/week on Ultra.
Both give **52** API dollars per dollar of fee. Changing the Claude multiplier moves the non-Fable
Claude estimates together. Fable has its own multiplier.

**Left out:** Extra Headroom's sample of 153 subscribers (median weekly input cost $277 on Max, $688 on
Ultra). It measures what people *used*, not what the allowance *holds*, and excludes output tokens, so it
is a floor on usage, not an estimate of capacity. Claude Pro ($20) is out of scope: under $100, and it does
not include Fable in the plan allowance.

## Claude Fable ×20

[Anthropic's help article](https://support.claude.com/en/articles/15424964-claude-fable-5-on-your-plan)
says Max and Ultra can spend up to 50% of the weekly allowance on Fable, that Fable draws from the same
regular weekly limits as every other model, and that it uses them faster. It does not say how much faster.
Two things follow, and only the second sets the multiplier:

- **The 50% cap** limits how much Fable a subscriber can run in a week. It does not change what any one
  run costs, unless a reader uses nothing but Fable.
- **The burn rate** — how much allowance a dollar of Fable uses compared with a dollar of Opus — does.

Measured burn rates, Fable against Opus 5.5:

| Source | Fable | How measured | Fable / Opus, per API dollar | Claude ×52 ÷ ratio |
|---|---|---|---|---|
| [mulletiq](https://mulletiq.com/blog/claude-fable-5-2-usage-limits) | 5.2 | Regression over 370 hourly meter readings, Oct 23 – Nov 13, $368 of Fable (95% interval 1.2–3.0) | 2.2× | 24 |
| mulletiq | 5.2 | Direct: Fable meter 0→8% for $50.28, so ~$629 per half-week, against ~$1,247 of Opus | 2.0× | 26 |
| [One Ultra account's logs](https://anthonyrichter.com/the-order-you-burn-your-claude-limits/) | 5.2 | A Fable-only month $3,021, against $7,331 of Opus in the same half | 2.4× | 21 |
| Same account | 5.1 | A Fable-only month $2,197, same comparison | 3.3× | 16 |
| AI Coding Daily (via the research summary) | 5.2 | $29.40 for 5% of the Max $100 weekly meter, so $588 a week, against $1,200 of Opus | 2.0× | 25 |

Theo Browne's video "I think I figured it out" (2026-11-13) quotes the same account's figures — about
$3,000 a month of Fable against $14,000 of Opus on Ultra, "less than a fourth as much Fable". That ratio
folds the 50% cap (2×) into the burn rate (about 2.4×); for the cost of a single run only the burn rate
applies.

**20** sits between 16 (Fable 5.1, one account) and 24–26 (Fable 5.2, three readings). The board has
Fable 5, 5.1 and 5.2 rows and treats Fable as one family: the 5.1 reading says it burned faster than 5.2,
but that is one account, and a per-version split would rest on a single number.

## OpenAI ×21

OpenAI reduced the Codex allowance after the third-party research behind the previous **×27** default.
On 28 November 2026, after the reduction, we measured the weekly quota on one ChatGPT Pro $100 account
using GPT-6.2 Sol at low effort and standard speed. The test crossed five percentage points on the
weekly meter, including a one-point calibration. Cold input, cached input and output were tested in
separate phases, with short uncached requests to locate meter boundaries for the warm and output phases.

| Token type | Approximate tokens per 1% of allowance | Standard API price per million | API value per 1% |
|---|---:|---:|---:|
| Uncached input | 2.40 million | $2.00 | $4.80 |
| Cached input | 48.69 million | $0.10 | $4.87 |
| Output, including reasoning | 0.48 million | $10.00 | $4.83 |

The measured quota weights were about 0.049× for cached input and 4.96× for output relative to uncached
input, consistent with standard API pricing. The three phases imply roughly **$480–487 per week** at
those prices. Dividing by the $23.08 weekly fee yields **20.8–21.1×**, rounded to **21×** on the board.
The warm phase used a roughly 400K-token prefix, and the calculation valued all tokens at standard API
prices. A run whose API estimate includes long-context premiums can therefore have a different implied
multiple. Applying 21× to other OpenAI models without a specific rate and to the $200 and $500 plans is an extrapolation.

### OpenAI Astra measurements

On December 11, 2026, a separate single-account experiment measured both Astra models on the same
ChatGPT Pro $100 Codex subscription, Low effort and Standard speed, using CLI 0.177.1. A Python
driver used small uncached probes to locate meter boundaries and counted server-reported fresh,
cached and output tokens. The seven-day reset timestamp did not change and the test arms did not
overlap. All calls stayed below the short-context threshold and are valued at **$8 fresh, $0.40
cached and $40 output per million** using [OpenAI API list prices](https://developers.openai.com/api/docs/pricing).
These were subscription calls, not API charges.

| Model and workload | Remaining meter (after anchor) | API value in measured interval | Implied weekly API equivalent | Pro $100 multiple |
|---|---|---:|---:|---:|
| GPT-6.3 Astra, all measured mixes | 52% → 47% | $56.50 over 5 points | **$1,130** ($1,125–$1,137) | **49.0×** |
| GPT-6.3 Astra, first two fresh-heavy points | 52% → 50% | $22.54 over 2 points | $1,127 ($1,113–$1,143) | 48.8× |
| GPT-6.2 Astra, fresh-heavy | 46% → 44% | $7.45 over 2 points | **$373** ($363–$382) | **16.1×**, rounded to 16× |

The brackets address whole-percent meter rounding using the calls that crossed the starting and
ending boundaries. They are not confidence intervals across accounts or workloads. The 6.3 test's
cache-heavy mix (38% of its API value in cache) came to $11.28 for a point; its output-heavy mix
(42% of its API value in output) came to $11.36. These mixed checks agree with fresh input
without establishing exact, independent per-token weights. The 6.2 test isolated fresh input,
not separate cache and output rates.

On matched fresh-input work, **6.3 held 3.03× the API value of 6.2 Astra** (roughly 2.91–3.15×
from crossing-call bounds). That is consistent with
[OpenAI’s 3× launch claim](https://openai.com/index/introducing-gpt-6-3-astra/), which compares
Astra with Astra, not with 6.2 Sol. The board rounds the measured Astra values to 49× and 16×,
respectively. At full use those are about 98.0% and 93.8% effective savings, not discounts on API or
overage billing. The other Pro tiers and inference-effort settings remain extrapolated.

### Earlier third-party measurements

On 29 October 2026 OpenAI doubled the Codex allowance on Pro $100 and Pro $500. Pro $200
subscribers who had the lower allowance moved to the higher limit. [OpenAI's Pro tiers](https://help.openai.com/en/articles/9793128-about-chatgpt-pro-tiers)

| Source | Plan | When | API value a week | Multiple |
|---|---|---|---|---|
| Wokey (six accounts) | Pro $200 | 16 Nov | $736 | 16× |
| [inventivehq](https://inventivehq.com/blog/codex-subscription-usage-measured) (Codex session logs, two clean windows) | Pro $100 | before | $330–380 | 14–16× |
| inventivehq, doubled for the change | Pro $100 | projected after | $660–760 | 29–33× |
| inventivehq | Pro $200 (10× tier) | before | $640–670 | 14–15× |
| inventivehq, projected 20× tier | Pro $200 | projected after | ~$1,300 | 28× |
| AI Coding Daily (selected Astra and Sol tests) | Pro $100 | — | $479–677 | 21–29× |
| SemiAnalysis, doubled by the research summary | Pro $100 | projected after | $487–610 | 21–26× |
| SemiAnalysis, doubled by the research summary | Pro $200 | projected after | $962–1,337 | 21–29× |
| aiplans (one input-heavy Astra test) | Pro $200 | 30 Oct | $1,222 | 26.5× |
| Equal-source average of the research summary | Pro $100 / $200 / $500 | after | $495 / $1,036 / $2,702 | 21 / 22 / 23× |

The old **27×** estimate leaned on InventiveHQ's projected 29–33× for Pro $100 after the October
increase and aiplans' 26.5× result for Pro $200. The aiplans result was from one input-heavy Astra
workload, with the plan upgrade reported by the user. Wokey's six-account sample measured 16×.
[aiplans quota measurements](https://aiplans.dev/en/quota-bench) · [Wokey plan measurements](https://wokey.ai/coding-plan-comparison)

## Google: Gemini Neon ×26, Gemini Carbon and Argon ×8.2

Google publishes no absolute Antigravity quota for any plan: its pricing page says only that Ultra has
the "Highest agent quota refreshed every 5 hours and maximum weekly limits". All Gemini models draw on
one Antigravity Gemini pool, but not at the same rate per API dollar, so Google gets a rate per model
group rather than one for the vendor.

| Source | Plan | Model | Measured | API value a week | Multiple |
|---|---|---|---|---|---|
| [Model Prices](https://github.com/wakamex/model-prices/blob/main/data/quota_rates.toml) (four runs of one fixed task at `high`, pool idle before each: $6.00 a point every time) | Ultra $100 | Neon | 2026-11-19 | $600 | **26×** |
| Model Prices (non-negative least-squares fit of the weekly pool's 6-hour steps, 1–19 Nov, $350 of usage, fit explains 99.3%) | Ultra $100 | Carbon + Argon | 2026-11-19 | $190 | **8.2×** |
| — Argon alone (90% interval $1.79–2.02 a point) | Ultra $100 | Argon | | $192 | 8.3× |
| — Carbon alone ($1.81–1.93 a point) | Ultra $100 | Carbon | | $184 | 8.0× |
| — two controlled Carbon runs at `high` ($2.00 a point each) | Ultra $100 | Carbon | 2026-11-19 | $200 | 8.7× |
| Model Prices (fit, $78 of usage, 90% interval $5.94–17.30 a point) | Ultra $100 | Gemini 3.8 Flash | 2026-11-19 | $717 | 31× (26–75×) |

A Model Prices point is 1% of the weekly quota, so a full week holds 100 × the dollars per point. Model
Prices converts months at 4.348 weeks; this file uses 12/52, which moves a multiple by under 1%.

**Corroboration.** A separate Ultra $100 account on the Google AI forum
([post #10](https://discuss.ai.google.dev/t/gemini-4-argon-draws-antigravity-quota-at-3x-gemini-3-8-flash-per-published-dollar-clean-a-b-same-bucket/196351/10),
2026-11-13; single-turn prompts, no cache reads) found Argon and Carbon draw quota at **3.00×** Gemini 3.8
Flash per published dollar, and Hydrogen at 1.00×, in both the 5-hour and the weekly bucket. Model Prices'
Flash and Carbon/Argon figures give about 3.8×, inside Flash's wide interval. The forum post does not
cover Neon. No Google staff reply is visible.

**Weaknesses, stated in the JSON's basis too.** Both measurements are one account each. Model Prices' Neon
task is a short uncached prompt; these runs are cache-heavy, which on Claude earns more API dollars per
point of allowance, so ×26 may understate Neon here. The Carbon/Argon fit is on the account's ordinary
traffic, whose cache share is not published.

**The December price change.** Carbon and Argon are on introductory API prices, $2 input, $0.10 cached,
$10 output per million, through 30 November 2026, and $4 / $0.20 / $20 from 1 December
([Gemini API pricing](https://ai.google.dev/gemini-api/docs/pricing)). These runs are costed at the
introductory rate ([`results/waves.md`](../results/waves.md)), and ×8.2 is per introductory dollar. If the
runs are ever re-costed at the new price, the multiplier has to roughly double in the same edit, unless a
new measurement says Google changed the quota draw as well. Neon and Hydrogen have no announced change.

**Left out.** [ModelDial](https://modeldial.com/en/subscriptions?currency=USD&period=week&plan_model=gemini-4-neon&view=model)
gives Neon on Ultra 5× as $600.74 a week, which is Model Prices' $6.00 × 100, and its Ultra 20× column is
four times its 5× column: derived, not a second measurement. [Priors](https://www.mypriors.com/benchmarks/bughunt)
says Neon xhigh costs "$0.96 per task" on Ultra 20× against $46 at API prices (about 48×), with no method
shown. An [AICodeKing post](https://x.com/aicodeking/status/2123289006955725206) puts the quota at "about
$1200 of API Value weekly" across Carbon, Neon and Hydrogen, with no plan tier (26× on Ultra $200, 52× on
$100) and no method; the post could not be read in full.

### Gemini 4 Hydrogen, left out

The forum test puts Hydrogen at the same quota per published dollar as Gemini 3.8 Flash. Model Prices'
Flash rate spans 26–75× at 90%, and before 12 October the same account measured Flash at about $1.20 a
point, a sixfold move by 21 October. A rate on that would rest on a proxy with a threefold interval, so
Hydrogen shows a dash until someone measures it.

## The $200 setting

Every multiplier above is the $100 plan's. The board's plan setting can show a $200 plan instead; each
rate's `plan_factor` says how many times more API value its $200 plan holds per dollar of fee.

| Rate | $100 plan | $200 plan | Factor | Why |
|---|---|---|---|---|
| Claude, Fable | Max $100 | Ultra $200 | 1 | The working capacities above, $1,200 and $2,400 a week, are twice for twice the fee |
| OpenAI | Pro $100 | Pro $200 | 1 | 16×, 21× and 49× are based on Pro $100, and assume the allowance scales with the fee |
| Google | Ultra $100 (5× Pro) | Ultra $200 (20× Pro) | **2** | Four times the quota for twice the fee. No $200 account has been measured; extrapolated |

Google's step needs its own caveat. [Google One's plan page](https://one.google.com/about/google-ai-plans)
says, in text read directly on 2026-11-20, that Ultra has "5x higher usage limits in Gemini than the AI Pro
plan". The 20× for the $200 tier is in the page's comparison table as reported by guides such as
[toolcolumn](https://www.toolcolumn.com/learn/antigravity-usage-limits-by-plan); that part of the page was
not read verbatim here. Neither says in so many words that Antigravity's own quota scales by the same
multiples.

The tooltip's share of a week follows the plan too. On $200 a Claude run uses half the share of a week it
uses on $100, and a Google run uses a quarter.

## What would change a figure

- **mulletiq's full measured week** (planned for 19–26 November 2026) — the first Fable reading longer
  than one day. If it lands well outside 2–2.5×, revisit ×20.
- **Additional post-reduction Codex measurements**, particularly on Pro $200 and $500, would test
  whether the allowance scales with the fee. Other models would test how broadly the Sol result applies.
- **OpenAI's shared allowance.** On Plus and Pro, Codex already shares one agentic allowance with ChatGPT
  Work, Word, Excel and PowerPoint ([OpenAI on credits](https://help.openai.com/en/articles/12642688-using-credits-for-flexible-usage-in-chatgpt-personal-plans)),
  so a subscriber who uses those too has less of it for Codex. These multiples assume it all goes to Codex.
  ChatGPT conversations reportedly join a shared pool in December 2026, which could shrink it further.
- **Generation and model weights.** Before the change a GPT-5.6 run bought about 1.6× more API value per
  point of allowance than a GPT-6 run (inventivehq), and nobody has published how much allowance GPT-6
  Luna uses per dollar. Astra now has separate measured rates. Better evidence for other models would replace the Sol-derived fallback.
- **A measured Ultra $200 account.** The ×2 step for Google is Google's stated 5× / 20× ratio, not a
  measurement.
- **Gemini on cache-heavy work, and a second Neon account.** Both Google figures are one account each,
  and the Neon one is a short uncached task.
- **1 December 2026**, when Carbon and Argon leave introductory pricing (above).
- **A direct Hydrogen measurement** would give it a rate.
- **Any vendor added.** A new rate needs its own source table here before it goes in the JSON.

## The sources

- Anthropic Help Center: [Claude Fable on your plan](https://support.claude.com/en/articles/15424964-claude-fable-5-on-your-plan),
  and [usage credits for paid plans](https://support.claude.com/en/articles/12429409-manage-usage-credits-for-paid-claude-plans)
  (the separate weekly Fable limit on Max and Ultra)
- Theo Browne on X: [a $200 Claude Code sub, three accounts run to zero](https://x.com/theo/status/2104683186215363058),
  and the video "I think I figured it out" (YouTube, 2026-11-13), from about 3:00 and 16:30
- mulletiq: [Claude Fable 5.2 on Max and Ultra — we measured it](https://mulletiq.com/blog/claude-fable-5-2-usage-limits) (2026-11-14)
- Anthony Richter: [The order you burn your Claude limits in is worth $4,309](https://anthonyrichter.com/the-order-you-burn-your-claude-limits/)
  (one Ultra account's logs, from Jonathan Vitela); also reported by
  [FourWeekMBA](https://fourweekmba.com/ai-claude-ultra-limit-measured-at-14662-of-opus-5-5-a-month/)
- tokn.watch: [Claude's Fable weekly limit, explained](https://tokn.watch/blog/claude-max-fable-weekly-limit/)
  (the Fable meter on a live Max account)
- inventivehq: [Codex subscription usage, measured](https://inventivehq.com/blog/codex-subscription-usage-measured) (2026-10-04)
- OpenAI Help Center: [About ChatGPT Pro tiers](https://help.openai.com/en/articles/9793128-about-chatgpt-pro-tiers)
  (read 2026-11-18): Pro 100 and Pro 500 "now include twice their previous Work and Codex allowance. On Pro
  200, only the lower allowance doubled." The page does not date the change; 29 October is from the reports.
- Paying past the allowance: [OpenAI credits for flexible usage](https://help.openai.com/en/articles/12642688-using-credits-for-flexible-usage-in-chatgpt-personal-plans)
  (read 2026-11-18; "These credits are not API credits", and Codex has its own token rates) and
  [Claude usage bundles](https://support.claude.com/en/articles/14246112-buy-usage-bundles) (bundles cost up to
  30% less than standard credit rates) - why the caveat says the provider's credit pricing applies, not the API price
- Wokey: [weekly plan measurements](https://wokey.ai/coding-plan-comparison) (data of 2026-11-16);
  aiplans: [quota measurements](https://aiplans.dev/en/quota-bench) (Pro $200 verified 2026-10-30)
- Via the 18 November research summary, not re-read: AI Coding Daily, SemiAnalysis, BenchLeader, Extra Headroom
- Model Prices: [`data/quota_rates.toml`](https://github.com/wakamex/model-prices/blob/main/data/quota_rates.toml)
  (read 2026-11-20; Google entries measured 2026-11-19)
- Google AI forum: [Argon draws Antigravity quota at 3x Gemini 3.8 Flash per published dollar, post #10](https://discuss.ai.google.dev/t/gemini-4-argon-draws-antigravity-quota-at-3x-gemini-3-8-flash-per-published-dollar-clean-a-b-same-bucket/196351/10)
  (2026-11-13)
- Google: [Antigravity pricing](https://antigravity.google/pricing/) and
  [Gemini API pricing](https://ai.google.dev/gemini-api/docs/pricing) (read 2026-11-20; Carbon and Argon
  "$2.00 through November 30, 2026. $4.00 starting December 1, 2026." for input); Google One:
  [Google AI plans](https://one.google.com/about/google-ai-plans) (read 2026-11-20, partly; see
  [The $200 setting](#the-200-setting)). The $99.99 / $199.99 prices and the 20× tier are as
  [toolcolumn](https://www.toolcolumn.com/learn/antigravity-usage-limits-by-plan) reports them; the
  Antigravity pricing page itself shows neither
