import { question, quiz } from "../build"
import type { Session } from "./types"

// Session 5 slides: "Predicting unethical behaviour II".
const markdown = String.raw`## The Panopticon: being watched, or maybe

Last session gave us four theories. Today we add three more and then put all seven side by side. Why combine them? Because each theory answers **one** question (why, where, when, or through which excuse), and two theories can point to different controls for the same case (slide 3).

Let's start with an old building that was never quite built the way it was imagined.

### Bentham's inspection-house

**Jeremy Bentham** designed an **inspection-house**, the **Panopticon**, in which one observer in a central tower can see every cell (slide 4). The trick is that the people inside **can't tell when they're being watched**. The tower might be occupied or empty; they have no way to know (slide 5). So they behave as if they're always watched.

> **Key idea.** The effect comes from **uncertainty** about observation, not from constant observation.

The same logic applies to staff monitoring: visibility can shape behaviour without any punishment at all. A **disclosed monitoring policy** recreates that uncertainty openly, rather than in secret.

### Three ways to monitor

| Monitoring type | Expected effect on staff | Ethical note |
|---|---|---|
| **Disclosed and proportionate** | Staff know the rules and can plan around them | The notice states what, why and who sees the data |
| **Covert** | Short-term deterrence, then discovery and loss of trust | Staff aren't told, so consent is absent |
| **Excessive and continuous** | Staff feel constantly watched and may stop reporting problems | Breaches the proportionality test |

The question is not *whether* to monitor, but **how openly and how far** (slide 6).

### Where visibility falls short

Visible monitoring has its own limits (slide 7):

- It can produce **compliance without commitment**: people follow rules only while observed.
- Staff may **game the measure**, meeting the metric while missing its purpose.
- Monitoring that feels unfair can push misuse into channels the system doesn't see.
- Monitoring should be **reviewed** when it stops reducing risk, not kept by default.

> **Pause and think.** A company quietly installs hidden keystroke logging on every laptop (slide 18). Using the table above, what would you expect to happen?
>
> **Answer.** Hidden keystroke logging is **covert** monitoring, and it's arguably **excessive** too, since it records everything a person types. The table predicts a short burst of deterrence, followed by discovery and a loss of trust, because staff were never told and so never consented. Continuous watching can also make people stop reporting problems, which is the opposite of what a security team wants. Disclosed, proportionate monitoring would get the Panopticon's effect without the backlash.

## Neutralisation: the excuses we make

Here's a surprising finding. Offenders often hold **the same values** as law-abiding people (slide 8). They don't reject the rules. Instead, they use justifications to set guilt aside, before or after the act. That's **neutralisation**, and Sykes and Matza described five techniques (slide 9):

| Technique | Typical excuse | Computing example |
|---|---|---|
| **Denial of responsibility** | "It was not my fault." | "The script ran by itself." |
| **Denial of injury** | "Nobody is really harmed." | "The client has plenty of money." |
| **Denial of the victim** | "They deserved it." | "The users left passwords on sticky notes." |
| **Condemnation of the condemners** | "Those judging me are worse." | "Auditors skipped our system last year." |
| **Appeal to higher loyalties** | "I did it for my group." | "I copied files so my team could meet the deadline." |

Why does this matter? Because once you can name the excuse, you know where **training or policy** can challenge it.

> **Watch out.** "Denial of injury" and "denial of the victim" are easy to mix up. Denial of injury says *no one was hurt*. Denial of the victim admits someone was hurt, but says *they had it coming*.

> **Try it yourself.** An analyst copies client files to a personal drive. In her interview she says: (1) "It was a mistake, I didn't mean any harm." (2) "The client has plenty of money and won't notice." (3) "Management ignores our overtime, so they deserve it." (4) "I did it so my team could meet the deadline." (slide 10) Name each technique.
>
> **Answer.** (1) **Denial of responsibility**: it was a mistake, not something she chose. (2) **Denial of injury**: the client won't really be harmed. (3) **Denial of the victim**: management had it coming. (4) **Appeal to higher loyalties**: she did it for her team.

## The Fraud Triangle

The sixth theory comes from **Donald Cressey**. His **Fraud Triangle** says fraud happens when three things meet (slide 11):

- **Pressure:** a financial or personal need the person feels **unable to share**.
- **Opportunity:** a belief that the act can be done without being caught.
- **Rationalisation:** a story that makes the act acceptable to the person.

### Cressey's embezzlers

Cressey studied people convicted of **embezzlement**, people who had been trusted with money (slide 12). Most described a financial problem they felt they **couldn't share** with anyone. Their opportunity came from their **trusted position**, not from their character alone. And rationalisation let them see the act as a **temporary loan** rather than theft.

Just like Routine Activity Theory, **removing any one of the three** elements lowers the risk.

> **Pause and think.** A bank employee says she was "owed" a bonus, so she "borrowed" from the till (slide 18). Which element of the triangle is strongest in her words, and what control would address it?
>
> **Answer.** Her words are almost pure **rationalisation**: "owed" makes taking the money feel fair, and "borrowed" turns theft into a loan, exactly as Cressey's embezzlers did. The control the synthesis table gives for rationalisation is to **counter the excuse** through policy and training, making clear that taking money without permission is theft whatever you feel you're owed. You'd also look at the other two corners: was there pressure she felt unable to share, and why was the till so easy to take from?

## Seven theories, one table

Now put all seven together (slide 13):

| Theory | Question it answers | Control it implies |
|---|---|---|
| **Planned Behaviour** | Why would someone intend misuse? | Shape attitudes, norms and perceived control |
| **Routine Activity** | Where do target, offender and no guardian meet? | Break one element, such as adding a guardian |
| **Rational Choice** | Is misuse worth the effort and risk? | Raise effort and detection; reduce reward |
| **Space Transition** | Does behaviour change between spaces? | Monitor transitions such as remote access |
| **Panopticon** | Does visible monitoring deter? | Disclosed and proportionate monitoring |
| **Neutralisation** | Which excuses justify misuse? | Challenge excuses in policy and training |
| **Fraud Triangle** | Which pressure, opportunity and rationalisation meet? | Relieve pressure, cut opportunity, counter excuses |

A synthesis shows which question is still **unanswered** before a policy is written. And the final test for any control is whether it is **proportionate and disclosed**.

### Writing a monitoring notice

If you do monitor, tell people properly. A notice states five things (slide 15):

| Element | What it must state | Example wording |
|---|---|---|
| **Scope** | Which systems and data are monitored | "Work email and the file server are logged." |
| **Purpose** | Why monitoring happens | "To protect client records from unauthorised copying." |
| **Access** | Who can see the data, and when | "Only the security team, on a documented request." |
| **Retention** | How long data is kept | "Logs are kept for 90 days." |
| **Questions** | How staff can ask or appeal | "Questions go to the data protection officer." |
`

export const session5: Session = {
  title: "Predicting unethical behaviour II",
  markdown,
  key_takeaways: [
    "**Panopticon:** uncertainty about being watched shapes behaviour; monitor **openly and proportionately**.",
    "Five **neutralisation** techniques let offenders set guilt aside without rejecting the rules.",
    "**Fraud Triangle:** pressure (non-shareable), opportunity, rationalisation; remove any one.",
    "The **seven-theory table** pairs each theory's question with its control.",
  ],
  action_items: [
    { id: "eth-a5-1", type: "other", text: "Read **Sykes & Matza (1957), Techniques of neutralization**.", item_order: 1 },
    { id: "eth-a5-2", type: "other", text: "Build the **synthesis table** (slide 14) for the analyst case and find one control that serves two rows.", item_order: 2 },
  ],
  quizzes: [
    quiz("eth-s5-mini", "mini", [
      question(1, "Staff are told their work laptops may be checked at any time, though in practice checks are rare. Why can this still change behaviour?", "A", [
        ["They can't tell when they're being observed", "Correct. The Panopticon's effect comes from uncertainty about observation, not from constant observation."],
        ["Every action is actually being recorded", "This misreads the idea. The tower can be empty; the effect doesn't need constant watching."],
        ["Each breach is punished severely", "The slides say visibility can shape behaviour without any punishment."],
        ["Staff were not told about the checks", "This is the opposite of the case: they were told, which is disclosed monitoring."],
      ], "B"),
      question(2, "A team meets its \"tickets closed\" target by closing tickets without fixing the problems. Which limit of visible monitoring is this?", "A", [
        ["Gaming the measure", "Correct. Staff meet the metric while missing its purpose."],
        ["Covert monitoring", "This is about how monitoring is done, not about staff working around a metric."],
        ["Denial of injury", "This is a neutralisation technique, not a limit of monitoring."],
        ["Uncertainty of observation", "This is the Panopticon's strength, not one of its limits."],
      ], "A"),
      question(3, "An employee says: \"The auditors skipped our system last year, so who are they to lecture me?\" Which technique is this?", "A", [
        ["Condemnation of the condemners", "Correct. She attacks the people judging her instead of defending the act."],
        ["Denial of the victim", "This would say the victim deserved it. She's attacking the auditors, who aren't the victim."],
        ["Denial of responsibility", "This would claim it wasn't her fault. She doesn't dispute that she did it."],
        ["Appeal to higher loyalties", "This would say she did it for her group, which she doesn't claim."],
      ], "C"),
      question(4, "What does neutralisation theory say about the values of most offenders?", "A", [
        ["They share law-abiding people's values", "Correct. They don't reject the rules; they use excuses to set guilt aside."],
        ["They reject society's rules completely", "This is what the theory argues against: neutralisation works without turning offenders into rule-rejecters."],
        ["They have no sense of guilt at all", "This misreads the theory. The excuses exist precisely because they feel guilt."],
        ["They follow a different moral theory", "The slides don't say this; the point is shared values plus excuses."],
      ], "D"),
      question(5, "A manager installs software that records every keystroke, all day, and tells staff about it. Which ethical problem from the monitoring table does this still have?", "A", [
        ["It breaches the proportionality test", "Correct. Excessive, continuous monitoring breaches proportionality, even when it's disclosed."],
        ["Consent is absent because it is covert", "This misses that it was disclosed. The problem here is how far it goes."],
        ["It cannot deter anyone", "This overstates it. The problem is harm to trust and reporting, not zero deterrence."],
        ["It recreates uncertainty openly", "This describes the good version: disclosed and proportionate monitoring."],
      ], "A"),
    ], { afterPart: 2 }),
    quiz("eth-s5-check", "checkpoint", [
      question(1, "In Cressey's study, what kind of pressure did most embezzlers describe?", "A", [
        ["A money problem they couldn't share", "Correct. Cressey called it a non-shareable problem."],
        ["Pressure from colleagues to steal together", "This confuses pressure with a subjective norm from Session 4."],
        ["A wish to punish their employer", "This sounds like denial of the victim, not the pressure Cressey found."],
        ["Boredom in a trusted, routine job", "Cressey's embezzlers described money problems, not boredom."],
      ], "B"),
      question(2, "A company makes two signatures compulsory for every payment over a set amount. Which corner of the Fraud Triangle does this target?", "A", [
        ["Opportunity", "Correct. A second signature makes it much harder to act without being caught."],
        ["Pressure", "This would mean easing the person's need, such as offering financial help."],
        ["Rationalisation", "This would mean challenging the excuse through training or policy."],
        ["All three equally", "A second signature works on the chance to act unseen, which is opportunity."],
      ], "A"),
      question(3, "An employee copies data only when her manager is out of the office. Which theory's question in the synthesis table fits this pattern best?", "A", [
        ["Panopticon: does visible monitoring deter?", "Correct. Her behaviour changes with whether she expects to be seen, which is compliance without commitment."],
        ["Fraud Triangle: which pressure meets opportunity?", "This could add detail, but the pattern described is about being observed."],
        ["Space Transition: does behaviour change between spaces?", "She hasn't moved between physical and cyber space; only the watcher has gone."],
        ["Neutralisation: which excuses justify misuse?", "Nothing in the case tells us what excuse she uses."],
      ], "C"),
    ]),
  ],
  verify: [
    { kind: "check_fact", where: "Whole topic", note: "Written from the Session 5 slides only, with no transcript." },
    { kind: "conflict", where: "Part 2 (techniques table)", note: "The slide 9 table came out of the PDF with its example column shifted. The examples were matched back to techniques by meaning; check against the original slide." },
  ],
}
