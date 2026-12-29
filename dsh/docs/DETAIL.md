# Wheel of Balance

A demo planning dashboard for twelve life spheres. Open it from the **Wheel of Balance** row in the left sidebar. This is an anonymised template: the plan is a sample, and scores and ticks are stored locally.

Visual style — a dark J.A.R.V.I.S.-style HUD: deep blue background, cyan accents, glass cards, a glowing wheel and orbital rings. The panel deliberately does not follow the light DSH theme.

## What is inside

- **Wheel.** Coloured sectors show the current self-assessment (1–10 per sphere). Lines over it mark the targets for three months, 2027 and 2032. Series can be toggled; a table below lists every value.
- **Assessment.** Sliders for four score sets: current, three-month target, 2027 target, 2032 target and the actual three-month check-in. The first assessment is an editable preliminary hypothesis — replace it with your own ratings. Re-assessment date: 31 March 2027.
- **3 months.** Q1 2027 plan: four priorities, eight supporting spheres, twelve tactics, risks and if-then plans.
- **2027.** Annual vision, priorities, quarterly gates, stop list and code of rules.
- **2032.** Long-term picture: practice, money, brand, AI backstage and way of living.
- **Week.** Checklist of eight recurring tactics, weekly Execution Score, one weekly focus and a twelve-week history.

## How to use

1. Open **Assessment** and set your twelve ratings for “now”. Press “Confirm assessment”.
2. Adjust the three-month, 2027 and 2032 targets if needed.
3. Each week tick the tactics in **Week**. Execution Score = done / planned × 100%; target ≥85%.
4. On 31 March 2027 open **Assessment → Actual 3 months**, start from the current scores, rate again and save. The wheel shows the movement per sphere.

## Notes

- Scores are a self-assessment, not objective measurements. They are stored **locally in this application** (localStorage), not synced across devices and not sent to the Host.
- The plan is based on the 2027 materials (strategy, solstice seeds, financial plan). Verify current facts before external actions.
- The wheel is a diagnostic and a way to pick 3–4 priorities, not a demand to score 10 everywhere.
- The Assessment tab offers “Copy JSON” for a backup of scores and weeks.
