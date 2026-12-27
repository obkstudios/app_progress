import { question, quiz } from "../build"
import type { Session } from "./types"

// Session 1: "Basics: morals, ethics, policies & laws".
// Written from the lecture recording (Riverside transcript, about 62 minutes,
// samples/riverside_…_Ethics 1.srt) together with the Session 1 slides. The
// recording starts after the lecture had begun, and parts of it are unclear:
// see `verify` at the bottom. Facts that were in neither the lecture nor the
// slides sit in "Additional explanation" boxes.
const markdown = String.raw`## What this course is for

Let's begin with a simple question: why does a computer science student need a whole course on ethics and law? You came here to learn to build software, not to argue about right and wrong.

Here's the answer. The systems you build affect millions of people, often across national borders, and some of the decisions you'll face raise questions that existing law has not yet answered. When there's no rule to look up, you need three things: the right **vocabulary**, some **theory**, and **reasoned judgement**. A student who can justify a judgement is far better prepared to act responsibly than one who goes by gut feeling.

### Decisions made scientifically, not by feelings

That is the spirit of this whole course. We're learning the **scientific basis of ethics**, so that when you make a decision in the workplace, it isn't based on morals, feelings or what you happen to perceive. It's based on two things:

1. a careful, scientific approach to the problem, and
2. the **ethical standards of the organisation** you work for.

You'll also notice that we won't answer ethical questions with a plain "yes" or "no". A hard case usually has several reasonable answers, and different approaches will lead you to different ones. Our job is to understand those approaches well enough to defend the one we choose.

### Where the course is going

Here's the road map for the semester, so you can see how today fits in:

- **Foundations:** morals, ethics, professional conduct and law, and the philosophy behind how we choose (today).
- **The four applied principles**, which professionals use to test a decision.
- **Temperament:** how your personality, the situation and even the timing can push you towards being ethical or unethical.
- **Predicting unethical behaviour:** using different theories to predict what is likely to happen in a situation.
- **Making ethical decisions in a structured, scientific way.**
- **Privacy and data protection law.**
- **The law on communications in our computing environment in Ghana.**
- **Contracts and the law.** Because we can code, it's tempting to take advantage of people who can't, and contract law is one of the places that catches us.
- **AI ethics and responsible AI in practice.**

### Materials to start downloading

Alongside the textbooks, start collecting these. We'll use them throughout the semester:

- materials from Ghana's **data protection** authority,
- materials from the **Cyber Security Authority, Ghana**,
- the **ACM Code of Ethics**,
- the **International AI Safety Report**,
- the **Open Source Initiative**'s guidance on open-source practice,
- an international **recommendation on the ethics of AI**.

> **Key idea.** In this course, an ethical decision is reasoned and defended, not felt. The aim is to judge carefully, using the standards of the place you work.

## Morals: what you believe is right

We start with the word everyone thinks they already understand.

**Morals** are your personal beliefs about right and wrong. Notice the word *personal*. Your morals come from your religion, your family, your community, the way you were brought up and the experiences you've had. Nobody voted on them, and nobody wrote them down for you.

### Right for you, wrong for someone else

Here's the most important thing to understand about morals: **what is right to you may be wrong to another person.** Let's make that concrete.

Suppose you share a hostel kitchen with a friend. You enjoy pork; your friend is a Muslim, for whom pork is *haram*, forbidden. One day you borrow your friend's pot and cook pork in it, without telling them what you were going to cook. To you, there's nothing wrong: it's food, you washed the pot, and you meant no harm. To your friend, that pot is now unclean. They may never cook in it again, and some people would throw it away rather than use it.

Who is right? Inside each moral community, the answer is clear and non-negotiable. In your friend's mosque, what is haram is haram. In your own home, pork is just dinner. Both of you are being perfectly consistent with your own morals. That's exactly why morals are a poor foundation for rules that *everyone* has to share.

### What a moral claim judges

When someone makes a **moral claim**, they're judging one of two things:

- **An act.** "Lying is wrong" is about the act of lying.
- **A character trait.** "One shouldn't be lazy" is about laziness, a quality of a person, not one particular thing they did.

**Moral acts** are the ones that fit what an individual believes is the right thing to do. So the same act can be a moral act for one person and an immoral one for another.

### Be careful with "right" and "wrong"

Because morals differ so much, be very careful when you take a position on them, especially at work. From today, watch how you use words like *right* and *wrong*, *yes* and *no*, *positive* and *negative*. In a corporate environment, people will hold you to those words. A quick "that's wrong" about something that is simply different from your beliefs can cause real trouble.

> **Watch out.** "Morals are personal" does not mean morals are bad or unimportant. In your church, your mosque, your family or your community, you're free to hold them and to say what you believe. The problem only starts when you carry them into a shared space and expect everyone else to live by them.

> **Pause and think.** Your roommate thinks it's wrong to play music on a Sunday morning. You see nothing wrong with it. Is one of you making a mistake about morals?
>
> **Answer.** Not necessarily. Each of you is judging the same act by your own personal beliefs, and morals are exactly that: personal. Your roommate's view is probably rooted in religion or upbringing, and yours in a different background. Neither belief has been agreed by a group or written down, so neither can simply overrule the other. If you need a shared rule, say for a hostel, you'd have to agree one together, and that agreed rule would be an ethical standard rather than a moral one.

## Ethics: the standards a group writes down

If morals are personal, how does a hospital, a university or a software company get hundreds of people from different churches, mosques, towns and traditions to work by the same rules? That's what ethics is for.

M. J. Quinn describes **ethics** as the *philosophical study of morality*: a rational look at people's moral beliefs and behaviour. Ethics gives principles that **free moral agents** (people who can choose and can be held responsible for their choices) use to decide how to behave. It governs the conduct of a person or a group.

In simple terms: **ethics are the standards a group expects of its members.**

### Ethics is codified

The key word for ethics is **codified**: written down as a code. Think of it the way you think of code in a programming language. It's artificial: somebody deliberately designed and wrote it. It has a fixed form. And if you don't follow its rules, it doesn't work for you.

Where does that code come from? The people who write it draw on many sources: the Bible, the Quran, Jewish scripture, and scientific and philosophical writing, all put together. Then they ask which parts belong only to one faith or one community, and leave those out. What remains is a standard that people from every background can share, and *that* is written down as the group's ethics.

So ethics is not "no morals". It's the part that a whole group can agree on, written down so that it doesn't depend on any one person's beliefs.

### Every "fraternity" has its own code

The group that sets the standard could be a nation, an organisation or a profession. In this course we'll often call a professional group a **fraternity**: people who share the same professional practice, like medical doctors, nurses, lawyers, accountants, security staff, or computer scientists and IT practitioners.

Is there one code of ethics for everyone? No. **Each fraternity has its own code.** Medical doctors have their code of standards; nurses have a different one, though a few rules overlap. Nurses also have their own council, which regulates every nurse.

This matters when the codes meet. If a doctor tells a nurse to do something that breaks the nurses' code, the nurse can refuse: "I'm sorry, this is against our nursing ethics." In the same way, a nurse can't force a doctor to break the doctors' code. And a doctor who goes against that code can lose their licence.

### When your morals and your profession disagree

The real test of ethics is when it pulls against your private beliefs. A classic example comes from the legal profession. A **defence attorney** must defend an accused client to the best of their ability, *even if they know the client is guilty* of a terrible crime. Your private morals might squirm at that. The profession's ethics still require it.

Medicine gives us two more examples.

- **An emergency in the delivery room.** A woman is in labour and dying. To save her life, the doctors must let the baby go. A doctor can't say, "My religion says that is killing a human being, so I'll stand aside while my patient dies." The ethics of the profession guide that decision, and the doctor must act.
- **Examining a patient of the opposite sex.** A doctor can't refuse to examine or operate on a patient because "in my church I don't touch the opposite sex". If you've chosen to be a medical doctor, you've accepted the profession's code.

The beauty of a good code is that it doesn't attack your religion or your community. It just marks out where your morals stop and your profession begins. If you truly can't accept a profession's code, that's a sign the profession may not be right for you.

> **Key idea.** Morals belong to a person; ethics belong to a group and are written down. Once you join a fraternity, you are subject to its code, whatever you privately believe.

> **Pause and think.** A computer science graduate joins a company whose code of ethics requires staff to report security flaws they find, even in a friend's code. Her personal belief is that you never "snitch" on a friend. Which should guide her at work, and why?
>
> **Answer.** The company's code should guide her. Her belief about loyalty is a moral one: personal, and shaped by her upbringing. The reporting rule is an ethical standard: codified by the group she chose to join, and the same for everyone in it. By taking the job she became a member of that group and is subject to its rules. She can still be loyal to her friend in other ways, for example by telling him first or helping him fix the flaw, but she can't let her private rule overrule the shared one.

## The workplace operating system

Here's a picture that will run through this whole course. Think of a workplace as running on an **operating system**: one common system that everyone's work runs on. That operating system is the organisation's **ethics**, not anyone's morals.

So the advice is simple: **know where your morals end before you arrive.** Leave them at home, in your church or mosque, in your community, and come and adopt the ethical code that governs your profession. If you try to run your own moral beliefs on the shared operating system, you'll find fault with everyone, because nobody else has exactly your beliefs.

### When a moral becomes an ethical practice

Sometimes an organisation deliberately takes a moral practice and makes it part of its code. Then it stops being one person's preference and becomes an ethical practice of the organisation.

At KNUST, for example, when the Vice-Chancellor meets visitors or dignitaries, the university chaplain opens the meeting with prayer. Prayer is a moral and religious practice, but the university has adopted it as one of its own practices. Notice what follows from that:

- If the chaplain is away, someone must be officially appointed to say the prayer.
- The prayer itself is set. The person reads it as written and says the same "amen". They can't add a loud, emotional prayer of their own, because the practice has been codified as the university's, not left to whoever is praying.

That's the difference between a moral practice and a codified one: once it's codified, it's controlled by the organisation's rules, not by the individual.

### When a moral sneaks in unnoticed

Now the dangerous version. Imagine a staff member, **Brian Jones**, who has worked in your department for about three years. One morning he invites a colleague, Deborah, to pray with him before work. She agrees; there's nothing wrong with that. Others join. Soon there's a prayer meeting every morning.

A few weeks later, some colleagues are busy finishing their reports and don't attend. Brian starts praying aloud that God will help "us" meet our targets, and hinting that the people who skip the prayers are the reason the company isn't doing well. Do you see what has happened? Without anyone deciding it, a purely moral practice is being treated as a company rule, and the people who don't take part are being labelled as bad colleagues.

That is exactly how people import their morals into the workplace operating system and force others to accept them as if they were the ethical standard. It's practical, it happens, and it's dangerous.

> **Picture it.** A computer virus attaches itself to a perfectly good program, so it slips into the system unnoticed. By the time you realise it's there, it's running as if it belonged. A moral belief can do the same: it attaches itself to something good, like prayer or team spirit, and by the time anyone notices, people are treating it as part of the code.

### Working with people who believe differently

In the workplace you'll meet people whose beliefs and lives differ from yours: in religion, in what they eat, in how they dress, and in their sexuality. Some colleagues will be lesbian, gay or otherwise LGBT. You may hold the moral belief that this is wrong, and nobody can force you to change your private beliefs.

But at work you operate on the common operating system. Respect your colleagues, and judge their conduct by the organisation's code, not by your morals. What you *can't* do is refuse to work with someone, or try to push them out, because of your private beliefs.

What can you do if a workplace practice truly troubles you?

1. **Find out what the code actually says.** The organisation's written position is what governs, not what you or a few colleagues feel.
2. **Raise it properly.** If you think something should be an ethical standard, raise it so the organisation can decide and write it down.
3. **Decide whether you can stay.** If you can't accept the organisation's position, you're free to resign. Walking out is a big decision, so weigh it carefully, but it's honest. Discriminating while you stay is not.

### A business is separate from its owner

You might think: "If I own the company, surely I can run it by my own morals." Not quite. In law, **every business is separate from its owner**. The person who set it up and the business itself are two different entities.

Think of Bill Gates and Microsoft. He founded Microsoft, but he no longer runs it as chief executive, and Microsoft carries on as its own entity. In the same way, if you start a company, you can't run it by your personal laws. If you discriminate against staff because of your beliefs, they can report you, and the business can face serious consequences.

> **Additional explanation.** The idea that a company is a separate entity from its owners is usually called **separate legal personality**: a registered company can own property, sign contracts and be sued in its own name.
>
> *Source: not checked.*

> **Pause and think.** Go back to Brian Jones. Nothing he did on the first day was wrong. At what point did it become a problem, and what would make morning prayer acceptable in that office?
>
> **Answer.** It became a problem when a voluntary, personal practice started being treated as a measure of who is a good employee: when he linked the prayers to the company's targets and hinted that people who skipped them were to blame. At that point his morals were being forced onto the shared operating system. Morning prayer could be fine if it stays genuinely voluntary and nobody is judged for staying away. If the company wanted it as an official practice, it would have to decide that openly and codify it, like the chaplain's prayer at the Vice-Chancellor's meetings.

## Law, policy and the rules you never signed

So far we've met morals (personal) and ethics (the group's code). Two more kinds of rule complete the picture: **law** and **policy**.

### Where law comes from

Jean-Jacques Rousseau described law through the **social contract**: the rules a society creates to balance each person's freedom to run their own life against the needs of everyone else. Laws **mandate** or **prohibit** behaviour, they're drawn from ethics, and they're enforced by institutions: the **police**, the **courts** and **parliament**.

A **policy** is narrower. It's what a government or a company says it *will* do, and what it does *not* intend to do.

### Ethics and law side by side

| Dimension | Ethics | Law |
|---|---|---|
| What happens if you break it | Disapproval and loss of standing in the group | Penalties such as fines, imprisonment or liability |
| How universal it is | A core is condemned in every culture: murder, theft, assault, arson | Specific rules differ between jurisdictions |
| Can they conflict? | Yes: an act can be ethical yet illegal | Yes: an act can be legal yet unethical |

The last row matters most. "It's legal" and "it's right" are two different claims. A company can do something no law forbids and still be acting unethically, and a person can do something ethical that happens to break a law.

### When can a policy be enforced?

Here's a rule that surprises people: **ignorance of a policy is an acceptable defence.** An organisation can only enforce a policy when it meets **five criteria**:

1. **Dissemination (distribution):** it's readily available, in hard copy or electronically.
2. **Review (reading):** it's in a form people can understand, for example recordings or other languages.
3. **Comprehension (understanding):** employees understand it, checked with quizzes or assessments.
4. **Compliance (agreement):** employees agree to it, for example with a logon banner or a signed document.
5. **Uniform enforcement (equal application):** it's applied to everyone, whatever their status or role.

Read them in order, because each one depends on the one before. You can't understand a policy you never received, and you can't agree to one you don't understand. If a company never shared its policy, or only punishes junior staff for breaking it, it fails these criteria.

> **Watch out.** This rule is about *policy*, not law. Don't stretch it into "ignorance of the law is an excuse". It isn't, and one of this session's review questions asks you to explain why the two differ.

> **Additional explanation.** The usual reason ignorance of the law is not an excuse: laws are made and published publicly, so everyone is presumed to know them. If "I didn't know" were a defence, almost anyone could escape almost any law. An organisation's policy is different, because it is private to the organisation, so the organisation has to prove it made the policy known and understood.
>
> *Source: not checked.*

### Explicit rules and implicit rules

Not every rule you're bound by is written down and signed. Every institution has rules, sometimes printed in a handbook and given to you when you need them, sometimes not. Some are **explicit**: stated outright. Others are **implicit**: understood from the situation and from how things are always done.

When we get to contract law, you'll see that it's the same with contracts. You don't always have to sign something to be in one. Here's an everyday example. You eat at the same restaurant every day, and you always order the same meal. One day you walk in, the owner sees your face and serves your usual without even asking. You've never signed anything, but there's an **implicit contract**: they serve your usual, and you pay the usual price. So if today you only have half the money, it's on you to say so *before* they serve you.

Dress codes show the same thing at university:

- Some codes are **explicit**. The business school brought in a dress code so its students look like business students, and medical students are expected to wear their coats. Those codes are part of the school's ethical standards, and a lecturer can send a student out of class for breaking them.
- Some rules are **implicit**. A lecture hall is a place for learning, so you don't come dressed as if you're going to a nightclub. Even without a written rule, a lecturer can act on that implicit standard.

> **Pause and think.** In our department there's no written dress code. A lecturer announces that from now on everyone must wear a blue shirt to his class, or shave their hair. What should a student do?
>
> **Answer.** This looks like a lecturer importing his personal preferences, his morals, into the organisation's operating system. The right response is not to argue in class but to raise it through the proper channels, so the department can decide whether it's a standard and write it down. If it's codified, everyone follows it; if not, it isn't binding. Remember the lecturer is also a member of a fraternity with a code of his own: if he goes against it, the university can sanction him.

## Six theories of right action

When two sensible people disagree about what's right, they're often using different **theories** of ethics without realising it. Each theory places "right action" somewhere different. Learning them gives you the vocabulary to say *why* you disagree, which is the first step to settling it.

| Theory | An act is right when… |
|---|---|
| **Relativism** | a society's culture accepts it |
| **Divine command** | God commands it, as revealed in sacred texts |
| **Virtue ethics** (Aristotle) | a person of good character would do it |
| **Kantianism** (Kant) | it follows a rule we could will as a universal law |
| **Utilitarianism** (Bentham, Mill) | it produces the greatest good for the greatest number |
| **Social contract** (Hobbes, Locke, Rousseau) | rational people would agree to it for mutual benefit |

### Strength, test and limit

For each theory, learn three things: what it does well (its **strength**), the question you ask with it (its **test**), and its weak spot (its **limit**).

**Relativism.** *Strength:* it respects cultural diversity: it doesn't assume one culture's way is the only way. *Test:* what do this community's customs say? *Limit:* it finds it hard to criticise a harmful practice that a whole culture holds. If right just means "what the culture accepts", a culture can never be wrong.

**Divine command.** *Strength:* it gives a fixed, transcendent source of morality: right and wrong don't change with fashion. *Test:* is this commanded or forbidden by God? *Limit:* the **Euthyphro dilemma**. Is something right *because* God commands it? Then anything God commanded would be right, even cruelty. Or does God command it *because* it's right? Then rightness exists apart from the command, and we need another way to explain it.

**Virtue ethics.** *Strength:* it looks at who we become, not only at single acts. Lying once is bad, but becoming a liar is worse. *Test:* what would a person of good character do? *Limit:* it gives little concrete guidance in new situations. "Be honest and courageous" doesn't tell you exactly what to do with a new kind of technology.

**Kantianism.** *Strength:* it treats every person as an end in themselves, never just as a tool for your goals. *Test:* could I accept this rule for everyone? If everyone copied code without credit, could that rule even work? *Limit:* it's rigid when duties conflict. If being honest and keeping someone safe point different ways, Kant's rules don't easily give way.

**Utilitarianism.** *Strength:* it counts everyone's well-being equally. *Test:* which option maximises well-being and minimises harm? *Limit:* it can seem to justify harming a minority, if that makes the total come out better for the majority.

**Social contract.** *Strength:* it explains why rules bind us at all: we consent to them for mutual protection. *Test:* would rational people agree to this rule? *Limit:* who counts as a party to the contract? Future users, children, people in other countries and animals may never get a say.

> **Picture it.** Think of the six theories as six different lenses on the same camera. Point them all at one situation and each brings a different detail into focus: the customs, the commands, the character, the rule, the consequences, the agreement. None of them shows you everything.

### Gyekye: community and the individual

We add a Ghanaian philosopher to the list. **Kwame Gyekye**'s **moderate communitarianism** values the common good *while* recognising each individual's inherent rights and dignity. Individuals depend on their community, yet they remain complete persons within it. And moral equality rests on our common humanity, not on what someone has achieved.

Why does this matter next to relativism? Because it gives a middle path. A pure relativist says the community's custom settles what's right. Gyekye says the community matters a great deal, but custom still has to answer to human dignity.

> **Pause and think.** A practice is accepted by almost everyone in a community, but it harms a few of its members. What would a pure relativist say, and how would Gyekye push back?
>
> **Answer.** A pure relativist's test is "what do this community's customs say?", so if the culture accepts the practice, it counts as right. That's exactly relativism's limit: it can't criticise a harmful practice the whole culture holds. Gyekye values the community too, but insists that individuals keep inherent rights and dignity within it. So for him custom has to answer to human dignity, and shared acceptance alone doesn't settle the question.

## Putting the theories to work

A theory is only useful if you can apply it. Here's a **four-step method** you'll use all semester:

1. **Identify the facts.** Who is affected, and what is at stake? Write down the people involved and what each stands to gain or lose before you judge anything.
2. **Apply each test.** Ask each theory's test question in turn. Don't stop at the first answer you like.
3. **Note divergence.** Where do the theories disagree, and why? The disagreement shows you what the case really turns on.
4. **Choose and justify.** Pick a position and defend it, saying which considerations won and why.

### Example: a security flaw in a banking app

A software engineer finds a security flaw in a banking app used by thousands of customers. Reporting it privately may delay the fix. Going public warns users, but could also alert attackers. What should she do?

**Step 1: the facts.** The people affected are the customers (their money and data are at risk), the bank (its reputation and its systems), the engineer (her job and conscience) and, indirectly, attackers who could exploit the flaw. The question is how and when to disclose it.

**Step 2: apply the tests.**

| Theory | Recommended action | Where it diverges |
|---|---|---|
| Utilitarianism | Report privately; go public only if that minimises total harm | Disclosure is justified by its consequences |
| Kantianism | Report honestly and in full; never conceal the flaw | Honesty is required even when outcomes are uncertain |
| Virtue ethics | Act as an honest, courageous professional would | It judges the agent's character, not a rule |

**Step 3: note divergence.** All three say "report it". They split on *why*, and on what to do if private reporting stalls. The utilitarian would weigh whether going public now saves more people than it endangers. The Kantian wouldn't accept hiding the flaw, whatever the outcome. The virtue ethicist asks what kind of professional she'd become if she stayed silent to protect herself.

**Step 4: choose and justify.** A defensible position: report privately first, with a clear deadline, and go public only if the bank fails to act, because that protects customers while giving the fix a chance. You might choose differently; what matters is that you can say which considerations won and why.

> **Try it yourself.** Classify each statement as moral, ethical, legal or professional: (1) "Lying is wrong." (2) "Defence attorneys must defend an accused client to the best of their ability." (3) "Unauthorised access to a computer system is a punishable offence." (4) "Members must hold public safety paramount in their work."
>
> **Answer.** (1) is **moral**: a personal judgement about an act. (2) is **ethical**: it's the standard the legal profession expects of its members. (3) is **legal**: it's enforced by the state, with a punishment. (4) is **professional**: it's the kind of duty written into a professional code such as IEEE's or BCS's.

> **Pause and think.** Is an ethical theory a formula, where you put the facts in and the answer comes out, or a lens? Use the banking-app case to decide.
>
> **Answer.** It works much more like a lens. In the banking case, three theories agreed on the headline ("report it") but showed different reasons and different next steps when private reporting stalled. A formula would give one fixed output; instead, each theory brought a different part of the situation into focus: consequences, honesty, character. You still had to weigh them and justify a choice in step 4. That's why we don't answer ethical questions with a plain yes or no.

### What to take home

None of this is completely new to you. You already knew the words; today we've repackaged them. Ethics is the codified standard of a group, a profession or a workplace, and it is different from your moral beliefs. People can easily slip their moral, spiritual or religious beliefs into the shared workplace system, like a virus attaching itself to a good program, so watch for it in others and in yourself. And there are legal sides to all of this that we'll keep coming back to. Above all, from today, be slow to say *right*, *wrong*, *yes* or *no*.
`

export const session1: Session = {
  title: "Morals, ethics, policies and laws",
  markdown,
  key_takeaways: [
    "**Morals** are personal and differ between people; **ethics** are a group's standards, **codified** so everyone can share them.",
    "Each profession (\"fraternity\") has its own code, and joining it means your morals don't overrule it.",
    "The workplace runs on a common **operating system** of ethics: leave your morals at the door and watch for morals sneaking in.",
    "Ethics and law can **conflict**, and a policy is enforceable only if it meets **five criteria**.",
    "Six theories place right action in different places; use the **four-step method** to compare them.",
  ],
  action_items: [
    { id: "eth-a1-1", type: "other", text: "Start downloading the recommended materials: data protection and **Cyber Security Authority, Ghana** documents, the **ACM Code of Ethics**, the **International AI Safety Report** and the AI-ethics recommendation.", item_order: 1 },
    { id: "eth-a1-2", type: "other", text: "Read **Quinn (2024), Ethics for the Information Age, Ch. 2**.", item_order: 2 },
    { id: "eth-a1-3", type: "other", text: "Read **Reynolds (2019), Ch. 1** and **Baase & Henry (2018), Ch. 1**.", item_order: 3 },
  ],
  quizzes: [
    // After part 2 (what the course is for; morals).
    quiz("eth-s1-mini", "mini", [
      question(1, "A student says: \"My church teaches that cheating is wrong, so I never copy assignments.\" Which source of obligation is she mainly relying on?", "A", [
        ["Morals: her personal belief about right and wrong", "Correct. Her rule comes from her own religious upbringing. Nobody's code has been agreed or written down for a group."],
        ["Law: a rule enforced by a governing authority", "This mixes up a personal belief with a state rule. Nothing here is enforced by police or courts."],
        ["Ethics: a standard codified by her group", "This mixes up a personal belief with a group's written code. She's describing her own faith's teaching."],
        ["Policy: what an organisation says it will do", "This confuses an individual's belief with an organisation's stated plan."],
      ], "B"),
      question(2, "You cook pork in your Muslim friend's pot. To you it's harmless; to your friend the pot is now unclean. What does this case show about morals?", "A", [
        ["What is right to one person can be wrong to another", "Correct. Each of you is consistent with your own beliefs, which is why morals make a poor shared rule."],
        ["One of you must have misunderstood your religion", "This assumes morals have one correct answer for everyone. The point is that they differ between people."],
        ["Morals only matter when the law agrees with them", "This mixes morals up with law. No law is involved in the case at all."],
        ["The pot's owner has to follow the cook's beliefs", "This assumes one person's morals can overrule another's, which is exactly what the case warns against."],
      ], "D"),
      question(3, "\"One shouldn't be lazy.\" What does this moral claim evaluate?", "A", [
        ["A character trait", "Correct. The claim is about laziness, a quality of a person, not one particular thing they did."],
        ["A single action", "This mixes up the two kinds of moral claim. \"Lying is wrong\" evaluates an act; this one judges a trait."],
        ["A legal duty", "This treats a moral claim as law. Nothing here is enforced by a governing authority."],
        ["A group's code", "This confuses morals with ethics. The claim judges a trait; it isn't a group's written standard."],
      ], "C"),
      question(4, "According to this course, how should ethical decisions in the workplace be made?", "A", [
        ["Scientifically, by the organisation's standards", "Correct. We aim for a careful, scientific approach plus the standards of the place we work, not feelings."],
        ["By following your feelings about what seems right", "This is exactly what the course moves away from. Feelings and perceptions differ from person to person."],
        ["By a simple yes or no for each hard case", "This misses the point that hard cases have several reasonable answers, depending on the approach you take."],
        ["By whatever your own religion teaches you", "This makes personal morals the workplace standard, which the course warns against."],
      ], "A"),
      question(5, "Why should you be slow to call a colleague's behaviour \"wrong\" at work?", "A", [
        ["It may only differ from your own personal beliefs", "Correct. What is wrong to you may be right to them, and at work you're judged by the shared code, not your morals."],
        ["Because the word wrong is banned in most offices", "This invents a rule. The advice is about care with judgement, not a banned word."],
        ["Because ethics says nobody is ever really wrong", "This overstates it. Ethics has clear standards; your private morals just aren't the measure."],
        ["Because only managers are allowed to judge staff", "This changes the subject to authority. The point is that morals differ between people."],
      ], "B"),
    ], { afterPart: 2 }),

    // After part 4 (ethics; the workplace operating system).
    quiz("eth-s1-mini-2", "mini", [
      question(1, "What does it mean to say that ethics is codified?", "A", [
        ["It's written down as a code that a whole group shares", "Correct. Like code in a programming language, it's deliberately written, has a fixed form and applies to everyone in the group."],
        ["It's kept secret so only experts can understand it", "This mixes up \"code\" with a secret code. A group's ethics is written so its members can know it."],
        ["It's whatever each member personally believes", "This describes morals, which are personal. Ethics is the part a whole group agrees and writes down."],
        ["It's a law passed by parliament for every citizen", "This confuses ethics with law. A profession or organisation can write a code without parliament."],
      ], "C"),
      question(2, "A doctor tells a nurse to do something that breaks the nurses' code of ethics. What can the nurse do?", "A", [
        ["Refuse, because it goes against the nurses' own code", "Correct. Each fraternity has its own code, and a nurse can't be forced to break the nurses' code."],
        ["Nothing, because doctors set the rules for nurses", "This assumes one fraternity's code overrides another's. Nurses have their own code and their own council."],
        ["Obey, then report the doctor to the police", "This mixes up ethics with law. The question is about the nurses' code, which lets her refuse."],
        ["Follow her own morals instead of either code", "This brings personal morals back in. Her refusal rests on her profession's written code."],
      ], "A"),
      question(3, "At KNUST, the chaplain prays before the Vice-Chancellor meets visitors, and the prayer is read as written. Why can't the person praying add their own words?", "A", [
        ["The practice has been codified as the university's own", "Correct. Once a moral practice is adopted and codified, it's controlled by the organisation's rules, not the individual."],
        ["Because the law forbids long prayers in meetings", "This invents a law. The rule comes from the university's own practice, not from parliament."],
        ["Because prayer is a purely personal moral matter", "This misses the point. It started as a moral practice, but the university has made it an official one."],
        ["Because visitors might belong to another religion", "This guesses at a reason. The point is that the practice is codified, so its form is set."],
      ], "D"),
      question(4, "Brian Jones starts hinting that colleagues who skip his morning prayer are why targets aren't met. What is happening?", "A", [
        ["His morals are being forced onto the shared workplace system", "Correct. A voluntary personal practice is being treated as a company rule, and those who skip it are being judged."],
        ["The company has officially codified morning prayer", "This assumes a decision was made. Nobody codified it; it crept in unnoticed."],
        ["He is applying the company's written code fairly", "This assumes there's a written rule about prayer. There isn't, which is exactly the problem."],
        ["Nothing is wrong as long as he prays out loud", "This misses the problem. Staff are being labelled for not sharing his personal practice."],
      ], "B"),
      question(5, "You own a small software company. Can you refuse to employ people whose lifestyle goes against your personal morals?", "A", [
        ["No: the business is a separate entity from its owner", "Correct. You can't run the business by your personal laws, and staff who face discrimination can report it."],
        ["Yes: an owner's morals are the company's ethics", "This treats the owner and the business as one. In law, the business is a separate entity."],
        ["Yes, but only if you founded the company yourself", "This repeats the mistake. Even a founder, like Bill Gates at Microsoft, is separate from the business."],
        ["No, unless the staff agree to follow your beliefs", "This still makes your morals the standard. The organisation runs on its code, not your beliefs."],
      ], "A"),
    ], { afterPart: 4 }),

    // After part 6 (law, policy, contracts; the six theories).
    quiz("eth-s1-mini-3", "mini", [
      question(1, "A firm's new password policy was announced only in a meeting that half the staff missed, and nothing was written down. An absent employee breaks the rule. Which criterion has the firm failed first?", "A", [
        ["Dissemination", "Correct. The policy was never made readily available in hard copy or electronically, so absent staff never received it."],
        ["Uniform enforcement", "This jumps to the last criterion. The problem starts earlier: the policy was never distributed."],
        ["Compliance", "This skips ahead. Staff can't agree to a policy they were never given."],
        ["Comprehension", "This assumes staff saw the policy but misunderstood it. Many never saw it at all."],
      ], "D"),
      question(2, "A practice is legal in Ghana but banned in another country. Which statement does this best illustrate?", "A", [
        ["Specific legal rules differ between jurisdictions", "Correct. Law's specific rules change from one jurisdiction to another, even when the ethical concern doesn't."],
        ["Ethics and law always agree in the end", "This contradicts the comparison: ethics and law can conflict."],
        ["The practice must be ethical because it is legal", "This assumes legal means right. An act can be legal yet unethical."],
        ["Breaking an ethical rule leads to imprisonment", "This mixes up consequences. Ethics brings disapproval; law brings fines or prison."],
      ], "B"),
      question(3, "You always order the same meal at a restaurant, and today the owner serves it without asking. Why should you speak up first if you can't pay the usual price?", "A", [
        ["There's an implicit contract to pay your usual price", "Correct. No one signed anything, but the way things are always done creates a contract you're bound by."],
        ["Because the restaurant has a signed contract with you", "This assumes an explicit contract. The point is that nothing was signed: it's implicit."],
        ["Because the law requires a written menu price", "This invents a legal rule. The case is about an understanding built up from habit."],
        ["Because the owner's morals decide the price", "This confuses an agreement with personal morals. The price comes from your usual arrangement."],
      ], "C"),
      question(4, "A critic says: \"If right just means commanded by God, then anything God commanded would be right, even cruelty.\" Which limit is this?", "A", [
        ["The Euthyphro dilemma about divine command", "Correct. It asks whether something is right because God commands it, or commanded because it is right."],
        ["Relativism's trouble criticising whole cultures", "This is a different limit, about customs, not divine commands."],
        ["Kantianism's rigidity when duties conflict", "This names Kant's limit. The critic is questioning divine command theory."],
        ["Who counts as a party to the social contract", "This is the social contract's limit, not a problem with divine command."],
      ], "A"),
      question(5, "A programmer asks: \"If every developer copied code without credit, could we still accept that rule?\" Which theory's test is she using?", "A", [
        ["Kantianism", "Correct. Asking whether a rule could hold for everyone is Kant's universal-law test."],
        ["Utilitarianism", "This mixes up the tests. Utilitarians ask which option produces the most well-being."],
        ["Relativism", "This confuses a universal rule with local custom. Relativism asks what this culture accepts."],
        ["Virtue ethics", "This swaps a rule test for a character test. Virtue ethics asks what a good person would do."],
      ], "D"),
    ], { afterPart: 6 }),

    // End of the topic: may test everything.
    quiz("eth-s1-check", "checkpoint", [
      question(1, "A defence lawyer privately believes her client is guilty but still defends him as well as she can. What explains her conduct?", "A", [
        ["Her profession's ethics require it of her", "Correct. The legal fraternity's code governs her conduct even when her private morals pull the other way."],
        ["The law forbids lawyers from having opinions", "This invents a rule. Her private view is allowed; it just doesn't decide her professional duty."],
        ["Her morals and ethics must always be identical", "This assumes the two always match. This example shows they can differ."],
        ["She is applying utilitarianism to the case", "This names a theory the case doesn't use. The point is the profession's code."],
      ], "B"),
      question(2, "A lecturer demands that every student wears a blue shirt to his class, but the department has no dress code. What is the best response?", "A", [
        ["Raise it properly so the department can decide on it", "Correct. It looks like personal preference entering the system; it binds students only if it's codified."],
        ["Obey at once, because lecturers' words are policy", "This skips the five criteria. An announcement alone isn't a codified, disseminated standard."],
        ["Refuse loudly in class and walk out in protest", "This turns a procedural question into a confrontation. Raising it properly is the better route."],
        ["Ignore it, because only laws can set dress codes", "This goes too far. Schools can set dress codes; the business school has one."],
      ], "C"),
      question(3, "In the banking-app case, which theory recommends going public only if that minimises total harm?", "A", [
        ["Utilitarianism", "Correct. It judges disclosure by its consequences: whichever path causes the least total harm."],
        ["Kantianism", "This mixes up the rows. Kant requires honest, full reporting even when outcomes are uncertain."],
        ["Virtue ethics", "This confuses a character test with a harm sum. Virtue ethics asks what a good professional would do."],
        ["Divine command", "This theory isn't one of the three applied to the banking case."],
      ], "A"),
      question(4, "Why does this course avoid answering hard ethical questions with a plain yes or no?", "A", [
        ["Each theory brings a different part into focus", "Correct. Theories work like lenses: they show different considerations, and you must weigh them and justify a choice."],
        ["Because ethics has no right answers at all", "This overstates it. You still choose and justify a position; it just isn't a one-word answer."],
        ["Because every case is already settled by law", "This confuses ethics with law. Many cases raise questions the law hasn't answered."],
        ["Because only experts are allowed to decide cases", "This changes the subject. Anyone can reason through a case with the four-step method."],
      ], "D"),
    ]),
  ],
  verify: [
    { kind: "unclear_audio", where: "0:00", note: "The recording starts after the lecture had begun (mid-way through the medical-emergency example). Anything said before that point is missing from the notes." },
    { kind: "unclear_audio", where: "9:39-10:41", note: "The schedule numbers and the names of the recommended materials are garbled. The notes list them as: a data protection authority, Cyber Security Authority Ghana, the ACM Code of Ethics, the International AI Safety Report, the Open Source Initiative and \"a recommendation on the ethics of AI\" (possibly UNESCO's). Check the exact names." },
    { kind: "unclear_audio", where: "40:42-44:01", note: "Class discussion and joking that couldn't be followed. Left out of the notes." },
    { kind: "unclear_audio", where: "51:48-56:35", note: "Mostly unclear, including a story about a court case over hair at a workplace. Left out of the notes." },
    { kind: "check_fact", where: "The workplace operating system: Brian Jones", note: "The Brian Jones / Deborah story is reconstructed from a garbled passage (2:11-8:31). Check that the order of events matches what was said." },
    { kind: "check_fact", where: "Ethics: every fraternity has its own code", note: "The lecture mentions the nurses' regulating council without its exact name. Not named in the notes." },
    { kind: "check_fact", where: "Working with people who believe differently", note: "This section follows how the lecturer answered a class question about LGBT colleagues at work. It's written neutrally; check you're happy with the wording before publishing." },
    { kind: "check_fact", where: "Left out", note: "The slides' group-task list of debate topics is still left out of the notes as sensitive. The lecturer or course rep should decide whether students need it." },
    { kind: "check_fact", where: "Additional explanation boxes", note: "Two boxes add material from neither the lecture nor the slides: separate legal personality, and why ignorance of the law is no excuse. Marked Source: not checked." },
  ],
}
