import { question, quiz } from "../build"
import type { Session } from "./types"

// Session 2 slides: "The four applied principles & professional codes".
const markdown = String.raw`## From theory to principle

Last session we met six theories. They're good at explaining *why* an act is right. But picture yourself at work with a deadline in two hours: you won't sit down and run all six. You need something quicker. That's what a **principle** gives you: it tells a practitioner what to do next (slide 3).

Practitioners rarely face one theory at a time, principles can clash, and professional codes turn principles into written standards for the whole profession. Keep those three facts in mind for the rest of today.

### The four applied principles

| Principle | What it asks of you | Computing example |
|---|---|---|
| **Autonomy** | Respect a person's informed choices | Ask for consent before collecting personal data |
| **Beneficence** | Act to promote others' well-being | Design features that improve users' health or safety |
| **Non-maleficence** | Do not cause harm | Don't release data that could expose users |
| **Justice** | Share benefits and burdens fairly | Test a system for bias against any group |

(slide 4)

> **Watch out.** Beneficence and non-maleficence sound alike but point in different directions. Beneficence says *do good*; non-maleficence says *don't do harm*. A system can avoid all harm and still do nobody any good.

### Where each principle comes from

Each principle leans on the theories from Session 1 (slide 5):

- **Autonomy** draws on **Kantianism** and the **social contract**: persons are rational agents who must consent.
- **Beneficence** draws on **utilitarianism** and **virtue ethics**: good acts promote well-being and good character.
- **Non-maleficence** draws on **Kantianism** and **utilitarianism**: harm to people must be avoided or minimised.
- **Justice** draws on the **social contract** and **Kantianism**: rules must be fair to everyone affected.

## When principles collide

Here's the hard part. The principles don't always agree (slide 6).

- **Autonomy vs beneficence:** a fitness app overrides a user's choice to protect their health. Overriding someone's choice for their own good has a name: **paternalism**.
- **Autonomy vs non-maleficence:** a user insists on sharing data that could expose other people.
- **Beneficence vs justice:** a service helps most users but leaves a minority without access.

### Reasoned resolution in five steps

When two principles pull apart, you don't just pick your favourite. You work through it (slide 7):

1. **Name the principles** pulling in opposite directions.
2. **Establish the facts:** who is affected, and how?
3. **Assess severity and reversibility:** how serious is the harm, and can it be undone?
4. **Choose the least harmful option** that respects both principles as far as possible.
5. **Record your reasons:** say which principle you prioritised, and why.

> **Picture it.** Think of a set of scales. On one side sits the harm of overriding someone's choice; on the other, the harm of leaving them alone. Step 3 is where you weigh each side: a serious harm that can't be undone is much heavier than a small one you can fix tomorrow.

> **Pause and think.** A health app recommends diet changes. Users who decline keep getting reminders, and some feel pressured and stop using the app (slide 14). Which two principles are in conflict here?
>
> **Answer.** Mainly **beneficence** and **autonomy**. The reminders are there to promote the users' well-being, which is beneficence. But the users have already made an informed choice to decline, and repeated reminders push against that choice, which is autonomy. There's an irony too: users who quit the app lose its benefits altogether, so the pressure may undermine the very good it was meant to do. A reasoned resolution would weigh how serious and reversible each harm is, perhaps by limiting the reminders or letting users switch them off, and then record why.

## Four professional codes

Codes take these principles and write them down for a whole profession. The slides compare four (slide 8):

| Code | Issued by | Status and scope |
|---|---|---|
| **ACM** | Association for Computing Machinery | 2018 code: 7 general moral imperatives and 9 professional responsibilities |
| **IEEE** | Institute of Electrical and Electronics Engineers | 2020 version: 10 points in three sections; the first is the safety, health and welfare of the public |
| **BCS** | British Computer Society (The Chartered Institute for IT) | Version 8, approved 8 June 2022; four headings |
| **IIPGH** | Institute of ICT Professionals Ghana | Professional body established 7 March 2017 |

### The ACM Code in detail

The seven **general moral imperatives** are numbered 1.1 to 1.7 (slide 9):

- **1.1** Contribute to society and to human well-being, acknowledging that all people are stakeholders in computing.
- **1.2** Avoid harm.
- **1.3** Be honest and trustworthy.
- **1.4** Be fair and take action not to discriminate.
- **1.5** Respect the work required to produce new ideas, inventions, creative works and computing artifacts.
- **1.6** Respect privacy.
- **1.7** Honor confidentiality.

Some of the **professional responsibilities** (slide 10): **2.1** strive for high quality in processes and products; **2.5** give thorough evaluations of systems and their risks; **2.7** foster public awareness of computing; **2.8** access computing resources only when authorised or compelled by the public good; **2.9** design and implement systems that are robustly and usably secure.

And for leaders (slide 16): **3.1** put the public good at the centre of all work; **3.4** support policies that reflect the Code; **3.7** take special care of systems that become part of society's infrastructure. Finally, **4.1** uphold the Code, and **4.2** treat violations as inconsistent with ACM membership.

### IEEE and BCS

The **IEEE** code's **point 1** asks members to hold paramount the safety, health and welfare of the public, to protect others' privacy, and to disclose promptly anything that might endanger the public or the environment. **Point 3** is about avoiding conflicts of interest and disclosing them when they exist. **Point 7** is to treat all persons fairly and with respect (slide 11).

The **BCS** code is organised under four headings: **Public Interest**, **Professional Competence and Integrity**, **Duty to Relevant Authority** and **Duty to the Profession**.

## Speaking up: escalation and whistleblowing

So you spot something wrong. What do you actually do? The ACM Code gives a sequence (slide 17):

1. **Express concern to the person** breaching the Code, where that's reasonable (**4.1**).
2. **Challenge an unethical rule through existing channels** before breaking it, and accept responsibility for the consequences (**2.3**).
3. **Report signs of system risk** that might result in harm (**1.2**).
4. If leaders don't act, **whistleblowing** may be necessary. But be careful: misguided reporting can also cause harm (**1.2**).

> **Key idea.** Escalation is a ladder, not a leap. You start with the lowest step that could fix the problem and only climb when the step below has failed.

### Example: the location-tracking app

A university launches an app that tracks students' locations **every minute** to predict attendance and dropout risk. The data is kept **indefinitely** and shared with a **third-party analytics firm** (slide 12). Which parts of the ACM Code does this engage?

At least **1.6 Respect privacy** (minute-by-minute location is highly personal), **1.7 Honor confidentiality** (sharing with a third party), **1.2 Avoid harm** (data kept forever is data that can leak forever) and **2.5** (has anyone evaluated the risks?). The imperative most at risk is arguably 1.6, and one action that reduces the risk is to limit how long the data is kept and stop sharing it by default.

> **Pause and think.** A ride-hailing company automatically deactivates drivers when their rating drops below a threshold, with no explanation (slide 15). Using two of the four principles, why might it need to change?
>
> **Answer.** First, **autonomy**: a driver can't respond to, or learn from, a decision they can't even see, so an unexplained deactivation leaves them no informed choice. Second, **justice**: ratings can carry customer bias, so a rule nobody can question may treat some drivers unfairly. The strongest objection is **beneficence**: automatic deactivation protects passengers. But the model answer on the slide replies that adding an explanation and an appeal keeps that protection while restoring fairness.
`

export const session2: Session = {
  title: "The four applied principles and professional codes",
  markdown,
  key_takeaways: [
    "**Autonomy, beneficence, non-maleficence, justice**: each places a duty on the practitioner.",
    "When principles conflict, resolve in **five steps**, weighing **severity and reversibility**.",
    "ACM 2018 has **7 imperatives** (1.1–1.7) and **9 responsibilities**; IEEE 2020 has **10 points**; BCS v8 has **4 headings**.",
    "Escalation climbs step by step: the person, the channels, a risk report, then whistleblowing.",
  ],
  action_items: [
    { id: "eth-a2-1", type: "other", text: "Read the **ACM Code of Ethics (2018)**: the general moral imperatives and professional responsibilities.", item_order: 1 },
    { id: "eth-a2-2", type: "other", text: "Read the **IEEE Code of Ethics (2020)**: the ten points in three sections.", item_order: 2 },
  ],
  quizzes: [
    quiz("eth-s2-mini", "mini", [
      question(1, "A team tests its loan-approval model to check it doesn't reject one ethnic group more often than others. Which principle is it applying?", "A", [
        ["Justice", "Correct. Testing for bias against any group is the slides' example of sharing benefits and burdens fairly."],
        ["Autonomy", "This mixes up fairness with consent. Autonomy is about respecting people's informed choices."],
        ["Beneficence", "This confuses doing good in general with fairness between groups."],
        ["Consent", "This mixes up fairness with agreement. Informed consent belongs to autonomy, not to fairness between groups."],
      ], "C"),
      question(2, "A fitness app refuses to log a run the user wants recorded because their heart rate was high, \"for their own safety\". What is this kind of override called?", "A", [
        ["Paternalism", "Correct. Overriding someone's choice for their own good is paternalism: beneficence pushing against autonomy."],
        ["Whistleblowing", "This names a way of reporting wrongdoing, not overriding a user's choice."],
        ["Informed consent", "This is the opposite: informed consent respects the user's choice."],
        ["Uniform enforcement", "This is a policy criterion from Session 1, not a principle conflict."],
      ], "B"),
      question(3, "During a reasoned resolution, an engineer asks: \"If we get this wrong, can the damage be undone?\" Which step is she on?", "A", [
        ["Assessing severity and reversibility", "Correct. Step 3 asks how serious the harm is and whether it can be undone."],
        ["Naming the principles in conflict", "This is step 1. Her question is about the harm, not about which principles clash."],
        ["Recording her reasons", "This is the last step, after the decision is made."],
        ["Choosing the least harmful option", "This is step 4. She's still weighing harms before choosing."],
      ], "D"),
      question(4, "According to the slides, which pair of theories does non-maleficence draw on?", "A", [
        ["Kantianism and utilitarianism", "Correct. Both say harm to people must be avoided or minimised."],
        ["Social contract and Kantianism", "This mixes up the rows. That pair is given for justice."],
        ["Utilitarianism and virtue ethics", "This is the pair given for beneficence."],
        ["Relativism and divine command", "Neither theory appears in the slides' mapping of the four principles."],
      ], "A"),
      question(5, "A streaming service works well for most users but is unusable on the cheap phones a minority of users own. Which conflict does this show?", "A", [
        ["Beneficence vs justice", "Correct. It does good for most, but the burden falls unfairly on a minority, which is the slides' beneficence-vs-justice case."],
        ["Autonomy vs beneficence", "This assumes someone's choice is being overridden. Nobody's choice is overridden here; some users are simply left out."],
        ["Autonomy vs non-maleficence", "This case is about a user sharing data that harms others, which isn't happening here."],
        ["Non-maleficence vs justice", "This pair isn't one of the slides' conflicts, and the main issue is unequal access."],
      ], "B"),
    ], { afterPart: 2 }),
    quiz("eth-s2-check", "checkpoint", [
      question(1, "An analyst logs into a colleague's account \"just to check something\" without permission. Which ACM responsibility does this break most directly?", "A", [
        ["2.8: access resources only when authorised", "Correct. 2.8 says to access computing resources only when authorised or compelled by the public good."],
        ["2.7: foster public awareness of computing", "This duty is about public understanding, not account access."],
        ["1.5: respect the work behind new ideas", "This is about creative work and inventions, not logging into accounts."],
        ["3.7: care for infrastructure systems", "This is a leadership duty about systems that society depends on."],
      ], "C"),
      question(2, "A developer finds her manager is shipping a feature she believes breaks the ACM Code. What should she normally do first?", "A", [
        ["Raise it with her manager directly", "Correct. Where reasonable, express concern to the person breaching the Code first (4.1)."],
        ["Go straight to the media", "This skips the ladder. Whistleblowing is for when leaders don't act, and misguided reporting can itself cause harm."],
        ["Quietly break the rule herself", "This ignores 2.3: challenge a rule through existing channels before breaking it."],
        ["Do nothing until harm occurs", "This ignores 1.2, which asks professionals to report signs of risk before harm happens."],
      ], "A"),
      question(3, "Which code is organised under the headings Public Interest, Professional Competence and Integrity, Duty to Relevant Authority, and Duty to the Profession?", "A", [
        ["BCS Code (v8)", "Correct. These are the four headings of the BCS code, version 8 (2022)."],
        ["ACM Code (2018)", "This mixes up structures. ACM numbers its duties 1.1–1.7, 2.1–2.9 and so on."],
        ["IEEE Code (2020)", "This mixes up structures. IEEE has ten points in three sections."],
        ["IIPGH", "The slides give IIPGH's founding date, not these headings."],
      ], "D"),
    ]),
  ],
  verify: [
    { kind: "check_fact", where: "Whole topic", note: "Written from the Session 2 slides only, with no transcript. The location-tracking analysis in part 4 is a worked answer written for the notes, not taken from the slides." },
    { kind: "check_fact", where: "Part 3 (codes)", note: "Code versions and dates (ACM 2018, IEEE 2020, BCS v8 8 June 2022, IIPGH 7 March 2017) are copied from slide 8. They were not checked against the bodies' own sites." },
  ],
}
