import { quizzesFromJson } from "../build"
import type { Session } from "./types"
import quizFile from "./session1-gpt-quizzes.json"

// Session 1, ChatGPT's version, for comparing with Claude's (session1.ts).
// Benniton generated it in ChatGPT from the Session 1 transcript and slides,
// using the prompt Claude drafted, and pasted the result into the chat.
//
// The words are ChatGPT's, unchanged. Only the markdown was rebuilt, because
// copying from the ChatGPT page lost it: "PART N:" lines became "##"
// headings (the app numbers parts itself), sub-titles became "###", lists,
// tables and the labelled boxes were restored, and each defined term was put
// in bold where it is first defined, as the prompt asked.
//
// Quizzes come from session1-gpt-quizzes.json: quick checks drawn inside the
// notes after a subsection (after_heading), and one end quiz. Paste
// ChatGPT's quiz JSON over that file to replace them. The key takeaways are
// ChatGPT's own "Key idea" lines.
const markdown = String.raw`## Understanding morals, ethics and why they matter

Before we can discuss ethical problems in computing, we need to understand something more basic: how do we decide whether an action is right or wrong? You will discover that two people can look at exactly the same situation and reach completely different conclusions. Neither person may be acting dishonestly. They may simply be judging the situation from different moral backgrounds.

This is why ethics is an important part of Computer Science. As software developers, data analysts and IT professionals, we will make decisions that affect other people. We need more than technical knowledge to make those decisions responsibly.

### Why should Computer Science students study ethics?

Think about the applications you use every day. You might use mobile money, banking applications, social media platforms or university management systems. These systems collect information, process transactions and influence people's decisions.

Now imagine that you are part of a software development team building a banking application. You discover that the application has a security weakness. If you report it, the company might delay the release. If you ignore it, customers could be exposed to harm.

What should you do?

You cannot answer this question simply by saying that you know how to write good code. You need to think about responsibility, honesty, the safety of users and the consequences of your decisions.

There are three reasons this subject matters:

1. **Computing systems affect many people.** A decision made by one software engineer can affect thousands or even millions of users. The effects may also cross national borders.
2. **The law does not answer every question.** Technology develops quickly. Sometimes a new situation raises ethical questions that existing laws have not yet addressed.
3. **You must be able to justify your decisions.** It is not enough to say, "I think this is right." You should be able to explain why you believe an action is right and defend your reasoning.

This brings us to the central subject of this session: morals, ethics, professional conduct and law.

### The four sources of obligation

An **obligation** is something you are expected or required to do. In society and the workplace, our obligations can come from different sources.

We will consider four of them:

- Morals
- Ethics
- Professional conduct
- Law

Although these ideas are related, they do not mean the same thing. Understanding their differences will help you avoid confusing your personal beliefs with the standards that govern a professional environment.

### 1. Morals: what you personally believe is right or wrong

**Morals** are an individual's beliefs about right and wrong. They are closely connected to personal conscience, upbringing, religion, culture and personal experiences.

For example, you may believe that lying is always wrong. You may also believe that sharing certain foods or participating in particular activities is unacceptable because of your religious beliefs.

These beliefs influence how you behave and how you judge the behaviour of other people.

However, here is something you need to understand: what you consider morally acceptable may not be acceptable to somebody else.

Consider a simple example involving food.

Suppose you share a room with someone who has religious objections to eating pork. You, however, have no objection to it. If you prepare pork using a cooking utensil that the other person uses, you may not see anything wrong with your action. The other person may find the utensil unacceptable and refuse to use it again.

Notice what has happened. Both of you are responding to the situation based on different personal beliefs.

The disagreement is not necessarily about the physical condition of the utensil. It is about the meaning attached to the action by each person's moral or religious beliefs.

This is why we must be careful when judging other people using only our personal moral standards.

> **Pause and think.** You believe that a particular activity is morally wrong. Your roommate does not share that belief. Should you automatically conclude that your roommate is a bad person?
>
> **Answer.** No. Your personal beliefs provide the basis for your own moral judgement, but another person may have a different upbringing, culture or belief system. You should understand the other person's position before judging them. A disagreement about personal morals does not automatically establish that one person is behaving unethically.

### Moral claims: judging actions and character

A **moral claim** is a statement that evaluates an action or a person's character as right or wrong.

There are two important ways in which a moral claim can be made.

**A. Evaluating an action**

Here, we are judging something a person has done.

For example:

"Lying is wrong."

The statement is concerned with the action of lying. It does not necessarily describe the person's entire character. We are saying that the particular action is morally unacceptable.

**B. Evaluating a character trait**

Here, we are judging a quality or characteristic that a person displays.

For example:

"One should not be lazy."

The statement is not evaluating one particular action. It is evaluating laziness as a character trait.

The distinction is important because an action and a person's character are not exactly the same thing. Someone may make a poor decision without necessarily having a consistently dishonest or irresponsible character.

### Why moral beliefs can become a problem in the workplace

Let's move from personal life to professional life.

Imagine that you work in a software company in Accra. Your colleagues come from different families, religious backgrounds, cultures and communities. Each person has developed personal beliefs about how people should live.

If everybody insists that the entire organisation must follow their personal moral beliefs, how will the organisation function?

You may believe that something is wrong because of your religion. Another employee may not share that belief. A third person may have an entirely different understanding of the same issue.

An organisation cannot operate effectively if every employee independently decides which personal beliefs everybody else must follow.

This is one of the central distinctions we must understand: personal morals should not automatically become the rules governing a shared professional environment.

### 2. Ethics: examining morality and establishing shared standards

**Ethics**, in the philosophical sense, is the rational examination of people's moral beliefs and behaviour. According to M. J. Quinn, it is the philosophical study of morality.

Let's unpack that definition.

Morals concern what an individual believes is right or wrong. Ethics examines those beliefs and provides principles that people can use when deciding how to behave.

Ethics is therefore not simply another word for morals. It involves thinking carefully about moral questions and establishing standards that can guide individuals and groups.

Ethics can govern the behaviour of an individual or an entire group.

For example, imagine a hospital where doctors, nurses and other healthcare workers come from different religious and cultural backgrounds. They may have different personal beliefs about certain medical procedures.

However, the hospital needs common standards to guide the way patients are treated. A medical professional cannot simply ignore an established professional responsibility because it conflicts with a personal preference.

The important question becomes: what standards should guide everyone working in that environment?

This is where ethical principles become necessary.

### How personal morals can become part of organisational ethics

There is an interesting distinction here. A personal moral belief can sometimes be adopted by an organisation and become part of its accepted practices.

Consider the example of KNUST.

A practice described in the class is that the university chaplain is expected to pray before the Vice-Chancellor begins certain meetings with visitors or dignitaries.

Prayer is a religious and moral practice. However, when an organisation adopts a particular practice as part of its established procedure, it becomes an organisational expectation.

There is a difference between an employee personally deciding to pray before a meeting and an organisation establishing an official opening procedure.

In the second situation, the practice is no longer simply an individual's personal choice. It has become part of the organisation's way of conducting its activities.

However, we must be careful about how we understand this example. The fact that an organisation adopts a practice does not automatically mean that every personal belief should become an organisational rule.

The organisation must have a recognised basis for adopting the practice, and its members must understand the standards that govern them.

### The danger of importing personal morals into professional practice

Imagine that a software company has employees who hold different religious beliefs. One employee believes that everyone should participate in a particular religious activity. Another employee does not share that belief.

The first employee begins treating participation as a condition of being considered a good member of the organisation.

What is the problem?

The employee is attempting to turn a personal moral or religious expectation into a professional requirement without establishing that the organisation has adopted it.

This can create conflict because other employees are being judged by standards they may not have agreed to.

The same issue can arise with attitudes towards people's lifestyles, cultural practices and personal identities.

The professional environment requires us to distinguish between our personal convictions and the standards that govern our shared work.

> **Watch out.** Do not assume that something becomes an ethical standard simply because one employee strongly believes in it. A personal moral conviction and an established organisational standard are different things. Always ask whether the organisation or relevant professional body has actually adopted the requirement.

### Free moral agents

A **free moral agent** is a person who can make choices and be held responsible for those choices.

This concept matters because ethical decision-making assumes that people have some ability to choose how they behave.

For example, as a software developer, you may be given access to a database containing customer information. You can choose to use that access responsibly or misuse it.

Your ability to make that choice is connected to your responsibility for the action.

Ethical principles provide guidance, but individuals still have to make decisions and take responsibility for their conduct.

> **Key idea.** Morals are personal beliefs about right and wrong, while ethics examines morality and provides shared principles for guiding behaviour.

## Professional conduct, law and organisational policies

We have established that morals and ethics are related but different. Now let's take the discussion into the professional environment. When you join an organisation or become a member of a profession, you enter an environment with established expectations. These expectations are not necessarily the same as the beliefs you grew up with.

### 1. Professional conduct: the standards of your profession

**Professional conduct** refers to the rules and standards that a particular profession establishes for its practitioners.

A **profession** is a specialised field of work with its own responsibilities and expectations. Examples include medicine, law, accounting and computing.

Professional conduct explains how members of these professions are expected to behave while carrying out their duties.

For example, professional computing organisations establish codes to guide the behaviour of their members. Some examples include:

- ACM (Association for Computing Machinery).
- IEEE (Institute of Electrical and Electronics Engineers).
- BCS (British Computer Society).

These organisations provide professional standards that guide how computing practitioners should carry out their work.

Why do we need these standards?

Imagine that a software engineer develops an application that handles sensitive customer information. The engineer has a responsibility to handle that information properly. Personal convenience should not determine whether customer information is protected.

Professional standards help establish what responsible conduct should look like.

### Professional groups can have different codes

One interesting point is that not every profession follows exactly the same professional code.

Consider doctors and nurses. Both work in healthcare, but they have different professional responsibilities. Therefore, their professional bodies may establish different ethical standards for their respective members.

A doctor cannot simply demand that a nurse violate the professional standards governing nursing practice. Similarly, a nurse cannot demand that a doctor violate the standards governing medical practice.

The fact that two professionals work in the same organisation does not mean they have identical professional obligations.

The same applies to computing. Different professional groups may have standards suited to their particular responsibilities.

A software engineer, a network security specialist and a database administrator may all work in the same company. However, their specific professional responsibilities can differ.

### The distinction between organisational ethics and personal morals

Let's consider a workplace example.

Suppose you become a medical doctor, but your personal beliefs make you uncomfortable performing a particular procedure that falls within your professional responsibilities.

You cannot simply assume that your personal beliefs automatically override the standards governing your profession.

You must understand the responsibilities attached to the profession you have chosen.

This does not mean that personal beliefs have no place in professional life. It means that you must recognise the difference between your personal convictions and the obligations attached to your professional role.

The same principle applies when you become a computer scientist.

You may personally dislike a particular technology or disagree with the way another person lives. However, you still have to understand the professional standards and organisational rules that govern your work.

### 2. Law: rules enforced by a governing authority

**Law** refers to rules established or recognised by a governing authority and backed by formal enforcement.

Unlike personal morals, laws are not simply matters of individual opinion. They establish requirements and restrictions that people within a particular jurisdiction must follow.

A **jurisdiction** is the area or scope within which a court or state has legal authority.

For example, a law may apply within Ghana, while another country's legal system may have different requirements.

Jean-Jacques Rousseau, through his Social Contract theory, provides an important philosophical explanation of law.

His understanding is that society needs rules that balance individual freedom with the needs of the wider community.

Let's understand this.

Every person wants some freedom to make decisions. However, if everyone exercises personal freedom without considering other people, society can become difficult to manage.

For example, you have the freedom to use your computer. But that does not mean you should be allowed to access another person's computer system without authorisation.

Rules help establish boundaries between individual freedom and the protection of other people.

### Who enforces the law?

Laws are enforced through institutions such as:

- The police.
- The courts.
- Parliament and the relevant lawmaking authorities.

These institutions have different responsibilities within the legal system.

Parliament makes laws. The police and relevant agencies enforce them. Courts interpret and apply the law when legal disputes arise.

The main point is that laws are backed by recognised authorities. They are not merely suggestions that people can choose to follow.

### How law relates to ethics

The relationship between ethics and law is important.

Laws are often influenced by ethical principles. Society may recognise that certain behaviours are harmful and establish legal rules to prohibit them.

However, the existence of a law does not mean that every ethical issue has been resolved.

There are situations where an action may be legal but still be considered unethical. There are also situations where an action may be ethically justified but legally prohibited.

Let's examine these two possibilities.

### Can something be legal but unethical?

Yes.

Imagine that a company has a policy of collecting as much customer information as possible because doing so could increase its profits.

Suppose the company's collection practices are permitted under the applicable law. Even then, the company may be criticised for failing to respect customers' privacy or for collecting information without sufficient concern for their interests.

The fact that something is legally permitted does not automatically make it ethically acceptable.

### Can something be ethical but illegal?

Yes.

Imagine that an employee discovers that an organisation is causing serious harm to members of the public. The employee decides to disclose information about the problem because they believe the public deserves to know.

Depending on the circumstances and applicable law, the disclosure may violate a legal restriction even if the employee believes it is morally justified.

This illustrates why we must examine legal and ethical questions separately.

### Ethics and law compared

| Dimension | Ethics | Law |
|---|---|---|
| Main concern | Standards of acceptable behaviour | Rules established by a governing authority |
| Consequence of violation | Disapproval and loss of standing in a group | Fines, imprisonment or legal liability |
| Scope | May apply across a group or professional community | Depends on the relevant jurisdiction |
| Can it conflict with the other? | An ethical action may be illegal | A legal action may be unethical |

The distinction between consequences is particularly important.

If you violate an ethical standard in an organisation, your colleagues may lose respect for you or the organisation may take internal action.

If you violate the law, you may face formal legal consequences.

The two systems can overlap, but they are not interchangeable.

### 3. Policy: what an organisation intends to do

**Policy** refers to what a government or organisation intends to do and what it does not intend to do.

Think about a software company with employees who regularly work with customer data.

The organisation may establish a policy explaining:

- What information employees are allowed to access.
- How customer information should be handled.
- Which activities are prohibited.
- What employees are expected to do when they discover a security problem.

A policy gives people guidance about the organisation's expectations.

For example, a university may establish rules about acceptable computer usage. Students and staff are expected to understand what they can and cannot do when using university computing facilities.

Policies help translate an organisation's expectations into practical instructions.

### How ethics, policy and law relate

We can understand the relationship through a simple sequence:

1. **Ethics and shared values:** People identify principles about acceptable and unacceptable behaviour.
2. **Policy:** An organisation expresses its intentions and establishes proposed courses of action.
3. **Law:** A governing authority may establish legally binding rules.
4. **Enforcement and adjudication:** Relevant agencies enforce the law, while courts interpret and apply it.

This is a simplified conceptual relationship, not a rule that every policy must become law.

A company can have policies that are not laws. Similarly, laws may arise through legal processes other than an organisation's internal policies.

> **Pause and think.** A university permits students to use a particular computer facility, but its policy prohibits students from accessing another student's account without permission. A student argues that the action is acceptable because no physical damage was caused. Is the student's argument sufficient?
>
> **Answer.** No. The absence of physical damage does not automatically make an action acceptable. The student must consider the organisation's policy, the rights of the account owner and any applicable legal requirements. Ethical, professional and legal responsibilities cannot be reduced to whether physical damage occurred.

> **Key idea.** Professional conduct governs members of a profession, law establishes enforceable rules, and policy communicates what an organisation intends to do or prohibit.

## Organisational policies and the conditions for enforcement

Policies are useful only when people can understand what is expected of them. Imagine an organisation punishing an employee for violating a rule that the employee was never informed about. Would that be fair?

This question leads us to five conditions that determine whether an organisational policy is enforceable.

### What makes a policy enforceable?

**Enforceability** refers to whether a policy can properly be applied and enforced against the people it governs.

A policy is not automatically enforceable simply because management has written it down.

For a policy to be enforceable, five criteria must be satisfied:

1. Dissemination.
2. Review.
3. Comprehension.
4. Compliance.
5. Uniform enforcement.

Let's examine each one carefully.

### 1. Dissemination: making the policy available

**Dissemination** means distributing a policy so that the people who are expected to follow it can access it.

A policy must be readily available, either in hard copy or electronically.

For example, imagine that you join a software company in Accra. On your first day, the company expects you to follow its information security policy.

However, nobody gives you a copy. The policy is not available on the company's internal system, and nobody tells you where to find it.

How can the organisation reasonably expect you to follow a document you cannot access?

The first requirement is therefore availability.

An organisation must make its policies accessible to the people they govern.

### 2. Review: making the policy intelligible

**Review**, in this context, means making the policy available in a form that its intended readers can understand.

Simply distributing a document is not enough.

Imagine that an organisation gives its employees a 100-page document containing complicated technical language. Some employees may struggle to understand what the document requires.

The organisation should make the policy intelligible.

This could involve:

- Providing recordings that explain the policy.
- Using simpler language.
- Making versions available in other languages where necessary.
- Presenting information in a form suitable for the intended audience.

For example, if a company employs people who are not familiar with technical security terminology, it should explain the relevant requirements clearly.

The purpose is to ensure that the policy is understandable, not merely available.

### 3. Comprehension: ensuring that people understand the requirements

**Comprehension** means that employees actually understand what the policy requires them to do.

There is a difference between reading a document and understanding it.

Suppose you receive a document explaining how to protect customer information. You read every page but still cannot explain which information you are permitted to access or how you should handle it.

Have you understood the policy?

Not necessarily.

An organisation can assess comprehension through:

- Quizzes.
- Assessments.
- Other methods of checking whether employees understand the requirements.

For example, after a company explains its data protection policy, employees may be asked questions about how to respond to a suspected data leak.

Their answers can help determine whether they understand the policy.

### 4. Compliance: agreement to follow the policy

**Compliance**, as used in this policy framework, refers to employees agreeing to follow the policy.

The organisation must establish that employees have accepted the requirements.

This may be demonstrated through:

- Login banners.
- A signed document.
- Other formal acknowledgements.

For example, when you log into a company's computer system, a message may appear stating that continued use of the system means you agree to follow the organisation's acceptable-use policy.

You may also be required to sign a document confirming that you have received and accepted the policy.

The purpose is to establish that the employee has formally acknowledged the requirements.

### 5. Uniform enforcement: applying the policy equally

**Uniform enforcement** means applying the policy consistently, regardless of an employee's position, status or assignment.

This is particularly important because an organisation must avoid applying its rules selectively.

Imagine that a company prohibits employees from sharing confidential customer information outside the organisation.

A junior employee violates the rule and faces disciplinary action. However, a senior manager commits exactly the same violation and is ignored because of their position.

What is wrong with this situation?

The organisation is not applying its policy equally.

A policy should not become optional simply because someone holds a senior position.

The same standard should apply to people performing different roles, unless the policy itself establishes a relevant distinction.

### Bringing the five criteria together

Let's use a practical example.

Suppose KNUST establishes a policy governing the use of university computer laboratories. The policy prohibits students from using university computers to access unauthorised accounts.

For the policy to satisfy the five criteria:

| Criterion | What the university should do |
|---|---|
| Dissemination | Make the policy available to students, physically or electronically. |
| Review | Present it in language and a format students can understand. |
| Comprehension | Check that students understand what is prohibited. |
| Compliance | Obtain students' acknowledgement or agreement. |
| Uniform enforcement | Apply the rules equally to students regardless of their status. |

Notice that each criterion addresses a different problem.

Making a policy available does not prove that people understand it. Understanding it does not automatically establish agreement. And agreement does not guarantee that management will enforce it equally.

All five requirements must therefore be considered separately.

### Why ignorance of policy matters

The policy framework in this session makes a specific point: ignorance of a policy is an acceptable defence.

The reasoning is connected to the five criteria.

If an organisation has not made a policy available, has not made it understandable or has failed to establish the required acknowledgement, it becomes difficult to justify punishing someone for violating that policy.

Consider an employee who is disciplined for breaking a rule that was never communicated to them.

The employee can question whether the organisation satisfied the conditions required for enforcement.

This does not mean that employees should deliberately avoid learning organisational rules. It means that organisations also have responsibilities when introducing and enforcing policies.

**Important distinction:** The statement about ignorance of policy should not be confused with a general claim that ignorance of the law is an acceptable defence. The two are treated separately in the course's review questions.

> **Try it yourself.** A company introduces a new cybersecurity policy. It uploads the policy to an internal folder but does not inform employees. Later, an employee is punished for violating one of its requirements. Which of the five criteria is most clearly missing?
>
> **Answer.** Dissemination is missing because merely uploading a document does not necessarily mean that employees have been made aware of its availability. The organisation must make the policy readily accessible to the people who are expected to follow it. Depending on the circumstances, review, comprehension and compliance may also need to be examined.

> **Key idea.** A policy should not be treated as enforceable merely because it has been written; it must be available, understandable, understood, acknowledged and applied equally.

## Six philosophical theories of ethics

So far, we have discussed morals, ethics, professional conduct, law and policies. But there is another question we have not answered: when we face a difficult situation, how do we actually determine which action is right?

Philosophers have developed different approaches to answering this question. These approaches are called **ethical theories**. Each theory gives us a particular way of thinking about right and wrong.

The important thing is that these theories do not always produce the same answer. Two people can examine the same situation, apply different theories and arrive at different conclusions.

We will study six theories:

1. Relativism.
2. Divine command theory.
3. Virtue ethics.
4. Kantianism.
5. Utilitarianism.
6. Social contract theory.

### 1. Relativism: right and wrong depend on cultural acceptance

**Relativism** is the view that what is considered right or wrong depends on the culture or society in which people live.

In simple terms, something is considered right when the society's culture accepts it.

Let's consider an example.

Imagine two communities with different cultural practices. Something that is accepted as normal in the first community may be considered unacceptable in the second.

According to relativism, we should understand people's actions within the context of their society and its customs.

The central question of this theory is:

What do the customs of this community say about the action?

This approach has an important strength. It recognises cultural diversity. It reminds us that people do not all grow up with the same values, traditions and expectations.

However, relativism also has a limitation.

What happens when an entire society accepts a practice that harms certain people?

If cultural acceptance is the only test of right and wrong, it becomes difficult to criticise harmful practices simply because they are accepted by the majority.

For example, suppose a community accepts unfair treatment of a particular group. Should we conclude that the practice is automatically right because it is part of the community's tradition?

This is the challenge relativism faces.

**Strength:** It respects cultural differences.

**Test:** What does the community's culture accept?

**Limitation:** It can make it difficult to criticise harmful practices accepted by an entire culture.

### 2. Divine command theory: right and wrong depend on God's commands

**Divine command theory** is the view that an action is right when God commands it and wrong when God forbids it.

The theory locates the source of morality in God rather than in personal opinion or cultural acceptance.

For someone applying this theory, religious teachings and sacred texts provide guidance for determining what is right and wrong.

For example, suppose someone is deciding whether to steal from another person. They may examine the relevant religious teachings and determine whether the action is permitted or forbidden by God.

The central question is:

Is this action commanded or forbidden by God?

One strength of this theory is that it provides a fixed source of moral authority. A person does not have to depend entirely on changing cultural practices or personal preferences.

However, the theory faces a philosophical challenge known as the Euthyphro dilemma.

### The Euthyphro dilemma

The **Euthyphro dilemma** asks whether something is right because God commands it, or whether God commands it because it is already right.

Let's examine both possibilities.

**First possibility:** Something is right because God commands it.

Under this position, an action becomes morally right because God has commanded it.

The difficulty is that we must ask whether anything could become right simply because it was commanded, regardless of what the action involves.

**Second possibility:** God commands something because it is already right.

Under this position, moral rightness exists independently, and God's commands reflect that existing moral standard.

The difficulty here is that if something is already right independently of God's command, then God's command is not the ultimate source of its rightness.

This creates a philosophical question about the foundation of morality.

The dilemma does not mean that religious people cannot make moral decisions. Rather, it challenges us to examine the philosophical basis of divine command theory.

**Strength:** It provides a fixed, transcendent source of morality.

**Test:** Is the action commanded or forbidden by God?

**Limitation:** The Euthyphro dilemma raises questions about the relationship between God's commands and moral rightness.

### 3. Virtue ethics: focus on the kind of person you should become

**Virtue ethics** is an ethical theory associated with Aristotle. It focuses on a person's character rather than judging only individual actions.

Let's understand the difference.

Suppose you are working on a software project with a team. You discover that another team member has made a mistake that could affect the final product.

You have two choices. You can honestly inform the team, or you can hide the problem to protect your own reputation.

Virtue ethics asks a slightly different question from the other theories.

Instead of asking only whether the action is permitted or what consequences it will produce, it asks:

What would a person of good character do?

The theory encourages us to develop qualities such as honesty and courage.

Think about it this way. If you consistently practise honesty, honesty becomes part of your character. You do not need to invent a new reason to be honest every time you encounter a difficult situation.

The theory is concerned with the kind of person you are becoming through your decisions.

This is its main strength: it considers long-term character development rather than focusing exclusively on individual actions.

However, virtue ethics has a limitation. In a completely new situation, it may not provide a specific instruction about exactly what to do.

Two people may disagree about what a person of good character would do.

**Strength:** It focuses on developing good character, not merely following rules for individual actions.

**Test:** What would a person of good character do?

**Limitation:** It may provide little concrete guidance when dealing with unfamiliar situations.

### 4. Kantianism: act according to rules that should apply to everyone

**Kantianism** is an ethical theory associated with Immanuel Kant.

Its central idea is that we should act only according to principles that we could reasonably accept as universal laws.

A **universal law** is a rule that could apply to everyone, not just to one individual or a selected group.

Let's consider lying.

Suppose you are working on a group programming project. You have not completed your assigned section, but you tell the rest of the team that you have finished.

You believe that lying will prevent an argument and give you more time to complete the work.

Kantianism asks you to consider something:

What if everybody followed the same rule?

Imagine a world in which everyone was allowed to lie whenever it was convenient. Could people still rely on what others say?

Trust would become difficult because nobody could confidently believe another person's statements.

The rule you are following cannot work properly if everyone adopts it.

This is why Kant's theory requires us to examine whether the principle behind our action could be applied universally.

The central question is:

Could I accept this rule if everyone followed it?

### Treating people as ends in themselves

Another important feature of Kantianism is that every person should be treated as an end in themselves.

This means that we should not treat people merely as tools for achieving our personal goals.

For example, imagine that you are developing an application that collects information from users. You decide to deceive users into providing information because doing so will make your application more profitable.

You are treating users merely as instruments for achieving your business objective.

Kantianism challenges this behaviour because people have value in themselves. Their interests should not simply be ignored to achieve your goals.

**Strength:** It recognises the worth of every person and requires rules that can apply universally.

**Test:** Could I accept this rule if everyone followed it?

**Limitation:** It can be rigid when two or more duties conflict.

For example, what happens when telling the truth conflicts with another important duty? Kantianism may make such situations difficult to resolve because it places strong emphasis on following moral duties.

### 5. Utilitarianism: the greatest good for the greatest number

**Utilitarianism** is an ethical theory associated with Jeremy Bentham and John Stuart Mill.

It argues that an action is right when it produces the greatest good for the greatest number of people.

Unlike Kantianism, which places strong emphasis on principles and duties, utilitarianism focuses on consequences.

Let's use a familiar example.

Suppose a university is developing a mobile application to improve communication between students and the administration. The developers have two possible designs.

- **Option A** is cheaper to develop but offers limited functionality.
- **Option B** costs more but provides features that will benefit a much larger number of students.

A utilitarian approach would examine which option produces the greatest overall benefit.

The question is not simply which option is cheaper or which one the developers prefer.

Instead, we consider the effects on everyone involved.

The central question is:

Which option maximises well-being and minimises harm?

### Why the greatest number matters

Imagine that a company must decide whether to introduce a feature that benefits most customers but creates serious inconvenience for a smaller group.

A utilitarian approach requires us to consider the well-being of everyone affected.

We should not focus only on the company or the majority. We must examine the total consequences.

This theory's strength is that it considers the interests of different people rather than focusing exclusively on the person making the decision.

However, there is a serious limitation.

What happens when the greatest benefit for the majority requires harming a minority?

For example, suppose a decision benefits 90 students but seriously disadvantages 10 others.

A careless application of utilitarianism might justify the decision simply because more people benefit than suffer.

This is the minority problem.

The well-being of a smaller group should not be ignored simply because the majority is larger.

**Strength:** It considers everyone's well-being.

**Test:** Which option produces the greatest overall well-being and minimises harm?

**Limitation:** It can appear to justify harm to a minority in the interest of the majority.

### 6. Social contract theory: rules exist for mutual protection

**Social contract theory** is associated with Thomas Hobbes, John Locke and Jean-Jacques Rousseau.

It explains that rules are necessary because rational individuals can agree to certain restrictions in exchange for mutual protection and benefits.

A **social contract** is an agreement through which people accept common rules for their mutual benefit.

Let's consider life in a university hostel.

Imagine that every student is free to play loud music at any time, regardless of whether other students are studying or sleeping.

Some students may enjoy this freedom, but others will struggle to live comfortably.

The hostel could establish rules about noise levels and acceptable periods for playing music.

Students give up some freedom to play music whenever they want, but everyone benefits from a more peaceful environment.

This is the basic idea behind social contract theory.

People accept common rules because those rules help protect their interests.

The central question is:

Would rational people agree to this rule for their mutual benefit?

### Why should people accept rules?

Think about a society without rules against theft, violence or unauthorised access to property.

People would have little assurance that their belongings and personal interests were protected.

Social contract theory explains why people have reasons to accept common restrictions.

The rules are not simply there to limit freedom. They help create conditions in which people can live and work together.

This theory is particularly useful when thinking about organisations and computing systems.

For example, employees may accept an organisation's security rules because those rules help protect the organisation and everyone who depends on its systems.

However, social contract theory also has a limitation.

Who counts as a party to the contract?

Consider a computing system designed by a company and used by thousands of people. The people who developed the system may have agreed on certain rules, but what about the users whose interests are affected by those rules?

What about people who are affected by the system but have no opportunity to participate in the decisions?

This raises questions about consent and representation.

**Strength:** It explains why rules bind people through consent and mutual protection.

**Test:** Would rational people agree to this rule?

**Limitation:** It raises questions about who is included in the agreement.

### Comparing the six theories

This is a very important comparison to understand for examinations.

| Theory | Main basis of right action | Question to ask |
|---|---|---|
| Relativism | Cultural acceptance | What does society accept? |
| Divine command | God's commands | What has God commanded or forbidden? |
| Virtue ethics | Good character | What would a person of good character do? |
| Kantianism | Universal moral rules | Could everyone follow this rule? |
| Utilitarianism | Overall consequences | Which action produces the greatest good? |
| Social contract | Agreement for mutual benefit | Would rational people agree to this rule? |

Notice that the theories examine different aspects of a decision.

- Relativism considers culture.
- Divine command considers religious authority.
- Virtue ethics considers character.
- Kantianism considers duties and universal rules.
- Utilitarianism considers consequences.
- Social contract theory considers agreement and mutual protection.

None of these theories should be reduced to simply saying, "This action is right" or "This action is wrong" without explaining the reasoning behind the judgement.

> **Pause and think.** You discover that a colleague has made a mistake in a project. Reporting the mistake may embarrass the colleague, but hiding it could affect the users of the final application. How might three ethical theories approach this situation?
>
> **Answer.** Utilitarianism would examine which action produces the least overall harm for everyone affected. Kantianism would ask whether concealing the mistake follows a rule that everyone could reasonably accept. Virtue ethics would ask what an honest and responsible professional would do. The theories examine different aspects of the same situation and may emphasise different reasons for reporting the mistake.

## Gyekye, community and individual rights

The six theories provide different ways of examining morality. However, there is another important question, particularly when we consider African society and the relationship between individuals and their communities.

Should the interests of the community always come before the rights of an individual? Or should individuals be free to make decisions without considering the wider community?

Kwame Gyekye's philosophical position helps us examine this relationship.

### Moderate communitarianism

**Moderate communitarianism** is a philosophical position associated with Kwame Gyekye. It recognises the importance of community and shared well-being while also recognising the inherent rights and dignity of individuals.

To understand this position, we first need to understand two ideas.

The **common good** refers to what benefits the community as a whole.

**Inherent dignity** refers to the worth that every person possesses simply by being human.

Gyekye's position recognises that people depend on their communities. Our relationships, upbringing and social environment influence how we live.

However, being part of a community does not mean that an individual loses their identity or personal rights.

You remain a complete person even when you belong to a family, religious group, university or society.

### The relationship between the individual and the community

Consider a university environment.

Students belong to a larger community. They are expected to follow certain rules, respect other students and contribute to the general welfare of the institution.

These expectations help the university function properly.

However, students do not lose their individual worth simply because they belong to that community.

A student should not be treated as less valuable because they come from a different background, have a different belief or have not achieved the same academic results as someone else.

This is where the idea of inherent dignity becomes important.

According to Gyekye's position, moral equality rests on our common humanity, not on our achievements.

In other words, a person's basic worth is not determined by their wealth, academic performance, social status or usefulness to the community.

### How does Gyekye challenge relativism?

Remember that relativism locates right action in what a society's culture accepts.

Now imagine that an entire community accepts a practice that unfairly treats a particular group of people.

A strict relativist approach may find it difficult to challenge the practice because it is culturally accepted.

Gyekye's moderate communitarianism gives us another way to examine the situation.

We can recognise the importance of cultural values while still asking whether the practice respects individual rights and human dignity.

This is a very important distinction.

The fact that a community accepts something does not automatically settle the question of whether it is right.

We must also consider whether the practice respects the people affected by it.

### Applying the idea to the workplace

Imagine that you work in a company with colleagues from different cultural and religious backgrounds.

You may disagree with another employee's personal choices. However, that disagreement does not automatically justify denying the person their dignity or treating them unfairly.

Gyekye's approach encourages us to consider both sides:

- The organisation and community have legitimate shared interests.
- Individual members retain their rights and inherent dignity.

The goal is not to destroy community values or ignore individual freedom. It is to recognise that both matter.

> **Pause and think.** A university community accepts a tradition that disadvantages a particular group of students. Some members argue that the tradition should remain because it has always been practised. How would Gyekye's position help examine the situation?
>
> **Answer.** We should recognise that traditions and shared community values matter, but they should not be treated as automatically correct. We must also consider the rights and dignity of the affected students. Their worth does not depend on whether the majority approves of them. The practice should therefore be examined in light of both the common good and individual rights.

> **Key idea.** Gyekye's moderate communitarianism balances the interests of the community with the inherent rights and dignity of individuals.

## Applying ethical theories to computing problems

Understanding ethical theories is useful, but knowing their definitions is not enough. As Computer Science students, we must be able to apply them when faced with real situations.

A theory gives us a way of examining a problem. It is not simply a formula that automatically produces the correct answer.

The session provides a four-step method for applying ethical theories to practical situations.

### The four-step method

**Step 1: Identify the facts**

Begin by understanding exactly what has happened.

Ask:

- Who is involved?
- Who will be affected?
- What is at stake?
- What possible consequences could follow?

Do not rush to make a judgement before understanding the situation.

**Step 2: Apply each theory's test**

Examine the situation using the questions associated with the relevant ethical theories.

For example:

- **Relativism:** What does the community accept?
- **Divine command:** What does God command?
- **Virtue ethics:** What would a person of good character do?
- **Kantianism:** Could everyone follow this rule?
- **Utilitarianism:** Which option produces the greatest overall good?
- **Social contract:** Would rational people agree to this rule?

You do not need to force every theory into every discussion. Apply the theories that are relevant to the problem.

**Step 3: Note divergence**

**Divergence** refers to the point at which different ethical theories give different answers to the same problem.

This step is important because ethical theories do not always agree.

One theory may recommend an action because of its consequences, while another may reject that action because it violates a moral duty.

You should explain why the theories disagree.

**Step 4: Choose and justify your position**

After examining the different approaches, choose the position you consider most suitable.

However, do not simply announce your preferred answer.

Explain why your chosen theory or position fits the facts and context of the situation.

### Example: A security flaw in a banking application

Let's work through the example carefully.

A software engineer discovers a security flaw in a banking application used by thousands of customers.

She has two possible approaches:

- Report the flaw privately to the organisation.
- Disclose the problem publicly so that users become aware of the danger.

However, both options have potential problems.

Reporting privately may delay the solution because the organisation may take time to fix the problem.

Going public may warn customers, but it could also alert attackers who might exploit the weakness.

What should the engineer do?

### Step 1: Identify the facts

First, let's establish what we know.

- A security vulnerability exists in a banking application.
- Thousands of customers use the application.
- Reporting privately may delay the repair.
- Public disclosure could warn users.
- Public disclosure could also alert attackers.

Who is affected?

- The software engineer.
- The bank.
- The bank's customers.
- People who may attempt to exploit the vulnerability.

What is at stake?

The security of customers' information and financial activities, the organisation's responsibility and the possibility of further harm.

### Step 2: Apply the theories

We will examine the situation using utilitarianism, Kantianism and virtue ethics.

**A. Utilitarianism**

Remember that utilitarianism focuses on consequences.

The engineer should consider which approach produces the greatest overall benefit and minimises harm.

If reporting privately gives the organisation a reasonable opportunity to fix the flaw without exposing users to additional danger, private reporting may be preferable.

Public disclosure should be considered only if it is necessary to minimise total harm.

The recommendation is therefore:

Report privately first, and go public only if doing so minimises overall harm.

The important point is that the decision is based on consequences.

**B. Kantianism**

Kantianism focuses on moral duties and universal rules.

The engineer should ask whether concealing the security flaw is consistent with a rule that could apply to everyone.

If every engineer concealed serious security weaknesses to avoid difficulties, users would have little reason to trust the systems they depend on.

Kantianism therefore emphasises honesty and full reporting.

The recommendation is:

Report the flaw honestly and in full. Do not conceal the problem.

Notice the difference. The emphasis is on honesty and duty, even when the consequences are uncertain.

**C. Virtue ethics**

Virtue ethics focuses on character.

The engineer should ask:

What would an honest and courageous professional do?

A responsible professional should not hide a serious security problem simply because reporting it may be uncomfortable.

The recommendation is:

Act as an honest and courageous professional would.

The theory judges the character demonstrated by the engineer rather than simply testing a rule or calculating consequences.

### Step 3: Note the divergence

Now compare the three approaches.

| Theory | Recommended action | Main reason |
|---|---|---|
| Utilitarianism | Report privately; disclose publicly only if it minimises total harm. | Consequences and total harm. |
| Kantianism | Report honestly and in full; never conceal the flaw. | Moral duty and honesty. |
| Virtue ethics | Act as an honest, courageous professional would. | Good character. |

Where do they disagree?

Utilitarianism makes the decision depend on which approach produces the best consequences.

Kantianism emphasises honesty and duty even when the outcome is uncertain.

Virtue ethics focuses on the qualities of the person making the decision.

All three theories are concerned with responsible behaviour, but they approach the decision differently.

### Step 4: Choose and justify

Suppose you choose private reporting as your initial approach.

You could justify this by explaining that the organisation should have an opportunity to address the vulnerability without unnecessarily alerting potential attackers.

However, you must also recognise that the organisation's failure to respond could expose customers to continued harm.

Your position should therefore explain how you balance confidentiality, honesty and public safety.

The important lesson is that you must defend your decision using clear ethical reasoning.

You are not expected to answer every ethical problem with a simple yes or no.

You should be able to explain the facts, examine the competing positions and justify your final judgement.

> **Picture it.** Think of the six ethical theories as six different lenses through which you examine the same photograph. The photograph has not changed, but each lens brings a different aspect into focus. One highlights culture, another religious authority, another character, and others focus on rules, consequences or agreement. Using different lenses helps you understand a problem more completely.

### Applying the method to other computing issues

The same four-step method can be used to examine many issues in computing.

Some examples include:

- **Black-hat hacking:** Unauthorised or malicious use of hacking techniques.
- **Human tracking systems:** The use of technologies such as CCTV to monitor people's activities.
- **Virus and antivirus development:** Questions about the development and use of software that can damage or protect computer systems.
- **Denial-of-service attacks:** Attacks that interfere with the availability of computer services.
- **Social media:** Questions involving platforms such as Facebook, WhatsApp and Instagram.
- **Network interception:** The interception of information travelling across a network.
- **Database modification and fabrication:** Changing existing information or creating false information in a database.
- **Sex-doll technology:** Ethical questions surrounding the development and use of such technologies.

When examining these topics, identify the positions for and against.

Then consider the moral questions involved. What is considered right or wrong? Are the arguments based on religion, culture, human dignity, personal belief or philosophical reasoning?

Do not assume that identifying an ethical issue automatically settles the debate. Your responsibility is to examine the arguments and explain your judgement.

### Classifying statements: moral, ethical, legal or professional?

Another skill you should develop is the ability to recognise the source of an obligation.

Consider these four statements.

**1. "Lying is wrong."**

This is a moral statement because it expresses a judgement about an action as right or wrong.

**2. "Defence attorneys must defend an accused client to the best of their ability."**

This is an ethical obligation in the example provided for the legal profession. It concerns a standard governing the conduct of members of a group.

**3. "Unauthorised access to a computer system is a punishable offence."**

This is a legal statement because it describes an offence backed by formal legal punishment.

**4. "Members must hold public safety paramount in their work."**

This is a professional obligation when it is stated as a requirement in a professional code.

Notice that the wording alone is not always enough. You must understand where the requirement comes from.

For example, an organisation may have an ethical code that also forms part of its professional requirements. The important thing is to identify the source and context of the obligation.

### What to take home

As you continue your studies in Computer Science, you will encounter situations where your technical knowledge alone cannot tell you what to do. You will have to consider other people's rights, your professional responsibilities, organisational policies and the law.

Remember that personal morals are not automatically the same as professional ethics. Learn to examine situations using different philosophical theories, understand why those theories sometimes disagree, and justify your decisions with sound reasoning.

Ethical thinking is not about rushing to label everything as right or wrong. It is about understanding the situation, considering the people affected and making a reasoned judgement.
`

export const session1Gpt: Session = {
  title: "Morals, ethics, policies and laws (ChatGPT version)",
  markdown,
  key_takeaways: [
    "Morals are personal beliefs about right and wrong, while ethics examines morality and provides shared principles for guiding behaviour.",
    "Professional conduct governs members of a profession, law establishes enforceable rules, and policy communicates what an organisation intends to do or prohibit.",
    "A policy should not be treated as enforceable merely because it has been written; it must be available, understandable, understood, acknowledged and applied equally.",
    "Gyekye's moderate communitarianism balances the interests of the community with the inherent rights and dignity of individuals.",
  ],
  action_items: [],
  quizzes: quizzesFromJson("eth-gpt-s1", quizFile),
  verify: [
    { kind: "check_fact", where: "Whole topic", note: "ChatGPT's version, kept for comparison with Claude's. Not yet checked against the transcript; ChatGPT's own review list wasn't included in the paste." },
    { kind: "check_fact", where: "Applying the method to other computing issues", note: "Includes the group-task debate topics, one of which Claude's version leaves out as sensitive. Decide before publishing." },
  ],
}
