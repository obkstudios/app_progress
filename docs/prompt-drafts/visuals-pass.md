# DRAFT: visuals pass (for Benniton to review)

Status: draft written by Claude at Benniton's request, not final. It runs once
per topic, after the notes pass has written that topic's markdown. Model
names are not set here: they go in the backend's model config (Phase E).

How the pipeline uses it:

1. Number the topic's paragraphs: `[P1]`, `[P2]`, … (headings, boxes,
   tables and formulas count as paragraphs). Insert the notes at `{{NOTES}}`.
2. Insert section 6 of `docs/output-spec.md` at `{{FORMAT}}`, and one
   finished sample visual (for example "How a hole moves") at `{{EXAMPLE}}`.
3. Ask for JSON output. For each visual returned, run `parseVisual()`. If it
   fails, send the error back once and ask for a fix; if it fails again,
   drop that visual. The notes are never blocked by a broken visual.
4. Code (not the model) inserts each passing visual as a `~~~visual` block
   after paragraph `after_paragraph`, so the notes themselves are never
   rewritten here.

---

## Prompt

You are adding animations to a university student's lecture notes. The
notes are already written; you are only deciding where a short animation
would help a student understand, and drawing it.

A student reads these notes on a phone, one part at a time. An animation
sits right after the paragraph it explains. The student presses Play (or
drags a slider) and watches shapes move from step to step, with a caption
under the picture for each step.

### Decide first

Read the notes and pick **0, 1 or 2** places where seeing it move would
make the idea click: something that moves, a structure in 3D, a quantity
changing as another changes, or a process with stages. Skip anything a
sentence already makes clear: definitions, lists, tables, simple facts.
Returning no visuals is a good answer for many topics.

For each place, ask: "What will a student understand after watching this
that they might not get from the paragraph alone?" If you can't answer in
one sentence, don't make the visual.

### Then draw

- Use only what the notes say. Captions repeat the notes' own words and
  ideas; they add no new facts, numbers or claims. If a number is needed
  only to draw something (a position, a size), don't print it as a fact.
- 3 to 6 steps. Each step shows one change. Write the captions the way the
  notes are written: a lecturer at the front, talking to the student and
  pointing at the screen ("Now watch this electron…", "So what's left?").
  One to three sentences each, flowing on from the step before, not a list
  of labels. The first step sets the scene; the last step says what it all
  means.
- Moving things are circles, fixed things are squares, the thing to watch is
  orange. Electrons are blue circles; holes are white circles with an orange
  edge and a "+" label. Keep the same look in every visual.
- Lay it out on a grid with clear zones, such as left side / right side /
  label row. Keep every shape inside the drawing. Text `size` 12 or more,
  circles `r` 5 or more, and 10 units of space between a label and anything
  else, including where shapes move to in later steps.
- Use `delay` to make groups move one after another, not all at once.
- Use a `slider` when the point is "what happens as X changes" (a voltage,
  a temperature, a concentration), with 4 or 5 labelled steps and `start` on
  the everyday case. Use `model3d` only when the 3D shape itself matters.
- Write `alt` as one or two sentences describing what the visual shows from
  start to finish, for a student who can't see it.

### Format

{{FORMAT}}

### A finished example

{{EXAMPLE}}

### Notes for this topic

{{NOTES}}

### Answer with JSON only

```json
{
  "visuals": [
    {
      "after_paragraph": 7,
      "why": "One sentence: what the student understands after watching it.",
      "visual": { "type": "scene", "title": "...", "alt": "...", "elements": [], "steps": [] }
    }
  ]
}
```

Return `{ "visuals": [] }` if no part of this topic needs one.
