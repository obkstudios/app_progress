import { question, quiz } from "../build"
import type { Session } from "./types"

// Session 3 slides: "Temperament, personality & moral variation".
const markdown = String.raw`## Why good people reach different answers

Here's something that should bother you a little. Two competent people can look at the **same facts** and reach **opposite** ethical conclusions (slide 3). And when someone misuses a system, the justification usually comes from the person, not from the rules they broke.

This session is about the person. If we understand typical tendencies, we can design controls that work *whatever* someone's temperament. Ignore how people reason under pressure, and even a good control can fail.

### The four temperaments

The oldest way of sorting people is into four **temperaments** (slide 4). Each comes with a *possible* ethical tendency, which the slides say is there to be tested, not assumed.

| Temperament | Typical traits | Possible ethical tendency |
|---|---|---|
| **Sanguine** | Sociable, optimistic, enthusiastic | May downplay risks to keep momentum |
| **Choleric** | Decisive, driven, competitive | May favour results over process under pressure |
| **Melancholic** | Careful, analytical, perfectionist | May over-apply rules, or freeze when rules conflict |
| **Phlegmatic** | Calm, steady, avoids conflict | May stay silent about wrongdoing to keep the peace |

### The Big Five

Modern research uses five broad traits instead (slide 5):

- **Openness** (curiosity and imagination): can support questioning unethical norms.
- **Conscientiousness** (self-discipline and dependability): generally linked with less counterproductive work behaviour.
- **Extraversion** (sociability and assertiveness): can help people speak up, or pressure others.
- **Agreeableness** (cooperation and trust): generally linked with less counterproductive behaviour, but may resist reporting colleagues.
- **Neuroticism** (anxiety and emotional reactivity): linked with stress that can distort judgement.

> **Watch out.** Traits describe **tendencies, not destiny** (slide 6). The situation often matters more than the profile, and labels can turn into stereotypes, or into excuses: "that's just my personality". Use temperament to anticipate risks and design controls, never to judge a person, and always pair a profile with evidence of what they actually did.

## Pressure and the hierarchy of needs

Why would a decent employee cut an ethical corner? **Maslow's hierarchy of needs** offers one answer (slide 7). It has five levels, from the base up:

1. **Physiological**
2. **Safety**
3. **Love and belonging**
4. **Esteem**
5. **Self-actualisation**

Lower needs must be met before higher ones take priority. So when someone's **income or job security** is threatened, a lower-level need, they can be pushed towards unethical shortcuts.

> **Key idea.** Pressure at a lower level of the hierarchy can override a higher ethical commitment.

> **Pause and think.** A content-moderation team is told to cut review times. Moderators start approving flagged posts without reading them, and management blames the team's speed (slide 17). How does Maslow help explain what happened?
>
> **Answer.** The demand to cut review times puts the moderators' job security at risk, and security sits near the bottom of Maslow's hierarchy. When a lower need like that is threatened, it can take priority over a higher commitment such as doing the job properly and honestly. So the shortcut isn't simply a sign of bad character; the pressure pushed people towards it. The model answer on the slide still keeps personal responsibility: each moderator chose to approve, but management's design of the process is the main failure.

## Defence mechanisms behind misuse

When people do something wrong, they rarely see themselves as wrongdoers. **Defence mechanisms** are unconscious ways of protecting ourselves from anxiety or guilt, and the slides name four that show up in computing (slide 8):

| Mechanism | How it works | Example in computing |
|---|---|---|
| **Denial** | Refuses that harm happened | "The leak was small, so it did no real harm." |
| **Rationalisation** | Invents a good reason | "The client would have wanted the upgrade anyway." |
| **Projection** | Blames others for one's own act | "The system forced me to bypass the check." |
| **Intellectualisation** | Reduces people to abstractions | "Accuracy is all that matters, not who is in the data." |

> **Picture it.** A defence mechanism is like the story you tell yourself on the walk home after doing something you're not proud of. By the time you reach your door, the story has made you feel fine. It hasn't changed what you did.

> **Pause and think.** A database administrator copies 10,000 customer records to a personal drive before leaving the job. Asked why, she says: "Everyone in the team does it. The company never protected us. They're just numbers." (slide 10) Match each statement to a mechanism.
>
> **Answer.** "Everyone in the team does it" is **rationalisation**: it invents a reason that makes the act sound normal and acceptable. "The company never protected us" is **projection**: it shifts the blame for her own act onto the company. "They're just numbers" is **intellectualisation**: it turns real customers into abstractions so the harm stops feeling real. Notice that none of the three statements denies she copied the records. And the act itself breaches ACM imperatives such as **1.6 Respect privacy** and **1.7 Honor confidentiality** from Session 2.

## Designing for every temperament

If people differ, the answer isn't to hire only one type. It's to build a team and a process that hold everyone to the same standard (slide 11):

- Agree **team norms** on quality and reporting, so every temperament meets the same standard.
- Give **cautious members** a formal role in risk reviews.
- **Pair fast decision-makers** with a reviewer before anything is deployed.
- Create a **safe route** for quieter members to raise concerns.
- **Review significant decisions as a group**, not left to one dominant voice.

### A reporting channel

That "safe route" needs designing. The slides list five elements a **reporting channel** must decide (slide 12):

1. **Receiver:** who gets the report?
2. **Anonymous option:** can someone report without revealing who they are?
3. **Response time:** how quickly will they hear back?
4. **Protection from retaliation:** what stops the reporter being punished?
5. **Escalation path:** where does the report go next if it's ignored?

> **Try it yourself.** An employee reports a colleague's misuse and is then ignored (slide 15). Which element of the reporting channel has failed, and what would you change?
>
> **Answer.** The **response time** failed first: nobody came back to the reporter. And because the report then went nowhere, the **escalation path** failed too. A fix would set a clear response deadline and say exactly who the report moves to if that deadline passes.
`

export const session3: Session = {
  title: "Temperament, personality and moral variation",
  markdown,
  key_takeaways: [
    "Four **temperaments** and the **Big Five** describe tendencies, **not destiny**.",
    "**Maslow:** pressure on a lower need (job security) can override a higher ethical commitment.",
    "Four **defence mechanisms**: denial, rationalisation, projection, intellectualisation.",
    "Design teams and **reporting channels** so every temperament meets the same standard.",
  ],
  action_items: [
    { id: "eth-a3-1", type: "other", text: "Read **Reynolds (2019), Ethics in Information Technology, Ch. 1**.", item_order: 1 },
    { id: "eth-a3-2", type: "other", text: "Do the **temperament self-assessment** on slide 9 and look for patterns in your scores.", item_order: 2 },
  ],
  quizzes: [
    quiz("eth-s3-mini", "mini", [
      question(1, "A calm team member notices a colleague falsifying test results but says nothing, \"to avoid drama\". Which temperament's possible tendency does this match?", "A", [
        ["Phlegmatic", "Correct. Calm, steady and conflict-avoiding, with the possible tendency to stay silent about wrongdoing to keep the peace."],
        ["Sanguine", "This mixes up the rows. Sanguine people may downplay risks to keep momentum, not stay silent to avoid conflict."],
        ["Choleric", "This misreads choleric, which is decisive and driven and may favour results over process."],
        ["Melancholic", "This misreads melancholic, which tends to over-apply rules or freeze when they conflict."],
      ], "D"),
      question(2, "Which Big Five trait do the slides say may make someone resist reporting a colleague?", "A", [
        ["Agreeableness", "Correct. Cooperation and trust are linked with less counterproductive behaviour, but may make people reluctant to report colleagues."],
        ["Openness", "This mixes up traits. Openness can support questioning unethical norms."],
        ["Neuroticism", "This confuses the risk. Neuroticism is linked with stress that can distort judgement."],
        ["Conscientiousness", "This assumes dependability means silence. The slides link it with less counterproductive work behaviour."],
      ], "B"),
      question(3, "A manager says: \"Kofi is melancholic, so he'll obviously follow every rule. We don't need to review his work.\" What is wrong with this?", "A", [
        ["It treats a tendency as destiny and skips the evidence", "Correct. Traits describe tendencies, not destiny, and any profile must be paired with evidence of actual behaviour."],
        ["Melancholic people never follow rules", "This swaps one stereotype for another. The slides say melancholics may over-apply rules."],
        ["Only the Big Five can describe rule-following", "This invents a rule. Both typologies describe tendencies; neither replaces evidence."],
        ["Temperament should be used to judge people", "This reverses the slides, which say to use temperament to design controls, never to judge a person."],
      ], "C"),
      question(4, "A developer fears losing his job if a project slips, so he hides a known bug. On which level of Maslow's hierarchy is the pressure?", "A", [
        ["Safety needs", "Correct. Job and income security sit at the safety level, the second from the base."],
        ["Esteem needs", "This places the pressure too high. Fear of losing income is about security, not status."],
        ["Self-actualisation", "This is the top level, about fulfilling one's potential, not keeping a job."],
        ["Belonging needs", "This confuses job security with social belonging."],
      ], "A"),
      question(5, "What is the slides' teaching point about Maslow and ethics?", "A", [
        ["Lower-level pressure can override higher ethics", "Correct. Threats to basic needs like security can push people towards unethical shortcuts."],
        ["Ethical commitment is the base of the hierarchy", "This misplaces ethics. The base is physiological needs."],
        ["People at the top level cannot act unethically", "This overstates the model. The slides don't claim anyone is immune."],
        ["Higher needs always win over lower ones", "This reverses the hierarchy: lower needs must be met before higher ones take priority."],
      ], "B"),
    ], { afterPart: 2 }),
    quiz("eth-s3-check", "checkpoint", [
      question(1, "After a data leak, an engineer says: \"Honestly, it was a tiny leak. Nobody was really hurt.\" What is she doing?", "A", [
        ["Refusing that any harm happened", "Correct. That's denial, just like the slides' example \"the leak was small, so it did no real harm\"."],
        ["Blaming others for her own act", "That would be projection. She isn't blaming anyone; she's denying the harm."],
        ["Inventing a good reason for the act", "That would be rationalisation. She's not justifying the leak; she's saying no harm was done."],
        ["Reducing people to abstractions", "That would be intellectualisation. She's playing down the harm itself, not turning people into numbers."],
      ], "A"),
      question(2, "An audit team presents its findings in a report so abstract and complex that nobody can act on it (slide 15). In defence-mechanism terms, what is the report doing?", "A", [
        ["Turning real harm into abstractions", "Correct. That's intellectualisation: reducing real problems and people to abstractions keeps the harm at a distance."],
        ["Blaming others for the errors", "That would be projection. The report doesn't blame anyone; it buries the problem in abstraction."],
        ["Refusing that any errors happened", "That would be denial, but the audit does find errors."],
        ["Inventing a good reason for them", "That would be rationalisation. The report doesn't excuse the errors; it makes them hard to see."],
      ], "C"),
      question(3, "A staff member is afraid that if she reports misconduct, she'll be moved to a worse shift. Which reporting-channel element addresses this?", "A", [
        ["Protection from retaliation", "Correct. It's the element that stops reporters being punished for raising a concern."],
        ["A guaranteed response time", "This covers how fast she hears back, not what happens to her afterwards."],
        ["A clear escalation path", "This covers where an ignored report goes next."],
        ["A named receiver for reports", "This covers who gets the report, not her protection."],
      ], "B"),
    ]),
  ],
  verify: [
    { kind: "check_fact", where: "Whole topic", note: "Written from the Session 3 slides only, with no transcript. The answers to the DBA case and the reporting-channel exercise were written for the notes." },
    { kind: "conflict", where: "Part 1 (temperaments, Big Five)", note: "The slide 4 and slide 5 tables came out of the PDF with their columns jumbled. The rows were matched back by meaning; check against the original slides." },
  ],
}
