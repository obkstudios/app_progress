import { question, quiz } from "../build"
import type { Session } from "./types"

// Session 6 slides: "Ethical decision-making and duties".
const markdown = String.raw`## A five-step decision model

So far we've collected theories, principles, codes and predictors. Today we turn all of that into a **process** you can follow when a real decision lands on your desk (slide 3).

| Step | Question to answer | Output |
|---|---|---|
| **1. Problem statement** | What exactly is the ethical problem? | One sentence: actor, duty, harm |
| **2. Alternatives** | What actions are open to the decision-maker? | At least three options, one of them stopping the activity |
| **3. Evaluation** | Which option best meets the Code and stakeholder interests? | Each option tested against the same criteria |
| **4. Implementation** | Who acts, by when, and with which control? | One owner, one date, one control |
| **5. Results** | Did it work, and is the duty now met? | A dated review; reopen step 1 if harm remains |

Three rules hold the model together (slide 4). Each step has **one written output** before the next begins. **Skipping alternatives** is the usual cause of decisions with only one option. And **new facts at step 5 reopen step 1** rather than closing the case: it's a loop, not a line.

### Steps 1 and 2: problem and alternatives

A good problem statement names **one actor, one duty and one harm** (slide 5). Compare:

- **Weak:** "The lab is handling data badly."
- **Strong:** "The lab team must protect student data, and collecting it without consent risks harm."

The strong version tells you *who* must act, *what* they owe, and *what goes wrong* if they don't.

Then generate **at least three alternatives**, including **one that stops the activity**. And they must differ **in kind**, not just in wording.

> **Try it yourself.** A university IT technician finds student records in an **unencrypted shared folder**. Her manager says: "Leave it; we fix it next year." (slide 12) Write a one-sentence problem statement.
>
> **Answer.** One version: "The IT team must keep student records secure, and leaving them in an unencrypted shared folder until next year risks exposing them." It names an actor (the IT team), a duty (keep records secure) and a harm (exposure). Check it against the weak example: unlike "data is handled badly", it says who, what and why it matters.

## Step 3: evaluation and stakeholders

Every option goes through the **same four tests** (slide 6):

| Test | Question for each option | Warning sign |
|---|---|---|
| **Harm** | Who is harmed, and how badly? | Harm is named but never weighed |
| **Publicity** | Would I be comfortable if this were reported? | The option only works if nobody knows |
| **Code** | Which ACM points apply, and does the option meet them? | No ACM point is cited at all |
| **Fairness** | Who bears the cost, and who gains? | The cost falls on those with least power |

> **Picture it.** The publicity test is the "front page" test. Imagine your decision printed on the front of tomorrow's newspaper, with your name under it. If your stomach drops, that's the warning sign.

### Who has a stake?

For the unencrypted-folder case, the slides map the stakeholders like this (slide 7):

| Stakeholder | Interest in the outcome | Question to ask |
|---|---|---|
| **Students** | Privacy and safety of their records | Are my records protected? |
| **Technician** | Doing the job and staying protected | Am I safe if I report? |
| **Manager** | Budget, timelines and reputation | What does reporting cost the department? |
| **Regulator or data owner** | Compliance with legal duties | Are the duties being met? |
| **Wider public** | Trust in university systems | Will trust be damaged if nothing changes? |

### The power and interest grid

Not every stakeholder needs the same attention. Sort them on a two-by-two grid (slide 8):

- **High power, high interest:** manage closely and consult before deciding.
- **High power, low interest:** keep satisfied with clear, brief updates.
- **Low power, high interest:** keep informed and listen to concerns.
- **Low power, low interest:** monitor and reassess at each step.

> **Pause and think.** In the folder case, where would you put the students on the grid, and why does the fairness test care?
>
> **Answer.** The students have **high interest**, since it's their records at risk, but **low power**: they probably don't even know the folder exists, and they can't fix it themselves. So the grid says to keep them informed and listen to their concerns. The fairness test asks who bears the cost of each option. If the manager's "fix it next year" option is chosen, the department saves money and time while the students carry all the risk. That's exactly the warning sign the slide names: the cost falls on those with the least power.

## Steps 4 and 5, motives and duties

**Implementation** names **one owner, one date and one control** (slide 9). The **results review** asks what changed, who was affected, and whether the duty is now met. If it finds harm remaining, it reopens step 1. And record each decision, so a later reviewer can check the reasoning.

### MICE: why insiders betray trust

When you write the problem statement, it helps to ask what might be driving the people involved. The **MICE** model lists four insider motives (slide 10):

| Motive | Meaning | Question for step 1 |
|---|---|---|
| **Money** | Pressure from financial need | Does the problem statement consider financial pressure? |
| **Ideology** | Belief that the act is justified | Are all alternatives given a fair hearing? |
| **Compromise** (coercion) | Forced by threat or blackmail | Is anyone being pressured, and is a safe route open? |
| **Ego** | Desire for status or recognition | Is the decision driven by recognition rather than duty? |

### ACM duties in the process

Four ACM duties come up again and again in decision-making (slide 11):

- **2.4** Accept and provide appropriate professional review: get the evaluation peer-reviewed before implementation.
- **2.6** Perform work only in areas of competence: refer a legal question to someone competent in privacy law.
- **3.2** Articulate, encourage acceptance of, and evaluate fulfilment of social responsibilities by members of the organisation or group: check the plan meets the group's responsibility to students.
- **3.6** Use care when modifying or retiring systems: plan a rollback before changing the attendance system.

> **Watch out.** 2.6 isn't about being modest. It means that when the question becomes a *legal* one, like "is this lawful under data protection law?", you hand it to someone competent in that law rather than guessing.

## Escalation, whistleblowing and policy

Back to our technician. Her manager has said "leave it". What now? She writes an **escalation memo** with six elements (slide 14):

| Element | What it contains | Example entry |
|---|---|---|
| **Problem** | One-sentence problem statement | "Student records are readable by all staff in a shared folder." |
| **Evidence** | Dated facts, not opinions | "Folder access list exported on 12 May." |
| **Duty** | The ACM point at stake | "ACM 2.9: design systems that are robustly and usably secure." |
| **Options tried** | What was already attempted | "Raised verbally with the manager on 12 May." |
| **Request** | The specific action wanted | "Restrict folder access this week." |
| **Deadline** | When a reply is needed | "Reply by Friday, 14:00." |

### When to go outside

Whistleblowing has conditions (slide 16):

- **Report internally first** when a safe internal channel exists.
- Disclose **outside** only when internal routes have failed or are unsafe, or the harm is **serious and urgent**.
- **Limit disclosure** to what the public or a regulator needs, and keep evidence factual and dated.
- **Record** every report, the date it was sent and any reply.

### Acceptable-use policies

The best way to avoid the next folder problem is a clear **acceptable-use policy (AUP)**. It has five elements (slide 17):

- **Scope:** who and what it covers. *"All staff, students and contractors using university devices."*
- **Permitted use:** what's allowed. *"Official work and limited personal use that does not interfere with duties."*
- **Prohibited use:** specific forbidden acts. *"Copying student records to personal storage without written approval."*
- **Consequences:** a proportionate response. *"Breaches are handled under the staff disciplinary procedure."*
- **Review date:** when it's revisited. *"Reviewed every 12 months."*

Each clause should be **clear**, **enforceable**, **proportionate** and **reviewable** (slide 18).

> **Pause and think.** A lab wants to take attendance with facial recognition, without asking students (slide 13). Give two alternatives for step 2 that reduce the harm without ending the project.
>
> **Answer.** One alternative is to make facial recognition **opt-in**, asking for each student's informed consent and offering a non-biometric way to sign in for anyone who declines. Another is to use a **less intrusive method** for attendance, such as a QR code or a card tap, while the lab keeps its other work going. Both differ in kind from the original plan, not just in wording, which is what step 2 demands. Remember too that the model asks for one option that **stops** the activity, so your full list should include "don't collect faces at all".
`

export const session6: Session = {
  title: "Ethical decision-making and duties",
  markdown,
  key_takeaways: [
    "**Five steps:** problem, alternatives, evaluation, implementation, results, and results can reopen step 1.",
    "A problem statement names **one actor, one duty, one harm**; list **at least three** alternatives.",
    "Evaluate every option on **harm, publicity, code and fairness**; map stakeholders by power and interest.",
    "An **escalation memo** has six elements; disclose outside only when internal routes fail or harm is urgent.",
  ],
  action_items: [
    { id: "eth-a6-1", type: "other", text: "Draft the **150-word escalation memo** from slide 15, with all six elements.", item_order: 1 },
    { id: "eth-a6-2", type: "other", text: "Draft **three AUP clauses** on personal storage (slide 18): permitted, prohibited, consequences.", item_order: 2 },
  ],
  quizzes: [
    quiz("eth-s6-mini", "mini", [
      question(1, "Which of these is the strongest problem statement for step 1?", "A", [
        ["\"The records office must protect exam results; emailing them unencrypted risks exposure.\"", "Correct. It names one actor (the records office), one duty (protect results) and one harm (exposure)."],
        ["\"The records office is handling exam data badly and really needs to improve.\"", "This is the weak pattern from the slides: no clear duty and no named harm."],
        ["\"Someone should probably look into how exam results are being sent out.\"", "This names no actor and no harm."],
        ["\"Encryption software is expensive, so the IT budget must increase this year.\"", "This jumps to a solution and a budget, not the ethical problem."],
      ], "B"),
      question(2, "A team lists two alternatives for a risky data project: \"go ahead\" and \"go ahead carefully\". What is wrong with this step 2?", "A", [
        ["They differ only in wording; none stops it", "Correct. Step 2 needs at least three options that differ in kind, including one that stops the activity."],
        ["It has too many alternatives", "This reverses the rule. The model asks for at least three."],
        ["Alternatives should come after evaluation", "This mixes up the order. Alternatives are step 2; evaluation is step 3."],
        ["Nothing: two options are enough for step 2", "This ignores the slide's minimum of three, one stopping the activity."],
      ], "D"),
      question(3, "An option for handling a data leak would only work if the press never found out. Which evaluation test does it fail?", "A", [
        ["The publicity test", "Correct. The warning sign is an option that only works if nobody knows."],
        ["The code test", "This test fails when no ACM point is cited, which is a different warning sign."],
        ["The harm test", "This test's warning is harm being named but never weighed."],
        ["The fairness test", "This test's warning is the cost falling on those with least power."],
      ], "A"),
      question(4, "A regulator has the power to fine the university but rarely follows its day-to-day IT decisions. Where does it sit on the grid, and what should you do?", "A", [
        ["High power, low interest: keep satisfied with clear, brief updates", "Correct. It can affect the outcome a lot, but isn't following closely."],
        ["High power, high interest: manage closely and consult", "This assumes the regulator follows every decision, which the case says it doesn't."],
        ["Low power, high interest: keep informed and listen", "This underrates the regulator, which can fine the university."],
        ["Low power, low interest: monitor and reassess", "This misses that it has a lot of power."],
      ], "C"),
      question(5, "In the folder case, the technician asks: \"Am I safe if I report?\" Which stakeholder interest does this reflect?", "A", [
        ["Doing the job and staying protected", "Correct. That's the technician's row in the stakeholder table."],
        ["Budget, timelines and reputation", "This is the manager's interest, not the technician's."],
        ["Compliance with legal duties", "This is the regulator or data owner's interest."],
        ["Trust in university systems", "This is the wider public's interest."],
      ], "A"),
    ], { afterPart: 2 }),
    quiz("eth-s6-check", "checkpoint", [
      question(1, "An insider leaks data because someone is blackmailing him. Which MICE motive is this?", "A", [
        ["Compromise (coercion)", "Correct. Compromise means being forced by threat or blackmail; the slides also call it coercion."],
        ["Ideology (a cause)", "This would mean he believes the act is justified, not that he's being forced."],
        ["Ego (recognition)", "This would mean a desire for status or recognition."],
        ["Money (financial need)", "This would mean pressure from financial need, which the case doesn't mention."],
      ], "B"),
      question(2, "A technician's memo says \"I feel the manager doesn't care about security\" in the evidence line. What is wrong with it?", "A", [
        ["Evidence should be dated facts, not opinions", "Correct. The evidence line holds things like \"access list exported on 12 May\", not feelings."],
        ["The evidence line should name the ACM point", "This mixes up elements. The ACM point goes in the duty line."],
        ["Memos should not include evidence", "Evidence is one of the six required elements."],
        ["The opinion should go in the deadline line", "This mixes up elements. The deadline says when a reply is needed."],
      ], "A"),
      question(3, "When do the slides say disclosing outside the organisation may be justified?", "A", [
        ["When internal routes fail, or harm is serious and urgent", "Correct. Otherwise, report internally first when a safe channel exists."],
        ["Whenever an employee disagrees with a manager", "This skips the conditions. Disagreement alone doesn't justify going outside."],
        ["Only after the harm has already happened", "This ignores serious and urgent harm, which can justify disclosure before it happens."],
        ["As the first step, to make sure the public knows", "This reverses the order. Internal reporting comes first when it's safe."],
      ], "D"),
    ]),
  ],
  verify: [
    { kind: "check_fact", where: "Whole topic", note: "Written from the Session 6 slides only, with no transcript. The problem statement and the facial-recognition alternatives were written for the notes." },
    { kind: "conflict", where: "Parts 1–3 (tables)", note: "The slide 3, 6, 7, 10 and 11 tables came out of the PDF with their columns jumbled. The rows were matched back by meaning; check against the original slides." },
  ],
}
