import { question, quiz } from "../build"
import type { Session } from "./types"

// Session 7 slides: "Privacy and data protection law".
const markdown = String.raw`## Privacy in the Constitution

Up to now we've talked about what you *should* do. Today we look at what the law says you *must* do with personal data in Ghana. We start at the top: the Constitution.

**Article 18(2)** protects the privacy of the **home, property, correspondence and communication** (slide 3). Interference is lawful only where it is **authorised by law** and **necessary** for a listed purpose.

> **Watch out.** Article 18(2) is **not** a general right to data privacy. The detailed rules about personal data come from statute, mainly the **Data Protection Act, 2012 (Act 843)**. Courts and the Commission read Act 843 against the constitutional protection.

### How Act 843 is laid out

You don't need to memorise every section, but you should know where things live (slide 4):

| Sections | What they cover |
|---|---|
| **1 to 4** | The Data Protection Commission: its establishment, objects and functions |
| **17 to 26** | The eight data protection principles |
| **28 to 31** | Security measures, processors and notification of security compromises |
| **32 to 44** | Rights of data subjects, including access, correction and compensation |
| **45 and 46** | Territorial application and the Data Protection Register |

## The eight principles

Here are Act 843's eight principles, each with a question you can ask of any system (slide 5):

| No. | Principle | Question to ask |
|---|---|---|
| 1 | **Accountability** | Who answers for the processing, and can they show compliance? |
| 2 | **Lawfulness of processing** | What lawful ground supports this use of the data? |
| 3 | **Specification of purpose** | Is the purpose stated clearly before collection? |
| 4 | **Compatibility of further processing** | Is any new use consistent with the original purpose? |
| 5 | **Quality of information** | Is the data accurate, complete and kept up to date? |
| 6 | **Openness** | Do people know what is held and why? |
| 7 | **Data security safeguards** | Are the data protected against loss and misuse? |
| 8 | **Data subject participation** | Can people see, correct and challenge their data? |

### Where systems usually go wrong

The slides give four everyday failures (slide 6):

- Collecting phone numbers "**just in case**", with no stated use, breaches **specification of purpose**.
- Reusing appointment data for **marketing** breaches **compatibility of further processing**.
- Keeping records **years after** the purpose ends breaches **quality** and retention expectations.
- A **shared password** on a records system breaches **security safeguards**, whoever is at fault.

> **Pause and think.** A clinic collects patients' phone numbers to send appointment reminders. Later, it wants to use the same list to advertise its pharmacy (slide 19). Which principle is breached, and how would you fix it?
>
> **Answer.** The main breach is **compatibility of further processing**: the numbers were collected for reminders, and advertising is a new use that isn't consistent with that purpose. It also strains **specification of purpose**, because patients were told one purpose and the clinic is now inventing another. A fix is to keep the reminder list for reminders only and, if the clinic wants to market, ask patients separately and clearly whether they agree. That way each use has its own stated purpose and lawful ground.

## Rights, security and reach

### Rights of data subjects

The person whose data is processed, the **data subject**, has rights under sections 32 to 44 (slide 7):

| Right | Act 843 | What it lets the person do |
|---|---|---|
| **Access** | Sections 32 and 35 | Ask what is held about them |
| **Correction** | Sections 33 and 44 | Have inaccurate data corrected, blocked or erased |
| **Prevent processing** | Section 39 | Object to processing that causes them harm |
| **Automated decisions** | Section 41 | Challenge decisions made only by automated means |
| **Compensation** | Section 43 | Seek redress for a failure to comply |

### Security and breach notification

- **Section 28:** the **controller** must put security measures in place for personal data.
- **Section 30:** a **processor** acting for the controller must also comply with those measures.
- **Section 31:** a **security compromise** must be notified. The slides say to read the section itself for who must be told and when (slide 8).

> **Key idea.** A breach that isn't reported is **itself** a compliance failure, separate from the breach.

### Territorial scope

When does Act 843 apply? (slide 9)

- **Section 45(1):** to controllers **established in Ghana**, or using **equipment in Ghana**, or processing data that **originates from Ghana**.
- **Section 18(2):** processing of **foreign data subjects'** data sent to Ghana must also meet the law of their home jurisdiction.
- **Section 45(4):** data that only **transits** Ghana is outside the Act.

### The Data Protection Commission

**Section 1** establishes the **Data Protection Commission**. Under **section 3** it implements and monitors compliance, investigates and determines complaints, and keeps the **Data Protection Register** of data controllers (section 46) (slide 10).

> **Pause and think.** A Kenyan company's customer data is processed in Accra (slide 19). Which provisions of Act 843 are relevant, and why?
>
> **Answer.** Start with **section 45(1)**: the processing uses equipment in Ghana, so Act 843 applies to it. Then **section 18(2)**: the customers are foreign data subjects whose data has been sent to Ghana, so the processing must also meet the law of their home jurisdiction, Kenya. Contrast this with **section 45(4)**: if the data had only passed through Ghana on its way somewhere else, it would be transit data and outside the Act. Here it's actually being processed in Accra, so it's not just transit.

## Comparing frameworks, and doing a DPIA

Ghana's law sits beside three others: the EU's **GDPR**, the **ECOWAS** Supplementary Act and the **AU Malabo** Convention (slides 11 and 12).

| Topic | Act 843 (Ghana) | GDPR (EU) | ECOWAS 2010 | AU Malabo 2014 |
|---|---|---|---|---|
| Principles | Sections 17–26; eight principles | Article 5; seven principles | Articles 23–30 | Principles listed; article not checked |
| Subject rights | Sections 32–44 | Articles 12–22 | Articles 38–41 | Rights listed; article not checked |
| Breach notice | Section 31 | Article 33 (72 hours) | Not checked | Not checked |
| Cross-border | Section 18(2) and section 45 set scope; no separate transfer section found | Chapter V, Articles 44–49 | Not checked | Not checked |
| Regulator | Data Protection Commission (sections 1 and 3) | National supervisory authorities (Article 51) | Not checked | Not checked |
| Adopted | Enacted 2012 | Adopted 2016; applies from 25 May 2018 | 16 February 2010 | 27 June 2014; in force 2023 |

The "not checked" cells are copied from the slides as they are. Don't fill them in from memory for an exam.

### What a DPIA is for

A **data protection impact assessment (DPIA)** records what data is used, why, and what could go wrong for the people concerned (slide 15). It shows whether the same purpose could be met with **less data**, and it names **controls** and an **owner** who accepts any remaining risk.

### Example: a DPIA for clinic reminders

| DPIA step | What to record | Clinic example |
|---|---|---|
| **1. Describe the processing** | Data, purpose, people involved | Phone number, name, appointment time |
| **2. Necessity and proportionality** | Can the purpose be met with less data? | Drop the visit reason from reminders |
| **3. Risks to individuals** | Harm if data is exposed or misused | A clinic visit revealed to others |
| **4. Measures** | Controls that reduce each risk | Access list; encryption; deletion after the visit |
| **5. Sign-off and review** | Owner, residual risk, review date | Clinic owner signs; review in 12 months |

(slide 16)
`

export const session7: Session = {
  title: "Privacy and data protection law",
  markdown,
  key_takeaways: [
    "**Article 18(2)** protects home, property, correspondence and communication; detailed data rules come from **Act 843**.",
    "Act 843 has **eight principles** (ss 17–26), **rights** (ss 32–44) and **breach notification** (s 31).",
    "Scope: **s 45(1)** for Ghana-based processing; **s 18(2)** for foreign data subjects; **s 45(4)** excludes transit data.",
    "A **DPIA** records the data, risks, controls and an owner, and asks if less data would do.",
  ],
  action_items: [
    { id: "eth-a7-1", type: "other", text: "Read **Article 18** of the 1992 Constitution and the **Data Protection Act, 2012 (Act 843)**.", item_order: 1 },
    { id: "eth-a7-2", type: "exam_hint", text: "Read **section 31** of Act 843 yourself for who must be told about a breach, and when. The slides leave it to you.", item_order: 2 },
  ],
  quizzes: [
    quiz("eth-s7-mini", "mini", [
      question(1, "A student argues: \"Article 18(2) gives Ghanaians a full right to data privacy, so we don't need Act 843.\" What is wrong with this?", "A", [
        ["It isn't a general data right; Act 843 has the detail", "Correct. It protects home, property, correspondence and communication; statute fills in the data rules."],
        ["Article 18(2) does not mention privacy at all", "This overcorrects. It does protect privacy, just not as a general data right."],
        ["Act 843 has replaced that part of the Constitution", "Statutes don't replace the Constitution; Act 843 is read against it."],
        ["Article 18(2) only protects companies, not people", "Nothing in the slides limits it this way."],
      ], "C"),
      question(2, "Where in Act 843 would you look for the eight data protection principles?", "A", [
        ["Sections 17 to 26", "Correct. That's where the slides place the eight principles."],
        ["Sections 1 to 4", "These set up the Data Protection Commission."],
        ["Sections 32 to 44", "These are the rights of data subjects."],
        ["Sections 45 and 46", "These cover territorial scope and the Register."],
      ], "A"),
      question(3, "A hostel collects students' parents' phone numbers \"in case we need them some day\", with no stated use. Which principle does this breach first?", "A", [
        ["Specification of purpose", "Correct. Collecting \"just in case\", with no stated use, is the slides' own example of this breach."],
        ["Data subject participation", "This is about people seeing and correcting their data, not why it was collected."],
        ["Compatibility of further processing", "This applies when data is reused for a new purpose. Here there's no purpose at all yet."],
        ["Quality of information", "This is about accuracy and keeping data up to date."],
      ], "B"),
      question(4, "Five staff share one password to log into a patient records system. Which principle is breached?", "A", [
        ["Data security safeguards", "Correct. A shared password breaches security safeguards, whoever is at fault."],
        ["Quality of information", "This is about data being accurate and up to date, not about how it is protected."],
        ["Lawfulness of processing", "This is about the lawful ground for using the data."],
        ["Accountability", "This is close, since someone must answer for it, but the slides name security safeguards for this failure."],
      ], "D"),
      question(5, "A university keeps applicants' records for ten years after the admission cycle ends, for no reason. Which principle do the slides link this to?", "A", [
        ["Quality of information and retention", "Correct. Keeping records years after the purpose ends breaches quality and retention expectations."],
        ["Specification of purpose", "The purpose was stated; the problem is keeping data after it ended."],
        ["Data security safeguards", "Nothing suggests the data is unprotected; it's kept too long."],
        ["Compatibility of further processing", "The data isn't being reused for a new purpose; it's just kept."],
      ], "A"),
    ], { afterPart: 2 }),
    quiz("eth-s7-check", "checkpoint", [
      question(1, "A bank rejects a loan application using only an automated scoring system, with no person involved. Which Act 843 right lets the applicant challenge this?", "A", [
        ["Section 41: automated decisions", "Correct. It lets a person challenge decisions made only by automated means."],
        ["Section 39: prevent processing", "This is about objecting to processing that causes harm, not specifically automated decisions."],
        ["Sections 32 and 35: access", "These let her see what's held, but not challenge the automated decision itself."],
        ["Section 43: compensation", "This is for redress after a failure to comply."],
      ], "B"),
      question(2, "Data from Nigeria passes through a server in Ghana on its way to Europe and is never processed there. Is Act 843 engaged?", "A", [
        ["No: section 45(4) puts transit data outside the Act", "Correct. Data that only transits Ghana is outside the Act."],
        ["Yes: section 45(1) covers any equipment in Ghana", "This ignores the transit exception in section 45(4)."],
        ["Yes: section 18(2) covers all foreign data", "Section 18(2) covers foreign data sent to Ghana for processing, not data passing through."],
        ["Only if the data subjects are Ghanaian", "The slides don't make nationality the test here; transit is."],
      ], "A"),
      question(3, "In the clinic DPIA, the team decides reminders don't need the visit reason. Which DPIA step is this?", "A", [
        ["Necessity and proportionality", "Correct. It asks whether the purpose could be met with less data."],
        ["Describe the processing", "This step lists the data and purpose; it doesn't cut anything."],
        ["Adding measures and controls", "This step adds controls like encryption; dropping data happens earlier."],
        ["Sign-off and review", "This step is the owner accepting the remaining risk."],
      ], "C"),
    ]),
  ],
  verify: [
    { kind: "check_fact", where: "Whole topic", note: "Written from the Session 7 slides only, with no transcript. Section numbers are copied from the slides and were not checked against the Act itself." },
    { kind: "check_fact", where: "Part 4 (comparison table)", note: "The slides mark many ECOWAS and Malabo cells \"not checked\". They were kept as \"not checked\" and not filled in." },
    { kind: "check_fact", where: "Part 2 (clinic case)", note: "The slides refer to a clinic case (reminders, visit reason, pharmacy promotion) but don't state it in full. The notes describe it from the activity and practice questions." },
    { kind: "check_fact", where: "Part 3 (territorial scope)", note: "Slide 9 still has an image placeholder where the territorial-scope map should be." },
  ],
}
