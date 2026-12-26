import { question, quiz } from "../build"
import type { Session } from "./types"

// Session 8 slides: "Computer misuse and cybersecurity law".
const markdown = String.raw`## Civil and criminal consequences

Last session was about what you must do with personal data. This one is about what happens when someone misuses a computer system, and which law answers. First, though, you need to tell two kinds of law apart (slide 3).

| Feature | Civil law | Criminal law |
|---|---|---|
| **Who starts the action** | The aggrieved person | The State |
| **Purpose** | Compensation and deterrence | Punishment, deterrence, rehabilitation, peace |
| **Standard of proof** | Balance of probabilities | Beyond reasonable doubt |
| **Outcome** | Liable or not liable | Guilty or not guilty |
| **Principal sanction** | Damages and equitable remedies | Imprisonment and fines |

> **Picture it.** "Balance of probabilities" is like a scale that only has to tip a little: more likely than not. "Beyond reasonable doubt" is like a scale that has to slam all the way down. That's why the same act can lose a civil case and still not lead to a criminal conviction.

### Areas of law for ICT officers

The slides list five areas of law an ICT officer runs into (slide 4): **contract** (who owns what was built, and on what terms), **intellectual property** (who may copy, license or reuse the work), **data protection** (Act 843, from Session 7), **computer misuse** (Act 1038, Act 29 and Act 772) and **computer evidence** (which logs and data a court will accept).

## The Ghanaian provisions, cited correctly

### Cybersecurity Act, 2020 (Act 1038)

| Section | Heading | Use for ICT officers |
|---|---|---|
| **35** | Designation of critical information infrastructure | Decides which systems carry CII duties |
| **39(1)** | Incident reporting (as cited by the CSA directive) | Report incidents to **CERT-GH within 24 hours** |
| **66** | Sexual extortion | **Not** a hacking offence |
| **67** | Non-consensual sharing of intimate images | Core provision for intimate deepfakes |
| **68** | Threat to distribute a prohibited intimate image | Threats used to extort images |
| **94** | **Unlawful access** | The core computer misuse offence |
| **95** | General penalty | Check before teaching any penalty |

(slide 5)

### Citation corrections

This slide is worth slowing down for, because some earlier materials cited these Acts wrongly (slide 6):

- **Wrong:** "Cybersecurity Act s.66 criminalises hacking." **Checked:** s.66 is headed *Sexual extortion*. **Use instead:** s.94, unlawful access.
- **Wrong:** "s.35 sets security measures." **Checked:** s.35 is headed *Designation of CII*. Use it for CII status only.
- **Wrong:** "Electronic Transactions Act s.107 punishes surveillance or fraud." **Checked:** s.107 is headed *Stealing*. Use it for stealing applied to electronic conduct.
- **Wrong:** "Data Protection Act s.31 criminalises unauthorised access." **Checked:** s.31 is *Notification of security compromises*, a breach-notice duty.
- **Penalty amounts** on course slides are **not verified**. Don't teach them until they're checked.

> **Watch out.** If an exam question asks which section covers hacking, the answer is **section 94 (unlawful access)** of Act 1038, not section 66.

### Stealing and damage: Act 772 and Act 29

- **Act 772, s.107 (Stealing)** applies **Act 29, s.124 (stealing)** to electronic conduct.
- **Act 29, s.124** covers taking property, **including electronic value**.
- **Act 29, s.172 (Causing unlawful damage)** covers damage to systems or property.

So an electronic taking is treated like a physical one (slide 7).

### The Budapest Convention

The **Budapest Convention on Cybercrime** is a Council of Europe treaty opened for signature in **2001** (CETS No. 185). According to the Council of Europe, Ghana acceded to and ratified it in **2019** (slide 8). It asks states to criminalise illegal access, interception, and data and system interference, and it provides for cooperation between states when offences cross borders. Ghana has also signed the Second Additional Protocol; the slides say the date is still to be confirmed.

> **Pause and think.** Someone threatens to post a colleague's private images unless they're paid (slide 18). Why isn't it enough to cite section 66 alone?
>
> **Answer.** Section 66 is headed sexual extortion, so it's certainly relevant to a demand made using intimate images. But the act described is specifically a **threat to distribute** a prohibited intimate image, which is what **section 68** covers, so that's the most directly relevant provision. If the images were actually shared, **section 67** on non-consensual sharing would apply as well. The wider lesson from the citation slide is to cite the section whose heading matches the act, rather than one section for everything.

## Misuse, disclosure and incidents

### Core concepts

- **Unauthorised access:** entering a system, program or data **without permission**.
- **Unauthorised modification:** editing or deleting data or programs without permission.
- A crime can be committed in **one country** while the offender is in **another**. Modern law can make it irrelevant where the offender stood, if responsibility can be proved (slide 9).

### Vulnerability disclosure

| Term | Meaning |
|---|---|
| **Finder** | The person who discovers the flaw |
| **Vendor or owner** | The organisation responsible for the system |
| **Coordinated disclosure** | Reporting privately, then publishing once a fix exists |
| **CII vulnerability rule** | Audit findings reported **within 72 hours** (CSA directive, s.5.3(d)) |

(slide 10)

### The incident reporting pathway

The **clock starts** when the owner **becomes aware** of the incident. Report to the **sectoral CERT**, or to **CERT-GH** where there's no sectoral CERT. And keep a **dated record** of every step (slide 11).

> **Key idea.** Two different clocks: a CII **incident** goes to CERT-GH within **24 hours**; a CII **audit finding** (a vulnerability) is reported within **72 hours** under the CSA directive.

## The consequence matrix

One act can bring **criminal**, **civil** and **regulatory** consequences all at once (slide 12):

| Act | Criminal | Civil | Regulatory |
|---|---|---|---|
| **Unlawful access** to a system or account | Act 1038 s.94 | Claim for loss by the affected person | CII owners report incidents in 24 hours |
| **Damage or disruption** of systems | Act 29 s.172 | Claim for compensation | CII designation under s.35 if critical |
| **Taking data, money or electronic value** | Act 29 s.124 via Act 772 s.107 | Claim for return or compensation | Breach notice (Act 843 s.31) if personal data |
| **Sharing intimate images** or deepfakes without consent | Act 1038 s.67 and s.68 | Claim for damages | DPC complaint if personal data is processed |

> **Try it yourself.** An employee copies client files to a personal drive, then deletes that day's audit logs (slide 13). Which rows of the matrix apply?
>
> **Answer.** Copying without authority is **unlawful access** (Act 1038 s.94), with a civil claim for loss. Taking the client data is the **taking** row (Act 29 s.124 via Act 772 s.107), and because it's personal data, a **breach notice** under Act 843 s.31 may be needed. Deleting the logs is **damage** to the system's records (Act 29 s.172), with a claim for compensation. The image row doesn't apply unless images were involved.

### Lawful, unlawful, or it depends?

Use the matrix's idea of **authority** to sort acts (slide 14). Patching a server you're authorised to run is **lawful**. Opening a colleague's mailbox without authority is **unlawful**. Reporting a flaw through a **published policy** is lawful, and reporting a CII incident within 24 hours is what the rules require. Testing a third party's site **without permission** is unlawful access, even if you mean well.

### A disclosure policy

An organisation can make good-faith reporting safer by publishing a **vulnerability disclosure policy** (slide 15). It states its **scope**, a named security **contact** with an encrypted channel, **timelines** (for example "acknowledge within three working days"), **limits** on what testers may do ("do not access personal data beyond what proves the flaw"), **recognition** for the finder, and a **review** date.

> **Additional explanation.** The slides include a **safe harbour** clause, "good-faith reports will not be referred for prosecution", but mark it **to be checked**. The model essay on slide 20 argues the checked provisions don't give a clear safe harbour in Ghana, which is why a published policy matters so much.
>
> *Source: not checked.*

> **Pause and think.** A developer tests a bank's login page without permission and finds a real flaw (slide 18). Which section applies, and what should they have done instead?
>
> **Answer.** **Section 94** of Act 1038, unlawful access, applies, because they entered the system without permission. The model essay makes the key point: s.94 applies whether or not the flaw is later reported, so good intentions don't make the testing lawful. What they should have done is look for the bank's **published disclosure policy** and test or report only within its scope, which shows authority and good faith. If there's no policy, they shouldn't test at all, and should report anything they noticed through the bank's security contact.
`

export const session8: Session = {
  title: "Computer misuse and cybersecurity law",
  markdown,
  key_takeaways: [
    "**Civil:** started by the person, balance of probabilities, damages. **Criminal:** started by the State, beyond reasonable doubt, prison or fines.",
    "Hacking is **Act 1038 s.94** (unlawful access), **not s.66**. Stealing: Act 29 s.124 via Act 772 s.107.",
    "CII incidents go to **CERT-GH within 24 hours**; CII audit findings within **72 hours**.",
    "One act can carry **criminal, civil and regulatory** consequences: use the matrix.",
  ],
  action_items: [
    { id: "eth-a8-1", type: "other", text: "Read the **Cybersecurity Act, 2020 (Act 1038)** sections 35, 39, 66–68 and 94.", item_order: 1 },
    { id: "eth-a8-2", type: "exam_hint", text: "Learn the **citation corrections** on slide 6. Don't quote penalty amounts: the slides say they are not verified.", item_order: 2 },
  ],
  quizzes: [
    quiz("eth-s8-mini", "mini", [
      question(1, "A company sues a former employee for the cost of a data leak she caused. Which standard of proof applies?", "A", [
        ["Balance of probabilities", "Correct. It's a civil action started by the aggrieved party, so the standard is balance of probabilities."],
        ["Beyond reasonable doubt", "This is the criminal standard. Here the company, not the State, starts the action."],
        ["Certainty beyond all doubt", "No standard in the slides asks for this."],
        ["The State decides the standard case by case", "The slides give fixed standards for civil and criminal law."],
      ], "D"),
      question(2, "A classmate writes in an essay: \"Section 66 of the Cybersecurity Act criminalises hacking.\" What should the citation be?", "A", [
        ["Section 94, unlawful access", "Correct. Section 66 is headed sexual extortion; unlawful access is section 94."],
        ["Section 35, designation of CII", "This is for CII status only, not hacking."],
        ["Section 31 of Act 843", "This is a breach-notice duty, not an offence."],
        ["Section 107 of Act 772", "This is stealing applied to electronic conduct, not access."],
      ], "A"),
      question(3, "Someone transfers money out of an employer's mobile-money wallet without permission. Which provision covers the taking?", "A", [
        ["Act 29 s.124 via Act 772 s.107", "Correct. Stealing covers electronic value, and Act 772 s.107 applies it to electronic conduct."],
        ["Act 29 s.172 (causing unlawful damage)", "This covers damage to systems or property, not taking value."],
        ["Act 1038 s.35 (designation of CII)", "This decides which systems are critical; it isn't an offence."],
        ["Act 1038 s.66 (sexual extortion)", "This is unrelated to taking money from a wallet."],
      ], "B"),
      question(4, "Ghana acceded to the Budapest Convention in 2019. What does the Convention mainly ask states to do?", "A", [
        ["Criminalise misuse and cooperate across borders", "Correct. That's how slide 8 summarises the treaty."],
        ["Set up a data protection commission", "This mixes the Convention up with Act 843's Commission."],
        ["Report every incident within 24 hours", "This is Ghana's CII rule under Act 1038, not the Convention."],
        ["Publish vulnerability disclosure policies", "The slides don't attribute this to the Convention."],
      ], "C"),
      question(5, "What do the slides say about teaching penalty amounts from course materials?", "A", [
        ["They're unverified; check before teaching", "Correct. Slide 6 lists penalty amounts as not verified, and s.95 says to check before teaching any penalty."],
        ["They are fixed by section 66", "Section 66 is sexual extortion, not a penalty table."],
        ["They are set by the Budapest Convention", "The Convention doesn't set Ghana's penalties."],
        ["They should be memorised for the exam", "This is the opposite of the slides' advice."],
      ], "A"),
    ], { afterPart: 2 }),
    quiz("eth-s8-check", "checkpoint", [
      question(1, "A CII owner's audit finds an unpatched flaw on Monday morning. Under the CSA directive, when must the finding be reported?", "A", [
        ["Within 72 hours", "Correct. CII audit findings are reported within 72 hours under s.5.3(d) of the directive."],
        ["Within 24 hours", "This mixes up the two clocks. 24 hours is for incidents reported to CERT-GH."],
        ["Within 3 working days", "This sounds like a disclosure-policy acknowledgement time, not the CII rule."],
        ["Once it is exploited", "This misses that audit findings themselves must be reported."],
      ], "B"),
      question(2, "A finder reports a flaw privately to the vendor, and publishes details only after a fix is released. What is this called?", "A", [
        ["Coordinated disclosure", "Correct. Report privately, then publish once a fix exists."],
        ["Whistleblowing", "Whistleblowing is reporting wrongdoing when internal leaders don't act, from Sessions 2 and 6."],
        ["Unauthorised modification", "This means changing data or programs without permission."],
        ["Safe harbour", "This is legal protection for good-faith reporters, which the slides mark as unconfirmed."],
      ], "A"),
      question(3, "For one act, which matrix column would a Data Protection Commission complaint fall under?", "A", [
        ["Regulatory", "Correct. Complaints to the DPC and breach notices sit in the regulatory column."],
        ["Criminal", "This column lists offences prosecuted by the State, like s.94."],
        ["Civil", "This column lists claims by the affected person for loss or damages."],
        ["None: the DPC isn't in the matrix", "The image row lists a DPC complaint if personal data is processed."],
      ], "D"),
    ]),
  ],
  verify: [
    { kind: "check_fact", where: "Whole topic", note: "Written from the Session 8 slides only, with no transcript. All section numbers and headings are copied from slides 5–7 and were not checked against the Acts." },
    { kind: "check_fact", where: "Part 2 (Budapest Convention)", note: "The Second Additional Protocol date is marked \"to be confirmed\" on slide 8 and was left out." },
    { kind: "check_fact", where: "Part 4 (safe harbour)", note: "The safe-harbour clause is marked \"to be checked\" on slide 15. The notes put it in an Additional explanation box with \"Source: not checked\"." },
    { kind: "check_fact", where: "Part 4 (classify the acts)", note: "Slide 14 gives eight acts without answers. The notes classify four of them; \"licensed software beyond its licence\" and \"customer data to a partner\" were left for the lecturer." },
  ],
}
