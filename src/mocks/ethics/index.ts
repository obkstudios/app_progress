import type { FeedCourse, QuizWithQuestions } from "../../lib/topics"
import { minutesFor, question, quiz, type MockTopic } from "../build"
import { session1 } from "./session1"
import { session1Gpt } from "./session1-gpt"
import { session2 } from "./session2"
import { session3 } from "./session3"
import { session4 } from "./session4"
import { session5 } from "./session5"
import { session6 } from "./session6"
import { session7 } from "./session7"
import { session8 } from "./session8"

// Sample Ethics course, written from Dr. Osei's eight session slide decks.
// There was no recording or transcript for this course, so every topic is
// the slides turned into notes in a lecturer's voice. The "Pause and think"
// answers and worked cases were written for the notes and are listed in
// each session's `verify` list.
//
// In the real app each session would be its own recording. Here the eight
// sessions are kept as one "lecture" so that Next topic walks through them
// in order and the final quiz appears at the end of Session 8.

export const ethicsCourse: FeedCourse = {
  id: "mock-ethics",
  code: "CSM 265", // from the 2026/2027 first-semester registration slip
  name: "Ethical and Legal Implication of Computing",
  lecturer: "Dr. Eric Opoku Osei",
}

const lecture = {
  course_id: ethicsCourse.id,
  recording_id: "mock-ethics-slides",
  status: "published" as const,
  courses: { code: ethicsCourse.code, name: ethicsCourse.name },
  recordings: {
    lecturer_name: ethicsCourse.lecturer,
    textbook_reference: "Quinn, M. J. (2024). Ethics for the Information Age (9th ed.)",
    created_at: "2026-12-24T09:00:00Z",
  },
}

const sessions = [session1, session2, session3, session4, session5, session6, session7, session8]

// Session 1 is shown twice while Benniton compares the two writers: Claude's
// version (mock-ethics-1) and ChatGPT's (mock-ethics-1-gpt), right after it
// with the same topic number. Remove one when the comparison is done.
const topicList = [
  { id: "mock-ethics-1", order: 1, session: { ...session1, title: `${session1.title} (Claude version)` } },
  { id: "mock-ethics-1-gpt", order: 1, session: session1Gpt },
  ...sessions.slice(1).map((session, i) => ({ id: `mock-ethics-${i + 2}`, order: i + 2, session })),
]

export const ethicsTopics: MockTopic[] = topicList.map(({ id, order, session: s }) => ({
  ...lecture,
  id,
  title: s.title,
  section_order: order,
  estimated_read_minutes: minutesFor(s.markdown),
  key_takeaways: s.key_takeaways,
  content_markdown: s.markdown,
  action_items: s.action_items,
  quizzes: s.quizzes,
  verify: s.verify,
}))

// The final quiz on all eight sessions (output-spec section 4: 15 questions).
// `moveTo` spreads the correct letters so no letter is a safe guess.
export const ethicsFinal: QuizWithQuestions[] = [
  quiz("eth-final", "final", [
    question(1, "A company's new social-media policy is emailed to all staff, translated, explained in a short quiz, and signed by everyone, but managers are never disciplined for breaking it. Which enforcement criterion fails?", "A", [
      ["Uniform enforcement", "Correct. The first four criteria are met, but a policy must be applied equally, whatever someone's status."],
      ["Dissemination (distribution)", "This was met: the policy was emailed to everyone."],
      ["Comprehension (understanding)", "This was met: the quiz checks that staff understand it."],
      ["Compliance (agreement)", "This was met: everyone signed it."],
    ], "C"),
    question(2, "An engineer asks: \"Would every rational person agree to a rule that lets companies sell users' data without telling them?\" Which theory's test is this?", "A", [
      ["Social contract", "Correct. It asks whether rational people would agree to the rule for mutual benefit."],
      ["Kantianism", "This is close, but Kant's test asks if you could will the rule as universal law, not whether people would agree to it."],
      ["Utilitarianism", "This would ask which option produces the most well-being."],
      ["Relativism", "This would ask what the culture accepts."],
    ], "A"),
    question(3, "A navigation app automatically reroutes a user away from a road they chose, saying it's \"safer\". Which principle conflict does this show?", "A", [
      ["Autonomy vs beneficence", "Correct. It overrides the user's informed choice in order to protect them: paternalism."],
      ["Beneficence vs justice", "This would be a service that helps most people but leaves a minority without access."],
      ["Autonomy vs non-maleficence", "This would be a user insisting on something that could harm others."],
      ["Justice vs non-maleficence", "This isn't one of the conflicts we studied, and the case is about overriding a choice."],
    ], "D"),
    question(4, "Which ACM imperative is most directly at stake when an app keeps users' minute-by-minute location forever and shares it with an analytics firm?", "A", [
      ["1.6 Respect privacy", "Correct. Minute-by-minute location is highly personal, which is why the tracking case puts privacy most at risk."],
      ["1.5 Respect creative work", "This is about creative work and inventions, not location data."],
      ["2.7 Foster public awareness", "This is about public understanding, not collecting personal data."],
      ["3.7 Care for infrastructure", "A location app isn't necessarily part of society's infrastructure."],
    ], "B"),
    question(5, "An employee says: \"I only took the files because the system let me. It's the company's fault for not locking it.\" Which defence mechanism from Session 3 fits best?", "A", [
      ["Projection", "Correct. She blames the company for her own act."],
      ["Denial", "This would refuse that harm happened, which she doesn't claim."],
      ["Intellectualisation", "This would reduce people to abstractions."],
      ["Rationalisation", "This is close, but the statement mainly shifts blame onto others, which is projection."],
    ], "A"),
    question(6, "A team is led by a decisive, results-driven manager. Which step from \"Managing mixed-temperament teams\" addresses the risk that he favours results over process?", "A", [
      ["Pair him with a reviewer before deploying", "Correct. The choleric risk is skipping process under pressure; a reviewer puts the process back."],
      ["Give cautious members a formal role in risk reviews", "This helps, but it's aimed at using cautious people well, not checking a fast decision-maker."],
      ["Create a safe route for quieter members", "This is aimed at the quiet, conflict-avoiding risk."],
      ["Judge him by his temperament", "Temperament should never be used to judge a person."],
    ], "C"),
    question(7, "A payroll file can be edited by twelve people with no audit log. Adding an audit log that a manager reviews weekly works on which Routine Activity element?", "A", [
      ["The capable guardian", "Correct. A reviewed log is a real guardian: technology plus a person checking it."],
      ["The suitable target", "This would mean making the file less valuable or harder to change, like limiting editors."],
      ["The motivated offender", "This would mean dealing with the reason someone wants to misuse it."],
      ["Convergence in space", "Convergence is the meeting of all three; the log works on one of them."],
    ], "B"),
    question(8, "A contractor's data export takes ten minutes, logs are checked quarterly, and the data is worth a lot. Which single control does Rational Choice Theory suggest for the risk factor?", "A", [
      ["Real-time alerts on large exports", "Correct. This raises the risk of detection, which is currently low with quarterly checks."],
      ["A much harsher penalty in the contract", "A severe penalty that is rarely applied deters less than a quick, visible response."],
      ["Ethics training for the contractor", "Training alone rarely stops misuse when opportunity and pressure are present."],
      ["Making the export take five minutes", "This lowers effort, which makes misuse easier, not harder."],
    ], "D"),
    question(9, "A support agent who was always careful in the office starts browsing customers' accounts out of curiosity after moving to remote work. Which theory explains the change best?", "A", [
      ["Space Transition", "Correct. Her behaviour changed when she moved from physical space to cyberspace, where she feels less observed."],
      ["Fraud Triangle", "Nothing in the case mentions pressure or a story to justify it."],
      ["Divine command", "This is an ethical theory about right action, not a theory predicting misuse."],
      ["Neutralisation", "Nothing in the case tells us what excuse she uses."],
    ], "A"),
    question(10, "An analyst says: \"The client has plenty of money, they won't even notice.\" Which neutralisation technique is this?", "A", [
      ["Denial of injury", "Correct. It claims nobody is really harmed."],
      ["Denial of the victim", "This would say the victim deserved it, not that they weren't harmed."],
      ["Appeal to higher loyalties", "This would claim she did it for her group."],
      ["Denial of responsibility", "This would claim it wasn't her fault, but she admits taking it."],
    ], "B"),
    question(11, "A firm offers emergency salary advances to staff in financial trouble, so nobody feels they have a money problem they can't share. Which Fraud Triangle corner does this target?", "A", [
      ["The pressure", "Correct. Cressey's embezzlers described non-shareable financial problems; relieving that pressure removes one corner."],
      ["The opportunity", "This would mean making the act harder to do unseen, like a second signature."],
      ["The rationalisation", "This would mean challenging the excuse through policy and training."],
      ["Guardianship", "This is a Routine Activity idea, not a corner of the Fraud Triangle."],
    ], "A"),
    question(12, "A decision-maker lists her options: \"fix it now\" and \"fix it later\". Then she moves to evaluation. Which rule of the five-step model has she broken?", "A", [
      ["At least three options, one that stops it", "Correct. Skipping alternatives is the usual cause of decisions with too few options."],
      ["Name one owner, one date and one control", "This is the implementation rule, step 4."],
      ["Write one sentence naming the actor, duty and harm", "This is the problem-statement rule, step 1."],
      ["Reopen step 1 when new facts appear", "This is the results rule, step 5."],
    ], "C"),
    question(13, "A school reuses parents' phone numbers, collected for emergencies, to advertise its fundraising raffle. Which Act 843 principle does this breach?", "A", [
      ["Compatibility", "Correct. Compatibility of further processing: the new use, advertising, isn't consistent with the original purpose, emergencies."],
      ["Accountability", "This is about who answers for the processing and can show compliance. The problem here is the new use."],
      ["Quality", "This is about accurate, complete and up-to-date data, which isn't the issue."],
      ["Participation", "This is about people seeing and correcting their data, not about reusing it."],
    ], "D"),
    question(14, "A student opens a classmate's university email account without permission to read her messages. Which provision is the core offence?", "A", [
      ["Act 1038 s.94, unlawful access", "Correct. Entering an account without authority is unlawful access."],
      ["Act 1038 s.66, sexual extortion", "This is the classic citation mistake: s.66 is not a hacking offence."],
      ["Act 843 s.31, notification of security compromises", "This is a breach-notice duty, not an offence."],
      ["Act 29 s.172, causing unlawful damage", "Nothing was damaged; she read the emails."],
    ], "A"),
    question(15, "A hospital that runs critical information infrastructure discovers a ransomware incident at 9 a.m. on Tuesday. What must it do under Act 1038 s.39(1)?", "A", [
      ["Report to CERT-GH within 24 hours of awareness", "Correct. The clock starts when the owner becomes aware, and a CII incident goes to CERT-GH within 24 hours."],
      ["Report it within 72 hours, as an audit finding", "This mixes up the two clocks. 72 hours is for CII audit findings under the CSA directive."],
      ["Report it only if personal data was taken", "This confuses the CII duty with the Act 843 breach notice."],
      ["Wait until the systems are restored, then report", "The clock starts on awareness, not on recovery."],
    ], "B"),
  ]),
]

export const allEthicsQuizzes: QuizWithQuestions[] = [...ethicsTopics.flatMap((t) => t.quizzes), ...ethicsFinal]
