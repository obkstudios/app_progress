import { question, quiz } from "../build"
import type { Session } from "./types"

// Session 4 slides: "Predicting unethical behaviour I".
const markdown = String.raw`## Why try to predict misuse?

Ethics training is good. But on its own, it rarely stops misuse when **opportunity and pressure** are both present (slide 3). So today we change the question. Instead of "is this wrong?", we ask "**under what conditions** does misuse become likely?"

If we can answer that, we can place controls **before** harm happens, not after. One warning before we start: these theories support your judgement. They don't guarantee what any individual will do.

### The Theory of Planned Behaviour

The **Theory of Planned Behaviour** says three predictors form an **intention**, and the intention predicts **behaviour** (slide 4).

| Predictor | Question it answers | Computing example |
|---|---|---|
| **Attitude** | Do I think this act is good or bad for me? | Copying data to a personal drive seems harmless |
| **Subjective norm** | Do people I respect expect this of me? | Colleagues openly share "backup" copies |
| **Perceived behavioural control** | Do I believe I can do it, and get away with it? | I have admin rights and no one checks the logs |

### The Control Tower extension

The slides extend this model with two additions (slide 5):

- **Stakeholder demand:** pressure from users, clients, regulators and employers shapes the **subjective norm**.
- **Sensor feedback loop:** monitoring signals such as **logs, alerts and audits** feed back into **perceived control**.

Together they turn the model into a **control tower** that watches for risk.

> **Pause and think.** In the example above, an employee believes "I have admin rights and no one checks the logs." Which predictor is that, and how does the sensor feedback loop change it?
>
> **Answer.** That's **perceived behavioural control**: her belief that she can do the act and get away with it. The sensor feedback loop feeds monitoring signals, like logs, alerts and audits, back into exactly that predictor. Once people know the logs are actually reviewed and alerts actually fire, the "get away with it" part of the belief weakens. A weaker perceived control means a weaker intention, and the theory says a weaker intention predicts less misuse.

## Routine Activity Theory

The second theory looks at the situation, not the mind. **Routine Activity Theory** says misuse becomes likely when **three elements converge in time and space** (slide 7):

| Element | Question to ask | Computing example |
|---|---|---|
| **Motivated offender** | Who has a reason to misuse this? | A contractor who is about to lose a contract |
| **Suitable target** | Is the data valuable and easy to take? | A full customer export on a shared drive |
| **Absence of a capable guardian** | Is anyone or anything watching? | No access review or alert for six months |

> **Picture it.** Think of a phone left on a table in a busy café. A thief nearby (the offender), an expensive phone (the target) and an owner who's gone to the counter (no guardian). Take away any one of those, and the phone is probably still there when the owner comes back.

### Breaking the convergence

That picture gives the theory its practical power (slide 8):

- **Removing any one element** makes misuse less likely.
- **Guardians** can be people, procedures or technology.
- **Reducing the target's value**, for example by masking data, can be as effective as adding guards.
- **Guardianship must be real.** A policy that nobody checks is not a guardian.

> **Try it yourself.** A payroll spreadsheet with everyone's salaries can be edited by twelve staff. There's no audit log. One employee has just lost a pay dispute (slide 9). Find each element, and suggest one control for each.
>
> **Answer.** **Offender:** the employee who lost the pay dispute has a motive. **Target:** a salary sheet that twelve people can edit is both valuable and easy to change. **No guardian:** without an audit log, nobody would know who changed what. Controls: limit editing to the few people who need it (target), add an audit log with someone reviewing it (guardian), and handle the dispute fairly so the grievance doesn't fester (offender).

## Rational Choice Theory

**Rational Choice Theory** assumes offenders weigh three things before they act: **effort**, **reward** and **risk** (slide 10). Their reasoning is **bounded** by time, information and emotion, so it isn't perfect, but it's still a calculation.

That gives you three levers for controls: **raise the effort**, **raise the risk of detection**, or **reduce the reward**.

> **Key idea.** A visible, quick response can deter more than a severe penalty that is rarely applied.

### Example: scoring a scenario

A contractor with read access to a client database could export records and sell them. Logs are reviewed **quarterly**, and the export takes **ten minutes** (slide 11). Score each factor from 1 to 5:

- **Reward:** a client database could sell for a lot, so reward is high.
- **Effort:** ten minutes with access she already has, so effort is low (5 would mean very hard).
- **Risk of detection:** logs looked at four times a year, so risk is low (5 would mean very likely).

High reward, low effort and low risk is the **highest priority** for a control.

## Space Transition Theory, and the limits of prediction

**Space Transition Theory** (Jaishankar) looks at what changes when people move between **physical space** and **cyberspace** (slide 12):

- **Suppressed tendencies:** people with criminal tendencies held back in physical space may offend more online, where their status restrains them less.
- **Cyberspace features:** **identity flexibility**, **dissociative anonymity** and **weak deterrence** give offenders reasons to act online.
- **Movement between spaces:** offending can carry over from cyberspace into physical space, and the reverse.

> **Pause and think.** A bank employee never took cash in the branch. After moving to remote work with online access to customer accounts, she begins altering records and says "nobody can see what I do from home" (slide 13). Which space transition is this, and which proposition explains it?
>
> **Answer.** She has moved from **physical space** (the branch) to **cyberspace** (online access from home). Her own words point to the **cyberspace features**: feeling unseen is dissociative anonymity, and "nobody can see" is a belief in weak deterrence. Holding back in the branch also fits the **suppressed tendencies** proposition, since her status and colleagues restrained her there. She is an **insider threat**, someone misusing legitimate access, and a control such as session logging with alerts on record changes would have caught her earlier.

### Limits of prediction

These theories are useful, but be honest about their limits (slide 14):

- They predict **tendencies across groups**, not what a named individual will do.
- Much of the evidence rests on **self-report** and on assumptions about rational choice.
- **Heavy monitoring** can create surveillance harm and damage trust.

So use predictions **proportionately**: target controls at real risks, and **tell people what is monitored**.
`

export const session4: Session = {
  title: "Predicting unethical behaviour I",
  markdown,
  key_takeaways: [
    "**Planned Behaviour:** attitude, subjective norm and perceived control form an intention; the **Control Tower** adds stakeholder demand and a sensor feedback loop.",
    "**Routine Activity:** offender + target + no capable guardian; remove **any one** to break it.",
    "**Rational Choice:** effort, reward, risk; a quick visible response beats a rare severe penalty.",
    "**Space Transition:** behaviour shifts between physical and cyber space; use predictions **proportionately**.",
  ],
  action_items: [
    { id: "eth-a4-1", type: "other", text: "Read **Ajzen (1991), The theory of planned behavior**.", item_order: 1 },
    { id: "eth-a4-2", type: "other", text: "Read **Cohen & Felson (1979)** on routine activity, and **Jaishankar (2008)** on space transition.", item_order: 2 },
    { id: "eth-a4-3", type: "other", text: "Draw the **Control Tower** diagram from slide 6, and mark the control you'd strengthen first.", item_order: 3 },
  ],
  quizzes: [
    quiz("eth-s4-mini", "mini", [
      question(1, "A junior developer copies customer data because \"everyone on the team keeps backup copies\". Which planned-behaviour predictor is driving this?", "A", [
        ["Subjective norm", "Correct. It's about what people she respects seem to expect, which is the subjective norm."],
        ["Attitude", "This mixes up the predictors. Attitude is her own view of whether the act is good or bad for her."],
        ["Perceived behavioural control", "This is about whether she can do it and get away with it, not what colleagues do."],
        ["Intention", "Intention is what the predictors produce, not one of the predictors."],
      ], "B"),
      question(2, "In the Control Tower extension, a regulator starts demanding stricter data handling. Which part of the model does that pressure feed into?", "A", [
        ["The subjective norm", "Correct. Stakeholder demand from users, clients, regulators and employers shapes the subjective norm."],
        ["Perceived behavioural control", "This mixes up the two additions. Monitoring signals feed perceived control; stakeholder demand feeds the norm."],
        ["Attitude", "The slides link stakeholder demand to the norm, not to the person's own judgement of the act."],
        ["Behaviour directly", "This skips the model. Demand acts through a predictor, which then shapes intention."],
      ], "A"),
      question(3, "A company writes a strict data policy but nobody ever checks whether staff follow it. According to Routine Activity Theory, what is the problem?", "A", [
        ["No real guardian: nobody checks it", "Correct. A policy that nobody checks is not a guardian, so that element is still absent."],
        ["It makes the target more valuable", "This confuses guardians with targets. The policy doesn't change the data's value."],
        ["It creates a motivated offender", "This misreads the element. Motive comes from the person's situation, not from a policy."],
        ["Policies can never act as guardians", "This overstates it. Procedures can be guardians, but only if they are actually applied."],
      ], "D"),
      question(4, "Which change reduces risk by working on the suitable target, rather than adding a guardian?", "A", [
        ["Masking the data so a stolen copy is far less useful", "Correct. Reducing target value, for example by masking data, can be as effective as adding guards."],
        ["Adding an alert when large exports run", "This adds a technological guardian; it doesn't change the target."],
        ["Assigning a manager to review access monthly", "This adds a human guardian; the target stays the same."],
        ["Resolving staff pay disputes fairly", "This works on the motivated offender, not the target."],
      ], "C"),
      question(5, "How many of the three Routine Activity elements must be removed to make misuse less likely?", "A", [
        ["Any one of them", "Correct. Misuse needs all three to converge, so removing any one element breaks it."],
        ["All three of them", "This misses the point of convergence: taking away just one is enough."],
        ["Two of the three", "This overstates it. One missing element already prevents convergence."],
        ["Only the offender", "This is too narrow. Removing the target or adding a guardian also works."],
      ], "B"),
    ], { afterPart: 2 }),
    quiz("eth-s4-check", "checkpoint", [
      question(1, "An organisation wants to deter staff from stealing data. Which approach does Rational Choice Theory favour?", "A", [
        ["Quick, visible responses to every breach", "Correct. A visible, quick response can deter more than a severe penalty that is rarely applied."],
        ["A very harsh penalty that is almost never used", "This reverses the slide. A severe penalty that is rarely applied deters less."],
        ["Ethics training alone", "This ignores slide 3: training alone rarely stops misuse when opportunity and pressure are present."],
        ["Assuming offenders reason perfectly", "This misses bounded rationality: their reasoning is limited by time, information and emotion."],
      ], "A"),
      question(2, "A scenario scores reward 5, effort 1 and risk of detection 1. How should it be ranked?", "A", [
        ["Highest priority for a control", "Correct. High reward, low effort and low risk of detection is the most attractive situation for an offender."],
        ["Lowest priority, because the scores are low", "This adds up the numbers without reading them. Low effort and low risk make the act easier, not less likely."],
        ["Medium priority, because the scores balance out", "This averages the factors. Here every factor points the same way: towards misuse."],
        ["No priority, because only motive matters", "This swaps in Routine Activity thinking. Rational Choice weighs effort, reward and risk."],
      ], "D"),
      question(3, "Why should predictive models be used \"proportionately\"?", "A", [
        ["Heavy monitoring can damage trust", "Correct. Controls should target real risks, and people should be told what is monitored."],
        ["Predictions are always wrong", "This overstates the limit. They predict group tendencies, just not named individuals."],
        ["The law forbids any monitoring of staff", "The slides don't say this; they ask for monitoring that is proportionate and disclosed."],
        ["Prediction only works for physical crime", "This contradicts Space Transition Theory, which is about cyberspace too."],
      ], "B"),
    ]),
  ],
  verify: [
    { kind: "check_fact", where: "Whole topic", note: "Written from the Session 4 slides only, with no transcript. The scores in the contractor example and the answers to the payroll and bank cases were written for the notes." },
    { kind: "check_fact", where: "Readings", note: "Slide 20 lists \"Osei, E. O. (2018)\" with the title and link still to be supplied by the lecturer. It was left out of the action items." },
  ],
}
