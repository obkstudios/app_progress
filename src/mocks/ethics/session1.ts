import { question, quiz } from "../build"
import type { Session } from "./types"

// Session 1 slides: "Basics: morals, ethics, policies & laws".
const markdown = String.raw`## Four sources of obligation

Let's start with a question you've probably never had to answer out loud: when you feel you *must* do something, where is that "must" coming from? In this course we separate four different sources, because they bind you in different ways (slide 4).

- **Morals:** your personal conscience about right and wrong.
- **Ethics:** the standards a group expects of its members.
- **Professional conduct:** the code a profession sets for its practitioners, such as the **ACM**, **IEEE** and **BCS** codes.
- **Law:** rules enforced by a governing authority.

Why bother with the vocabulary? Because computing systems affect millions of people, often across national borders, and some of the decisions you'll face raise questions the law hasn't answered yet (slide 3). When there's no rule to look up, you need words, theory and judgement to defend what you did.

### Morals: judging an act or a character

A **moral claim** evaluates either an **action** or a **character trait** (slide 5). "Lying is wrong" is about an act: the act of lying. "One shouldn't be lazy" is about a trait: laziness. Moral acts are the ones that fit what an individual believes is the right thing to do.

### Ethics: the study of morality

M. J. Quinn describes **ethics** as the *philosophical study of morality*: a rational look at people's moral beliefs and behaviour (slide 6). Ethics gives principles that **free moral agents** use to choose how to behave, and it governs the conduct of a person or a group.

The slides give a striking example from the legal profession. A **defence attorney** must defend an accused client to the best of their ability, *even if they know the client is guilty* of a terrible crime. Your private morals might squirm at that. The profession's ethics still require it.

> **Key idea.** Morals are personal; ethics belong to a group. The same person can feel one thing privately and still be bound by their group's standard.

## Law, policy and how they differ from ethics

Where does law come from? The slides use **Jean-Jacques Rousseau**'s social contract: law is the set of rules a society creates to balance each person's self-determination against the needs of everyone else (slide 7). Laws **mandate** or **prohibit** behaviour, they're drawn from ethics, and they're enforced by institutions: the **police**, the **courts** and **parliament**.

A **policy** is narrower. It says what a government or a company *will* do, and what it does *not* intend to do.

### Ethics and law side by side

| Dimension | Ethics | Law |
|---|---|---|
| Consequence of a breach | Disapproval and loss of standing in the group | Penalties such as fines, imprisonment or liability |
| Universal core | Murder, theft, assault and arson are condemned in every culture | Specific rules differ between jurisdictions |
| Can they conflict? | Yes: an act can be ethical yet illegal | Yes: an act can be legal yet unethical |

That last row matters most. "It's legal" and "it's right" are two different claims (slide 8).

> **Pause and think.** A company collects more data about its users than it needs. No law in its country forbids this. Does that settle whether it is acting ethically?
>
> **Answer.** No. The table tells us an act can be legal yet unethical, so "no law forbids it" only answers the legal question. The ethical question is judged by the group's standards and by the theories we'll meet next, not by the statute book. Laws also differ between jurisdictions, so something allowed in one country may be banned in another, while the ethical concern stays the same. You'd still need to ask who is affected and what harm the extra data could do.

### When can a policy actually be enforced?

Here's a rule that surprises people: **ignorance of a policy is an acceptable defence** (slide 9). A policy can only be enforced when it meets **five criteria**:

1. **Dissemination (distribution):** it's readily available, in hard copy or electronically.
2. **Review (reading):** it's in an intelligible form, for example recordings or other languages.
3. **Comprehension (understanding):** employees understand it, checked with quizzes or assessments.
4. **Compliance (agreement):** employees agree to it, for example with a logon banner or a signed document.
5. **Uniform enforcement (equal application):** it's applied to everyone, whatever their status or role.

> **Watch out.** This is about *policy*, not law. If a company never shared its policy, or only enforces it against junior staff, it fails these criteria. Don't stretch that into "ignorance of the law is an excuse": the slides' review questions ask you to explain exactly why the two differ (slide 20).

## Six theories of right action

When two sensible people disagree about what's right, they're often using different theories without realising it. Each theory places "right action" somewhere different (slide 10).

| Theory | An act is right when… |
|---|---|
| **Relativism** | a society's culture accepts it |
| **Divine command** | God commands it, as revealed in sacred texts |
| **Virtue ethics** (Aristotle) | a person of good character would do it |
| **Kantianism** (Kant) | it follows a rule we could will as universal law |
| **Utilitarianism** (Bentham, Mill) | it produces the greatest good for the greatest number |
| **Social contract** (Hobbes, Locke, Rousseau) | rational people would agree to it for mutual benefit |

### Strength, test and limit

Every theory has something it does well, a question you can ask with it, and a weak spot (slides 11 and 12).

- **Relativism.** Strength: respects cultural diversity. Test: what do this community's customs say? Limit: it's hard to criticise a harmful practice that a whole culture holds.
- **Divine command.** Strength: a fixed, transcendent source of morality. Test: is this commanded or forbidden by God? Limit: the **Euthyphro dilemma**. Is something right *because* God commands it, or does God command it *because* it is right?
- **Virtue ethics.** Strength: it looks at who we become, not only at single acts. Test: what would a person of good character do? Limit: little concrete guidance in new situations.
- **Kantianism.** Strength: it treats every person as an end in themselves. Test: could I accept this rule for everyone? Limit: rigid when duties conflict.
- **Utilitarianism.** Strength: it counts everyone's well-being equally. Test: which option maximises well-being and minimises harm? Limit: it can seem to justify harm to a minority.
- **Social contract.** Strength: it explains why rules bind us, through consent and mutual protection. Test: would rational people agree to this rule? Limit: who counts as a party to the contract?

> **Picture it.** Think of the six theories as six different lenses on the same camera. Point them all at one situation and each one brings a different detail into focus. None of them shows you everything.

### Gyekye: community and the individual

The slides add a Ghanaian philosopher to the list. **Kwame Gyekye**'s **moderate communitarianism** values the common good *while* recognising each individual's inherent rights and dignity (slide 13). Individuals depend on their community, yet they remain complete persons within it. And moral equality rests on our common humanity, not on what we've achieved.

> **Pause and think.** A practice is accepted by almost everyone in a community, but it harms a few of its members. What would a pure relativist say, and how would Gyekye push back?
>
> **Answer.** A pure relativist's test is "what do this community's customs say?", so if the culture accepts the practice, it counts as right. That is exactly the limit the slides point out: relativism finds it hard to criticise a harmful practice the whole culture holds. Gyekye values the community too, but he insists that individuals keep inherent rights and dignity within it. So for him custom has to answer to human dignity; shared acceptance alone doesn't settle the question.

## Putting the theories to work

A theory is only useful if you can apply it. The slides give a **four-step method** (slide 14):

1. **Identify the facts.** Who is affected, and what is at stake?
2. **Apply each test.** Ask each theory's test question.
3. **Note divergence.** Where do the theories disagree, and why?
4. **Choose and justify.** Pick a position and defend it.

### Example: a security flaw in a banking app

A software engineer finds a security flaw in a banking app used by thousands of customers. Reporting it privately may delay the fix. Going public warns users, but could also alert attackers. What should she do? (slide 15)

| Theory | Recommended action | Where it diverges |
|---|---|---|
| Utilitarianism | Report privately; go public only if that minimises total harm | Disclosure is justified by its consequences |
| Kantianism | Report honestly and in full; never conceal the flaw | Honesty is required even when outcomes are uncertain |
| Virtue ethics | Act as an honest, courageous professional would | It judges the agent's character, not a rule |

Notice that all three say "report it". They split on *why*, and on what to do if private reporting stalls. That's step 3 in action.

> **Try it yourself.** Classify each statement as moral, ethical, legal or professional (slide 16): (1) "Lying is wrong." (2) "Defence attorneys must defend an accused client to the best of their ability." (3) "Unauthorised access to a computer system is a punishable offence." (4) "Members must hold public safety paramount in their work."
>
> **Answer.** (1) is **moral**: a personal judgement about an act. (2) is **ethical**: it's the standard the legal profession expects of its members, from the slide on ethics. (3) is **legal**: it's enforced by the state, with a punishment. (4) is **professional**: it's the kind of duty written into a professional code such as IEEE's or BCS's.
`

export const session1: Session = {
  title: "Morals, ethics, policies and laws",
  markdown,
  key_takeaways: [
    "Four separate obligations: **morals** (conscience), **ethics** (group), **professional conduct** (codes), **law** (state).",
    "Ethics and law can **conflict**: legal is not the same as right.",
    "A policy is enforceable only if it meets **five criteria**, from dissemination to uniform enforcement.",
    "Six theories place right action in different places; use the **four-step method** to compare them.",
  ],
  action_items: [
    { id: "eth-a1-1", type: "other", text: "Read **Quinn (2024), Ethics for the Information Age, Ch. 2**.", item_order: 1 },
    { id: "eth-a1-2", type: "other", text: "Read **Reynolds (2019), Ch. 1** and **Baase & Henry (2018), Ch. 1**.", item_order: 2 },
  ],
  quizzes: [
    quiz("eth-s1-mini", "mini", [
      question(1, "A student says: \"My church teaches that cheating is wrong, so I never copy assignments.\" Which source of obligation is she mainly relying on?", "A", [
        ["Morals: her personal conscience about right and wrong", "Correct. She's acting on her own belief about right and wrong, which the slides call morals."],
        ["Law: a rule enforced by a governing authority", "This mixes up a personal belief with a state rule. Nothing here is enforced by police or courts."],
        ["Professional conduct: a code set by a profession", "This assumes any written standard is a professional code. Codes like ACM's are set by a profession for practitioners."],
        ["Policy: what an organisation intends to do", "This confuses an individual's belief with an organisation's stated plan."],
      ], "B"),
      question(2, "\"One shouldn't be lazy.\" What does this moral claim evaluate?", "A", [
        ["A character trait", "Correct. The claim is about laziness, a trait of a person, not about one particular act."],
        ["A single action", "This mixes up the two kinds of moral claim. \"Lying is wrong\" evaluates an act; this one judges a trait."],
        ["A legal duty", "This treats a moral claim as law. Nothing here is enforced by a governing authority."],
        ["A group standard", "This confuses morals with ethics. The claim judges a trait; it isn't a group's code."],
      ], "C"),
      question(3, "A firm's new password policy was announced only in a meeting that half the staff missed, and nothing was written down. An absent employee breaks the rule. Which enforcement criterion has the firm failed first?", "A", [
        ["Dissemination", "Correct. The policy was never made readily available in hard copy or electronically, so staff who missed the meeting never received it."],
        ["Uniform enforcement", "This jumps to the last criterion. The problem starts earlier: the policy was never distributed."],
        ["Compliance", "This skips ahead. Staff can't agree to a policy they were never given."],
        ["Comprehension", "This assumes staff saw the policy but misunderstood it. Here many never saw it at all."],
      ], "D"),
      question(4, "A practice is legal in Ghana but banned in another country. Which statement about ethics and law does this best illustrate?", "A", [
        ["Specific legal rules differ between jurisdictions", "Correct. The slides' table says the law's specific rules differ from one jurisdiction to another."],
        ["Ethics and law always agree in the end", "This contradicts the slides, which say the two can conflict."],
        ["The practice must be ethical because it is legal", "This assumes legal means right. The slides say an act can be legal yet unethical."],
        ["Breaking an ethical rule leads to imprisonment", "This mixes up consequences. Ethics brings disapproval and loss of standing; law brings fines or prison."],
      ], "A"),
      question(5, "A defence lawyer privately believes her client is guilty but still defends him as well as she can. What explains her conduct?", "A", [
        ["Her profession's ethics require it of her", "Correct. The slides use exactly this case: ethics governs the group's conduct even when personal morals pull the other way."],
        ["The law forbids lawyers from having private opinions", "This invents a rule. Her private view is allowed; it just doesn't decide her professional duty."],
        ["Her morals and ethics must be identical", "This assumes the two always match. The example shows they can differ."],
        ["She is applying utilitarianism to the case", "This names a theory the case doesn't use. The point is the profession's standard, not a sum of consequences."],
      ], "B"),
    ], { afterPart: 2 }),
    quiz("eth-s1-check", "checkpoint", [
      question(1, "A programmer asks: \"If every developer copied code without credit, could we still accept that rule?\" Which theory's test is she using?", "A", [
        ["Kantianism", "Correct. Asking whether a rule could hold for everyone is Kant's universal-law test."],
        ["Utilitarianism", "This mixes up the tests. Utilitarians ask which option produces the most well-being, not whether a rule can be universal."],
        ["Relativism", "This confuses universal rules with local custom. Relativism asks what this culture accepts."],
        ["Virtue ethics", "This swaps a rule test for a character test. Virtue ethics asks what a person of good character would do."],
      ], "C"),
      question(2, "A critic says: \"If right just means commanded by God, then anything God commanded would be right, even cruelty.\" Which limit is this?", "A", [
        ["The Euthyphro dilemma about God's commands", "Correct. It asks whether something is right because God commands it, or commanded because it is right."],
        ["Relativism's trouble criticising whole cultures", "This is a different limit, about customs, not divine commands."],
        ["Kantianism's rigidity when duties conflict", "This names Kant's limit. The critic is questioning divine command theory."],
        ["The question of who counts as a party", "This is social contract theory's limit, not a problem with divine command."],
      ], "A"),
      question(3, "In the banking-app case, which theory recommends going public only if that minimises total harm?", "A", [
        ["Utilitarianism", "Correct. It judges disclosure by its consequences: whichever path causes the least total harm."],
        ["Kantianism", "This mixes up the rows. Kant requires honest, full reporting even when outcomes are uncertain."],
        ["Virtue ethics", "This confuses a character test with a harm sum. Virtue ethics asks what an honest, courageous professional would do."],
        ["Divine command", "This theory isn't one of the three applied in the case on the slide."],
      ], "D"),
    ]),
  ],
  verify: [
    { kind: "check_fact", where: "Whole topic", note: "Written from the Session 1 slides only: there was no lecture recording or transcript. Check the explanations match what Dr. Osei actually says in class." },
    { kind: "check_fact", where: "Left out", note: "Slide 5's debate question and one of slide 17's suggested group-task topics were left out of the notes as sensitive. The lecturer or course rep should decide whether students need them." },
  ],
}
