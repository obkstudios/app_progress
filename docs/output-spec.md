# Lectify output spec

What the backend pipeline (Phase E) must produce for one lecture, so the
student pages can show it. The worked example is `src/mocks/topics.ts`
(currently the "Semiconductors Basics" study guide). This file describes the *shape* of the output only.
The prompt text is supplied separately and is not written here.

## 1. Topics (one row in `topics` per section)

| Field | Rule |
|---|---|
| `title` | Short and plain, e.g. "Intrinsic semiconductors". Max ~60 characters. |
| `section_order` | 1, 2, 3 … in teaching order, no gaps. |
| `summary` | 1–2 sentences, shown on the feed card. |
| `content` | Markdown, rules below. |
| `key_terms` | `{ term, definition }` list. Definitions are one sentence. |
| `action_items` | `{ type, text }` where `type` is `assignment`, `deadline`, `exam_hint` or `other`. Only things the lecturer actually said. |
| `slide_refs` | Slide numbers this topic covers. Empty if there were no slides. |
| `verify` | Review list for the contributor, never shown to students. See section 3. |

Aim for 4–8 topics in a 45–60 minute lecture. A topic should take 4–10
minutes to read.

## 2. Markdown rules for `content`

- Start at `##`. The topic title is already the page heading, so never use `#`.
- Use `###` for subsections. Don't go deeper than that.
- Write as the lecturer standing in front of the class: "we", "you",
  "let's", short sentences that flow from one idea to the next, and the
  occasional question the lecturer then answers. Never write "the lecturer
  said". No fake dialogue ("Yes, you're right!").
- Maths uses KaTeX: `$...$` inline, `$$...$$` on its own line. Every formula
  must render (the browser test checks for `.katex-error`).
- **Never mention the slides** in anything students read: no `(slide 42)`, no
  "the slides say", no "from slide 6", in the notes, takeaways, action items
  or quiz feedback. Present the content as the lecture's own. Slide numbers
  may still go in `slide_refs` and in verify notes, which students never see.
- Worked examples use a `### Example: …` heading. Show every step and the units.
- **Material not taught in the lecture** is a blockquote that starts exactly like this:

  ```md
  > **Additional explanation.** Text here.
  >
  > *Source: Author, Title, page or URL.*
  ```

  A source is written only if a real search tool returned it. Otherwise
  write `*Source: not checked.*` and add a `check_fact` verify item.
- Slides the lecturer skipped are not presented as taught. List them in a
  verify item for the contributor, not in the notes.
- Short paragraphs (2–4 sentences) and lists: students read on phones.

### Boxes (`src/components/Callout.tsx`)

A blockquote that starts with one of these bold labels becomes a styled
box. A blockquote with no bold label stays an ordinary quote.

| Label | Shows as | Use it for | How many |
|---|---|---|---|
| `**Pause and think.**` | Navy card with a "Reveal the answer" button | A question about what was just explained. The answer explains the reasoning, up to 4–5 sentences, not just the result | 1–2 per topic |
| `**Try it yourself.**` | Same, button says "Show the working" | A practice calculation with new numbers | After worked examples |
| `**Picture it.**` | Warm card | An everyday comparison (analogy) | At most 1 per part |
| `**Watch out.**` | Red-tinted card | A common mistake or mix-up | Where students really slip |
| `**Additional explanation.**` | Dashed card | Material not from the lecture (see above) | Only when needed |
| Any other label, e.g. `**Key idea.**` | Cream card with a navy edge | The one sentence to remember | At most 1 per part |

Reveal boxes must put the answer in its own paragraph that starts with
`**Answer.**`, after an empty `>` line:

```md
> **Pause and think.** Why does cold, pure silicon barely conduct?
>
> **Answer.** Every valence electron is locked in a bond, so almost nothing can move.
```

Analogies, questions and practice sums are teaching aids: they must not
bring in new facts. A fact that wasn't in the lecture still goes in an
`Additional explanation` box.

## 3. Verify items

```ts
{ kind: "conflict" | "unclear_audio" | "check_fact", where: string, note: string }
```

- `conflict`: transcript and slides (or two slides) disagree. Say which one the notes follow.
- `unclear_audio`: a passage that couldn't be understood. Give the timestamp in `where`.
- `check_fact`: a number or claim the contributor should check against a reference.

## 4. Quizzes

| Kind | Where it appears | Questions |
|---|---|---|
| `mini` | Between parts: after every second part (`after_part` = 2, 4, …), never after the last part | 5 |
| `checkpoint` | End of each topic | 3–5 |
| `cumulative` | After every second topic (`after_section`), covering everything so far | 8 |
| `final` | End of the last topic, whole lecture | 15 |

A "part" is one `##` heading of the topic (`src/lib/sections.ts`), so
`after_part: 2` means "after the second `##` heading". Mini quizzes only
test the parts just read; the checkpoint at the end may test the whole topic.
Mini quizzes have no score screen in the app: after the last question the
student carries on reading, so the dots above the question are the only score.
`after_part` must be smaller than the number of parts: a quiz after the
last part would sit right next to the checkpoint.

Every question has:

- Exactly four options A–D, and one correct letter.
- An explanation for **every** option: why the correct one is right, and
  why each wrong one is wrong (ideally naming the mistake a student would make).
- Wrong options a student who skimmed would plausibly pick. No joke options,
  no "all of the above" or "none of the above".

### What makes a good question

These rules came from comparing the study guide's questions with a
real exam-prep quiz. The guide's questions mostly asked students to
recognise a sentence from the notes; these ask them to use it.

1. **Write it like an exam.** Use the lecturer's terms, symbols and numbers
   ("$N_D = 10^{17}\ \text{cm}^{-3}$", "a 0.7 V built-in potential"), and give
   the question a small situation: a sample, a circuit, a student's claim.
2. **Test understanding, not recall.** At least half the questions in each
   quiz need a step of reasoning: predict what happens, apply a formula,
   compare two cases, or find the mistake in a statement. Never use the notes'
   exact sentence as the correct option.
3. **Options are the same kind of thing and about the same length.** If the
   answer is a number, all four are numbers. If it is "barrier rises; depletion
   widens", the others are the other three combinations.
4. **Every wrong option is a real mistake.** For example: mixing up donors and
   acceptors, reading "n-type" as "negatively charged", dividing the wrong way
   in $np = n_i^2$, confusing "no net current" with "nothing moving".
5. **Wrong-option explanations name the mistake first** ("This mixes up donors
   and acceptors."), then give the fix. The correct option's explanation starts
   with "Correct." and shows the working for a calculation.

## 5. Checks done in code, not by the model

The model is not trusted with these. The pipeline runs them after Pass 3
and fixes or regenerates questions that fail.

1. **Letter balance.** In each quiz, no letter is correct more than
   `ceil(n / 4) + 1` times. Shuffling the options in code also works, as
   long as the explanations move with them.
2. **Length balance.** Strip LaTeX and markdown first, then compare the
   correct option's length with the average of the other three. Flag
   if the ratio is above 1.35 or below 0.65.
   Across the whole lecture, the correct option should be the single
   longest one in no more than about a third of questions.
3. **Explanations.** All four exist and are at least 25 characters long.
4. **Structure.** The `after_section` values match real topics, every
   `after_part` is smaller than its topic's number of parts, and the final
   quiz sits on the last topic.

The current sample (the "Semiconductors Basics" lecture, quizzes written
to the rules in section 4: 76 questions) passes all four checks:

- Letters: A 18, B 20, C 20, D 18. No letter is right more than twice in
  any quick check or checkpoint; the final has A 4, B 4, C 4, D 3.
- Length: no question is flagged. The correct option is the single longest
  in 16 of 76 questions (21%).
- Explanations: every one is at least 25 characters.

(The study guide's original 31 questions failed check 2: the correct option
was the single longest in 18 of them.) The sample has 5-question mini
quizzes, 3-question checkpoints, a 15-question final, and no `cumulative`
quizzes.

## 6. Visuals (animations inside the notes)

A visual is a step-by-step animation placed **inside** a part, straight after
the paragraph it explains. It is JSON in a `~~~visual` block (tildes, not
backticks), checked and drawn by `src/lib/visuals.ts` and
`src/components/visuals/`. It is data, not code: nothing the model writes is run.

````md
...the hole appears to travel through the crystal.

~~~visual
{ "type": "scene", "title": "How a hole moves", "alt": "...", "elements": [...], "steps": [...] }
~~~
````

### When to add one

- Only where movement, space or cause-and-effect is the hard part: carriers
  moving, a structure in 3D, a curve changing as a value changes, a process
  with stages. **Not** for definitions, lists, tables or anything a sentence
  already makes obvious.
- At most **two per topic**, and most parts get none. The sample has 7 visuals
  across 5 of its 8 topics.
- Placement: right after the paragraph it explains, in the same part, so the
  student watches it while the idea is fresh. Never at the start of a part
  (no context yet) and never saved up for the end of the topic (too late).
  A "try it" slider that ties a part together goes after that part's summary
  table.

### Format

| Field | Meaning |
|---|---|
| `type` | `"scene"` (2D shapes) or `"model3d"` (atoms and bonds in 3D, students drag to turn it) |
| `title` | Short name, up to 80 characters |
| `alt` | What the visual shows, for screen readers, up to 400 characters |
| `control` | `"steps"` (default: Previous / Play / Next) or `"slider"` (drag between steps; every step needs a `label` such as `"+0.4 V"`) |
| `start` | Optional step to open on, e.g. the "0 V" step of a slider |
| `width`, `height` | `scene` only: drawing size in units, default 400 × 240 |
| `elements` | `scene` only: shapes, each with a unique `id` and a `kind`: `circle`, `rect`, `line`, `arrow`, `text`, `path`, `curve` |
| `atoms`, `bonds` | `model3d` only: atoms have `id, x, y, z, r, color`; bonds have `id, a, b` (atom ids) |
| `steps` | 1–12 steps. Each has a `caption` (markdown, `$maths$` allowed) and a `set` of changes: `{ "shape-id": { "x": 120, "opacity": 1 } }` |

Shape values: `x, y, z, r, w, h, rx, x1, y1, x2, y2, points` (for `curve`),
`d` (SVG path), `text`, `label` (text inside a circle or box), `size`,
`anchor`, `weight`, `fill`, `stroke`, `color`, `width`, `dash`, `opacity`.
In a step, `delay` (0–0.9) starts that shape's change later, so groups move
one after another. Text may use `E_C` or `10^{16}` for small lowered or
raised parts. Colours: `navy, orange, cream, red, green, blue, yellow,
purple, grey, white` or `#rrggbb`.

Every number and colour blends smoothly from one step to the next; words
and paths switch halfway. A `curve` only blends if it keeps the same number
of points.

### Drawing rules

- Same meaning, same look, in every course: moving things are circles,
  fixed things are squares, the thing to watch is orange.
- One idea per step, 3–6 steps. Captions are in the same lecturer voice as
  the notes: they talk to the student and point at what to watch ("Watch the
  electron just to the left…", "So what's left near the junction?"), in one
  to three sentences that flow on from the step before. No new facts.
- Phones show the drawing about 290 px wide. Keep text at `size` 12 or more
  (the app never shows text below 10.5 px anyway), keep circles at `r` 5 or
  more, and leave 10 units between labels and shapes.
- Keep shapes inside the drawing, and leave room for labels that move.

### Checks done in code

`parseVisual()` rejects: invalid JSON; unknown `type` or `kind`; ids that
repeat or that a step changes but no shape has; colours that aren't palette
names or `#rrggbb`; paths with anything but path commands and numbers;
bonds to missing atoms; sliders without step labels; more than 12 steps,
150 shapes or 80 atoms. A rejected visual is dropped (or regenerated);
students would only see "This animation couldn't be shown". The contributor
preview (Phase D) must show every visual, so a person checks the layout
before publishing.
