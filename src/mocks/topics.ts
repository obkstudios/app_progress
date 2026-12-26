import { quizzesForTopic, sortFeed, type Feed, type FeedCourse, type QuizWithQuestions, type TopicPage } from "../lib/topics"
import { minutesFor, question, quiz, type MockTopic } from "./build"
import { allEthicsQuizzes, ethicsCourse, ethicsFinal, ethicsTopics } from "./ethics"

// Sample data for the student pages (see "Mock mode" in lib/topics.ts).
// A .ts file rather than .json, so TypeScript checks it has the same shape
// as the real data. String.raw keeps LaTeX backslashes as typed.
//
// The lecture below is the study guide "Semiconductors Basics" (PHY 251 /
// CSM 251) turned into Lectify's format: each numbered section is a topic,
// each sub-section a part. The quizzes were rewritten from the guide's
// questions to the question rules in docs/output-spec.md (section 4).
// The notes are rewritten in a lecturer's voice. The facts and formulas
// are the guide's; the "Picture it" comparisons, "Pause and think"
// questions and the "Try it yourself" sum were added to make it
// interactive. Other changes are listed in each topic's `verify` list.
// The ~~~visual blocks are animations (docs/output-spec.md, section 6); they
// were drawn by hand with a script, the way the visuals pass would write them.
// See docs/output-spec.md for the format.

const electronics: FeedCourse = {
  id: "mock-electronics",
  code: "CSM 251",
  name: "Introductory Electronics I",
  lecturer: "Prof. F. K. Ampong",
}
const computing: FeedCourse = { id: "mock-computing", code: "CSM 157", name: "Introduction to Computing", lecturer: null }

const lecture = {
  course_id: electronics.id,
  recording_id: "mock-semiconductors-guide",
  status: "published" as const,
  courses: { code: electronics.code, name: electronics.name },
  recordings: {
    lecturer_name: null, // the study guide doesn't name one
    textbook_reference: null,
    created_at: "2026-12-22T09:00:00Z",
  },
}

// ───────────────────────────── Topic 1 ─────────────────────────────
const topic1 = String.raw`## Semiconductors, atoms and covalent bonds

Let's start with a simple question: what exactly is a semiconductor? The name gives most of it away. A **semiconductor** conducts electricity better than an insulator, but not as well as a conductor. It sits **somewhere in between**.

You'll meet two families of them. The **elemental** semiconductors are made of a single element, and the two you'll hear about most are **silicon (Si)** and **germanium (Ge)**. The **compound** semiconductors combine elements: gallium arsenide (GaAs), gallium phosphide (GaP), aluminium arsenide (AlAs), aluminium phosphide (AlP) and indium phosphide (InP).

Now, why would anyone build modern electronics out of a material that's only "half good" at conducting? Because that middle ground is exactly what makes it useful. A semiconductor's electrical behaviour **can be controlled**, and that control is what lets us build diodes, transistors and integrated circuits.

### Zooming in on the atom

To see where that control comes from, we have to zoom right in. An atom has protons and neutrons in its nucleus, with electrons associated with it. Those electrons can't have just any energy they like; they occupy **allowed energy states**. The outermost occupied shell is the **valence shell**, and its electrons are the ones that take part in bonding.

Silicon and germanium each have **four valence electrons**, which is why we call them **tetravalent**. In a silicon crystal, each atom shares its four outer electrons with four neighbouring atoms, and every shared pair forms a **covalent bond**. Count the electrons around any one atom and you'll find an effective outer shell of **eight**.

~~~visual
{
  "type": "model3d",
  "title": "Inside a silicon crystal",
  "alt": "A 3D cluster of 17 silicon atoms joined by covalent bonds. One atom sits in the middle with four neighbours arranged evenly around it; each bond holds two shared electrons.",
  "atoms": [
    {"id":"c","x":0,"y":0,"z":0,"r":0.42,"color":"navy"},
    {"id":"n0","x":1,"y":1,"z":1,"r":0.42,"color":"navy"},
    {"id":"n1","x":1,"y":-1,"z":-1,"r":0.42,"color":"navy"},
    {"id":"n2","x":-1,"y":1,"z":-1,"r":0.42,"color":"navy"},
    {"id":"n3","x":-1,"y":-1,"z":1,"r":0.42,"color":"navy"},
    {"id":"o0","x":0,"y":2,"z":2,"r":0.42,"color":"navy"},
    {"id":"o1","x":2,"y":0,"z":2,"r":0.42,"color":"navy"},
    {"id":"o2","x":2,"y":2,"z":0,"r":0.42,"color":"navy"},
    {"id":"o3","x":0,"y":-2,"z":-2,"r":0.42,"color":"navy"},
    {"id":"o4","x":2,"y":-2,"z":0,"r":0.42,"color":"navy"},
    {"id":"o5","x":2,"y":0,"z":-2,"r":0.42,"color":"navy"},
    {"id":"o6","x":-2,"y":0,"z":-2,"r":0.42,"color":"navy"},
    {"id":"o7","x":-2,"y":2,"z":0,"r":0.42,"color":"navy"},
    {"id":"o8","x":0,"y":2,"z":-2,"r":0.42,"color":"navy"},
    {"id":"o9","x":-2,"y":-2,"z":0,"r":0.42,"color":"navy"},
    {"id":"o10","x":-2,"y":0,"z":2,"r":0.42,"color":"navy"},
    {"id":"o11","x":0,"y":-2,"z":2,"r":0.42,"color":"navy"},
    {"id":"e_b_c_n0_a","x":0.4,"y":0.4,"z":0.4,"r":0.14,"color":"yellow","opacity":0},
    {"id":"e_b_c_n0_b","x":0.6,"y":0.6,"z":0.6,"r":0.14,"color":"yellow","opacity":0},
    {"id":"e_b_c_n1_a","x":0.4,"y":-0.4,"z":-0.4,"r":0.14,"color":"yellow","opacity":0},
    {"id":"e_b_c_n1_b","x":0.6,"y":-0.6,"z":-0.6,"r":0.14,"color":"yellow","opacity":0},
    {"id":"e_b_c_n2_a","x":-0.4,"y":0.4,"z":-0.4,"r":0.14,"color":"yellow","opacity":0},
    {"id":"e_b_c_n2_b","x":-0.6,"y":0.6,"z":-0.6,"r":0.14,"color":"yellow","opacity":0},
    {"id":"e_b_c_n3_a","x":-0.4,"y":-0.4,"z":0.4,"r":0.14,"color":"yellow","opacity":0},
    {"id":"e_b_c_n3_b","x":-0.6,"y":-0.6,"z":0.6,"r":0.14,"color":"yellow","opacity":0},
    {"id":"e_b_n0_o0_a","x":0.6,"y":1.4,"z":1.4,"r":0.14,"color":"yellow","opacity":0},
    {"id":"e_b_n0_o0_b","x":0.4,"y":1.6,"z":1.6,"r":0.14,"color":"yellow","opacity":0},
    {"id":"e_b_n0_o1_a","x":1.4,"y":0.6,"z":1.4,"r":0.14,"color":"yellow","opacity":0},
    {"id":"e_b_n0_o1_b","x":1.6,"y":0.4,"z":1.6,"r":0.14,"color":"yellow","opacity":0},
    {"id":"e_b_n0_o2_a","x":1.4,"y":1.4,"z":0.6,"r":0.14,"color":"yellow","opacity":0},
    {"id":"e_b_n0_o2_b","x":1.6,"y":1.6,"z":0.4,"r":0.14,"color":"yellow","opacity":0},
    {"id":"e_b_n1_o3_a","x":0.6,"y":-1.4,"z":-1.4,"r":0.14,"color":"yellow","opacity":0},
    {"id":"e_b_n1_o3_b","x":0.4,"y":-1.6,"z":-1.6,"r":0.14,"color":"yellow","opacity":0},
    {"id":"e_b_n1_o4_a","x":1.4,"y":-1.4,"z":-0.6,"r":0.14,"color":"yellow","opacity":0},
    {"id":"e_b_n1_o4_b","x":1.6,"y":-1.6,"z":-0.4,"r":0.14,"color":"yellow","opacity":0},
    {"id":"e_b_n1_o5_a","x":1.4,"y":-0.6,"z":-1.4,"r":0.14,"color":"yellow","opacity":0},
    {"id":"e_b_n1_o5_b","x":1.6,"y":-0.4,"z":-1.6,"r":0.14,"color":"yellow","opacity":0},
    {"id":"e_b_n2_o6_a","x":-1.4,"y":0.6,"z":-1.4,"r":0.14,"color":"yellow","opacity":0},
    {"id":"e_b_n2_o6_b","x":-1.6,"y":0.4,"z":-1.6,"r":0.14,"color":"yellow","opacity":0},
    {"id":"e_b_n2_o7_a","x":-1.4,"y":1.4,"z":-0.6,"r":0.14,"color":"yellow","opacity":0},
    {"id":"e_b_n2_o7_b","x":-1.6,"y":1.6,"z":-0.4,"r":0.14,"color":"yellow","opacity":0},
    {"id":"e_b_n2_o8_a","x":-0.6,"y":1.4,"z":-1.4,"r":0.14,"color":"yellow","opacity":0},
    {"id":"e_b_n2_o8_b","x":-0.4,"y":1.6,"z":-1.6,"r":0.14,"color":"yellow","opacity":0},
    {"id":"e_b_n3_o9_a","x":-1.4,"y":-1.4,"z":0.6,"r":0.14,"color":"yellow","opacity":0},
    {"id":"e_b_n3_o9_b","x":-1.6,"y":-1.6,"z":0.4,"r":0.14,"color":"yellow","opacity":0},
    {"id":"e_b_n3_o10_a","x":-1.4,"y":-0.6,"z":1.4,"r":0.14,"color":"yellow","opacity":0},
    {"id":"e_b_n3_o10_b","x":-1.6,"y":-0.4,"z":1.6,"r":0.14,"color":"yellow","opacity":0},
    {"id":"e_b_n3_o11_a","x":-0.6,"y":-1.4,"z":1.4,"r":0.14,"color":"yellow","opacity":0},
    {"id":"e_b_n3_o11_b","x":-0.4,"y":-1.6,"z":1.6,"r":0.14,"color":"yellow","opacity":0}
  ],
  "bonds": [
    {"id":"b_c_n0","a":"c","b":"n0","color":"grey"},
    {"id":"b_c_n1","a":"c","b":"n1","color":"grey"},
    {"id":"b_c_n2","a":"c","b":"n2","color":"grey"},
    {"id":"b_c_n3","a":"c","b":"n3","color":"grey"},
    {"id":"b_n0_o0","a":"n0","b":"o0","color":"grey"},
    {"id":"b_n0_o1","a":"n0","b":"o1","color":"grey"},
    {"id":"b_n0_o2","a":"n0","b":"o2","color":"grey"},
    {"id":"b_n1_o3","a":"n1","b":"o3","color":"grey"},
    {"id":"b_n1_o4","a":"n1","b":"o4","color":"grey"},
    {"id":"b_n1_o5","a":"n1","b":"o5","color":"grey"},
    {"id":"b_n2_o6","a":"n2","b":"o6","color":"grey"},
    {"id":"b_n2_o7","a":"n2","b":"o7","color":"grey"},
    {"id":"b_n2_o8","a":"n2","b":"o8","color":"grey"},
    {"id":"b_n3_o9","a":"n3","b":"o9","color":"grey"},
    {"id":"b_n3_o10","a":"n3","b":"o10","color":"grey"},
    {"id":"b_n3_o11","a":"n3","b":"o11","color":"grey"}
  ],
  "steps": [
    {"caption":"Here's a tiny piece of a silicon crystal. Each ball is a silicon atom, and each stick is a covalent bond between two of them. Go ahead and drag it around to look at it from any side."},
    {"caption":"Now let's pick one atom and colour it orange. Notice that it's bonded to exactly **four** neighbours, shown in blue, and they're spread evenly around it in 3D.","set":{"c":{"color":"orange"},"n0":{"color":"blue"},"n1":{"color":"blue"},"n2":{"color":"blue"},"n3":{"color":"blue"},"o0":{"opacity":0.2},"o1":{"opacity":0.2},"o2":{"opacity":0.2},"o3":{"opacity":0.2},"o4":{"opacity":0.2},"o5":{"opacity":0.2},"o6":{"opacity":0.2},"o7":{"opacity":0.2},"o8":{"opacity":0.2},"o9":{"opacity":0.2},"o10":{"opacity":0.2},"o11":{"opacity":0.2},"b_n0_o0":{"opacity":0.15},"b_n0_o1":{"opacity":0.15},"b_n0_o2":{"opacity":0.15},"b_n1_o3":{"opacity":0.15},"b_n1_o4":{"opacity":0.15},"b_n1_o5":{"opacity":0.15},"b_n2_o6":{"opacity":0.15},"b_n2_o7":{"opacity":0.15},"b_n2_o8":{"opacity":0.15},"b_n3_o9":{"opacity":0.15},"b_n3_o10":{"opacity":0.15},"b_n3_o11":{"opacity":0.15}}},
    {"caption":"Look closely at those bonds. Each one is a **shared pair** of electrons, the little yellow dots: one comes from the orange atom and the other from its neighbour.","set":{"e_b_c_n0_a":{"opacity":1},"e_b_c_n0_b":{"opacity":1},"e_b_c_n1_a":{"opacity":1},"e_b_c_n1_b":{"opacity":1},"e_b_c_n2_a":{"opacity":1},"e_b_c_n2_b":{"opacity":1},"e_b_c_n3_a":{"opacity":1},"e_b_c_n3_b":{"opacity":1}}},
    {"caption":"So let's count the electrons around our orange atom: four bonds, two electrons each. That's **eight**, the full outer shell we talked about.","set":{"e_b_c_n0_a":{"r":0.2},"e_b_c_n0_b":{"r":0.2},"e_b_c_n1_a":{"r":0.2},"e_b_c_n1_b":{"r":0.2},"e_b_c_n2_a":{"r":0.2},"e_b_c_n2_b":{"r":0.2},"e_b_c_n3_a":{"r":0.2},"e_b_c_n3_b":{"r":0.2}}},
    {"caption":"And here's the thing: every atom in the crystal is doing exactly the same. So when it's cold, **every valence electron is locked in a bond**, and there's nothing left free to carry a current.","set":{"c":{"color":"navy"},"n0":{"color":"navy"},"n1":{"color":"navy"},"n2":{"color":"navy"},"n3":{"color":"navy"},"o0":{"opacity":1},"o1":{"opacity":1},"o2":{"opacity":1},"o3":{"opacity":1},"o4":{"opacity":1},"o5":{"opacity":1},"o6":{"opacity":1},"o7":{"opacity":1},"o8":{"opacity":1},"o9":{"opacity":1},"o10":{"opacity":1},"o11":{"opacity":1},"b_n0_o0":{"opacity":1},"b_n0_o1":{"opacity":1},"b_n0_o2":{"opacity":1},"b_n1_o3":{"opacity":1},"b_n1_o4":{"opacity":1},"b_n1_o5":{"opacity":1},"b_n2_o6":{"opacity":1},"b_n2_o7":{"opacity":1},"b_n2_o8":{"opacity":1},"b_n3_o9":{"opacity":1},"b_n3_o10":{"opacity":1},"b_n3_o11":{"opacity":1},"e_b_c_n0_a":{"opacity":1,"r":0.14},"e_b_c_n0_b":{"opacity":1,"r":0.14},"e_b_c_n1_a":{"opacity":1,"r":0.14},"e_b_c_n1_b":{"opacity":1,"r":0.14},"e_b_c_n2_a":{"opacity":1,"r":0.14},"e_b_c_n2_b":{"opacity":1,"r":0.14},"e_b_c_n3_a":{"opacity":1,"r":0.14},"e_b_c_n3_b":{"opacity":1,"r":0.14},"e_b_n0_o0_a":{"opacity":1,"r":0.14},"e_b_n0_o0_b":{"opacity":1,"r":0.14},"e_b_n0_o1_a":{"opacity":1,"r":0.14},"e_b_n0_o1_b":{"opacity":1,"r":0.14},"e_b_n0_o2_a":{"opacity":1,"r":0.14},"e_b_n0_o2_b":{"opacity":1,"r":0.14},"e_b_n1_o3_a":{"opacity":1,"r":0.14},"e_b_n1_o3_b":{"opacity":1,"r":0.14},"e_b_n1_o4_a":{"opacity":1,"r":0.14},"e_b_n1_o4_b":{"opacity":1,"r":0.14},"e_b_n1_o5_a":{"opacity":1,"r":0.14},"e_b_n1_o5_b":{"opacity":1,"r":0.14},"e_b_n2_o6_a":{"opacity":1,"r":0.14},"e_b_n2_o6_b":{"opacity":1,"r":0.14},"e_b_n2_o7_a":{"opacity":1,"r":0.14},"e_b_n2_o7_b":{"opacity":1,"r":0.14},"e_b_n2_o8_a":{"opacity":1,"r":0.14},"e_b_n2_o8_b":{"opacity":1,"r":0.14},"e_b_n3_o9_a":{"opacity":1,"r":0.14},"e_b_n3_o9_b":{"opacity":1,"r":0.14},"e_b_n3_o10_a":{"opacity":1,"r":0.14},"e_b_n3_o10_b":{"opacity":1,"r":0.14},"e_b_n3_o11_a":{"opacity":1,"r":0.14},"e_b_n3_o11_b":{"opacity":1,"r":0.14}}}
  ]
}
~~~

> **Picture it.** Imagine each silicon atom holding hands with four neighbours. Every hand is busy, so nobody is free to wander off. That's a silicon crystal with every valence electron tied up in a bond.

So what does that mean for conduction? At very low temperature, every valence electron is locked into one of these bonds, which leaves **very few mobile electrons** to carry current. A metal is completely different: it already has plenty of mobile electrons. Keep that contrast in mind, because it's the first big difference between pure silicon and a metal.

> **Pause and think.** If every valence electron in cold, pure silicon is locked in a bond, what happens when you connect it to a battery?
>
> **Answer.** Almost nothing happens. For a current to flow, you need charges that are free to move through the crystal, and at very low temperature every valence electron is busy holding a covalent bond together. The battery pushes on those electrons, but none of them can leave its bond, so there's almost nothing to carry a current. That's why cold, pure silicon behaves much more like an insulator than a metal. A metal is the opposite case: it already has plenty of mobile electrons, so a current flows as soon as you connect the battery.

## Free electrons, holes and electron–hole pairs

So how does silicon ever conduct? We warm it up. Above absolute zero, the crystal has thermal energy, and every so often an electron picks up enough of it to **break free from its covalent bond**. Once it's free, it can move through the crystal and carry current. In the band model, we say it has moved into the **conduction band**.

Here's where it gets interesting. When that electron leaves, it leaves a gap in the bond behind it, and that vacancy has a name: a **hole**.

A hole behaves like a **positive charge carrier**. Be careful with this idea, though. A hole is not a proton, and it's not a particle we've pushed into the crystal. It's simply a **missing electron**. When a nearby valence electron hops into the vacancy, the vacancy reappears where that electron came from. Let that happen again and again, and the hole appears to travel through the crystal.

~~~visual
{
  "type": "scene",
  "title": "How a hole moves",
  "width": 400,
  "height": 230,
  "alt": "A flat sketch of silicon atoms with two electrons in every bond. One electron breaks free, leaving a hole; neighbouring electrons then hop one place right into the hole, so the hole moves left.",
  "elements": [
    {"id":"zone","kind":"rect","x":10,"y":8,"w":380,"h":44,"rx":10,"fill":"#eef2ff","opacity":0},
    {"id":"zonelabel","kind":"text","x":20,"y":24,"text":"free to move","size":10,"fill":"blue","weight":"bold","opacity":0},
    {"id":"bh00","kind":"line","x1":60,"y1":95,"x2":130,"y2":95,"stroke":"grey","width":2},
    {"id":"bh01","kind":"line","x1":60,"y1":175,"x2":130,"y2":175,"stroke":"grey","width":2},
    {"id":"bh10","kind":"line","x1":130,"y1":95,"x2":200,"y2":95,"stroke":"grey","width":2},
    {"id":"bh11","kind":"line","x1":130,"y1":175,"x2":200,"y2":175,"stroke":"grey","width":2},
    {"id":"bh20","kind":"line","x1":200,"y1":95,"x2":270,"y2":95,"stroke":"grey","width":2},
    {"id":"bh21","kind":"line","x1":200,"y1":175,"x2":270,"y2":175,"stroke":"grey","width":2},
    {"id":"bh30","kind":"line","x1":270,"y1":95,"x2":340,"y2":95,"stroke":"grey","width":2},
    {"id":"bh31","kind":"line","x1":270,"y1":175,"x2":340,"y2":175,"stroke":"grey","width":2},
    {"id":"bv0","kind":"line","x1":60,"y1":95,"x2":60,"y2":175,"stroke":"grey","width":2},
    {"id":"bv1","kind":"line","x1":130,"y1":95,"x2":130,"y2":175,"stroke":"grey","width":2},
    {"id":"bv2","kind":"line","x1":200,"y1":95,"x2":200,"y2":175,"stroke":"grey","width":2},
    {"id":"bv3","kind":"line","x1":270,"y1":95,"x2":270,"y2":175,"stroke":"grey","width":2},
    {"id":"bv4","kind":"line","x1":340,"y1":95,"x2":340,"y2":175,"stroke":"grey","width":2},
    {"id":"si00","kind":"circle","x":60,"y":95,"r":15,"fill":"navy","label":"Si","size":10},
    {"id":"si01","kind":"circle","x":60,"y":175,"r":15,"fill":"navy","label":"Si","size":10},
    {"id":"si10","kind":"circle","x":130,"y":95,"r":15,"fill":"navy","label":"Si","size":10},
    {"id":"si11","kind":"circle","x":130,"y":175,"r":15,"fill":"navy","label":"Si","size":10},
    {"id":"si20","kind":"circle","x":200,"y":95,"r":15,"fill":"navy","label":"Si","size":10},
    {"id":"si21","kind":"circle","x":200,"y":175,"r":15,"fill":"navy","label":"Si","size":10},
    {"id":"si30","kind":"circle","x":270,"y":95,"r":15,"fill":"navy","label":"Si","size":10},
    {"id":"si31","kind":"circle","x":270,"y":175,"r":15,"fill":"navy","label":"Si","size":10},
    {"id":"si40","kind":"circle","x":340,"y":95,"r":15,"fill":"navy","label":"Si","size":10},
    {"id":"si41","kind":"circle","x":340,"y":175,"r":15,"fill":"navy","label":"Si","size":10},
    {"id":"eh00a","kind":"circle","x":95,"y":89,"r":4.5,"fill":"blue"},
    {"id":"eh00b","kind":"circle","x":95,"y":101,"r":4.5,"fill":"blue"},
    {"id":"eh01a","kind":"circle","x":95,"y":169,"r":4.5,"fill":"blue"},
    {"id":"eh01b","kind":"circle","x":95,"y":181,"r":4.5,"fill":"blue"},
    {"id":"ev0a","kind":"circle","x":54,"y":135,"r":4.5,"fill":"blue"},
    {"id":"ev0b","kind":"circle","x":66,"y":135,"r":4.5,"fill":"blue"},
    {"id":"eh10a","kind":"circle","x":165,"y":89,"r":4.5,"fill":"blue"},
    {"id":"eh10b","kind":"circle","x":165,"y":101,"r":4.5,"fill":"blue"},
    {"id":"eh11a","kind":"circle","x":165,"y":169,"r":4.5,"fill":"blue"},
    {"id":"eh11b","kind":"circle","x":165,"y":181,"r":4.5,"fill":"blue"},
    {"id":"ev1a","kind":"circle","x":124,"y":135,"r":4.5,"fill":"blue"},
    {"id":"ev1b","kind":"circle","x":136,"y":135,"r":4.5,"fill":"blue"},
    {"id":"eh20a","kind":"circle","x":235,"y":89,"r":4.5,"fill":"blue"},
    {"id":"eh20b","kind":"circle","x":235,"y":101,"r":4.5,"fill":"blue"},
    {"id":"eh21a","kind":"circle","x":235,"y":169,"r":4.5,"fill":"blue"},
    {"id":"eh21b","kind":"circle","x":235,"y":181,"r":4.5,"fill":"blue"},
    {"id":"ev2a","kind":"circle","x":194,"y":135,"r":4.5,"fill":"blue"},
    {"id":"ev2b","kind":"circle","x":206,"y":135,"r":4.5,"fill":"blue"},
    {"id":"eh30a","kind":"circle","x":305,"y":89,"r":4.5,"fill":"blue"},
    {"id":"eh30b","kind":"circle","x":305,"y":101,"r":4.5,"fill":"blue"},
    {"id":"eh31a","kind":"circle","x":305,"y":169,"r":4.5,"fill":"blue"},
    {"id":"eh31b","kind":"circle","x":305,"y":181,"r":4.5,"fill":"blue"},
    {"id":"ev3a","kind":"circle","x":264,"y":135,"r":4.5,"fill":"blue"},
    {"id":"ev3b","kind":"circle","x":276,"y":135,"r":4.5,"fill":"blue"},
    {"id":"ev4a","kind":"circle","x":334,"y":135,"r":4.5,"fill":"blue"},
    {"id":"ev4b","kind":"circle","x":346,"y":135,"r":4.5,"fill":"blue"},
    {"id":"hole","kind":"circle","x":305,"y":89,"r":6.5,"fill":"white","stroke":"orange","width":2,"label":"+","color":"orange","size":11,"opacity":0},
    {"id":"holetag","kind":"text","x":305,"y":74,"text":"hole","size":10,"anchor":"middle","fill":"orange","weight":"bold","opacity":0},
    {"id":"freetag","kind":"text","x":300,"y":46,"text":"free electron","size":10,"anchor":"middle","fill":"blue","weight":"bold","opacity":0},
    {"id":"pairtag","kind":"text","x":200,"y":220,"text":"1 broken bond = 1 free electron + 1 hole","size":12,"anchor":"middle","fill":"navy","weight":"bold","opacity":0}
  ],
  "steps": [
    {"caption":"This is a flat sketch of silicon, which is much easier to follow than the real 3D crystal. Every bond holds **two** electrons, the blue dots, and right now all of them are tied up."},
    {"caption":"Now we warm it up. One electron picks up enough energy to **break free**, and off it goes, free to move and carry current. But look at the spot it left behind: that empty place is a **hole**.","ms":1300,"set":{"zone":{"opacity":1},"zonelabel":{"opacity":1},"eh30a":{"x":300,"y":30,"r":5.5},"freetag":{"opacity":1,"delay":0.5},"hole":{"opacity":1,"delay":0.4},"holetag":{"opacity":1,"delay":0.5}}},
    {"caption":"Watch the electron just to the left of the gap. It hops **right** into it, and now its old place is the empty one. So the hole has moved one place **left**.","ms":1300,"set":{"eh20a":{"x":305},"hole":{"x":235,"delay":0.3},"holetag":{"x":235,"delay":0.3},"eh30a":{"x":330},"freetag":{"x":330}}},
    {"caption":"And again: the next electron hops right, and the hole moves left. Each electron only moved **one** place, yet the hole is travelling across the crystal, just like the empty seat sliding down the row.","ms":1300,"set":{"eh10a":{"x":235},"hole":{"x":165,"delay":0.3},"holetag":{"x":165,"delay":0.3},"eh30a":{"x":355},"freetag":{"x":355}}},
    {"caption":"Now keep count. We broke **one** bond and got **two** carriers out of it: a free electron and a hole. That's your **electron–hole pair**.","set":{"eh00a":{"x":165},"hole":{"x":95,"delay":0.3},"holetag":{"x":95,"delay":0.3},"pairtag":{"opacity":1,"delay":0.5}}}
  ]
}
~~~

> **Picture it.** Think of a full row of seats in a lecture hall with one empty seat. A student slides into it, then the next student slides into the seat they left, and so on. Each student only moves one seat, yet the *empty seat* travels all the way down the row. That empty seat is your hole.

> **Key idea.** Breaking one covalent bond creates two carriers at once: a free electron **and** a hole. Together they're called an **electron–hole pair (EHP)**. Because they're always created together, a pure (intrinsic) semiconductor has exactly as many holes as free electrons.

## Energy bands and the forbidden gap

Let's tell the same story again, but this time in terms of energy. When many atoms come together in a crystal, their allowed energy levels crowd into closely spaced ranges called **energy bands**. Two of them matter to us:

- the **valence band**, which holds the electrons doing the bonding;
- the **conduction band**, which holds the electrons that are free to move and carry current.

Between the two sits the **band gap**:

$$E_g = E_C - E_V$$

Here $E_C$ is the bottom edge of the conduction band and $E_V$ is the top edge of the valence band. In the ideal band model there are **no allowed electron states** inside this gap. That means an electron can't stop halfway: it has to receive enough energy to jump all the way from the valence band to the conduction band.

> **Watch out.** The band gap is a range of *energy*, not a physical gap or hole in the crystal. Nothing is missing from the material; there are simply no allowed energies in that range.

The size of that gap is what separates the three kinds of material:

| Material | Band gap | What happens |
|---|---|---|
| Insulator | Large | Very few electrons ever reach the conduction band under ordinary conditions |
| Semiconductor | Moderate | Heat or light can lift some electrons across, creating mobile carriers |
| Conductor | Bands overlap, or no significant gap | Conducting states are already available |

One last point here: band-gap values are **approximate and change with temperature**, so don't treat any single number as exact and universal.

> **Pause and think.** Heat an insulator and a semiconductor to the same temperature. Why does the semiconductor end up with more mobile carriers?
>
> **Answer.** It all comes down to the size of the band gap. At the same temperature, both materials have the same thermal energy available to their electrons. To become mobile, an electron has to jump all the way from the valence band to the conduction band, because there are no allowed states inside the gap where it could stop halfway. The semiconductor's gap is moderate, so a fair number of electrons manage that jump; the insulator's gap is large, so very few ever do. Same heat, smaller gap, more carriers.

## The electron volt

Since we keep talking about tiny amounts of energy, we need a convenient unit for them: the **electron volt (eV)**. One electron volt is the energy an elementary charge gains or loses when it moves through a potential difference of one volt.

$$1\ \text{eV} = 1.602 \times 10^{-19}\ \text{J}$$

You can see why we prefer it. Writing every band gap in joules would mean dragging $10^{-19}$ around in every calculation.

> **Watch out.** Voltage and the electron volt sound alike, but they're different quantities. Voltage is energy **per unit charge**; the electron volt is a unit of **energy** itself.
`

// ───────────────────────────── Topic 2 ─────────────────────────────
const topic2 = String.raw`## Intrinsic material: generation and recombination

Let's begin with the purest case we can. An **intrinsic semiconductor** is one with nothing added to it: an undoped, ideally pure crystal. In intrinsic silicon, every free electron came from a broken bond, and every broken bond also left a hole behind. So the two numbers have to match.

We write $n$ for the concentration of free electrons and $p$ for the concentration of holes. In intrinsic material, both are equal to the **intrinsic carrier concentration**, $n_i$:

$$n = p = n_i$$

### A constant give and take

Inside the crystal, two processes are going on all the time:

- **Generation:** thermal energy breaks a bond and creates an electron–hole pair.
- **Recombination:** a free electron loses energy, drops into a hole, and both of them disappear.

You might expect this constant creating and destroying to make the numbers jump around. It doesn't. At **thermal equilibrium**, the average rates of generation and recombination are **equal**. Pairs are still being made and lost every moment, but the two balance out, so $n$ and $p$ stay steady.

> **Picture it.** Think of the café on campus at lunchtime. People keep walking in and walking out, but if as many come in as leave, the number of people inside stays the same. Equilibrium doesn't mean nothing is happening; it means everything is balanced.

## Temperature dependence

What happens when we heat the crystal? More electrons gain enough energy to cross the band gap, so $n_i$ **goes up**. More carriers means better conduction, so the material's **resistance goes down** as it gets hotter. That's what we call a **negative temperature coefficient of resistance**.

The formula tells us just how strongly temperature matters:

$$n_i \propto T^{3/2} \exp\!\left(-\frac{E_g}{2k_B T}\right)$$

Here $T$ is the absolute temperature in kelvin, $E_g$ is the band gap and $k_B$ is Boltzmann's constant. The full constant in front depends on the material.

Look closely at the exponential term, because that's where the action is. It tells you two things at once:

- a **bigger band gap** makes it much harder to generate carriers;
- a **higher temperature** pushes $n_i$ up strongly.

> **Pause and think.** Two pure semiconductors sit at the same temperature, but one has a larger band gap. Which one has more free carriers?
>
> **Answer.** The one with the *smaller* band gap. Look at where $E_g$ sits in the formula: inside the exponential, with a minus sign in front, $\exp(-E_g / 2k_B T)$. Both materials are at the same temperature, so the only thing that differs is $E_g$, and a larger $E_g$ makes the exponent more negative, which makes the whole term smaller and $n_i$ lower. In plain words, a wider gap is harder to cross, so fewer electrons break free at the same temperature. And because it's an exponential, not a gentle straight line, a bigger gap makes it *much* harder to generate carriers.

## The mass-action law

Now for one of the most useful results in this whole course:

$$np = n_i^2$$

In words: at thermal equilibrium, multiply the electron concentration by the hole concentration and you always get $n_i^2$. For intrinsic material that's no surprise, since $n = p = n_i$. What makes it powerful is that it **also holds for doped semiconductors** at equilibrium.

So at a fixed temperature, $n$ and $p$ sit on a seesaw. Push one up and the other has to come down.

| Type | Majority carriers | Minority carriers |
|---|---|---|
| n-type | $n \approx N_D$ | $p \approx n_i^2 / N_D$ |
| p-type | $p \approx N_A$ | $n \approx n_i^2 / N_A$ |

These shortcuts rest on a few assumptions: the semiconductor is non-degenerate, it's at thermal equilibrium, the dopants are substantially ionised, and one type of dopant dominates.

## Worked example: minority carriers in n-type silicon

Let's put the mass-action law to work. Suppose we have n-type silicon with $n_i = 1.0 \times 10^{10}\ \text{cm}^{-3}$ and $N_D = 1.0 \times 10^{16}\ \text{cm}^{-3}$. We'll assume every donor is ionised and that $N_D$ is far larger than $n_i$.

**First, the majority carriers.** In n-type material the electrons come almost entirely from the donors, so

$$n \approx N_D = 1.0 \times 10^{16}\ \text{cm}^{-3}$$

**Then the minority carriers.** Rearrange $np = n_i^2$ to get $p$:

$$p = \frac{n_i^2}{n} = \frac{(1.0 \times 10^{10})^2}{1.0 \times 10^{16}} = 1.0 \times 10^{4}\ \text{cm}^{-3}$$

Take a moment with that answer. Electrons outnumber holes by a factor of a trillion, and yet the hole concentration is **still not zero**. Minority carriers never disappear completely.

> **Try it yourself.** A p-type silicon sample has $N_A = 1.0 \times 10^{15}\ \text{cm}^{-3}$ and $n_i = 1.0 \times 10^{10}\ \text{cm}^{-3}$. What is the electron concentration $n$?
>
> **Answer.** Holes are the majority here, so $p \approx N_A = 1.0 \times 10^{15}\ \text{cm}^{-3}$. Then $n = n_i^2 / p = (1.0 \times 10^{10})^2 / (1.0 \times 10^{15}) = 1.0 \times 10^{5}\ \text{cm}^{-3}$.
`

// ───────────────────────────── Topic 3 ─────────────────────────────
const topic3 = String.raw`## Donor impurities and n-type material

So far our silicon has been perfectly pure. The trouble is that intrinsic semiconductors usually have **too few mobile carriers** to be useful in real devices. So we do something deliberate about it: we add impurities on purpose. That's called **doping**, the controlled introduction of a small amount of impurity atoms to change the carrier concentration and the conductivity.

Before we go any further, here's a point that catches a lot of students out: doping does **not** give the crystal a net charge. The material stays approximately **neutral**. Hold on to that; it'll make sense shortly.

### Donors: bringing a spare electron

A **donor** impurity has **five valence electrons**, so it's pentavalent. The classic example is **phosphorus**.

Picture a phosphorus atom taking the place of a silicon atom in the lattice. It bonds with its four silicon neighbours, using up four of its electrons. And the fifth? There's no bond left for it to join. It's only **weakly held**, and it takes very little energy to set it free as a conduction electron.

Because the impurity gives away, or *donates*, an electron, we call it a donor, and the doped material is **n-type**. In n-type material, **electrons are the majority carriers** and holes are the minority.

> **Picture it.** Think of a dance where everyone pairs up. Phosphorus arrives with five dancers. Four find partners straight away, and one is left standing alone, free to wander the floor. That spare dancer is your conduction electron.

## Acceptor impurities and p-type material

Now let's flip it around. An **acceptor** impurity has **three valence electrons**, so it's trivalent. The usual example is **boron**.

When boron replaces a silicon atom, it can only complete three of the four bonds, so **one bond is left incomplete**. A nearby valence electron can easily hop into that gap, and when it does, it leaves a hole behind where it came from.

Because the impurity takes in, or *accepts*, an electron, we call it an acceptor, and the material is **p-type**. This time **holes are the majority carriers** and electrons are the minority.

> **Pause and think.** Suppose you doped silicon with an impurity that has three valence electrons, but it isn't boron. What type of material would you get?
>
> **Answer.** Still p-type. What decides it isn't which element you use, but how many valence electrons it brings. An atom with three valence electrons can only complete three of its four bonds with the silicon around it, so one bond is left incomplete. A nearby valence electron can hop into that gap, leaving a hole behind where it came from, so the impurity has *accepted* an electron. That makes it an acceptor, and holes become the majority carriers, exactly as they do with boron.

## Majority and minority carriers

So the dopant decides who's in charge:

- in **n-type** material, electrons outnumber holes;
- in **p-type** material, holes outnumber electrons.

> **Watch out.** "n-type" does not mean the material is negatively charged, and "p-type" doesn't mean it's positively charged. The letter only tells you which carrier is in the majority. Both stay neutral overall, and the minority carriers are still there: fewer, but never absent.

## The energy-band view of doping

Let's finish by putting doping on the energy diagram, because it explains why so little energy is needed.

**Donor atoms** bring their own energy level, $E_D$, sitting **close to the conduction-band edge** $E_C$. An electron on that level only has a tiny step to take before it's in the conduction band.

**Acceptor atoms** bring a level $E_A$ **close to the valence-band edge** $E_V$. Valence electrons can step up into these acceptor states easily, and each one that does leaves a hole behind in the valence band.

> **Key idea.** Doping works because it adds energy levels right next to a band edge. Instead of jumping the whole band gap, a carrier only needs a small step.
`

// ───────────────────────────── Topic 4 ─────────────────────────────
const topic4 = String.raw`## Diffusion across the junction

Now we come to the structure that makes the diode possible. Take a single semiconductor crystal and make one side p-type and the other side n-type. Where the two meet, you have a **PN junction**. Three things happen as it forms: **diffusion**, the creation of a **depletion region**, and **drift**. Let's take them one at a time.

Before the two sides meet, the n-side is crowded with electrons and the p-side is crowded with holes. And what does a crowd do when a door opens? It spreads out. Carriers **diffuse** from where they're concentrated to where they're scarce:

- electrons diffuse **from n into p**;
- holes diffuse **from p into n**.

> **Picture it.** Open a bottle of perfume at the front of a lecture hall. Nobody pushes the scent anywhere, yet a few minutes later the back row can smell it. The molecules simply spread from where there are many to where there are few. That's diffusion, and it needs no battery and no field.

As the electrons and holes meet near the boundary, they **recombine**, and the mobile majority carriers right at the junction are wiped out.

## The depletion (space-charge) region

So what's left behind at the boundary? Remember that the dopant atoms themselves can't move; they're locked into the lattice.

When electrons leave the n-side near the junction, they uncover the **positively charged donor ions** they came from. When holes are filled on the p-side, the **negatively charged acceptor ions** are left exposed.

The result is a thin region with very few mobile electrons or holes, but plenty of **fixed charge**: positive ions on the n-side and negative ions on the p-side. This is the **depletion region**, also called the space-charge region.

~~~visual
{
  "type": "scene",
  "title": "Making the depletion region",
  "width": 400,
  "height": 245,
  "alt": "A p-type block full of holes beside an n-type block full of electrons. When joined, electrons and holes near the boundary diffuse across and recombine, leaving a strip of fixed negative and positive ions: the depletion region.",
  "elements": [
    {"id":"depl","kind":"rect","x":160,"y":42,"w":80,"h":156,"rx":6,"fill":"#fef3c7","opacity":0},
    {"id":"pbox","kind":"rect","x":20,"y":42,"w":180,"h":156,"rx":10,"stroke":"#fdba74","width":1.5},
    {"id":"nbox","kind":"rect","x":200,"y":42,"w":180,"h":156,"rx":10,"stroke":"#93c5fd","width":1.5},
    {"id":"ptag","kind":"text","x":110,"y":30,"text":"p-type","size":13,"weight":"bold","anchor":"middle","fill":"orange"},
    {"id":"ntag","kind":"text","x":290,"y":30,"text":"n-type","size":13,"weight":"bold","anchor":"middle","fill":"blue"},
    {"id":"a00","kind":"rect","x":37,"y":67,"w":16,"h":16,"rx":3,"fill":"#fee2e2","stroke":"red","width":1.2,"label":"−","color":"red","size":13},
    {"id":"h00","kind":"circle","x":32,"y":88,"r":6,"fill":"white","stroke":"orange","width":2,"label":"+","color":"orange","size":10},
    {"id":"a01","kind":"rect","x":37,"y":112,"w":16,"h":16,"rx":3,"fill":"#fee2e2","stroke":"red","width":1.2,"label":"−","color":"red","size":13},
    {"id":"h01","kind":"circle","x":32,"y":133,"r":6,"fill":"white","stroke":"orange","width":2,"label":"+","color":"orange","size":10},
    {"id":"a02","kind":"rect","x":37,"y":157,"w":16,"h":16,"rx":3,"fill":"#fee2e2","stroke":"red","width":1.2,"label":"−","color":"red","size":13},
    {"id":"h02","kind":"circle","x":32,"y":178,"r":6,"fill":"white","stroke":"orange","width":2,"label":"+","color":"orange","size":10},
    {"id":"a10","kind":"rect","x":82,"y":67,"w":16,"h":16,"rx":3,"fill":"#fee2e2","stroke":"red","width":1.2,"label":"−","color":"red","size":13},
    {"id":"h10","kind":"circle","x":77,"y":88,"r":6,"fill":"white","stroke":"orange","width":2,"label":"+","color":"orange","size":10},
    {"id":"a11","kind":"rect","x":82,"y":112,"w":16,"h":16,"rx":3,"fill":"#fee2e2","stroke":"red","width":1.2,"label":"−","color":"red","size":13},
    {"id":"h11","kind":"circle","x":77,"y":133,"r":6,"fill":"white","stroke":"orange","width":2,"label":"+","color":"orange","size":10},
    {"id":"a12","kind":"rect","x":82,"y":157,"w":16,"h":16,"rx":3,"fill":"#fee2e2","stroke":"red","width":1.2,"label":"−","color":"red","size":13},
    {"id":"h12","kind":"circle","x":77,"y":178,"r":6,"fill":"white","stroke":"orange","width":2,"label":"+","color":"orange","size":10},
    {"id":"a20","kind":"rect","x":127,"y":67,"w":16,"h":16,"rx":3,"fill":"#fee2e2","stroke":"red","width":1.2,"label":"−","color":"red","size":13},
    {"id":"h20","kind":"circle","x":122,"y":88,"r":6,"fill":"white","stroke":"orange","width":2,"label":"+","color":"orange","size":10},
    {"id":"a21","kind":"rect","x":127,"y":112,"w":16,"h":16,"rx":3,"fill":"#fee2e2","stroke":"red","width":1.2,"label":"−","color":"red","size":13},
    {"id":"h21","kind":"circle","x":122,"y":133,"r":6,"fill":"white","stroke":"orange","width":2,"label":"+","color":"orange","size":10},
    {"id":"a22","kind":"rect","x":127,"y":157,"w":16,"h":16,"rx":3,"fill":"#fee2e2","stroke":"red","width":1.2,"label":"−","color":"red","size":13},
    {"id":"h22","kind":"circle","x":122,"y":178,"r":6,"fill":"white","stroke":"orange","width":2,"label":"+","color":"orange","size":10},
    {"id":"a30","kind":"rect","x":172,"y":67,"w":16,"h":16,"rx":3,"fill":"#fee2e2","stroke":"red","width":1.2,"label":"−","color":"red","size":13},
    {"id":"h30","kind":"circle","x":167,"y":88,"r":6,"fill":"white","stroke":"orange","width":2,"label":"+","color":"orange","size":10},
    {"id":"a31","kind":"rect","x":172,"y":112,"w":16,"h":16,"rx":3,"fill":"#fee2e2","stroke":"red","width":1.2,"label":"−","color":"red","size":13},
    {"id":"h31","kind":"circle","x":167,"y":133,"r":6,"fill":"white","stroke":"orange","width":2,"label":"+","color":"orange","size":10},
    {"id":"a32","kind":"rect","x":172,"y":157,"w":16,"h":16,"rx":3,"fill":"#fee2e2","stroke":"red","width":1.2,"label":"−","color":"red","size":13},
    {"id":"h32","kind":"circle","x":167,"y":178,"r":6,"fill":"white","stroke":"orange","width":2,"label":"+","color":"orange","size":10},
    {"id":"d00","kind":"rect","x":212,"y":67,"w":16,"h":16,"rx":3,"fill":"#dbeafe","stroke":"blue","width":1.2,"label":"+","color":"blue","size":13},
    {"id":"e00","kind":"circle","x":233,"y":88,"r":6,"fill":"blue","label":"−","color":"white","size":10},
    {"id":"d01","kind":"rect","x":212,"y":112,"w":16,"h":16,"rx":3,"fill":"#dbeafe","stroke":"blue","width":1.2,"label":"+","color":"blue","size":13},
    {"id":"e01","kind":"circle","x":233,"y":133,"r":6,"fill":"blue","label":"−","color":"white","size":10},
    {"id":"d02","kind":"rect","x":212,"y":157,"w":16,"h":16,"rx":3,"fill":"#dbeafe","stroke":"blue","width":1.2,"label":"+","color":"blue","size":13},
    {"id":"e02","kind":"circle","x":233,"y":178,"r":6,"fill":"blue","label":"−","color":"white","size":10},
    {"id":"d10","kind":"rect","x":257,"y":67,"w":16,"h":16,"rx":3,"fill":"#dbeafe","stroke":"blue","width":1.2,"label":"+","color":"blue","size":13},
    {"id":"e10","kind":"circle","x":278,"y":88,"r":6,"fill":"blue","label":"−","color":"white","size":10},
    {"id":"d11","kind":"rect","x":257,"y":112,"w":16,"h":16,"rx":3,"fill":"#dbeafe","stroke":"blue","width":1.2,"label":"+","color":"blue","size":13},
    {"id":"e11","kind":"circle","x":278,"y":133,"r":6,"fill":"blue","label":"−","color":"white","size":10},
    {"id":"d12","kind":"rect","x":257,"y":157,"w":16,"h":16,"rx":3,"fill":"#dbeafe","stroke":"blue","width":1.2,"label":"+","color":"blue","size":13},
    {"id":"e12","kind":"circle","x":278,"y":178,"r":6,"fill":"blue","label":"−","color":"white","size":10},
    {"id":"d20","kind":"rect","x":302,"y":67,"w":16,"h":16,"rx":3,"fill":"#dbeafe","stroke":"blue","width":1.2,"label":"+","color":"blue","size":13},
    {"id":"e20","kind":"circle","x":323,"y":88,"r":6,"fill":"blue","label":"−","color":"white","size":10},
    {"id":"d21","kind":"rect","x":302,"y":112,"w":16,"h":16,"rx":3,"fill":"#dbeafe","stroke":"blue","width":1.2,"label":"+","color":"blue","size":13},
    {"id":"e21","kind":"circle","x":323,"y":133,"r":6,"fill":"blue","label":"−","color":"white","size":10},
    {"id":"d22","kind":"rect","x":302,"y":157,"w":16,"h":16,"rx":3,"fill":"#dbeafe","stroke":"blue","width":1.2,"label":"+","color":"blue","size":13},
    {"id":"e22","kind":"circle","x":323,"y":178,"r":6,"fill":"blue","label":"−","color":"white","size":10},
    {"id":"d30","kind":"rect","x":347,"y":67,"w":16,"h":16,"rx":3,"fill":"#dbeafe","stroke":"blue","width":1.2,"label":"+","color":"blue","size":13},
    {"id":"e30","kind":"circle","x":368,"y":88,"r":6,"fill":"blue","label":"−","color":"white","size":10},
    {"id":"d31","kind":"rect","x":347,"y":112,"w":16,"h":16,"rx":3,"fill":"#dbeafe","stroke":"blue","width":1.2,"label":"+","color":"blue","size":13},
    {"id":"e31","kind":"circle","x":368,"y":133,"r":6,"fill":"blue","label":"−","color":"white","size":10},
    {"id":"d32","kind":"rect","x":347,"y":157,"w":16,"h":16,"rx":3,"fill":"#dbeafe","stroke":"blue","width":1.2,"label":"+","color":"blue","size":13},
    {"id":"e32","kind":"circle","x":368,"y":178,"r":6,"fill":"blue","label":"−","color":"white","size":10},
    {"id":"depltag","kind":"text","x":200,"y":215,"text":"depletion region","size":11,"weight":"bold","anchor":"middle","fill":"#b45309","opacity":0},
    {"id":"legend","kind":"text","x":200,"y":236,"text":"squares: fixed ions   ·   circles: mobile carriers","size":10,"anchor":"middle","fill":"grey"},
    {"id":"wall","kind":"line","x1":200,"y1":36,"x2":200,"y2":204,"stroke":"navy","width":4}
  ],
  "steps": [
    {"caption":"We start with two separate pieces: p-type on the left, full of **holes** in orange, and n-type on the right, full of **electrons** in blue. The squares are the fixed dopant ions, so each piece is neutral on its own."},
    {"caption":"Now we join them. The n-side is crowded with electrons and the p-side has hardly any, so the electrons start to **diffuse** across. The holes do exactly the same in the other direction.","ms":1400,"set":{"wall":{"opacity":0},"e00":{"x":196,"y":88,"delay":0},"h30":{"x":204,"y":88,"delay":0},"e01":{"x":196,"y":133,"delay":0.15},"h31":{"x":204,"y":133,"delay":0.15},"e02":{"x":196,"y":178,"delay":0.3},"h32":{"x":204,"y":178,"delay":0.3}}},
    {"caption":"Watch what happens where they meet. Each electron drops into a hole, they **recombine**, and both of them disappear.","ms":1200,"set":{"e00":{"opacity":0,"r":2,"delay":0},"h30":{"opacity":0,"r":2,"delay":0},"e01":{"opacity":0,"r":2,"delay":0.15},"h31":{"opacity":0,"r":2,"delay":0.15},"e02":{"opacity":0,"r":2,"delay":0.3},"h32":{"opacity":0,"r":2,"delay":0.3}}},
    {"caption":"So what's left near the junction? Only the **fixed ions**: negative ones on the p-side and positive ones on the n-side. There are no mobile carriers here any more, but there's plenty of charge, and that strip is our **depletion region**.","ms":1200,"set":{"depl":{"opacity":1},"depltag":{"opacity":1,"delay":0.3},"a30":{"width":2.5},"d00":{"width":2.5},"a31":{"width":2.5},"d01":{"width":2.5},"a32":{"width":2.5},"d02":{"width":2.5}}}
  ]
}
~~~

> **Watch out.** "Depleted" doesn't mean empty. The atoms and the crystal lattice are all still there. The only thing missing is the **mobile carriers**.

## Electric field and potential barrier

Now think about what you've got: positive charge on one side, negative charge on the other. What does that create? An **electric field**, pointing **from the n-side towards the p-side**.

That field does two jobs at the same time:

- It sets up a **potential barrier** that pushes back against further diffusion of majority carriers. Diffusion created the field, and now the field holds diffusion back.
- It sweeps any **minority carriers** that wander into it across the junction. That field-driven movement is called **drift**.

~~~visual
{
  "type": "scene",
  "title": "The field, the barrier and drift",
  "width": 400,
  "height": 245,
  "alt": "The depletion region with an electric field arrow pointing from the n-side to the p-side. An n-side electron trying to cross is pushed back, while a minority electron from the p-side is swept across.",
  "elements": [
    {"id":"depl","kind":"rect","x":160,"y":42,"w":80,"h":156,"rx":6,"fill":"#fef3c7","opacity":1},
    {"id":"pbox","kind":"rect","x":20,"y":42,"w":180,"h":156,"rx":10,"stroke":"#fdba74","width":1.5},
    {"id":"nbox","kind":"rect","x":200,"y":42,"w":180,"h":156,"rx":10,"stroke":"#93c5fd","width":1.5},
    {"id":"ptag","kind":"text","x":110,"y":30,"text":"p-type","size":13,"weight":"bold","anchor":"middle","fill":"orange"},
    {"id":"ntag","kind":"text","x":290,"y":30,"text":"n-type","size":13,"weight":"bold","anchor":"middle","fill":"blue"},
    {"id":"a00","kind":"rect","x":37,"y":67,"w":16,"h":16,"rx":3,"fill":"#fee2e2","stroke":"red","width":1.2,"label":"−","color":"red","size":13},
    {"id":"h00","kind":"circle","x":32,"y":88,"r":6,"fill":"white","stroke":"orange","width":2,"label":"+","color":"orange","size":10},
    {"id":"a01","kind":"rect","x":37,"y":112,"w":16,"h":16,"rx":3,"fill":"#fee2e2","stroke":"red","width":1.2,"label":"−","color":"red","size":13},
    {"id":"h01","kind":"circle","x":32,"y":133,"r":6,"fill":"white","stroke":"orange","width":2,"label":"+","color":"orange","size":10},
    {"id":"a02","kind":"rect","x":37,"y":157,"w":16,"h":16,"rx":3,"fill":"#fee2e2","stroke":"red","width":1.2,"label":"−","color":"red","size":13},
    {"id":"h02","kind":"circle","x":32,"y":178,"r":6,"fill":"white","stroke":"orange","width":2,"label":"+","color":"orange","size":10},
    {"id":"a10","kind":"rect","x":82,"y":67,"w":16,"h":16,"rx":3,"fill":"#fee2e2","stroke":"red","width":1.2,"label":"−","color":"red","size":13},
    {"id":"h10","kind":"circle","x":77,"y":88,"r":6,"fill":"white","stroke":"orange","width":2,"label":"+","color":"orange","size":10},
    {"id":"a11","kind":"rect","x":82,"y":112,"w":16,"h":16,"rx":3,"fill":"#fee2e2","stroke":"red","width":1.2,"label":"−","color":"red","size":13},
    {"id":"h11","kind":"circle","x":77,"y":133,"r":6,"fill":"white","stroke":"orange","width":2,"label":"+","color":"orange","size":10},
    {"id":"a12","kind":"rect","x":82,"y":157,"w":16,"h":16,"rx":3,"fill":"#fee2e2","stroke":"red","width":1.2,"label":"−","color":"red","size":13},
    {"id":"h12","kind":"circle","x":77,"y":178,"r":6,"fill":"white","stroke":"orange","width":2,"label":"+","color":"orange","size":10},
    {"id":"a20","kind":"rect","x":127,"y":67,"w":16,"h":16,"rx":3,"fill":"#fee2e2","stroke":"red","width":1.2,"label":"−","color":"red","size":13},
    {"id":"h20","kind":"circle","x":122,"y":88,"r":6,"fill":"white","stroke":"orange","width":2,"label":"+","color":"orange","size":10},
    {"id":"a21","kind":"rect","x":127,"y":112,"w":16,"h":16,"rx":3,"fill":"#fee2e2","stroke":"red","width":1.2,"label":"−","color":"red","size":13},
    {"id":"h21","kind":"circle","x":122,"y":133,"r":6,"fill":"white","stroke":"orange","width":2,"label":"+","color":"orange","size":10},
    {"id":"a22","kind":"rect","x":127,"y":157,"w":16,"h":16,"rx":3,"fill":"#fee2e2","stroke":"red","width":1.2,"label":"−","color":"red","size":13},
    {"id":"h22","kind":"circle","x":122,"y":178,"r":6,"fill":"white","stroke":"orange","width":2,"label":"+","color":"orange","size":10},
    {"id":"a30","kind":"rect","x":172,"y":67,"w":16,"h":16,"rx":3,"fill":"#fee2e2","stroke":"red","width":2.5,"label":"−","color":"red","size":13},
    {"id":"a31","kind":"rect","x":172,"y":112,"w":16,"h":16,"rx":3,"fill":"#fee2e2","stroke":"red","width":2.5,"label":"−","color":"red","size":13},
    {"id":"a32","kind":"rect","x":172,"y":157,"w":16,"h":16,"rx":3,"fill":"#fee2e2","stroke":"red","width":2.5,"label":"−","color":"red","size":13},
    {"id":"d00","kind":"rect","x":212,"y":67,"w":16,"h":16,"rx":3,"fill":"#dbeafe","stroke":"blue","width":2.5,"label":"+","color":"blue","size":13},
    {"id":"d01","kind":"rect","x":212,"y":112,"w":16,"h":16,"rx":3,"fill":"#dbeafe","stroke":"blue","width":2.5,"label":"+","color":"blue","size":13},
    {"id":"d02","kind":"rect","x":212,"y":157,"w":16,"h":16,"rx":3,"fill":"#dbeafe","stroke":"blue","width":2.5,"label":"+","color":"blue","size":13},
    {"id":"d10","kind":"rect","x":257,"y":67,"w":16,"h":16,"rx":3,"fill":"#dbeafe","stroke":"blue","width":1.2,"label":"+","color":"blue","size":13},
    {"id":"e10","kind":"circle","x":278,"y":88,"r":6,"fill":"blue","label":"−","color":"white","size":10},
    {"id":"d11","kind":"rect","x":257,"y":112,"w":16,"h":16,"rx":3,"fill":"#dbeafe","stroke":"blue","width":1.2,"label":"+","color":"blue","size":13},
    {"id":"e11","kind":"circle","x":278,"y":133,"r":6,"fill":"blue","label":"−","color":"white","size":10},
    {"id":"d12","kind":"rect","x":257,"y":157,"w":16,"h":16,"rx":3,"fill":"#dbeafe","stroke":"blue","width":1.2,"label":"+","color":"blue","size":13},
    {"id":"e12","kind":"circle","x":278,"y":178,"r":6,"fill":"blue","label":"−","color":"white","size":10},
    {"id":"d20","kind":"rect","x":302,"y":67,"w":16,"h":16,"rx":3,"fill":"#dbeafe","stroke":"blue","width":1.2,"label":"+","color":"blue","size":13},
    {"id":"e20","kind":"circle","x":323,"y":88,"r":6,"fill":"blue","label":"−","color":"white","size":10},
    {"id":"d21","kind":"rect","x":302,"y":112,"w":16,"h":16,"rx":3,"fill":"#dbeafe","stroke":"blue","width":1.2,"label":"+","color":"blue","size":13},
    {"id":"e21","kind":"circle","x":323,"y":133,"r":6,"fill":"blue","label":"−","color":"white","size":10},
    {"id":"d22","kind":"rect","x":302,"y":157,"w":16,"h":16,"rx":3,"fill":"#dbeafe","stroke":"blue","width":1.2,"label":"+","color":"blue","size":13},
    {"id":"e22","kind":"circle","x":323,"y":178,"r":6,"fill":"blue","label":"−","color":"white","size":10},
    {"id":"d30","kind":"rect","x":347,"y":67,"w":16,"h":16,"rx":3,"fill":"#dbeafe","stroke":"blue","width":1.2,"label":"+","color":"blue","size":13},
    {"id":"e30","kind":"circle","x":368,"y":88,"r":6,"fill":"blue","label":"−","color":"white","size":10},
    {"id":"d31","kind":"rect","x":347,"y":112,"w":16,"h":16,"rx":3,"fill":"#dbeafe","stroke":"blue","width":1.2,"label":"+","color":"blue","size":13},
    {"id":"e31","kind":"circle","x":368,"y":133,"r":6,"fill":"blue","label":"−","color":"white","size":10},
    {"id":"d32","kind":"rect","x":347,"y":157,"w":16,"h":16,"rx":3,"fill":"#dbeafe","stroke":"blue","width":1.2,"label":"+","color":"blue","size":13},
    {"id":"e32","kind":"circle","x":368,"y":178,"r":6,"fill":"blue","label":"−","color":"white","size":10},
    {"id":"depltag","kind":"text","x":200,"y":215,"text":"depletion region","size":11,"weight":"bold","anchor":"middle","fill":"#b45309","opacity":1},
    {"id":"legend","kind":"text","x":200,"y":236,"text":"squares: fixed ions   ·   circles: mobile carriers","size":10,"anchor":"middle","fill":"grey"},
    {"id":"field","kind":"arrow","x1":236,"y1":54,"x2":164,"y2":54,"stroke":"purple","width":3,"opacity":0},
    {"id":"fieldtag","kind":"text","x":200,"y":49,"text":"field","size":10,"weight":"bold","anchor":"middle","fill":"purple","opacity":0},
    {"id":"pushed","kind":"text","x":268,"y":150,"text":"pushed back","size":10,"weight":"bold","anchor":"middle","fill":"red","opacity":0},
    {"id":"minor","kind":"circle","x":80,"y":186,"r":6,"fill":"blue","label":"−","color":"white","size":10},
    {"id":"minortag","kind":"text","x":80,"y":212,"text":"minority","size":9,"anchor":"middle","fill":"blue","weight":"bold","opacity":0},
    {"id":"balance","kind":"text","x":200,"y":236,"text":"diffusion ⇄ drift: they balance, net current 0","size":11,"anchor":"middle","fill":"navy","weight":"bold","opacity":0}
  ],
  "steps": [
    {"caption":"Here's the depletion region we just made, with fixed **negative** ions on the p-side and fixed **positive** ions on the n-side."},
    {"caption":"Now think about it: positive charge on one side, negative on the other. That sets up an **electric field**, and it points from n to p.","set":{"field":{"opacity":1},"fieldtag":{"opacity":1}}},
    {"caption":"Watch this electron from the n-side. It tries to diffuse across, but the field pushes it straight back. The field has become a **barrier** to diffusion.","ms":1100,"set":{"e11":{"x":238},"pushed":{"opacity":1,"delay":0.6}}},
    {"caption":"Now look at the lone electron down on the p-side, a **minority** carrier. The moment it wanders into the field, it gets swept right across to the n-side. That's **drift**.","ms":1800,"set":{"e11":{"x":278},"pushed":{"opacity":0},"minortag":{"opacity":1},"minor":{"x":330,"y":186,"delay":0.2}}},
    {"caption":"So at equilibrium we've got two flows balancing each other: diffusion one way and drift the other. The **net current is zero**, even though the carriers never stop moving.","set":{"minortag":{"opacity":0},"legend":{"opacity":0},"balance":{"opacity":1}}}
  ]
}
~~~

> **Pause and think.** The field gets stronger as more carriers diffuse across. So why doesn't diffusion just carry on forever?
>
> **Answer.** Because diffusion builds the very thing that stops it. Every electron that crosses from n to p, and every hole that crosses from p to n, uncovers more fixed ions on either side of the junction. More uncovered ions mean a stronger electric field, and a stronger field means a bigger potential barrier for the majority carriers that are trying to diffuse. So the more diffusion happens, the harder any further diffusion becomes. Eventually the barrier is strong enough to hold it back, and the process limits itself.

## Drift and diffusion

You've now met two different ways that carriers move, so let's put them side by side:

| Movement | What drives it |
|---|---|
| **Diffusion** | A **concentration gradient**: carriers spread from high to low concentration |
| **Drift** | An **electric field**: charged carriers are pushed by the field's force |

At open-circuit thermal equilibrium, the diffusion current and the drift current are **equal in size and opposite in direction**, so the net current is zero. But don't picture a junction where everything has frozen. The carriers are still moving; the two flows simply cancel each other out.

> **Key idea.** At equilibrium, majority-carrier diffusion is balanced by minority-carrier drift. Two equal and opposite currents give no net current through an open-circuit junction.
`

// ───────────────────────────── Topic 5 ─────────────────────────────
const topic5 = String.raw`## Forward bias

So far we've left our junction alone. Now let's connect a battery to it. **Biasing** simply means applying an external voltage across the junction, and which way round you connect it decides everything: the battery either **works against** the built-in barrier or **adds to** it.

Let's start with **forward bias**: the **positive terminal goes to the p-side** and the negative terminal to the n-side.

This time the battery works **against** the built-in barrier. The barrier gets **smaller**, the depletion region **narrows**, and majority carriers can cross much more easily. Turn the voltage up and the forward current **climbs rapidly**.

> **Picture it.** Think of the barrier as a hill the carriers have to climb. Forward bias lowers the hill, so far more of them make it over the top.

You'll often hear that a silicon diode "switches on" at about **0.6–0.7 V**. That's a handy rule of thumb under ordinary conditions, but it isn't a sharp, universal threshold. The real current depends on the diode, its temperature and how much current is flowing. The idea that no current at all flows below the threshold is an introductory simplification.

## Reverse bias

Now swap the connections round. In **reverse bias**, the **negative terminal goes to the p-side** and the positive terminal to the n-side.

This time the battery **adds to** the built-in barrier. The depletion region **widens**, and the majority carriers are pulled away from the junction instead of across it.

An *ideal* diode would pass no reverse current at all. A *real* diode lets through a **small leakage current**, carried by minority carriers, and that leakage depends on temperature. Keep raising the reverse voltage, though, and eventually the junction **breaks down**. That's our next topic.

> **Pause and think.** In reverse bias the barrier blocks the majority carriers. So where does the small reverse current come from?
>
> **Answer.** From the minority carriers. Reverse bias raises the barrier, and that really does block the majority carriers: the electrons on the n-side and the holes on the p-side. But each side also has a few minority carriers, some holes on the n-side and some electrons on the p-side. For them, the field across the junction isn't a barrier at all; it sweeps them straight across. There are only a few of them, so the current they carry is small, and that's the leakage current.

## Forward and reverse bias compared

Here's everything side by side. This table is worth knowing well.

| Feature | Forward bias | Reverse bias |
|---|---|---|
| Connection | + to p, − to n | − to p, + to n |
| Barrier | Reduced | Increased |
| Depletion width | Narrows | Widens |
| Majority carriers crossing | Easier | Strongly opposed |
| Current | Large forward current | Small leakage before breakdown |

~~~visual
{
  "type": "scene",
  "title": "Forward and reverse bias",
  "width": 400,
  "height": 245,
  "control": "slider",
  "sliderLabel": "Battery voltage across the diode",
  "start": 2,
  "alt": "A diode with a slider for the battery voltage from −2 V to +0.7 V. Reverse bias widens the depletion region and raises the barrier hill; forward bias narrows it and lowers the hill, and a dot climbs the steep diode current curve.",
  "elements": [
    {"id":"pbar","kind":"rect","x":30,"y":44,"w":170,"h":36,"rx":8,"fill":"#ffedd5"},
    {"id":"nbar","kind":"rect","x":200,"y":44,"w":170,"h":36,"rx":8,"fill":"#dbeafe"},
    {"id":"depl","kind":"rect","x":171,"y":44,"w":58,"h":36,"fill":"#fdfaf3","stroke":"navy","width":1.2,"dash":true},
    {"id":"pt","kind":"text","x":44,"y":67,"text":"p","size":14,"weight":"bold","fill":"orange"},
    {"id":"nt","kind":"text","x":356,"y":67,"text":"n","size":14,"weight":"bold","fill":"blue"},
    {"id":"dt","kind":"text","x":200,"y":38,"text":"depletion region","size":10,"anchor":"middle","fill":"#b45309","weight":"bold"},
    {"id":"batt","kind":"text","x":200,"y":100,"text":"no battery","size":11,"anchor":"middle","fill":"navy","weight":"bold"},
    {"id":"hilltitle","kind":"text","x":22,"y":124,"text":"Barrier hill","size":10,"weight":"bold","fill":"navy"},
    {"id":"hillfill","kind":"curve","points":[[22,204.2],[32.5,204.2],[43,204.2],[53.5,204.2],[64,204.3],[74.5,204.5],[85,205.5],[95.5,208.8],[106,216.1],[116.5,223.4],[127,226.7],[137.5,227.7],[148,227.9],[158.5,228],[169,228],[179.5,228],[190,228],[190,236],[22,236]],"fill":"#fef3c7","stroke":"none","width":0},
    {"id":"hill","kind":"curve","points":[[22,204.2],[32.5,204.2],[43,204.2],[53.5,204.2],[64,204.3],[74.5,204.5],[85,205.5],[95.5,208.8],[106,216.1],[116.5,223.4],[127,226.7],[137.5,227.7],[148,227.9],[158.5,228],[169,228],[179.5,228],[190,228]],"stroke":"orange","width":3},
    {"id":"ivtitle","kind":"text","x":222,"y":124,"text":"Current vs voltage","size":10,"weight":"bold","fill":"navy"},
    {"id":"vaxis","kind":"arrow","x1":222,"y1":200,"x2":392,"y2":200,"stroke":"grey","width":1.5},
    {"id":"iaxis","kind":"arrow","x1":343.73333333333335,"y1":238,"x2":343.73333333333335,"y2":128,"stroke":"grey","width":1.5},
    {"id":"vlabel","kind":"text","x":392,"y":214,"text":"V","size":10,"anchor":"end","fill":"grey","weight":"bold"},
    {"id":"ilabel","kind":"text","x":349.73333333333335,"y":137,"text":"I","size":10,"fill":"grey","weight":"bold"},
    {"id":"iv","kind":"curve","points":[[222,203],[226.1,203],[230.2,203],[234.2,203],[238.3,203],[242.4,203],[246.5,203],[250.6,203],[254.6,203],[258.7,203],[262.8,203],[266.9,203],[271,203],[275.1,203],[279.1,203],[283.2,203],[287.3,203],[291.4,203],[295.5,203],[299.5,203],[303.6,203],[307.7,203],[311.8,203],[315.9,203],[319.9,203],[324,203],[328.1,203],[332.2,203],[336.3,203],[340.3,203],[344.4,200],[348.5,200],[352.6,200],[356.7,200],[360.7,199.9],[364.8,199.7],[368.9,199.2],[373,197.5],[377.1,192.3],[381.2,176.2],[385.2,126]],"stroke":"navy","width":2.5},
    {"id":"dot","kind":"circle","x":343.7,"y":200,"r":6,"fill":"orange","stroke":"white","width":2},
    {"id":"itext","kind":"text","x":282,"y":150,"text":"no net current","size":10,"anchor":"middle","fill":"orange","weight":"bold"}
  ],
  "steps": [
    {"label":"−2 V","caption":"**Reverse bias, −2 V**, with the negative terminal on p. The battery adds to the barrier, so look how tall the hill is and how wide the depletion region has become. Only a tiny leakage current gets through.","set":{"depl":{"x":150,"w":100},"hill":{"points":[[22,136.3],[32.5,136.5],[43,136.8],[53.5,137.6],[64,139.4],[74.5,143.2],[85,150.9],[95.5,164.1],[106,182.1],[116.5,200.1],[127,213.3],[137.5,221],[148,224.8],[158.5,226.6],[169,227.4],[179.5,227.7],[190,227.9]]},"hillfill":{"points":[[22,136.3],[32.5,136.5],[43,136.8],[53.5,137.6],[64,139.4],[74.5,143.2],[85,150.9],[95.5,164.1],[106,182.1],[116.5,200.1],[127,213.3],[137.5,221],[148,224.8],[158.5,226.6],[169,227.4],[179.5,227.7],[190,227.9],[190,236],[22,236]]},"dot":{"x":233.1,"y":203},"batt":{"text":"− to p (reverse)"},"itext":{"text":"tiny leakage"}}},
    {"label":"−1 V","caption":"**Reverse bias, −1 V.** We've eased off a little, but the hill is still taller and the depletion region still wider than with no battery at all. And it's still only leakage.","set":{"depl":{"x":160,"w":80},"hill":{"points":[[22,170.2],[32.5,170.2],[43,170.3],[53.5,170.5],[64,171.1],[74.5,172.7],[85,176.7],[95.5,185.3],[106,199.1],[116.5,212.9],[127,221.5],[137.5,225.5],[148,227.1],[158.5,227.7],[169,227.9],[179.5,228],[190,228]]},"hillfill":{"points":[[22,170.2],[32.5,170.2],[43,170.3],[53.5,170.5],[64,171.1],[74.5,172.7],[85,176.7],[95.5,185.3],[106,199.1],[116.5,212.9],[127,221.5],[137.5,225.5],[148,227.1],[158.5,227.7],[169,227.9],[179.5,228],[190,228],[190,236],[22,236]]},"dot":{"x":288.4,"y":203},"batt":{"text":"− to p (reverse)"},"itext":{"text":"tiny leakage"}}},
    {"label":"0 V","caption":"**No battery.** This is the built-in barrier on its own. Diffusion and drift balance out, so there's no net current. Now drag the slider either way and watch what changes.","set":{"depl":{"x":171,"w":58},"hill":{"points":[[22,204.2],[32.5,204.2],[43,204.2],[53.5,204.2],[64,204.3],[74.5,204.5],[85,205.5],[95.5,208.8],[106,216.1],[116.5,223.4],[127,226.7],[137.5,227.7],[148,227.9],[158.5,228],[169,228],[179.5,228],[190,228]]},"hillfill":{"points":[[22,204.2],[32.5,204.2],[43,204.2],[53.5,204.2],[64,204.3],[74.5,204.5],[85,205.5],[95.5,208.8],[106,216.1],[116.5,223.4],[127,226.7],[137.5,227.7],[148,227.9],[158.5,228],[169,228],[179.5,228],[190,228],[190,236],[22,236]]},"dot":{"x":343.7,"y":200},"batt":{"text":"no battery"},"itext":{"text":"no net current"}}},
    {"label":"+0.4 V","caption":"**Forward bias, +0.4 V**, with positive on p. This time the battery works against the barrier: the hill drops and the depletion region narrows. A small current starts to flow.","set":{"depl":{"x":179,"w":42},"hill":{"points":[[22,217.8],[32.5,217.8],[43,217.8],[53.5,217.8],[64,217.8],[74.5,217.8],[85,218],[95.5,219],[106,222.9],[116.5,226.8],[127,227.8],[137.5,228],[148,228],[158.5,228],[169,228],[179.5,228],[190,228]]},"hillfill":{"points":[[22,217.8],[32.5,217.8],[43,217.8],[53.5,217.8],[64,217.8],[74.5,217.8],[85,218],[95.5,219],[106,222.9],[116.5,226.8],[127,227.8],[137.5,228],[148,228],[158.5,228],[169,228],[179.5,228],[190,228],[190,236],[22,236]]},"dot":{"x":365.9,"y":199.7},"batt":{"text":"+ to p (forward)"},"itext":{"text":"small current"}}},
    {"label":"+0.7 V","caption":"**Forward bias, +0.7 V.** The hill is almost gone, so majority carriers cross easily. Look at the curve: the current is shooting up the steep part.","set":{"depl":{"x":186,"w":28},"hill":{"points":[[22,226],[32.5,226],[43,226],[53.5,226],[64,226],[74.5,226],[85,226],[95.5,226.1],[106,227],[116.5,227.9],[127,228],[137.5,228],[148,228],[158.5,228],[169,228],[179.5,228],[190,228]]},"hillfill":{"points":[[22,226],[32.5,226],[43,226],[53.5,226],[64,226],[74.5,226],[85,226],[95.5,226.1],[106,227],[116.5,227.9],[127,228],[137.5,228],[148,228],[158.5,228],[169,228],[179.5,228],[190,228],[190,236],[22,236]]},"dot":{"x":382.5,"y":165.7},"batt":{"text":"+ to p (forward)"},"itext":{"text":"large current"}}}
  ]
}
~~~

> **Watch out.** A quick way to remember the connection: in forward bias, **p**ositive goes to **p**. Get that one right and reverse bias is simply the opposite.

## The diode I–V characteristic

All of this shows up in one graph: the **I–V characteristic**, which plots the diode's current against the voltage across it.

On the **forward** side, the current stays small at low voltage, then shoots up **steeply** once the junction conducts. On the **reverse** side, only a tiny leakage current flows, until the voltage approaches **breakdown**. Then the reverse current suddenly rises sharply.

That steepness has a practical consequence you should never forget. Because a small change in voltage can cause a large change in current, you must **limit the current** externally, unless the diode is designed to operate in breakdown.
`

// ───────────────────────────── Topic 6 ─────────────────────────────
const topic6 = String.raw`## Zener breakdown

Last time, we left the reverse-biased junction passing only a tiny leakage current. Push the reverse voltage high enough, though, and something dramatic happens: at a critical voltage, the reverse current suddenly **rises sharply**. That's **breakdown**, and it can happen in two different ways, **Zener** and **avalanche**.

Before we look at either one, a word of warning. In an ordinary diode, breakdown without a current limit can **damage** the device. Some diodes, called **Zener diodes**, are designed to operate in breakdown on purpose, as long as they stay within their ratings.

### How Zener breakdown works

Zener breakdown is associated with **heavily doped** junctions. Heavy doping gives a **narrow** depletion region, and with a narrow region you get a **very strong electric field** across it.

That field is strong enough to let electrons **tunnel** straight from the valence band into available states across the junction. The field alone produces a large number of charge carriers, and a large reverse current flows.

> **Key idea.** Zener breakdown is **strong-field tunnelling**. No collisions are needed; the field does all the work.

## Avalanche breakdown

Avalanche breakdown works quite differently. It's a chain reaction driven by **impact ionisation**:

1. A minority carrier is accelerated by the reverse-bias field.
2. It picks up enough kinetic energy to **knock a bound electron free** in a collision, which creates a new electron–hole pair.
3. The new carriers are accelerated too, and they knock even more electrons free.

One carrier becomes two, two become four, and so on. That **multiplication** produces a large reverse current.

~~~visual
{
  "type": "scene",
  "title": "Avalanche breakdown",
  "width": 400,
  "height": 225,
  "alt": "One electron crosses a depletion region, colliding with atoms. Each collision frees another electron, so the number doubles from 1 to 2 to 4 to 8, ending in a large reverse current.",
  "elements": [
    {"id":"depl","kind":"rect","x":60,"y":30,"w":280,"h":160,"rx":10,"fill":"#fef3c7"},
    {"id":"pt","kind":"text","x":32,"y":116,"text":"p","size":18,"weight":"bold","anchor":"middle","fill":"orange"},
    {"id":"nt","kind":"text","x":368,"y":116,"text":"n","size":18,"weight":"bold","anchor":"middle","fill":"blue"},
    {"id":"fieldtag","kind":"text","x":200,"y":22,"text":"field speeds electrons towards n →","size":10,"anchor":"middle","fill":"purple","weight":"bold"},
    {"id":"at80_50","kind":"circle","x":80,"y":50,"r":3,"fill":"#cbd5e1"},
    {"id":"at80_80","kind":"circle","x":80,"y":80,"r":3,"fill":"#cbd5e1"},
    {"id":"at80_110","kind":"circle","x":80,"y":110,"r":3,"fill":"#cbd5e1"},
    {"id":"at80_140","kind":"circle","x":80,"y":140,"r":3,"fill":"#cbd5e1"},
    {"id":"at80_170","kind":"circle","x":80,"y":170,"r":3,"fill":"#cbd5e1"},
    {"id":"at120_50","kind":"circle","x":120,"y":50,"r":3,"fill":"#cbd5e1"},
    {"id":"at120_80","kind":"circle","x":120,"y":80,"r":3,"fill":"#cbd5e1"},
    {"id":"at120_110","kind":"circle","x":120,"y":110,"r":3,"fill":"#cbd5e1"},
    {"id":"at120_140","kind":"circle","x":120,"y":140,"r":3,"fill":"#cbd5e1"},
    {"id":"at120_170","kind":"circle","x":120,"y":170,"r":3,"fill":"#cbd5e1"},
    {"id":"at160_50","kind":"circle","x":160,"y":50,"r":3,"fill":"#cbd5e1"},
    {"id":"at160_80","kind":"circle","x":160,"y":80,"r":3,"fill":"#cbd5e1"},
    {"id":"at160_110","kind":"circle","x":160,"y":110,"r":3,"fill":"#cbd5e1"},
    {"id":"at160_140","kind":"circle","x":160,"y":140,"r":3,"fill":"#cbd5e1"},
    {"id":"at160_170","kind":"circle","x":160,"y":170,"r":3,"fill":"#cbd5e1"},
    {"id":"at200_50","kind":"circle","x":200,"y":50,"r":3,"fill":"#cbd5e1"},
    {"id":"at200_80","kind":"circle","x":200,"y":80,"r":3,"fill":"#cbd5e1"},
    {"id":"at200_110","kind":"circle","x":200,"y":110,"r":3,"fill":"#cbd5e1"},
    {"id":"at200_140","kind":"circle","x":200,"y":140,"r":3,"fill":"#cbd5e1"},
    {"id":"at200_170","kind":"circle","x":200,"y":170,"r":3,"fill":"#cbd5e1"},
    {"id":"at240_50","kind":"circle","x":240,"y":50,"r":3,"fill":"#cbd5e1"},
    {"id":"at240_80","kind":"circle","x":240,"y":80,"r":3,"fill":"#cbd5e1"},
    {"id":"at240_110","kind":"circle","x":240,"y":110,"r":3,"fill":"#cbd5e1"},
    {"id":"at240_140","kind":"circle","x":240,"y":140,"r":3,"fill":"#cbd5e1"},
    {"id":"at240_170","kind":"circle","x":240,"y":170,"r":3,"fill":"#cbd5e1"},
    {"id":"at280_50","kind":"circle","x":280,"y":50,"r":3,"fill":"#cbd5e1"},
    {"id":"at280_80","kind":"circle","x":280,"y":80,"r":3,"fill":"#cbd5e1"},
    {"id":"at280_110","kind":"circle","x":280,"y":110,"r":3,"fill":"#cbd5e1"},
    {"id":"at280_140","kind":"circle","x":280,"y":140,"r":3,"fill":"#cbd5e1"},
    {"id":"at280_170","kind":"circle","x":280,"y":170,"r":3,"fill":"#cbd5e1"},
    {"id":"at320_50","kind":"circle","x":320,"y":50,"r":3,"fill":"#cbd5e1"},
    {"id":"at320_80","kind":"circle","x":320,"y":80,"r":3,"fill":"#cbd5e1"},
    {"id":"at320_110","kind":"circle","x":320,"y":110,"r":3,"fill":"#cbd5e1"},
    {"id":"at320_140","kind":"circle","x":320,"y":140,"r":3,"fill":"#cbd5e1"},
    {"id":"at320_170","kind":"circle","x":320,"y":170,"r":3,"fill":"#cbd5e1"},
    {"id":"e0","kind":"circle","x":72,"y":110,"r":6,"fill":"blue","label":"−","color":"white","size":10,"opacity":1},
    {"id":"e1","kind":"circle","x":111,"y":110,"r":6,"fill":"blue","label":"−","color":"white","size":10,"opacity":0},
    {"id":"h1","kind":"circle","x":111,"y":110,"r":5.5,"fill":"white","stroke":"orange","width":2,"label":"+","color":"orange","size":9,"opacity":0},
    {"id":"e2","kind":"circle","x":190,"y":85,"r":6,"fill":"blue","label":"−","color":"white","size":10,"opacity":0},
    {"id":"h2","kind":"circle","x":190,"y":85,"r":5.5,"fill":"white","stroke":"orange","width":2,"label":"+","color":"orange","size":9,"opacity":0},
    {"id":"e3","kind":"circle","x":190,"y":135,"r":6,"fill":"blue","label":"−","color":"white","size":10,"opacity":0},
    {"id":"h3","kind":"circle","x":190,"y":135,"r":5.5,"fill":"white","stroke":"orange","width":2,"label":"+","color":"orange","size":9,"opacity":0},
    {"id":"e4","kind":"circle","x":270,"y":72,"r":6,"fill":"blue","label":"−","color":"white","size":10,"opacity":0},
    {"id":"h4","kind":"circle","x":270,"y":72,"r":5.5,"fill":"white","stroke":"orange","width":2,"label":"+","color":"orange","size":9,"opacity":0},
    {"id":"e5","kind":"circle","x":270,"y":122,"r":6,"fill":"blue","label":"−","color":"white","size":10,"opacity":0},
    {"id":"h5","kind":"circle","x":270,"y":122,"r":5.5,"fill":"white","stroke":"orange","width":2,"label":"+","color":"orange","size":9,"opacity":0},
    {"id":"e6","kind":"circle","x":270,"y":98,"r":6,"fill":"blue","label":"−","color":"white","size":10,"opacity":0},
    {"id":"h6","kind":"circle","x":270,"y":98,"r":5.5,"fill":"white","stroke":"orange","width":2,"label":"+","color":"orange","size":9,"opacity":0},
    {"id":"e7","kind":"circle","x":270,"y":148,"r":6,"fill":"blue","label":"−","color":"white","size":10,"opacity":0},
    {"id":"h7","kind":"circle","x":270,"y":148,"r":5.5,"fill":"white","stroke":"orange","width":2,"label":"+","color":"orange","size":9,"opacity":0},
    {"id":"count","kind":"text","x":200,"y":212,"text":"1 electron","size":13,"anchor":"middle","fill":"navy","weight":"bold"},
    {"id":"current","kind":"arrow","x1":330,"y1":110,"x2":392,"y2":110,"stroke":"blue","width":6,"opacity":0}
  ],
  "steps": [
    {"caption":"Here's a junction under strong reverse bias. One minority electron wanders into the depletion region, and straight away the field starts **speeding it up**."},
    {"caption":"By the time it collides with an atom, it has enough energy to **knock a bound electron free**. That collision creates a new electron–hole pair, so now we've got **two** electrons.","ms":1400,"set":{"count":{"text":"2 electrons"},"e0":{"x":150,"y":85,"opacity":1},"e1":{"x":150,"y":135,"opacity":1,"delay":0.45},"h1":{"opacity":1,"x":81,"delay":0.45}}},
    {"caption":"Both of them get accelerated too, and each one knocks another electron free. Now there are **four**. Notice the new holes drifting off the other way.","ms":1400,"set":{"count":{"text":"4 electrons"},"e0":{"x":230,"y":72,"opacity":1},"e1":{"x":230,"y":122,"opacity":1},"e2":{"x":230,"y":98,"opacity":1,"delay":0.45},"h2":{"opacity":1,"x":160,"delay":0.45},"e3":{"x":230,"y":148,"opacity":1,"delay":0.45},"h3":{"opacity":1,"x":160,"delay":0.45},"h1":{"x":70}}},
    {"caption":"Four become **eight**. Every round doubles the number, and that's exactly what we mean by **multiplication**.","ms":1400,"set":{"count":{"text":"8 electrons"},"e0":{"x":310,"y":65,"opacity":1},"e1":{"x":310,"y":115,"opacity":1},"e2":{"x":310,"y":91,"opacity":1},"e3":{"x":310,"y":141,"opacity":1},"e4":{"x":310,"y":79,"opacity":1,"delay":0.45},"h4":{"opacity":1,"x":240,"delay":0.45},"e5":{"x":310,"y":129,"opacity":1,"delay":0.45},"h5":{"opacity":1,"x":240,"delay":0.45},"e6":{"x":310,"y":105,"opacity":1,"delay":0.45},"h6":{"opacity":1,"x":240,"delay":0.45},"e7":{"x":310,"y":155,"opacity":1,"delay":0.45},"h7":{"opacity":1,"x":240,"delay":0.45},"h1":{"x":70},"h2":{"x":100},"h3":{"x":100}}},
    {"caption":"And out they pour as a **large reverse current**. One single electron set the whole thing off, which is why we call it an **avalanche**.","ms":1400,"set":{"count":{"text":"…and it keeps going"},"current":{"opacity":1,"delay":0.4},"e0":{"x":352,"opacity":0,"delay":0},"e1":{"x":352,"opacity":0,"delay":0.05},"e2":{"x":352,"opacity":0,"delay":0.1},"e3":{"x":352,"opacity":0,"delay":0.15000000000000002},"e4":{"x":352,"opacity":0,"delay":0.2},"e5":{"x":352,"opacity":0,"delay":0.25},"e6":{"x":352,"opacity":0,"delay":0.30000000000000004},"e7":{"x":352,"opacity":0,"delay":0.35000000000000003},"h1":{"x":66,"opacity":0},"h2":{"x":66,"opacity":0},"h3":{"x":66,"opacity":0},"h4":{"x":66,"opacity":0},"h5":{"x":66,"opacity":0},"h6":{"x":66,"opacity":0},"h7":{"x":66,"opacity":0}}}
  ]
}
~~~

> **Picture it.** It's just like a snow avalanche: one small slide knocks loose more snow, which knocks loose even more, until the whole slope is moving.

> **Pause and think.** Zener and avalanche breakdown both give a large reverse current. In one word each, what's the difference in *how* they produce the carriers?
>
> **Answer.** Zener uses **tunnelling**; avalanche uses **collisions**. In Zener breakdown, heavy doping makes the depletion region narrow, and the field across it is so strong that electrons tunnel straight across: the field does all the work, and no collisions are needed. In avalanche breakdown, a carrier is accelerated by the field until it has enough energy to knock a bound electron free in a collision. The new carriers are accelerated too and knock even more electrons free, so the number multiplies. Same result, a large reverse current, but two very different ways of getting there.

## Zener and avalanche compared

| Feature | Zener | Avalanche |
|---|---|---|
| Typical junction | Heavily doped; narrow depletion | More lightly doped; wider depletion |
| Mechanism | Strong-field tunnelling | Impact ionisation and multiplication |
| Physical picture | The field lets electrons tunnel | Energetic carriers knock other electrons free |

As a rough guide, breakdown **below about 5 V** is usually Zener, and **above about 7 V** it's more likely to be avalanche. Treat that as a teaching guideline, not a hard boundary: real devices can involve a mix of both mechanisms.
`

// ───────────────────────────── Topic 7 ─────────────────────────────
const topic7 = String.raw`## Before contact

So far we've explained the PN junction with charges, fields and moving carriers. Now let's look at the very same junction through a different lens: **energy-band diagrams** and the **Fermi energy**.

Think of the Fermi energy as a reference level linked to the electron population. Here's the rule that drives everything in this topic: in a system at **thermal equilibrium**, the Fermi level is **the same everywhere** in the connected system.

Before the p-side and the n-side are joined, though, their Fermi levels sit in different places relative to their own band edges:

- in **n-type** material it lies **closer to the conduction band**, because electrons are the majority;
- in **p-type** material it lies **closer to the valence band**, because holes are the majority.

So the two sides start out mismatched, and something has to give when they touch.

> **Picture it.** Join two water tanks, filled to different heights, with a pipe. Water flows until both surfaces are at the same level. When p and n are joined, carriers flow until the Fermi levels line up in much the same way.

## After contact: equilibrium

When the two regions are joined, carriers diffuse across the boundary, exactly as we saw before. That redistribution builds the **depletion region** and the **built-in potential**.

The built-in potential then **bends the energy bands** until the Fermi level is **constant across the whole junction**. And that bend is the barrier itself: the built-in potential opposing any further diffusion of majority carriers.

~~~visual
{
  "type": "scene",
  "title": "Lining up the Fermi levels",
  "width": 400,
  "height": 235,
  "alt": "Energy-band diagrams of p-type and n-type material. Before contact their Fermi levels sit at different heights; after contact the n-side bands shift down, the bands bend at the junction, and the Fermi level becomes one flat line. The bend is the built-in barrier.",
  "elements": [
    {"id":"ptag","kind":"text","x":100,"y":20,"text":"p-type","size":12,"weight":"bold","anchor":"middle","fill":"orange"},
    {"id":"ntag","kind":"text","x":300,"y":20,"text":"n-type","size":12,"weight":"bold","anchor":"middle","fill":"blue"},
    {"id":"ec","kind":"curve","points":[[20,52],[40,52],[60,52],[80,52],[100,52],[120,52],[140,52],[160,52],[180,52],[200,52],[220,52],[240,52],[260,52],[280,52],[300,52],[320,52],[340,52],[360,52],[380,52]],"stroke":"navy","width":3},
    {"id":"ev","kind":"curve","points":[[20,142],[40,142],[60,142],[80,142],[100,142],[120,142],[140,142],[160,142],[180,142],[200,142],[220,142],[240,142],[260,142],[280,142],[300,142],[320,142],[340,142],[360,142],[380,142]],"stroke":"navy","width":3},
    {"id":"gap","kind":"rect","x":189,"y":30,"w":22,"h":200,"fill":"#fdfaf3"},
    {"id":"efp","kind":"line","x1":20,"y1":127,"x2":186,"y2":127,"stroke":"orange","width":2,"dash":true},
    {"id":"efn","kind":"line","x1":214,"y1":67,"x2":380,"y2":67,"stroke":"orange","width":2,"dash":true},
    {"id":"ecl","kind":"text","x":22,"y":46,"text":"E_C","size":11,"fill":"navy","weight":"bold"},
    {"id":"evl","kind":"text","x":22,"y":158,"text":"E_V","size":11,"fill":"navy","weight":"bold"},
    {"id":"efpl","kind":"text","x":22,"y":121,"text":"E_F","size":11,"fill":"orange","weight":"bold"},
    {"id":"efnl","kind":"text","x":378,"y":61,"text":"E_F","size":11,"anchor":"end","fill":"orange","weight":"bold"},
    {"id":"guide","kind":"line","x1":230,"y1":112,"x2":140,"y2":112,"stroke":"grey","width":1.2,"dash":true,"opacity":0},
    {"id":"barrier","kind":"arrow","x1":150,"y1":111,"x2":150,"y2":55,"stroke":"purple","width":2.5,"opacity":0},
    {"id":"barrierl","kind":"text","x":143,"y":88,"text":"built-in barrier","size":10,"anchor":"end","fill":"purple","weight":"bold","opacity":0},
    {"id":"el","kind":"circle","x":330,"y":105,"r":6,"fill":"blue","label":"−","color":"white","size":10,"opacity":0}
  ],
  "steps": [
    {"caption":"Before contact, we have two separate pieces. In p-type the Fermi level $E_F$ sits down near the valence band; in n-type it sits up near the conduction band. They don't match."},
    {"caption":"Now we join them. Carriers diffuse until the Fermi level is **the same everywhere**, and to make that happen, the n-side's bands slide down and **bend** across the junction.","ms":1600,"set":{"gap":{"opacity":0},"ec":{"points":[[20,52],[40,52],[60,52],[80,52],[100,52],[120,52],[140,52.1],[160,52.7],[180,57.9],[200,82],[220,106.1],[240,111.3],[260,111.9],[280,112],[300,112],[320,112],[340,112],[360,112],[380,112]]},"ev":{"points":[[20,142],[40,142],[60,142],[80,142],[100,142],[120,142],[140,142.1],[160,142.7],[180,147.9],[200,172],[220,196.1],[240,201.3],[260,201.9],[280,202],[300,202],[320,202],[340,202],[360,202],[380,202]]},"efn":{"x1":186,"y1":127,"y2":127},"efnl":{"y":121}}},
    {"caption":"Now look closely at that bend, because it **is** the barrier. An electron sitting in the n-side's conduction band would have to climb all the way up that hill to reach the p-side.","set":{"guide":{"opacity":1},"barrier":{"opacity":1},"barrierl":{"opacity":1,"delay":0.3},"el":{"opacity":1}}},
    {"caption":"Let's watch one try. It starts up the slope, but most electrons simply don't have the energy to make it to the top.","ms":1300,"set":{"el":{"x":212,"y":89}}},
    {"caption":"So it rolls back down. The built-in potential is holding back any more diffusion of majority carriers, and that's **equilibrium**: one flat Fermi level and a steady barrier.","ms":1100,"set":{"el":{"x":330,"y":105}}}
  ]
}
~~~

> **Pause and think.** You're shown the band diagram of a junction with no battery connected, and the Fermi level is higher on one side than the other. What can you conclude?
>
> **Answer.** That the junction is not at equilibrium. The rule is that at thermal equilibrium, the Fermi level is the same everywhere in the connected system. With no battery connected, nothing is holding the junction away from equilibrium, so a difference means carriers are still diffusing across and the bands haven't finished bending. Once enough charge has moved, the built-in potential bends the bands until the Fermi level is flat. Think back to the water tanks: if the levels are still different, the water is still flowing.

## Applied bias

Now let's bring the battery back. Write $V_0$ for the built-in potential and $V_{\text{ext}}$ for the applied voltage.

- **Forward bias** shrinks the barrier from about $|V_0|$ to $|V_0| - |V_{\text{ext}}|$, so carriers are injected across far more easily.
- **Reverse bias** grows it to about $|V_0| + |V_{\text{ext}}|$, so majority carriers find it even harder to cross.

There's a subtle point here, and it's worth slowing down for. Once a battery is connected, the junction is **no longer in thermal equilibrium**. So we can't describe the whole device with a single, uniform Fermi level any more: the Fermi energies on the two sides no longer have to line up.

> **Key idea.** You now have two pictures of the same junction. The depletion-region picture uses fixed ions, an electric field and moving carriers. The energy-band picture uses bending bands and energy levels. They aren't competing theories; they're two ways of describing one physical junction.
`

// ───────────────────────────── Topic 8 ─────────────────────────────
const topic8 = String.raw`## What you should now be able to do

You've covered a lot of ground in this lesson, so before the final quiz, let's check where you stand. By now you should be able to:

- explain how **atomic bonding and energy bands** determine electrical behaviour;
- describe intrinsic carrier **generation, recombination** and how they depend on temperature;
- tell **intrinsic, n-type and p-type** semiconductors apart;
- use the **mass-action law** to relate electron and hole concentrations;
- explain **drift, diffusion and equilibrium** in a PN junction;
- predict how **forward and reverse bias** affect depletion width and current;
- distinguish **Zener from avalanche** breakdown, and read a diode I–V curve;
- explain how **Fermi energy diagrams** describe junction formation and bias.

If any of these feel shaky, go back to that topic now. It's much quicker than struggling through the quiz.

## Distinctions to memorise

Most mistakes in this area come from mixing up pairs of ideas that sound alike. Here are the eight that matter most:

| Don't confuse | The difference |
|---|---|
| Electron vs hole | An electron is a negatively charged particle; a hole is a missing-electron state that behaves as a positive carrier |
| Intrinsic vs extrinsic | Intrinsic is undoped; extrinsic is intentionally doped |
| Donor vs acceptor | A donor supplies an electron (n-type); an acceptor accepts an electron and creates holes (p-type) |
| Majority vs minority | Majority carriers are more numerous; minority carriers are fewer but not absent |
| Drift vs diffusion | Drift is driven by an electric field; diffusion by a concentration gradient |
| Depletion vs empty space | The depletion region lacks mobile carriers, not atoms or lattice |
| Forward vs reverse bias | Forward reduces the barrier and narrows depletion; reverse increases the barrier and widens depletion |
| Zener vs avalanche | Zener is strong-field tunnelling; avalanche is impact ionisation and carrier multiplication |

> **Pause and think.** A battery is connected across a bar of evenly doped silicon. Which kind of current flows: drift or diffusion?
>
> **Answer.** Drift. Each kind of movement has its own cause: an electric field drives drift, and a concentration gradient drives diffusion. Connecting the battery sets up an electric field along the bar, so the carriers drift. Because the doping is even, the carriers are spread evenly from one end to the other, so there's no gradient and no diffusion. Whenever you're asked which current flows, ask which cause is present.

## Scope and important clarifications

Let me be honest about where this lesson simplified things, so nothing catches you out later:

- **Band-gap values** are approximate and depend on conditions such as temperature.
- **"No current below the forward threshold"** is a simplified model. Real diode current changes smoothly with voltage.
- **The 5 V / 7 V rule** for Zener versus avalanche breakdown is a guideline, not a strict boundary.
- **Diagrams** often carry more information than the text, so study the energy-band and PN-junction figures alongside these notes.
- **Diode circuits** and wider applications come later, and need further study.

Altogether, this lesson covered atomic structure and bonding, energy bands, intrinsic carriers, doping, PN-junction formation and equilibrium, forward and reverse bias, breakdown, and Fermi-energy diagrams.

## Final self-check

This is your last stop before the final quiz. Try to answer each of these **out loud, without looking back**:

1. Why does a broken covalent bond produce **both an electron and a hole**?
2. Can you draw and label the **valence band, conduction band and band gap**?
3. Why does intrinsic **resistance fall** as temperature rises?
4. Which are the **majority and minority carriers** in n-type and p-type material?
5. Can you calculate a minority-carrier concentration using $np = n_i^2$?
6. How does **diffusion create the depletion region** and the built-in field?
7. What's the difference between **drift current and diffusion current**?
8. How does the **depletion width change** under forward and reverse bias?
9. What's the physical difference between **Zener and avalanche** breakdown?
10. Why is the **Fermi level uniform** at equilibrium?

Any "not yet"? Go back to that topic first. When you're ready, the final quiz is waiting.
`

// ───────────────────────────── Quizzes ─────────────────────────────
// Written to the question rules in docs/output-spec.md (section 4): an
// exam-style question, four options of the same kind, every wrong option
// a real student mistake, and most questions needing a reasoning step.
// Each question lists the right answer first; the last argument moves it
// to its place, so the letters come out balanced.
const topicQuizzes: Record<number, QuizWithQuestions[]> = {
  1: [
    quiz("mock-t1-mini", "mini", [
      question(1, "A crystal of pure silicon is cooled to a very low temperature. Why does it conduct so poorly?", "A", [
        ["Its valence electrons are all held in covalent bonds", "Correct. With every valence electron tied up in a bond, almost nothing is free to carry current."],
        ["Its atoms lose their fourth valence electron", "This assumes cooling strips electrons from atoms. Silicon keeps all four; they are simply locked in bonds."],
        ["Its covalent bonds break and trap the electrons", "This gets it backwards. Bonds break when energy is added, and breaking one frees an electron rather than trapping it."],
        ["Its band gap closes, so electrons cannot move", "This misreads the band picture. A smaller gap would make conduction easier, not harder."],
      ], "B"),
      question(2, "In a silicon crystal, a hole is seen to move from left to right. What has actually moved?", "A", [
        ["Valence electrons, stepping from right to left", "Correct. An electron on the right hops left into the vacancy, so the vacancy appears one place further right. Repeat, and the hole drifts right."],
        ["A positive particle, travelling left to right", "This treats the hole as a real particle. It's a missing electron; nothing positive travels."],
        ["Conduction electrons, travelling left to right", "This mixes up the two kinds of carrier. Hole motion is about valence electrons filling vacancies, not free electrons."],
        ["Silicon atoms, shifting from left to right", "This assumes the lattice moves. The atoms stay where they are; only electrons move."],
      ], "D"),
      question(3, "A new material is made by combining indium and phosphorus. How would you class it?", "A", [
        ["A compound semiconductor", "Correct. It combines two elements, like InP in the notes, so it's a compound semiconductor."],
        ["An elemental semiconductor", "This misses that two elements are combined. Elemental semiconductors, like Si and Ge, are made of one."],
        ["A metallic conductor", "This assumes anything made of elements that conduct is a metal. InP is one of the compound semiconductors."],
        ["A tetravalent element", "This mixes up a compound with a single element. Tetravalent describes Si and Ge, each one element."],
      ], "C"),
      question(4, "Around any one silicon atom in the crystal, how many electrons make up its effective outer shell?", "A", [
        ["Eight", "Correct. Its own four valence electrons plus one shared from each of its four neighbours: eight in all."],
        ["Four", "This counts only the atom's own valence electrons and forgets the four it shares from its neighbours."],
        ["Sixteen", "This counts four electrons from each of four neighbours. Each bond only shares one electron from each side."],
        ["Two", "This counts the electrons in a single bond. The atom has four bonds, each holding a shared pair."],
      ], "A"),
      question(5, "Pure silicon at room temperature has $1 \\times 10^{10}$ free electrons per cm³, all from broken bonds. How many holes per cm³ does it have?", "A", [
        ["$1 \\times 10^{10}$", "Correct. Every broken bond makes one free electron and one hole, so the numbers match exactly."],
        ["$2 \\times 10^{10}$", "This counts each electron–hole pair twice. One broken bond gives one hole, not two."],
        ["$5 \\times 10^{9}$", "This splits each pair in half. One broken bond gives one whole electron and one whole hole."],
        ["Zero", "This assumes holes only come from added impurities. In pure silicon every broken bond leaves a hole."],
      ], "D"),
    ], { afterPart: 2 }),
    quiz("mock-t1-check", "checkpoint", [
      question(1, "Material X has a band gap of 0.7 eV and material Y a band gap of 6 eV. At room temperature, which statement is correct?", "A", [
        ["X has more mobile carriers, as its gap is smaller", "Correct. The same thermal energy lifts far more electrons across 0.7 eV than across 6 eV."],
        ["Y has more mobile carriers, as its gap is wider", "This reverses the rule. A wider gap is harder to cross, so fewer electrons reach the conduction band."],
        ["X behaves as an insulator, as its gap is smaller", "This gets the classification backwards. A large gap means insulator; a moderate gap means semiconductor."],
        ["Both conduct equally, as neither has overlapping bands", "This ignores the size of the gap. Without overlapping bands, how well a material conducts depends on how wide its gap is."],
      ], "A"),
      question(2, "An electron gains 2.0 eV of energy. How much is this in joules?", "A", [
        ["$3.2 \\times 10^{-19}$ J", "Correct. $2.0 \\times 1.602 \\times 10^{-19} = 3.2 \\times 10^{-19}$ J."],
        ["$1.6 \\times 10^{-19}$ J", "This is the value of 1 eV. You still need to multiply by 2.0."],
        ["$8.0 \\times 10^{-20}$ J", "This divides by 2 instead of multiplying."],
        ["$3.2 \\times 10^{19}$ J", "The exponent's sign is wrong. An electron volt is a tiny energy, so the power of ten must be negative."],
      ], "C"),
      question(3, "A student writes: \"The band gap is a thin empty space in the crystal where electrons can't go.\" What is wrong with this?", "A", [
        ["The gap is a range of energies, not a region of space", "Correct. No electron states exist between $E_V$ and $E_C$, but nothing is physically missing from the crystal."],
        ["Nothing: it is a region of the crystal with no atoms", "This repeats the student's mistake. The gap is on the energy scale, not a hole in the material."],
        ["The gap is full of holes, so it isn't empty", "This mixes up holes and the band gap. Holes are missing electrons in the valence band, not something inside the gap."],
        ["Only metals have a gap; silicon's bands overlap", "This reverses it. Overlapping bands describe conductors; silicon has a moderate gap."],
      ], "C"),
    ]),
  ],
  2: [
    quiz("mock-t2-mini", "mini", [
      question(1, "Intrinsic silicon is warmed from 300 K to 350 K and left to settle. What happens to $n$ and $p$?", "A", [
        ["Both rise, and they stay equal", "Correct. More bonds break, and every broken bond makes one electron and one hole, so $n$ and $p$ rise together."],
        ["$n$ rises, but $p$ stays the same", "This forgets that each freed electron leaves a hole behind. In pure material they're always made in pairs."],
        ["$n$ rises and $p$ falls by the same amount", "This assumes electrons are taken from holes. Generation creates both carriers, so both increase."],
        ["Neither changes, as no dopant was added", "This assumes doping is the only source of carriers. Heat alone creates electron–hole pairs."],
      ], "A"),
      question(2, "A silicon sample is in thermal equilibrium. Which statement about generation and recombination is correct?", "A", [
        ["Both carry on, at equal average rates", "Correct. Pairs are still being made and lost all the time; the rates simply balance, so $n$ and $p$ stay steady."],
        ["Both have stopped, so $n$ and $p$ are constant", "This confuses 'steady' with 'stopped'. Equilibrium is a balance of two ongoing processes."],
        ["Generation carries on, but recombination stops", "If recombination stopped, carriers would keep piling up and the numbers couldn't stay steady."],
        ["Recombination wins, so carriers slowly vanish", "If recombination were faster, $n$ and $p$ would keep falling: that isn't equilibrium."],
      ], "D"),
      question(3, "A resistor made of pure silicon is heated. How does its resistance change, and what is this called?", "A", [
        ["It falls: a negative temperature coefficient", "Correct. Heat creates more carriers, so the resistance drops as the temperature rises."],
        ["It rises: a positive temperature coefficient", "This is how a metal behaves. In a semiconductor, heat adds carriers, so resistance falls."],
        ["It falls: a positive temperature coefficient", "Half right. Resistance does fall, but falling with temperature is what 'negative' coefficient means."],
        ["It rises: a negative temperature coefficient", "Both halves are off. More carriers means lower resistance, and that is a negative coefficient."],
      ], "B"),
      question(4, "Look at the exponential term in $n_i \\propto T^{3/2} \\exp(-E_g / 2k_B T)$. Which statement is correct?", "A", [
        ["A larger $E_g$ makes it smaller, so $n_i$ falls", "Correct. The minus sign means a bigger gap shrinks the exponential, and with it $n_i$."],
        ["A larger $E_g$ makes it larger, so $n_i$ rises", "This misses the minus sign. A bigger $E_g$ makes the exponent more negative, so the term shrinks."],
        ["A higher $T$ makes it smaller, so $n_i$ falls", "This reverses the effect of $T$. A higher $T$ makes the exponent less negative, so $n_i$ rises."],
        ["It depends on $E_g$ only, not on $T$ at all", "This overlooks the $T$ in the denominator. Temperature appears inside the exponential too."],
      ], "C"),
      question(5, "In a pure silicon sample, $n = 1.5 \\times 10^{10}\\ \\text{cm}^{-3}$. What is $n_i$?", "A", [
        ["$1.5 \\times 10^{10}\\ \\text{cm}^{-3}$", "Correct. In intrinsic material $n = p = n_i$, so $n_i$ is the same number."],
        ["$3.0 \\times 10^{10}\\ \\text{cm}^{-3}$", "This adds $n$ and $p$. $n_i$ is the concentration of each carrier, not of both together."],
        ["$0.75 \\times 10^{10}\\ \\text{cm}^{-3}$", "This shares $n$ between electrons and holes. Each one equals $n_i$ on its own."],
        ["$2.25 \\times 10^{20}\\ \\text{cm}^{-3}$", "This squares $n$. You only square $n_i$ in the mass-action law, $np = n_i^2$."],
      ], "B"),
    ], { afterPart: 2 }),
    quiz("mock-t2-check", "checkpoint", [
      question(1, "n-type silicon has $N_D = 10^{17}\\ \\text{cm}^{-3}$ and $n_i = 10^{10}\\ \\text{cm}^{-3}$. What is the hole concentration $p$?", "A", [
        ["$10^{3}\\ \\text{cm}^{-3}$", "Correct. $p = n_i^2 / N_D = 10^{20} / 10^{17} = 10^{3}\\ \\text{cm}^{-3}$."],
        ["$10^{7}\\ \\text{cm}^{-3}$", "This divides $N_D$ by $n_i$. The law needs $n_i^2$ divided by $N_D$."],
        ["$10^{10}\\ \\text{cm}^{-3}$", "This assumes $p = n_i$, which is only true in intrinsic material."],
        ["$10^{27}\\ \\text{cm}^{-3}$", "This multiplies $n_i$ by $N_D$ instead of dividing $n_i^2$ by $N_D$."],
      ], "B"),
      question(2, "At a fixed temperature, more donors are added to an n-type sample so that $n$ doubles. What happens to $p$?", "A", [
        ["It is halved", "Correct. $np$ must stay equal to $n_i^2$, so if $n$ doubles, $p$ must halve."],
        ["It is doubled", "This would make $np$ four times bigger, but at a fixed temperature $np$ can't change."],
        ["It is unchanged", "This ignores the mass-action law: when $n$ changes at a fixed temperature, $p$ must change too."],
        ["It becomes zero", "This overshoots. $p$ gets smaller, but minority carriers never vanish completely."],
      ], "B"),
      question(3, "Why may we write $n \\approx N_D$ for n-type silicon with $N_D = 10^{16}\\ \\text{cm}^{-3}$?", "A", [
        ["The donors are ionised and $N_D \\gg n_i$", "Correct. Almost every electron then comes from a donor, so the thermally generated ones hardly add anything."],
        ["Doping stops thermal generation", "This assumes doping switches generation off. It doesn't; its share is just tiny next to $N_D$."],
        ["Each hole recombines with a donor", "This mixes up recombination and ionisation. Donors give up electrons; they don't absorb holes."],
        ["At equilibrium, $n$ always equals $p$", "This applies the intrinsic rule to doped material. Here $n$ is far larger than $p$."],
      ], "D"),
    ]),
  ],
  3: [
    quiz("mock-t3-mini", "mini", [
      question(1, "An impurity atom with five valence electrons replaces a silicon atom. What happens to its fifth electron?", "A", [
        ["It is weakly held and easily becomes a free electron", "Correct. Four electrons bond with the four neighbours; the fifth has no bond to join and is easily set free."],
        ["It forms a fifth covalent bond with a neighbour", "This forgets the geometry. Each atom in the crystal has only four neighbours to bond with."],
        ["It fills a nearby hole, making the material p-type", "This mixes up donors and acceptors. A spare electron makes the material n-type."],
        ["It stays tightly bound to the impurity atom", "If it were tightly bound it couldn't carry current. The point is that it takes very little energy to free."],
      ], "A"),
      question(2, "Boron is added to pure silicon. Which description of the carriers is correct?", "A", [
        ["Holes are the majority; electrons remain as a minority", "Correct. Each boron atom leaves an incomplete bond that accepts an electron, creating a hole. Electrons are still present, just fewer."],
        ["Holes are the majority; the free electrons disappear", "Half right. Holes do dominate, but minority electrons never disappear completely."],
        ["Electrons are the majority; holes remain as a minority", "This mixes up acceptors and donors. Boron has three valence electrons, so it creates holes."],
        ["Electrons and holes stay equal, but both increase", "This describes heating pure silicon, not doping it. Doping makes one carrier dominate."],
      ], "C"),
      question(3, "Arsenic has five valence electrons. What do you get if arsenic atoms replace some silicon atoms?", "A", [
        ["n-type material, with arsenic acting as a donor", "Correct. Five valence electrons means one spare electron per atom, so arsenic donates electrons."],
        ["p-type material, with arsenic acting as an acceptor", "This mixes up donors and acceptors. Acceptors have three valence electrons, not five."],
        ["n-type material, with arsenic acting as an acceptor", "Half right. It is n-type, but an atom that gives up an electron is a donor."],
        ["Intrinsic material, since arsenic isn't phosphorus", "This learns the element instead of the rule. The number of valence electrons decides it."],
      ], "D"),
      question(4, "Why do we dope silicon in the first place?", "A", [
        ["Pure silicon has too few carriers for devices", "Correct. Intrinsic silicon has too few mobile carriers, so we add impurities to raise the number."],
        ["Pure silicon has no carriers at any temperature", "This overshoots. Heat does create some carriers; there just aren't enough for devices."],
        ["Doping gives the crystal a useful net charge", "This is the classic mistake: doped material stays neutral overall."],
        ["Doping removes the band gap so that it conducts", "This misreads what doping does. It changes the number of carriers; the gap stays."],
      ], "B"),
      question(5, "A neighbouring valence electron hops into the incomplete bond around a boron atom. What is left behind, and where?", "A", [
        ["A hole, where the electron came from", "Correct. The electron's old place is now a vacancy: a hole that can move on through the crystal."],
        ["A hole, at the boron atom itself", "This forgets that boron's bond is now complete. The vacancy is where the electron left."],
        ["A free electron, in the conduction band", "This mixes up acceptors and donors. Boron takes an electron in; it doesn't free one."],
        ["A positive boron ion, at the boron site", "The sign is wrong. Boron gained an electron, so it becomes a negative ion."],
      ], "A"),
    ], { afterPart: 2 }),
    quiz("mock-t3-check", "checkpoint", [
      question(1, "A student says n-type silicon must be negatively charged because it has extra electrons. What is the correct reply?", "A", [
        ["Wrong: positive donor ions balance the electrons", "Correct. Each donor that gives up an electron becomes a fixed positive ion, so the crystal stays neutral overall."],
        ["Wrong: the holes in it balance the electrons", "This can't work: n-type material has far fewer holes than electrons. The balance comes from the donor ions."],
        ["Right: the extra electrons give a net negative charge", "This is the classic mistake. 'n' names the majority carrier, not the overall charge."],
        ["Right, but only once it is connected to a battery", "The overall charge doesn't depend on a battery. Doped material is neutral either way."],
      ], "C"),
      question(2, "Why does it take so little energy to free a donor's spare electron?", "A", [
        ["The donor level sits close to the conduction band", "Correct. From $E_D$, just below $E_C$, the electron only has a tiny step to make."],
        ["The donor level sits close to the valence band", "This describes acceptor levels, which sit near $E_V$."],
        ["Doping removes the band gap from the crystal", "Doping doesn't remove the gap; it adds energy levels close to a band edge."],
        ["The donor level lies inside the conduction band", "If it did, the electron would already be free. The level sits just below $E_C$."],
      ], "A"),
      question(3, "Which statement about the minority carriers in p-type silicon is correct?", "A", [
        ["Electrons: fewer than the holes, but present", "Correct. Holes are the majority; electrons are the minority, and minority carriers are never absent."],
        ["Holes: there are fewer of them than electrons", "This mixes up the two types. In p-type material holes are the majority."],
        ["Electrons, and there are none of them at all", "This overshoots. Minority carriers are fewer, but always present."],
        ["Acceptor ions, which are fixed in place", "Ions are fixed in the lattice, so they aren't carriers at all."],
      ], "D"),
    ]),
  ],
  4: [
    quiz("mock-t4-mini", "mini", [
      question(1, "Just after p-type and n-type regions are joined, why do electrons cross from the n-side to the p-side?", "A", [
        ["The n-side has far more electrons than the p-side", "Correct. Carriers diffuse from where they're crowded to where they're scarce."],
        ["The p-side is positively charged and attracts them", "This assumes 'p' means positively charged. p-type material is neutral; 'p' only names the majority carrier."],
        ["The built-in field pushes them from n to p", "The field points from n to p, so it pushes electrons the other way. It holds this diffusion back."],
        ["An external voltage drives them across", "No battery is needed: diffusion starts as soon as the regions meet."],
      ], "B"),
      question(2, "After the junction has formed, which fixed charges are found in the depletion region?", "A", [
        ["Positive donor ions on the n-side, negative acceptor ions on the p-side", "Correct. Electrons leaving the n-side uncover positive donors; holes filled on the p-side leave negative acceptors."],
        ["Negative donor ions on the n-side, positive acceptor ions on the p-side", "The signs are swapped. A donor that has lost its electron is positive; an acceptor that has gained one is negative."],
        ["Mobile electrons on the n-side, mobile holes on the p-side", "This describes the regions outside the junction. The depletion region has almost no mobile carriers."],
        ["No charges at all, since the region is depleted", "'Depleted' only means no mobile carriers. The fixed ions are still there."],
      ], "B"),
      question(3, "As the junction forms, which way do holes diffuse, and why?", "A", [
        ["From p into n, as holes are crowded on the p-side", "Correct. Holes are the majority on the p-side, so they spread towards the n-side where they're scarce."],
        ["From n into p, as holes are crowded on the n-side", "This mixes up the sides. Holes are the majority on the p-side, not the n-side."],
        ["From p into n, as the battery pushes them across", "Right direction, wrong reason. Diffusion needs no battery; the concentration difference drives it."],
        ["From n into p, following the electrons across", "This assumes holes move with the electrons. They go the opposite way, from p into n."],
      ], "A"),
      question(4, "What happens when diffusing electrons and holes meet near the boundary?", "A", [
        ["They recombine, removing mobile carriers there", "Correct. Recombination wipes out the mobile carriers near the junction, leaving the fixed ions."],
        ["They bond to the donor ions and stop moving", "This confuses carriers with ions. The electrons and holes recombine with each other."],
        ["They pass through each other and keep going", "This ignores recombination. An electron meeting a hole fills it, and both disappear."],
        ["They form new dopant atoms at the junction", "This assumes carriers can make atoms. Dopants are placed during doping, not made here."],
      ], "D"),
      question(5, "Compared with the regions on either side, what does the depletion region have very few of?", "A", [
        ["Mobile electrons and holes", "Correct. 'Depleted' means short of mobile carriers; the atoms and ions are still there."],
        ["Silicon atoms of the lattice", "This reads 'depleted' as empty. The crystal lattice runs straight through the region."],
        ["Fixed dopant ions", "This is the opposite: the uncovered fixed ions are exactly what the region is made of."],
        ["Electric charge of any kind", "This forgets the fixed ions. They give the region its charge, which is why it's called a space-charge region."],
      ], "C"),
    ], { afterPart: 2 }),
    quiz("mock-t4-check", "checkpoint", [
      question(1, "Which way does the built-in field point, and what does it do to the majority carriers?", "A", [
        ["From n to p; it opposes their diffusion", "Correct. The field runs from the positive ions (n-side) to the negative ions (p-side) and pushes back against diffusion."],
        ["From p to n; it opposes their diffusion", "The direction is reversed. Fields point from positive charge to negative, and the positive ions are on the n-side."],
        ["From n to p; it helps their diffusion along", "The direction is right, but the field builds a barrier that holds diffusion back."],
        ["From p to n; it helps their diffusion along", "Both halves are reversed: wrong direction, and the field opposes diffusion."],
      ], "D"),
      question(2, "An open-circuit PN junction is at equilibrium, and a sensitive meter shows zero current. What is happening inside?", "A", [
        ["Diffusion and drift currents cancel exactly", "Correct. Both currents flow all the time; they are equal and opposite, so the net current is zero."],
        ["Carriers have stopped moving altogether", "This confuses zero net current with no movement. Carriers keep moving; the flows just cancel."],
        ["Only drift flows, and it is too small to measure", "If only drift flowed, there would be a net current. It's balanced by diffusion."],
        ["The depletion region blocks every carrier", "The barrier holds back most majority carriers, but drift still carries minority carriers across."],
      ], "A"),
      question(3, "In an open-circuit junction, diffusion current briefly exceeds drift current. What happens next?", "A", [
        ["More fixed charge is uncovered, raising the barrier", "Correct. The extra diffusion uncovers more ions, the barrier grows, and diffusion falls back until the currents balance."],
        ["The depletion region shrinks and disappears", "This goes the wrong way. Extra diffusion uncovers more ions, so the region grows."],
        ["A steady current keeps flowing round the junction", "An open circuit can't carry a steady current; the junction adjusts until the currents balance."],
        ["Drift stops, because diffusion is now stronger", "Drift doesn't stop; the growing field actually strengthens the barrier."],
      ], "C"),
    ]),
  ],
  5: [
    quiz("mock-t5-mini", "mini", [
      question(1, "A battery's negative terminal is connected to the p-side of a diode. What happens to the barrier and the depletion region?", "A", [
        ["Barrier rises; depletion region widens", "Correct. Negative to p is reverse bias: the battery adds to the barrier, and the depletion region widens."],
        ["Barrier rises; depletion region narrows", "Half right. A higher barrier goes with a wider depletion region, not a narrower one."],
        ["Barrier falls; depletion region widens", "Half right. The region does widen, but reverse bias raises the barrier."],
        ["Barrier falls; depletion region narrows", "This describes forward bias, where positive goes to p."],
      ], "C"),
      question(2, "A silicon diode is forward biased at 0.3 V. Which description is the most accurate?", "A", [
        ["A small current flows, which grows steeply", "Correct. The 0.6–0.7 V 'threshold' is a rule of thumb; current changes continuously and rises steeply as the voltage grows."],
        ["No current at all flows until 0.6 V is reached", "This takes the simplified model literally. Real diode current doesn't switch on at one exact voltage."],
        ["A large current flows, since the barrier is gone", "0.3 V lowers the barrier, but nowhere near enough for a large current."],
        ["Current flows backwards until 0.6 V is reached", "Forward bias never drives current backwards; the current is small but forward."],
      ], "A"),
      question(3, "A forward-biased diode has its voltage raised a little. What happens?", "A", [
        ["The depletion region narrows and the current climbs", "Correct. More forward bias lowers the barrier further, so the region narrows and current rises fast."],
        ["The depletion region widens and the current climbs", "Half right. The current climbs, but forward bias narrows the depletion region."],
        ["The depletion region narrows and the current is unchanged", "Half right. The region narrows, and that is exactly why the current rises."],
        ["The depletion region widens and the current falls to zero", "This describes reverse bias, and even then the current never falls quite to zero."],
      ], "B"),
      question(4, "In reverse bias, what happens to the majority carriers near the junction?", "A", [
        ["They are pulled away from the junction", "Correct. The battery draws them away from the junction, which is why the depletion region widens."],
        ["They are pushed across the junction", "This describes forward bias. In reverse bias the barrier stops them crossing."],
        ["They recombine inside the battery", "This assumes the battery absorbs carriers. They are pulled back towards the ends of the diode."],
        ["They turn into minority carriers", "Carriers don't change type. A majority carrier on one side is still the same particle."],
      ], "D"),
      question(5, "A real diode is reverse biased below breakdown and is then warmed up. What happens to its leakage current?", "A", [
        ["It rises, as heat makes more minority carriers", "Correct. Leakage is carried by minority carriers, and heat generates more of them."],
        ["It stays at zero, as it would in an ideal diode", "This takes the ideal diode literally. A real diode always leaks a little."],
        ["It falls, as heat widens the depletion region", "Heat doesn't set the depletion width; the bias does. And more carriers means more leakage."],
        ["It stays fixed, as only the bias sets the current", "This forgets that leakage depends on temperature, as the notes point out."],
      ], "C"),
    ], { afterPart: 2 }),
    quiz("mock-t5-check", "checkpoint", [
      question(1, "Where does the small reverse current in a real diode come from?", "A", [
        ["Minority carriers swept across by the field", "Correct. The field that blocks majority carriers carries minority carriers straight across the junction."],
        ["Majority carriers leaking over the barrier", "Reverse bias raises the barrier, so majority carriers are blocked, not leaking."],
        ["Electrons tunnelling straight through the gap", "This is the Zener mechanism, which only appears at breakdown."],
        ["The battery's own internal resistance", "The battery's resistance doesn't create a current through the diode."],
      ], "D"),
      question(2, "Why is some form of current limiting essential with a forward-biased diode?", "A", [
        ["A small voltage rise can cause a huge current rise", "Correct. The forward curve is so steep that, without a limit, the current can become dangerously large."],
        ["The diode cannot conduct without extra resistance", "The diode conducts on its own; the limit is there to stop it conducting too much."],
        ["The limit is needed to stop reverse leakage current", "Leakage only flows in reverse bias, and it's tiny anyway."],
        ["It stops the depletion region from widening", "In forward bias the depletion region narrows; widening isn't the danger."],
      ], "B"),
      question(3, "The reverse voltage on a diode is increased, but stays below breakdown. What happens to the current?", "A", [
        ["It stays small, as only leakage flows", "Correct. Until breakdown, only the small minority-carrier leakage current flows."],
        ["It rises sharply, like the forward current", "This mixes the two sides of the I–V curve. The sharp rise only comes at breakdown."],
        ["It drops to exactly zero", "That's the ideal diode. A real diode always has a small leakage current."],
        ["It reverses direction and grows steadily", "The reverse current doesn't change direction or grow steadily; it stays small."],
      ], "B"),
    ]),
  ],
  6: [
    quiz("mock-t6-mini", "mini", [
      question(1, "A heavily doped junction breaks down at a low reverse voltage. Which mechanism is most likely, and why?", "A", [
        ["Zener: the narrow depletion region gives a very strong field", "Correct. Heavy doping makes the depletion region narrow, so the field is strong enough for tunnelling."],
        ["Avalanche: the narrow depletion region speeds carriers up", "This matches the wrong mechanism to the cause. A narrow region and strong field point to Zener."],
        ["Zener: the wide depletion region lets carriers collide", "Heavy doping gives a narrow region, and collisions are the avalanche mechanism."],
        ["Avalanche: heavy doping stops tunnelling from happening", "This reverses it. Heavy doping is exactly what makes tunnelling possible."],
      ], "D"),
      question(2, "In avalanche breakdown, what makes the current grow so quickly?", "A", [
        ["Each freed carrier can free more, multiplying the number", "Correct. Every collision creates a new pair, and the new carriers cause more collisions: a chain reaction."],
        ["The field pulls every electron out of its bond at once", "This is closer to the Zener picture, and even there the field doesn't free every electron."],
        ["The depletion region shrinks to zero width", "Reverse bias widens the depletion region; it doesn't remove it."],
        ["Recombination releases extra free carriers", "Recombination removes carriers; it doesn't add them."],
      ], "A"),
      question(3, "In Zener breakdown, what produces the large number of extra carriers?", "A", [
        ["The strong field, with no collisions needed", "Correct. The field alone lets electrons tunnel across; that is what makes it Zener."],
        ["Collisions between fast carriers and atoms", "This describes avalanche breakdown, where collisions knock electrons free."],
        ["Heat produced by the reverse current", "This mixes up cause and effect. Heating is a danger of breakdown, not its mechanism."],
        ["Extra dopant atoms freed by the field", "Dopant atoms are fixed in the lattice; the field frees electrons, not atoms."],
      ], "B"),
      question(4, "Which sequence describes avalanche breakdown?", "A", [
        ["A carrier speeds up, frees an electron, and new ones repeat it", "Correct. Each new carrier is accelerated too, so the number multiplies: a chain reaction."],
        ["A carrier frees an electron, speeds up, and then the chain stops", "This misses the chain. The new carriers are accelerated as well and free even more."],
        ["The field frees every electron at once, so the current jumps", "This is closer to the Zener picture, and even there the field doesn't free every electron."],
        ["Carriers recombine, release energy, and that energy frees more", "Recombination removes carriers. Avalanche multiplies them through collisions."],
      ], "C"),
      question(5, "A circuit needs a diode that sits in breakdown all the time. Which choice is right?", "A", [
        ["A Zener diode, kept within its ratings", "Correct. Zener diodes are designed to work in breakdown, as long as their ratings are respected."],
        ["An ordinary diode, with no current limit", "This is how diodes get damaged. Unlimited breakdown current overheats an ordinary diode."],
        ["Any silicon diode, as breakdown is harmless", "Breakdown isn't harmless: without a limit it can destroy an ordinary diode."],
        ["A Zener diode, at whatever current it likes", "Half right. A Zener diode must still stay within its ratings."],
      ], "B"),
    ], { afterPart: 2 }),
    quiz("mock-t6-check", "checkpoint", [
      question(1, "A diode breaks down at a reverse voltage of 9 V. Using the rough rule from this lesson, which mechanism is more likely?", "A", [
        ["Avalanche, since it is above about 7 V", "Correct. Above about 7 V, avalanche is the more likely mechanism."],
        ["Zener, since it is above about 5 V", "This flips the rule. Zener is typical below about 5 V."],
        ["Both equally, since it is between 5 V and 7 V", "9 V isn't between 5 V and 7 V; it's above the 7 V guideline."],
        ["Neither, since 9 V is too low for breakdown", "Breakdown happens at whatever voltage the junction is built for; 9 V is perfectly possible."],
      ], "C"),
      question(2, "Why can a Zener diode work in breakdown, while an ordinary diode may be damaged there?", "A", [
        ["The Zener diode is designed for it, within its ratings", "Correct. Zener diodes are built to operate in breakdown, as long as their ratings aren't exceeded."],
        ["Zener breakdown produces no current, and so no heat", "Zener breakdown produces a large reverse current; that's the whole point."],
        ["Ordinary diodes have no breakdown voltage at all", "Every diode breaks down at a large enough reverse voltage."],
        ["Breakdown turns a Zener diode into forward bias", "The bias is set by the connections; breakdown doesn't change it."],
      ], "C"),
      question(3, "Which pair correctly matches each kind of breakdown to its cause?", "A", [
        ["Zener: tunnelling. Avalanche: impact ionisation", "Correct. Zener is the field pulling electrons through; avalanche is collisions knocking electrons free."],
        ["Zener: impact ionisation. Avalanche: tunnelling", "The two mechanisms are swapped."],
        ["Zener: tunnelling. Avalanche: recombination", "Half right. Recombination removes carriers, so it can't cause avalanche."],
        ["Zener: heating. Avalanche: tunnelling", "Neither is caused by heating, and tunnelling is Zener, not avalanche."],
      ], "A"),
    ]),
  ],
  7: [
    quiz("mock-t7-mini", "mini", [
      question(1, "Before contact, where does the Fermi level sit in n-type material, and why?", "A", [
        ["Near the conduction band, as electrons are the majority", "Correct. With electrons in the majority, the Fermi level lies closer to the conduction band."],
        ["Near the valence band, as electrons are the majority", "The reason is right but the position is wrong: electrons in the majority pull it towards the conduction band."],
        ["Near the conduction band, as holes are the majority", "The position is right but the reason is wrong: holes are the majority in p-type material."],
        ["Exactly mid-gap, since the material stays neutral overall", "Being neutral doesn't put it mid-gap; doping moves it towards one band."],
      ], "D"),
      question(2, "When p and n regions are joined, what makes the Fermi level the same on both sides?", "A", [
        ["Carriers diffuse, building a potential that bends the bands", "Correct. Diffusion creates the built-in potential, which bends the bands until the Fermi level is flat."],
        ["The bands stay flat while the Fermi levels drift together", "The bands don't stay flat; bending them is how the Fermi levels line up."],
        ["A battery has to be connected to line them up", "No battery is needed. The alignment happens by itself as the junction forms."],
        ["The p-side turns n-type until the levels match", "Doping types don't change; the two sides stay p and n."],
      ], "B"),
      question(3, "An unbiased junction's band diagram shows the Fermi level higher on the n-side than on the p-side. What can you conclude?", "A", [
        ["The junction has not yet reached equilibrium", "Correct. At equilibrium the Fermi level is the same everywhere in the connected system."],
        ["It is at equilibrium, as n is always higher than p", "This mixes up before and after contact. The Fermi levels only differ before the sides are joined."],
        ["The built-in potential is forward biasing it", "The built-in potential isn't a bias. With no battery, there is no bias at all."],
        ["The p-side must really have been doped n-type", "Nothing about the doping follows. A Fermi-level step means carriers are still redistributing."],
      ], "A"),
      question(4, "In the water-tank picture of joining p and n, what plays the part of the water level?", "A", [
        ["The Fermi level on each side", "Correct. Carriers flow until the Fermi levels line up, just as water flows until the levels match."],
        ["The width of the depletion region", "The depletion region is what forms as carriers flow; it isn't what lines up."],
        ["The number of dopant atoms", "The dopants are fixed and don't flow; it's the carriers that redistribute."],
        ["The applied battery voltage", "There is no battery in this picture; the junction forms on its own."],
      ], "C"),
      question(5, "In the band picture of an unbiased junction, what is the barrier that holds back diffusion?", "A", [
        ["The bending of the bands at the junction", "Correct. The built-in potential bends the bands, and that bend is the barrier."],
        ["The band gap between $E_V$ and $E_C$ on each side", "This mixes up the band gap with the barrier. The gap is there on each side even before contact."],
        ["The difference between the two Fermi levels", "At equilibrium there is no difference: the Fermi levels line up."],
        ["An energy of exactly one electron volt", "This confuses the unit with the barrier. Barrier heights vary; they aren't fixed at 1 eV."],
      ], "D"),
    ], { afterPart: 2 }),
    quiz("mock-t7-check", "checkpoint", [
      question(1, "A junction has a built-in potential of 0.7 V. A forward bias of 0.4 V is applied. Roughly what is the barrier now?", "A", [
        ["0.3 V", "Correct. Forward bias lowers the barrier: $0.7 - 0.4 = 0.3$ V."],
        ["1.1 V", "This adds the voltages, which is what reverse bias does."],
        ["0.4 V", "This takes the applied voltage as the barrier, rather than subtracting it."],
        ["0.7 V", "This assumes bias doesn't change the barrier, but it does."],
      ], "B"),
      question(2, "The same junction, with a 0.7 V built-in potential, is reverse biased at 2 V. Roughly what is the barrier?", "A", [
        ["2.7 V", "Correct. Reverse bias adds to the barrier: $0.7 + 2 = 2.7$ V."],
        ["1.3 V", "This subtracts, which is what forward bias does."],
        ["2.0 V", "This takes the applied voltage alone and forgets the built-in potential."],
        ["0.7 V", "This assumes bias doesn't change the barrier, but it does."],
      ], "D"),
      question(3, "Why don't we draw one flat Fermi level across a biased junction?", "A", [
        ["The junction is no longer in thermal equilibrium", "Correct. A single uniform Fermi level is the equilibrium condition, and bias takes the junction out of equilibrium."],
        ["The Fermi level disappears once current flows", "The Fermi energies still exist; they just no longer line up."],
        ["Bias removes the depletion region completely", "Bias changes the width of the depletion region; it doesn't remove it."],
        ["The bands stop bending under bias", "The bands still bend; the amount of bending changes with the bias."],
      ], "A"),
    ]),
  ],
  8: [
    quiz("mock-t8-mini", "mini", [
      question(1, "Which of these statements is wrong?", "A", [
        ["The depletion region contains no atoms", "Correct, this is the wrong one. The depletion region lacks mobile carriers, not atoms: the lattice and fixed ions are still there."],
        ["Drift is driven by an electric field", "This one is true: drift is field-driven, diffusion is gradient-driven."],
        ["Minority carriers are fewer, but present", "This one is true: minority carriers are never absent."],
        ["An acceptor takes in an electron, leaving a hole", "This one is true: that's exactly what an acceptor does."],
      ], "C"),
      question(2, "A semiconductor sample is described as extrinsic. What does that tell you?", "A", [
        ["It has been intentionally doped", "Correct. Extrinsic means doped; intrinsic means pure."],
        ["It is pure, with $n = p$", "This describes intrinsic material, the opposite of extrinsic."],
        ["It carries a net electric charge", "Doped material stays neutral overall."],
        ["It conducts only at high temperature", "Doping is what lets it conduct well at ordinary temperatures."],
      ], "C"),
      question(3, "A silicon bar has far more electrons at one end than the other, and no battery is connected. Which carrier movement takes place?", "A", [
        ["Diffusion, from the concentration difference", "Correct. Carriers spread from where they're crowded to where they're scarce, no battery needed."],
        ["Drift, driven by the concentration difference", "This mixes up the two. A concentration difference drives diffusion; a field drives drift."],
        ["Drift, driven by a battery's electric field", "There is no battery here, so no applied field to drive drift."],
        ["Neither, since there is no battery to drive them", "This assumes carriers only move with a battery. Diffusion needs none."],
      ], "A"),
      question(4, "Which statement about bias is correct?", "A", [
        ["Reverse bias raises the barrier and widens depletion", "Correct. Reverse bias adds to the built-in barrier, so the depletion region widens."],
        ["Reverse bias lowers the barrier and widens depletion", "Half right. Depletion widens, but reverse bias raises the barrier."],
        ["Forward bias raises the barrier and narrows depletion", "Half right. Depletion narrows, but forward bias lowers the barrier."],
        ["Forward bias lowers the barrier and widens depletion", "Half right. The barrier drops, but the depletion region narrows."],
      ], "D"),
      question(5, "A student says a hole is a positively charged particle, like a proton. What is the best correction?", "A", [
        ["It's a missing electron acting as a positive carrier", "Correct. A hole is a vacancy; it behaves like a positive charge as electrons fill it one after another."],
        ["It's a proton that heat has freed from a nucleus", "This repeats the mistake. Protons stay in the nucleus; nothing positive moves."],
        ["It's a negative particle that happens to move backwards", "A hole isn't a particle at all, and it acts as positive, not negative."],
        ["It's an electron that has lost its negative charge", "Electrons never lose their charge. A hole is where an electron is missing."],
      ], "B"),
    ], { afterPart: 2 }),
  ],
}

// The final quiz mixes topics, so most questions need two ideas at once.
// It appears at the end of the last topic.
const lectureQuizzes: QuizWithQuestions[] = [
  quiz("mock-final", "final", [
    question(1, "Pure silicon is heated. Which chain of events is correct?", "A", [
      ["More bonds break → more electron–hole pairs → lower resistance", "Correct. Heat creates pairs, more carriers conduct better, so resistance falls."],
      ["More bonds break → more free electrons only → higher resistance", "Two mistakes: each broken bond also makes a hole, and more carriers lower the resistance."],
      ["Bonds get stronger → fewer carriers → higher resistance", "This reverses the effect of heat, which breaks bonds rather than strengthening them."],
      ["Donors ionise → more free electrons → lower resistance", "Pure silicon has no donors; its carriers come from broken bonds."],
    ], "A"),
    question(2, "p-type silicon has $N_A = 2 \\times 10^{15}\\ \\text{cm}^{-3}$ and $n_i = 1 \\times 10^{10}\\ \\text{cm}^{-3}$. What is the electron concentration $n$?", "A", [
      ["$5 \\times 10^{4}\\ \\text{cm}^{-3}$", "Correct. $n = n_i^2 / N_A = 10^{20} / (2 \\times 10^{15}) = 5 \\times 10^{4}\\ \\text{cm}^{-3}$."],
      ["$2 \\times 10^{5}\\ \\text{cm}^{-3}$", "This divides $N_A$ by $n_i$. The law needs $n_i^2$ divided by $N_A$."],
      ["$1 \\times 10^{10}\\ \\text{cm}^{-3}$", "This assumes $n = n_i$, which only holds in intrinsic material."],
      ["$2 \\times 10^{25}\\ \\text{cm}^{-3}$", "This multiplies $n_i$ by $N_A$ instead of dividing $n_i^2$ by $N_A$."],
    ], "D"),
    question(3, "A phosphorus-doped region is joined to a boron-doped region. On which side of the depletion region are the negative fixed ions?", "A", [
      ["On the boron side", "Correct. Boron is an acceptor; once it has accepted an electron it is a fixed negative ion on the p-side."],
      ["On the phosphorus side", "Phosphorus is a donor; having given up an electron, it becomes a positive ion."],
      ["Equally on both sides", "Each side has one sign of ion: positive on n, negative on p."],
      ["Neither: the ions move across", "Dopant ions are fixed in the lattice; only carriers move."],
    ], "B"),
    question(4, "Which statement about drift and diffusion is correct?", "A", [
      ["Drift needs a field; diffusion needs a concentration difference", "Correct. That is exactly what drives each one."],
      ["Drift needs a concentration difference; diffusion needs a field", "The causes are swapped: a field drives drift, and a concentration difference drives diffusion."],
      ["Both stop completely once the junction reaches equilibrium", "This confuses zero net current with no movement. Both carry on at equilibrium; they just cancel."],
      ["Diffusion needs forward bias; drift needs reverse bias", "This ties each one to a bias. Diffusion starts the moment the junction forms, with no battery at all."],
    ], "B"),
    question(5, "A diode's p-side is held at +5 V and its n-side at 0 V. What is it doing?", "A", [
      ["Forward biased, and conducting strongly", "Correct. The p-side is more positive, so it's forward biased, and 5 V is well past the steep part of the curve."],
      ["Reverse biased, with only leakage flowing", "Positive on p is forward bias, not reverse."],
      ["Forward biased, but with only leakage flowing", "Half right. In forward bias the current is large, not just leakage."],
      ["Reverse biased, and in avalanche breakdown", "Breakdown only happens in reverse bias, and this is forward bias."],
    ], "D"),
    question(6, "A diode's n-side is at +12 V and its p-side at 0 V, and it is just at breakdown. Which mechanism is most likely?", "A", [
      ["Avalanche multiplication", "Correct. n more positive than p is reverse bias, and 12 V is above the ~7 V guideline, so avalanche is likely."],
      ["Zener tunnelling", "Zener is typical below about 5 V; 12 V points to avalanche."],
      ["Forward diffusion", "With n more positive than p, the diode is reverse biased, not forward."],
      ["Thermal recombination", "Recombination removes carriers; it can't cause breakdown."],
    ], "A"),
    question(7, "In which case would you NOT expect $np = n_i^2$ to hold?", "A", [
      ["A junction with a battery connected", "Correct. The mass-action law needs thermal equilibrium, and an applied bias takes the junction out of it."],
      ["Intrinsic silicon at 300 K", "At equilibrium, intrinsic material obeys it: $n = p = n_i$."],
      ["n-type silicon at equilibrium", "It holds for doped material too, as long as it's at equilibrium."],
      ["p-type silicon at equilibrium", "It holds for doped material too, as long as it's at equilibrium."],
    ], "C"),
    question(8, "Which of these makes the depletion region of a junction wider?", "A", [
      ["Applying reverse bias", "Correct. Reverse bias adds to the barrier and widens the depletion region."],
      ["Applying forward bias", "Forward bias lowers the barrier and narrows the region."],
      ["Connecting + to the p-side", "That is forward bias, which narrows the region."],
      ["Lowering the reverse voltage", "Less reverse voltage means a smaller barrier and a narrower region."],
    ], "C"),
    question(9, "Two intrinsic samples are at the same temperature: P has $E_g = 0.7$ eV and Q has $E_g = 1.1$ eV. Which statement is correct?", "A", [
      ["P has the higher $n_i$ and the lower resistance", "Correct. A smaller gap means many more carriers, so P conducts better."],
      ["P has the higher $n_i$ and the higher resistance", "Half right. More carriers means lower resistance, not higher."],
      ["Q has the higher $n_i$ and the lower resistance", "A wider gap gives fewer carriers, so Q has the lower $n_i$."],
      ["Both have the same $n_i$, as both are intrinsic", "Being intrinsic doesn't fix $n_i$; it depends strongly on the band gap."],
    ], "A"),
    question(10, "An electron needs 1.1 eV to cross a band gap. Roughly how much is that in joules?", "A", [
      ["$1.76 \\times 10^{-19}$ J", "Correct. $1.1 \\times 1.602 \\times 10^{-19} \\approx 1.76 \\times 10^{-19}$ J."],
      ["$1.46 \\times 10^{-19}$ J", "This divides 1.602 by 1.1 instead of multiplying."],
      ["$1.10 \\times 10^{-19}$ J", "This just keeps the number of electron volts; it needs converting."],
      ["$1.76 \\times 10^{19}$ J", "The exponent's sign is wrong; the energy is tiny."],
    ], "D"),
    question(11, "A student writes: \"The depletion region forms because the battery pushes carriers away from the junction.\" What is wrong?", "A", [
      ["No battery is needed: diffusion creates it", "Correct. Carriers diffuse and recombine as soon as p and n meet, leaving the fixed ions behind."],
      ["Nothing: a battery is needed to create it", "This repeats the mistake. The depletion region is there before any battery is connected."],
      ["It forms only when the diode is in breakdown", "It's there at equilibrium, long before any breakdown."],
      ["It forms because atoms leave the junction", "The atoms stay put; only mobile carriers leave."],
    ], "B"),
    question(12, "Which statement about the Fermi level is correct?", "A", [
      ["It is constant across a junction left unbiased", "Correct. Equilibrium means a single, flat Fermi level across the connected system."],
      ["It is constant across a junction under any bias", "Under bias the junction isn't at equilibrium, so the Fermi levels needn't line up."],
      ["It is always higher on the p-side of a junction", "A lasting difference would mean the junction isn't at equilibrium."],
      ["It is only defined inside the depletion region", "It's a reference for the whole system, not just the junction."],
    ], "B"),
    question(13, "On a diode's I–V curve, where does the current rise sharply?", "A", [
      ["Forward once it conducts; reverse at breakdown", "Correct. Forward current shoots up once the junction conducts, and reverse current jumps at breakdown."],
      ["Forward once it conducts, but never in reverse", "This forgets breakdown. The reverse current rises sharply once the breakdown voltage is reached."],
      ["Only in reverse, as soon as any leakage starts", "Leakage stays small; the sharp rise comes only at breakdown, and forward current rises steeply too."],
      ["Only in forward, starting at exactly 0 V", "This misses breakdown, and forward current stays small at low voltage before it climbs."],
    ], "C"),
    question(14, "On a band diagram, where do acceptor levels $E_A$ sit, and what does an electron that moves onto one leave behind?", "A", [
      ["Near $E_V$; a hole in the valence band", "Correct. Acceptor levels sit just above the valence band, and each electron that steps up leaves a hole."],
      ["Near $E_C$; a hole in the valence band", "This puts acceptor levels where donor levels are. Acceptors sit near $E_V$."],
      ["Near $E_V$; a free conduction electron", "Half right on position, but the electron is now trapped on the acceptor; it leaves a hole, not a free electron."],
      ["Mid-gap; a hole in the conduction band", "Acceptor levels are close to a band edge, and holes belong to the valence band."],
    ], "C"),
    question(15, "Material Z has overlapping valence and conduction bands. How is it classed, and why?", "A", [
      ["A conductor, as conducting states are already free", "Correct. With overlapping bands, electrons can move into conducting states with no gap to cross."],
      ["A semiconductor, as heat can lift electrons across", "There is no gap to lift them across. Semiconductors have a moderate gap."],
      ["An insulator, as no gap means electrons can't move", "This reverses it. No gap means electrons move easily; insulators have a large gap."],
      ["A semiconductor, as overlapping bands can be controlled", "This guesses from the word 'control'. Overlapping bands are what make a conductor."],
    ], "A"),
  ]),
]

const topics: MockTopic[] = [
  {
    ...lecture,
    id: "mock-topic-1",
    title: "Semiconductor materials and the energy-band model",
    section_order: 1,
    estimated_read_minutes: minutesFor(topic1),
    key_takeaways: [
      "A **semiconductor** conducts better than an insulator and worse than a conductor, and its behaviour can be **controlled**.",
      "Silicon has **four valence electrons**, all locked in covalent bonds at low temperature.",
      "Breaking a bond creates an **electron–hole pair**: a free electron and a hole.",
      "The **band gap** $E_g = E_C - E_V$ is an energy range with no allowed states, not a physical gap.",
    ],
    content_markdown: topic1,
    action_items: [],
    quizzes: topicQuizzes[1],
    verify: [],
  },
  {
    ...lecture,
    id: "mock-topic-2",
    title: "Intrinsic semiconductors and carrier concentration",
    section_order: 2,
    estimated_read_minutes: minutesFor(topic2),
    key_takeaways: [
      "In intrinsic (pure) material, $n = p = n_i$.",
      "At equilibrium, **generation and recombination** carry on, at equal rates.",
      "$n_i$ rises **strongly** with temperature, so intrinsic resistance **falls**.",
      "The **mass-action law** $np = n_i^2$ holds in doped material too, at equilibrium.",
    ],
    content_markdown: topic2,
    action_items: [],
    quizzes: topicQuizzes[2],
    verify: [],
  },
  {
    ...lecture,
    id: "mock-topic-3",
    title: "Doping: n-type and p-type materials",
    section_order: 3,
    estimated_read_minutes: minutesFor(topic3),
    key_takeaways: [
      "**Donors** (five valence electrons, e.g. phosphorus) make **n-type**: electrons are the majority.",
      "**Acceptors** (three valence electrons, e.g. boron) make **p-type**: holes are the majority.",
      "Doped material stays **electrically neutral**, and minority carriers never vanish.",
    ],
    content_markdown: topic3,
    action_items: [],
    quizzes: topicQuizzes[3],
    verify: [],
  },
  {
    ...lecture,
    id: "mock-topic-4",
    title: "PN-junction formation: diffusion, depletion and drift",
    section_order: 4,
    estimated_read_minutes: minutesFor(topic4),
    key_takeaways: [
      "Joining p and n makes carriers **diffuse** across and recombine near the junction.",
      "That leaves a **depletion region** of fixed ions: no mobile carriers, but not empty.",
      "The ions' field drives **drift**, which balances diffusion: net current is zero.",
    ],
    content_markdown: topic4,
    action_items: [],
    quizzes: topicQuizzes[4],
    verify: [],
  },
  {
    ...lecture,
    id: "mock-topic-5",
    title: "The PN junction under external bias",
    section_order: 5,
    estimated_read_minutes: minutesFor(topic5),
    key_takeaways: [
      "**Forward bias** (+ to p): the barrier drops, depletion narrows, current rises steeply.",
      "**Reverse bias** (− to p): the barrier rises, depletion widens, only a small leakage flows.",
      "The 0.6–0.7 V silicon 'threshold' is a **simplification**, not a sharp limit.",
    ],
    content_markdown: topic5,
    action_items: [],
    quizzes: topicQuizzes[5],
    verify: [],
  },
  {
    ...lecture,
    id: "mock-topic-6",
    title: "Reverse breakdown: Zener and avalanche",
    section_order: 6,
    estimated_read_minutes: minutesFor(topic6),
    key_takeaways: [
      "**Zener:** heavy doping, narrow depletion, strong field lets electrons **tunnel**.",
      "**Avalanche:** energetic carriers knock electrons free in a **chain reaction**.",
      "Ordinary diodes must have their breakdown current **limited**, or they overheat.",
    ],
    content_markdown: topic6,
    action_items: [],
    quizzes: topicQuizzes[6],
    verify: [
      { kind: "check_fact", where: "Part 1 (Zener breakdown)", note: "The study guide's sentence \"the material identify Zener and avalanche mechanisms\" was garbled. Rewritten as \"There are two mechanisms: Zener and avalanche.\"" },
      { kind: "check_fact", where: "Part 3 (comparison)", note: "Source said \"the lesson gives a rough rule\". Rewritten as \"A rough rule\". Check the lecturer actually gave the 5 V / 7 V figures." },
    ],
  },
  {
    ...lecture,
    id: "mock-topic-7",
    title: "Fermi energy diagrams and PN-junction equilibrium",
    section_order: 7,
    estimated_read_minutes: minutesFor(topic7),
    key_takeaways: [
      "At equilibrium, the **Fermi level is constant** across the whole junction.",
      "The **built-in potential** bends the bands to make that happen.",
      "Forward bias lowers the barrier to $|V_0| - |V_{\\text{ext}}|$; reverse bias raises it to $|V_0| + |V_{\\text{ext}}|$.",
    ],
    content_markdown: topic7,
    action_items: [],
    quizzes: topicQuizzes[7],
    verify: [
      { kind: "check_fact", where: "Part 3 (applied bias)", note: "Source said \"the material show that the Fermi energies need not remain at the same level\". Rewritten into the sentence before it." },
    ],
  },
  {
    ...lecture,
    id: "mock-topic-8",
    title: "Review: key distinctions and self-check",
    section_order: 8,
    estimated_read_minutes: minutesFor(topic8),
    key_takeaways: [
      "Eight pairs of ideas students often mix up, side by side.",
      "Which simplifications in this lesson are **not** the full story.",
      "A ten-question self-check, then the final quiz on everything.",
    ],
    content_markdown: topic8,
    action_items: [
      { id: "mock-a8-1", type: "other", text: "Review the energy-band and PN-junction **figures** alongside these notes: they carry more than the text.", item_order: 1 },
      { id: "mock-a8-2", type: "other", text: "Attempt each quiz **before** reading its explanations.", item_order: 2 },
    ],
    quizzes: topicQuizzes[8],
    verify: [],
  },
]

// Each sample course: its topics (one lecture) and that lecture's final quiz.
const lectures = [
  { topics, finals: lectureQuizzes },
  { topics: ethicsTopics, finals: ethicsFinal },
]

export function mockFeed(): Feed {
  return {
    courses: [electronics, computing, ethicsCourse],
    topics: sortFeed(
      lectures.flatMap((l) => l.topics).map((t) => ({ ...t, recordings: { ...t.recordings, id: t.recording_id } })),
    ),
  }
}

export function mockTopicPage(topicId: string): TopicPage | null {
  for (const { topics: siblings, finals } of lectures) {
    const topic = siblings.find((t) => t.id === topicId)
    if (!topic) continue
    return {
      topic,
      siblings,
      quizzes: quizzesForTopic([...topic.quizzes, ...finals], topic.section_order, siblings),
    }
  }
  return null
}

// For checks: every quiz in the sample, in one list.
export const allMockQuizzes: QuizWithQuestions[] = [
  ...topics.flatMap((t) => t.quizzes),
  ...lectureQuizzes,
  ...allEthicsQuizzes,
]
