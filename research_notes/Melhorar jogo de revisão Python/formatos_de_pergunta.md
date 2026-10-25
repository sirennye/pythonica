# Evidence-based exercise formats for intro Python, and how to generate them procedurally

Scope: question/exercise formats for novice Python (1st-year university), aimed at a handwritten, no-computer exam (operators/precedence, types/input, if/while/break/continue, range/for, strings/slices, tuples, functions/return/scope, turtle/math/random, find-the-bug, order the code). For each format: what it trains, evidence, difficulty, how to auto-generate and auto-grade it client-side in JS, and how to vary its surface form.

Research note: 15 tool calls (searches plus one failed full-text PDF fetch). Most evidence comes from abstracts, author pages and secondary summaries, not full texts. Effect sizes are mostly not confirmed (see Gaps).

---

## Which formats have evidence (tracing, trace tables, Parsons, find-the-bug, completion, reverse tracing, EiPE, worked examples/subgoals, misconception MCQ, PRIMM, etc.)?

### Takeaway
The strongest and most consistent evidence for novices backs a reading-before-writing progression: tracing / predict-the-output, then explaining code (EiPE), then Parsons, then completion, then writing. Performance on reading and tracing predicts writing ability, and explicitly teaching a tracing strategy measurably raises tracing and exam scores. Parsons problems track code writing closely and are cheap to grade. Distractors make Parsons harder but give mixed learning benefits. Subgoal-labelled worked examples have positive but not uniform results in CS. PRIMM shows positive classroom results (school-age learners). All of these transfer directly to a paper exam.

### Cited Findings

**Code tracing / predict-the-output / trace tables**
- The ITiCSE 2004 "Leeds Group" working group tested students from 7 countries on two task types: (a) predicting the output of a short code fragment, and (b) choosing the correct completion of near-complete code. Many students were weak at both, and especially at completion. The authors concluded that many students "have a fragile grasp of skills that are a prerequisite for problem-solving". Published in ACM SIGCSE Bulletin 36(4):119–150 (2004). — [Lister et al. 2004, UTS repository](https://opus.cloud1.lib.uts.edu.au/handle/10453/4126); [PDF](https://researchgate.net/profile/John-Hamer-2/publication/234800767_A_Multi-National_Study_of_Reading_and_Tracing_Skills_in_Novice_Programmers/links/0912f507524736bc1e000000/A-Multi-National-Study-of-Reading-and-Tracing-Skills-in-Novice-Programmers.pdf)
- Xie, Nelson & Ko (2018): a short, paper-based explicit tracing strategy (trace line by line and sketch intermediate variable values, i.e. a trace table) was tested in a block-randomized experiment with 24 CS1 novices. The strategy group scored on average 15% higher on tracing problems (p<0.05) and 7% higher on the course midterm. The authors claim tracing can be improved "in <1 hour and without computer-based tools". — [Xie et al. 2018 PDF](https://faculty.washington.edu/ajko/papers/Xie2018TracingStrategies.pdf)
- Xie et al. (2019, *Computer Science Education* 29:2–3) propose a theory of instruction with four skills learned in sequence: (1) tracing, (2) writing syntax, (3) comprehending templates, (4) writing code with templates. They define tracing as "being able to look at code and predict state changes and outputs". Teaching these skills incrementally improved practice completion rates, decreased error rates and improved post-test understanding. — [Xie et al. 2019 PDF](https://faculty.washington.edu/ajko/papers/Xie2019IntroCSTheoryOfInstruction.pdf)
- Nelson, Xie & Ko (2017, "Comprehension First" / PLTutor) formalize tracing knowledge as mapping code tokens to interpreter instructions to machine state changes. This model supports step-by-step state-tracing exercises. — [Nelson et al. 2017 PDF](https://faculty.washington.edu/ajko/papers/Nelson2017PLTutor.pdf)

**Explain in Plain English (EiPE)**
- Murphy, Fitzgerald, Lister & McCauley (ICER 2012) found a strong correlation between answering EiPE questions correctly and the ability to write code at a computer. Earlier studies had found the link only with code written on paper. Explanations were coded with the SOLO taxonomy, and better programmers more often gave *relational* (whole-purpose) explanations rather than line-by-line ones. The authors recommend "a judicious mix" of teaching code-writing and code-explaining skills. A 2014 CS2 follow-up reported a similar strong correlation. — [UTS record](https://opus.lib.uts.edu.au/handle/10453/22969)
- Note: the brief named "Fowler" as an EiPE author. The ICER 2012 paper is Murphy, **Fitzgerald**, Lister & McCauley. Fowler, Zilles et al. have later work on auto-grading EiPE, but it was not retrieved in this session (see Gaps). — [UTS record](https://opus.lib.uts.edu.au/handle/10453/22969)
- Lister and colleagues found that academics given EiPE questions almost always summarize the overall computation, while weak novices describe code line by line. This is the basis of the BRACElet project's reading → explaining → writing research line. — [UTS record](https://opus.lib.uts.edu.au/handle/10453/22969); [Lister 2004 / BRACElet context](https://opus.cloud1.lib.uts.edu.au/handle/10453/4126)

**Parsons problems (order the code)**
- Denny, Luxton-Reilly & Simon (ICER 2008, "Evaluating a new exam question: Parsons problems"):
  - Parsons scores correlated notably with code-writing scores on CS1 exams. Code writing correlated poorly with tracing.
  - Parsons marks show what students don't know, in syntax and in logic, "much less ambiguously" than code-writing marks.
  - Design guidance: visually group each distractor with its correct alternative, and note that structural syntax (indentation, braces) can hint at the answer.
  — [arXiv 2405.19460 summarizing Denny 2008](https://arxiv.org/pdf/2405.19460); [Wikipedia: Parsons problem](https://en.wikipedia.org/wiki/Parsons_problem)
- "Micro Parsons" (ordering tokens/fragments within a single line) has been evaluated as an exam question. A related "Code Mangler" replication was graded 2.8–4.4× faster than code writing and correlated moderately with it. — [Evaluating Micro Parsons Problems as Exam Questions (arXiv 2405.19460, 2024)](https://arxiv.org/pdf/2405.19460)
- 2022 ITiCSE working group: "Parsons Problems and Beyond: Systematic Literature Review and Empirical Study Designs" (Ericson, Denny, Prather, Duran, Hellas, Leinonen, Miller, Morrison, Pearce, Rodger). ITiCSE-WGR 2022, pp. 191–234, DOI 10.1145/3571785.3574127. It produced the review plus Python "study-in-a-box" designs. — [Aalto repository](https://aaltodoc.aalto.fi/items/a77c8afa-0f57-4ef6-85d2-4f982776677c); [researchr](https://researchr.org/publication/EricsonDP0H0MMP22a/related)
- The 2023 ITiCSE follow-up working group (multi-institutional, multi-national) reported that think-aloud and experimental studies support using Parsons problems to teach common algorithms (e.g., swap). It also found that **distractor blocks help students recognize and avoid common errors**. — [ITiCSE 2023 WG report (Falmouth)](https://repository.falmouth.ac.uk/5216/); [PDF](https://falmouth-test.eprints-hosting.org/5216/1/ITiCSE_2023_WorkingGroup_Parsons_Report.pdf)
- Distractor evidence is mixed:
  - Harms, Chen & Kelleher (ICER 2016) is titled "Distractors in Parsons Problems Decrease Learning Efficiency for Young Novice Programmers". — [Harms ICER 2016 slides](https://kharms.infosci.cornell.edu/downloads/harmsk-icer-2016-slides.pdf)
  - Distractors raise difficulty and appear to raise cognitive load. Early work claimed learning benefits, some studies found no overall effect, and a more recent RCT found distractors improved learning gains for novices. — [arXiv 2311.00792 (Proof Blocks distractors, 2023)](https://arxiv.org/pdf/2311.00792)
  - In summative assessments, Smith & Zilles (SIGCSE 2023) found distractors significantly increased completion time without a significant gain in item discrimination, and they recommend against them on exams. — [Smith & Zilles SIGCSE 2023 PDF](https://zilles.web.engr.illinois.edu/papers/smith_parsons_sigcse23.pdf)
- 2D Parsons: the learner orders blocks **and** sets their indentation (Ihantola & Karavirta 2011, *JITE* 10:119–132). This matters for Python, where indentation is syntax. — [Wikipedia: Parsons problem](https://en.wikipedia.org/wiki/Parsons_problem); [arXiv 2512.22407](https://arxiv.org/pdf/2512.22407)
- Variants listed in the literature include faded Parsons (some blocks have blanks to fill) and adaptive Parsons. A 2025/2026 arXiv paper explores Parsons variations as scaffolding. — [Ericson slides, Uppsala](https://www.it.uu.se/research/group/upcerg/events/CompetenciesAI/EricsonSlides.pdf); [arXiv 2512.22407](https://arxiv.org/html/2512.22407)

**Fill-in-the-blank / code completion**
- In the Leeds Group study, "choose the correct completion of near-complete code" was the task students found hardest, so it is a strong diagnostic of fragile knowledge. — [Lister et al. 2004](https://opus.cloud1.lib.uts.edu.au/handle/10453/4126)
- In Xie et al.'s theory, "writing code with templates" is the final skill, reached after tracing and template comprehension. This puts completion and code-with-gaps tasks between reading and writing. — [Xie et al. 2019](https://faculty.washington.edu/ajko/papers/Xie2019IntroCSTheoryOfInstruction.pdf)

**Worked examples and subgoal labels**
- Morrison, Margulieux & Guzdial (ICER 2015, "Subgoals, Context, and Worked Examples in Learning Computing Problem Solving") compared *given* subgoal labels with *learner-generated* ones. The expected gains for given labels did not replicate in the intro CS task. The authors suggest CS may impose different cognitive demands than math or science. — [GSU ScholarWorks](https://scholarworks.gsu.edu/server/api/core/bitstreams/f40a79f2-edaf-49fb-b0cb-05451bd21bac/content)
- An earlier study by the same group (with Catrambone) found that instructions highlighting subgoals improved later problem solving. — [GSU ScholarWorks](https://scholarworks.gsu.edu/items/530e13c6-feb5-4b72-844f-9184f5ddbe9d)
- A CS1 pilot by Margulieux, Morrison & Decker found lower performance variance and higher persistence with subgoal materials. A 2020 *International Journal of STEM Education* paper, "Reducing withdrawal and failure rates in introductory programming with subgoal labeled worked examples", addresses dropout and failure (findings not retrieved). — [DOAJ IJ STEM Ed 2020](https://doaj.org/article/9a2c85d66fd54ec9ab019e9a510bbf17); [Raspberry Pi summary PDF](https://www.raspberrypi.org/app/uploads/2020/07/Using-subgoal-labels-to-reduce-cognitive-load-in-introductory-programming.pdf)

**Multiple choice with misconception-based distractors**
- A well-designed distractor is "the manifestation of a specific student misconception", so the distractor a student picks tells the instructor why they erred. Hollingsworth, Brusilovsky & Savelka describe a master catalogue of **34 Python misconceptions in 9 categories**, each paired with a verified one-line Python example and intended for automated assessment generation (work in progress). — [CEUR-WS Vol-4287 paper5](https://ceur-ws.org/Vol-4287/paper5.pdf)
- Well-known existing misconception collections include Sorva's and Lewis's. Chiodini et al. (2021) curated an inventory of programming misconceptions. — [Chiodini et al. 2021 curated inventory](https://luce.si.usi.ch/assets/publications/chiodiniCuratedInventoryProgramming2021.pdf); [Dagstuhl OASIcs Programming 2025](https://drops.dagstuhl.de/storage/01oasics/oasics-vol134-programming2025/OASIcs.Programming.2025.21/OASIcs.Programming.2025.21.pdf)
- In concept inventories, each wrong option maps to a specific misconception (e.g., Tew & Guzdial's language-independent CS1 assessment). Such lists can become known to students, which weakens them. — [SBC EduComp paper](https://sol.sbc.org.br/index.php/educomp/article/download/23880/23708)
- Recent work generates distractors by predicting student choices, or with LLM prompts that target misconceptions (Scarlatos et al. 2024). — [arXiv 2501.13125](https://arxiv.org/pdf/2501.13125); [CEUR-WS paper5](https://ceur-ws.org/Vol-4287/paper5.pdf)

**PRIMM (Predict–Run–Investigate–Modify–Make)**
- Sentance, Waite & Kallia (2019, *Computer Science Education* 29:136–176) evaluated PRIMM in 13 schools with 493 students aged 11–14, against a control group. PRIMM students scored higher on the post-test. Teachers reported that PRIMM helped them teach mixed-ability classes. Caveats: school-age learners, a single post-test, and no statistics seen in this session. — [Glasgow eprints 229013](https://eprints.gla.ac.uk/229013); [Raspberry Pi / NCCE PRIMM quick read 2023](https://static.raspberrypi.org/files/curriculum/quickreads/11-Pedagogy_Summary_PRIMM_V4_2023.pdf)

### Inferences

Format catalogue for the Pythonica game. Evidence column = findings above. Generation, grading and variation are design recommendations derived from them.

| # | Format | Trains | Evidence | Difficulty | Generate (JS) | Grade (JS) | Surface variation | Paper-exam transfer |
|---|---|---|---|---|---|---|---|---|
| 1 | **Predict the output** (MCQ or typed) | Notional machine, operators/precedence, types, loops, slicing | Strong (Lister 2004; Xie 2018) | Easy→hard via nesting/length | Template + random params; compute the answer with a **JS mini-evaluator of the Python subset** (or a lookup per template) | Normalized string match (trim, collapse whitespace, strip quotes for `print` output; `True`/`False` case) | Random identifiers from pools; values; operator swaps; reorder independent statements; wrap in a function vs top-level | Direct ("What does it print?") |
| 2 | **Trace table** (fill variable values per iteration) | Loop state, `while`/`for`/`range`, `break`/`continue` | Strong (Xie 2018 strategy = sketching intermediate values) | Medium | Generate loop + record state snapshots per iteration in the evaluator | Cell-by-cell compare; partial credit per row | Different loop bounds/steps, accumulator types (sum, product, string concat, counter) | Direct, and teaches the exam strategy |
| 3 | **Count iterations / how many times X prints** | `range(a,b,s)`, `while` conditions, off-by-one | Subtype of tracing (Lister 2004) | Easy–medium | Parametric `range` / `while` with random start/stop/step, including negative steps and empty ranges | Integer equality | Vary loop form (for/while/break-terminated) for the same count | Direct |
| 4 | **Parsons (order the code)**, incl. **2D/indentation**, faded, distractors | Program structure, indentation, control flow | Strong; correlates with writing (Denny 2008); 2023 WG positive | Medium; distractors raise difficulty | Start from a correct program pool; split by line; optionally add *paired* distractors from a misconception mutation table | Order + indent check against all valid orderings (permute independent lines), or execute the reordered code in the mini-evaluator and compare output | Rename vars, change literals, swap equivalent constructs; faded blanks | Direct ("order the code" is in the exam spec) |
| 5 | **Find-and-fix the bug** | Syntax + semantic errors, misconceptions | Supported by misconception literature; 2023 WG says distractors help avoid common errors | Medium | **Mutation operators** on correct programs: off-by-one in `range`, `=` vs `==`, missing `:`, wrong indent, `return` vs `print`, local vs global scope, `int(input())` missing, string immutability, slice end exclusive | Line-number selection plus choice of the fix (MCQ), or typed corrected line with normalized match | Different mutation per instance; random host program | Direct ("find the bug" is in the exam spec) |
| 6 | **Fill-in-the-blank / completion** | Syntax recall, templates | Leeds Group: hardest, most diagnostic | Medium–hard | Blank out a token class (operator, bound, condition, return expr) in a template program, given a target output | Accept a set of equivalent answers, or evaluate the completed program and compare output (more robust) | Choose which token class to blank at random | Direct |
| 7 | **Reverse tracing** ("which code produces this output?") | Discrimination between near-identical programs | Inverse of tracing (Lister 2004 MCQ style) | Medium | Generate 1 correct + 3 mutated programs; show the correct program's output | Choice match; reject a mutant whose output equals the correct one (dedupe by evaluated output) | Mutants from the misconception table | Good (MCQ exams) |
| 8 | **EiPE**: "what does this function do?" as MCQ of purpose statements | Abstraction, relational (SOLO) reasoning | Strong correlation with writing (Murphy 2012) | Medium–hard | Pool of "idioms" (sum, max, count, reverse string, is-palindrome, swap) with random surface form; options = relational summary vs line-by-line description vs near-miss purposes | MCQ (free-text EiPE needs NLP/LLM, not feasible client-side) | Rename to meaningless identifiers (`f`, `a`, `b`) so the purpose can't be read from names | Direct (exams often ask "explain what the function does") |
| 9 | **Misconception MCQ** (concept questions) | Targeted misconceptions: precedence, `/` vs `//`, `%`, truthiness, immutability of tuples/strings, scope | Concept-inventory tradition; Python catalogue of 34 misconceptions | Easy–medium | Each distractor = output under a specific wrong mental model (e.g., left-to-right evaluation ignoring precedence; inclusive slice end) | Choice match; log *which* misconception was chosen for adaptive review | Values randomized so distractors stay distinct | Direct |
| 10 | **Compare / refute two programs** ("are these equivalent? give an input where they differ") | Reasoning about edge cases | Not retrieved (gap) | Hard | Correct program + one mutation that differs only on some inputs | Run both in the evaluator on the student's input and check that the outputs differ | Mutations of boundaries (`<` vs `<=`) | Good for exam reasoning |
| 11 | **Worked example + subgoal labels**, then a faded isomorph | Schema building | Positive but mixed in CS (Morrison 2015; Margulieux pilots) | Low (instructional) | Show a solved instance of the same template, then a faded version, then a fresh isomorph | Not graded; or graded on the follow-up | Isomorphic instances from the same template | Indirect (builds problem-solving schemas) |
| 12 | **PRIMM micro-cycle** (predict → reveal → investigate questions → modify) | Reading-to-writing bridge | Positive in schools (Sentance 2019) | Graduated | Chain formats 1 → 2/8 → 6 on the same generated program | Per-step grading | Same program across steps; new program each cycle | Good: predict/investigate steps are exam-like |

- Format choice for a no-computer exam: tracing, trace tables, Parsons, find-the-bug and completion should be the core, because the exam explicitly includes "find the bug" and "order the code" and the tracing literature is the strongest. This inference rests on Lister 2004, Xie 2018 and Denny 2008 above.
- Distractor use: on Parsons items, use *paired* distractors (each next to its correct twin, per Denny 2008) in practice mode, where 2023 WG data suggest they help. Keep them few or optional in "exam simulation" mode, where Smith & Zilles found a time cost with no added discrimination.
- Free-text EiPE cannot be graded reliably in pure client-side JS. An MCQ version (choose the best relational description) keeps the abstraction training but loses the production aspect.

### Gaps
- Full-text effect sizes were not retrieved for: the 2022 ITiCSE Parsons review (PDF came back as binary and could not be parsed here), Harms et al. 2016 (only slides found), Denny 2008 correlation coefficients, the PRIMM 2019 statistics, and the subgoal-label pooled effect sizes ("The Curious Case of Loops").
- From prior knowledge only, not verified in this session:
  - Ericson et al. (Koli Calling 2017) reportedly found that solving Parsons problems took less time than fixing or writing code, with similar learning gains.
  - Ericson's adaptive Parsons work (2018–2019).
  - Weinman et al. (CHI 2021) "Faded Parsons Problems".
  - Fowler, Zilles et al. on auto-grading EiPE (2021–2022).
  - Sorva's misconception catalogue (2012 thesis).
  - Yes, these should be checked before being cited.
- No specific evidence was found on "refute/compare two programs" or "code writing with self-assessment" for novices.
- Most studies use Java or C at universities, or Scratch/Python with school-age learners. Python-specific CS1 evidence for several formats is thin.

---

## How do research systems generate exercises procedurally, and how do they avoid repetition?

### Takeaway
The dominant non-LLM approach is the **parameterized template**: a function from random parameters to (problem text, expected answer/tests), as used by PrairieLearn question generators. Grammar-based program generation and mutation of correct programs are the other main techniques. Repetition is avoided by randomizing values, identifiers and structure, and by pools of isomorphic templates. LLM generation is now common, but most raw LLM output is not directly usable without filtering, and it needs a server.

### Cited Findings
- PrairieLearn (West, Herman & Zilles) was built so students can "practice solving randomized problem variants repeatedly until mastery". Question generators produce variants from predefined parameters. — [ASEE paper (PrairieLearn)](https://peer.asee.org/24575); [PrairieLearn docs: question overview](https://docs.prairielearn.com/question/overview/)
- A QA lesson from PrairieLearn: clicking "new variant" repeatedly sometimes showed the same version, so the workflow needed an API for questions to declare how many distinct variants they have. Small parameter spaces cause visible repetition. — [Improved Testing of PrairieLearn Question Generators](https://www.academia.edu/76490979/Improved_Testing_of_PrairieLearn_Question_Generators)
- Randomization is described as an effective tool to deter collaborative cheating on assessments. This is a secondary claim, and its original source was not checked. — [UC Berkeley EECS-2021-156](https://www2.eecs.berkeley.edu/Pubs/TechRpts/2021/EECS-2021-156.pdf)
- Template formalization: "an exercise template is essentially a function from some parameter type p to a task description and test suite. Together with a (random) generator for values of type p these templates allow for quick and automatic creation of new exercise tasks." Template approaches were popular before LLMs. Parameterization is also used to discourage plagiarism. — [annals-csis.org FedCSIS paper](https://annals-csis.org/Volume_39/drp/pdf/8479.pdf); [SBIE parameterized assessment](https://sol.sbc.org.br/index.php/sbie/article/view/12913)
- Grammar-based generation: "Syntactic generation of practice novice programs in Python" uses context-free grammar rules to model program templates. The generated programs test functions, expressions, loops and conditionals, and the rules are generic enough for other procedural languages. — [University of Johannesburg record](https://pure.uj.ac.za/en/publications/syntactic-generation-of-practice-novice-programs-in-python/)
- MCTest + Moodle + VPL generated and auto-graded parameterized Java programming questions in an intro course. — [SBIE paper](https://sol.sbc.org.br/index.php/sbie/article/view/12913)
- LLM generation:
  - ExGen (a VS Code plugin) generated more than 1,400 Python exercises and used filtering to select ready-to-use ones.
  - Earlier Codex-based work found many generated exercises sensible, but most were not directly usable.
  - Contextual personalization of exercises with generative AI has also been evaluated.
  — [Automatic generation of intro programming exercises with LLMs (RPTEL)](https://rptel.apsce.net/index.php/RPTEL/article/view/2026-21025); [arXiv 2407.11994](https://arxiv.org/pdf/2407.11994)
- Misconception catalogues with verified one-line Python examples are explicitly intended to feed automated assessment generation, i.e. mutation and distractor tables. — [CEUR-WS Vol-4287 paper5](https://ceur-ws.org/Vol-4287/paper5.pdf)

### Inferences
- A recommended client-side architecture for Pythonica, combining the techniques above:
  1. **Template = function(rng) → {code, prompt, answer, distractors, meta}**, PrairieLearn style. Seed a PRNG per question so items are reproducible (for review and bug reports).
  2. **Three-layer variation** so students rarely see the "same" item:
     - (a) *Values*: numbers, strings, `range` bounds/steps, including negative steps and empty ranges.
     - (b) *Surface*: identifier pools (Portuguese and English names, themed nouns), literal formats (`'` vs `"`), equivalent statement forms (`x += 1` vs `x = x + 1`; `for` vs `while` with the same semantics), and the order of independent statements.
     - (c) *Structure*: a grammar/AST generator that composes 1–3 constructs (e.g., loop + if + break) within a depth budget per difficulty level.
  3. **Isomorph pools**: several hand-written templates per concept (e.g., 5 slicing templates: positive indices, negative indices, step, step −1, out-of-range), with no repeat of a template until the pool is exhausted (shuffle-bag), plus a per-student history of template ID + parameter hash.
  4. **Mutation table** keyed by exam topic (off-by-one, `=`/`==`, `/` vs `//`, precedence `not`/`and`/`or`, `**` right-associativity, `-2**2`, inclusive slice end, string immutability `s[0]='x'`, tuple immutability and one-element tuple `(1)` vs `(1,)`, `return` vs `print`, local variable shadowing / `UnboundLocalError`, `input()` returns `str`, `range(len(s)+1)` IndexError, `break` vs `continue`, `random.randint` inclusive vs `randrange` exclusive). The same table drives find-the-bug, distractor generation and reverse tracing.
  5. **Answer computation**: either a small JS interpreter for the exam's Python subset (ints, floats, str, bool, tuple, list, `range`, `len`, slices, `//`, `%`, `**`, `if`/`while`/`for`/`break`/`continue`, `def`/`return`, local/global scope) or per-template closed-form answers. The interpreter guarantees correct answers for structurally generated code and enables execution-based Parsons grading. Pyodide (a full CPython in WASM, several MB) is overkill for a subset. Skulpt or Brython are lighter, but their size and fidelity were not verified in this session.
  6. **Dedup check**: after generation, evaluate all MCQ options and drop or regenerate any distractor whose output equals the correct answer or another distractor.
- Turtle questions can be generated as "which drawing does this code make?" by rendering candidate paths on a canvas in JS (a tiny turtle interpreter: forward/left/right/penup/pendown/goto), with distractors from angle/sign/loop-count mutations. This is an inference; no study on generated turtle questions was found.

### Gaps
- Not retrieved in this session: details of Runestone's generated questions, CodeCheck (Horstmann) randomization, CodeWorkout's exercise model, js-parsons' internal grader, and Python Tutor's trace format. These need their own sources.
- No study was found measuring how many distinct surface variants are needed before students start recognizing templates, or whether surface variation alone (vs structural variation) prevents answer memorization.
- No source checked comparing the bundle size and fidelity of Skulpt, Brython and Pyodide.

---

## What does research say about interleaving vs blocked practice for programming?

### Takeaway
I found no programming-specific trial of interleaving in this session. Evidence from math and science consistently favors interleaved practice for **delayed** tests, often with large effects (d = 0.83 in a 54-class math RCT). The costs are higher perceived difficulty, more time, and students wrongly believing they learned less. Some replications show small, non-significant effects.

### Cited Findings
- A randomized trial in 54 math classes found interleaved algebra/graphing homework produced a large effect on delayed surprise tests (Cohen's d = 0.83). Teachers reported that interleaved assignments took more time. — [IES What Works Clearinghouse study 80702](https://ies.ed.gov/ncee/WWC/Study/80702); [Learning Scientists blog](https://www.learningscientists.org/blog/2021/10/28-1)
- High-school chemistry action research (n = 25): the interleaved group beat the blocked group by 13% on a later assessment, while the blocked group scored 8% higher on the practice assignment itself. Interleaving was 7.8% more time-consuming and perceived as 12% more difficult. — [NW Commons (education masters 285)](https://nwcommons.nwciowa.edu/education_masters/285)
- Students rate interleaving as harder and believe they learn less from it, even when it helps on novel tests. This came from a physics-course study whose original publication was not clearly identified (verify). — [Andy Matuschak notes](https://notes.andymatuschak.org/zHvJf88XUgLPMhdTigkoiUR)
- A 2025 Cognitive Science Society proceedings paper (13 classes) found a small, non-significant advantage for interleaving (g = .11) and described the study as underpowered. — [CogSci 2025 proceedings](https://journalpub.escholarship.org/cognitivesciencesociety/article/50407/galley/38369/download)
- A review of interleaving across domains is available in PMC. — [PMC8589969](https://pmc.ncbi.nlm.nih.gov/articles/PMC8589969/)

### Inferences
- For an exam-review game, mixing topics and formats within a session (e.g., a slicing trace, then a Parsons with `while`, then a precedence MCQ) is the better default for retention at exam time. Expect lower in-session accuracy, and say so to students, for example in the UI copy ("harder now, better on the exam").
- Use a short blocked warm-up for a brand-new topic (worked example → 2–3 same-format items), then switch to interleaved mixed review. This is consistent with Xie et al.'s incremental skill sequence plus the interleaving data.
- Interleaving also forces students to identify *which* concept a problem needs, which matches a paper exam where questions are not labelled by topic.

### Gaps
- No CS1/programming-specific interleaving vs blocked study was found. A targeted search ("interleaving CS1", "mixed practice programming homework") is still needed.
- No evidence was found on interleaving *formats* (as opposed to *topics*) specifically.

---

## Practical auto-grading in pure JS for each format, and pitfalls

### Takeaway
Most paper-transferable formats can be graded client-side without a Python interpreter:
- MCQ by choice ID
- numeric and trace-table answers by normalized equality
- Parsons by order/indent comparison, ideally against all valid orderings

A small JS evaluator for the exam's Python subset makes grading robust (execution-based Parsons, completion, refute-with-input) and guarantees answer correctness for generated items. Free-text EiPE is the main format that cannot be graded reliably client-side.

### Cited Findings
- Parsons feedback comes in two kinds:
  - **Line-based** feedback highlights blocks in the wrong position or indentation. js-parsons (2011, JavaScript) is "relative line-based".
  - **Execution-based** feedback runs the code and reports expected vs actual values and errors.
  — [arXiv 2512.22407](https://arxiv.org/pdf/2512.22407)
- Helminen et al. (LaTiCE 2013): students given execution-based feedback needed more steps and more time than those given line-based feedback, but asked for feedback less often, and their code was more often executable. The authors conclude "it is not an either-or situation". — [arXiv 2512.22407 citing Helminen 2013](https://arxiv.org/pdf/2512.22407)
- 2D Parsons (indentation as a dimension) is supported by js-parsons. — [Wikipedia: Parsons problem](https://en.wikipedia.org/wiki/Parsons_problem)
- Parsons/Code-Mangler items were graded 2.8–4.4× faster than code writing, which supports their use when grading cost matters. — [arXiv 2405.19460](https://arxiv.org/pdf/2405.19460)
- Distractor blocks add completion time without improving discrimination in summative use. — [Smith & Zilles 2023](https://zilles.web.engr.illinois.edu/papers/smith_parsons_sigcse23.pdf)
- PrairieLearn's experience shows the need to test generators: count variants and check that "new variant" really produces new ones. — [Improved Testing of PrairieLearn Question Generators](https://www.academia.edu/76490979/Improved_Testing_of_PrairieLearn_Question_Generators)

### Inferences
Grading recipes and pitfalls per format (engineering recommendations, not from the sources):
- **Predict the output (typed)**
  - Normalize: trim trailing whitespace on each line; normalize `\r\n`; compare line arrays.
  - Decide explicitly whether `print(a, b)` spacing matters. On paper exams it does, so teach it.
  - Pitfalls:
    - float formatting: JS `0.1+0.2` gives `0.30000000000000004`, the same as Python, but `print(2/1)` must print `2.0`, and `str(1e16)` and repr rules differ. Implement Python's `repr` for floats or avoid ambiguous floats in generated items.
    - Integer division and modulo with negatives: Python `-7//2 == -4` and `-7%2 == 1`, unlike JS `Math.trunc`. Implement floor semantics.
    - Large ints: Python ints are arbitrary precision, so use BigInt or cap the magnitudes.
    - `True`/`False` capitalization.
    - String quotes in tuple/list repr: `('a', 1)`.
    - Error outputs: decide the canonical answer for "Error" (e.g., accept "erro" or "TypeError").
- **MCQ**: grade by option ID, never by option text. Shuffle the options, but keep "None of the above" and "Error" anchored if used. Run a dedup check by evaluated output. Store which misconception each distractor encodes, for analytics and spaced review.
- **Trace table**: compare per cell after normalization. Accept "-" or empty for not-yet-assigned values. Give partial credit per row. Pitfall: ambiguity about whether to record state before or after the update in each iteration, so fix the convention in the instructions and show an example.
- **Count iterations**: integer compare. Pitfall: `while` loops that never terminate. Generators must bound the iterations (the evaluator should have a step limit and reject the template instance).
- **Parsons**
  - Order check: compare against the canonical order *and* all equivalent orderings. Compute the dependency DAG of lines (independent assignments can swap), or execute the candidate in the evaluator and compare output and final state on 2–3 test inputs.
  - Indentation check for 2D: compare indent levels relative to the parent block.
  - Distractors: mark them as must-not-use.
  - Pitfall: pure line-based checks reject valid alternative orders. Pure execution checks can accept "correct by accident" orders, so use several test inputs.
- **Find-the-bug**
  - Two-step grading: (1) the clicked line ID matches the mutated line; (2) the chosen or typed fix makes the program pass the evaluator tests.
  - Pitfall: some mutations create multiple plausible bug lines, so the generator must verify that only one line differs from the reference.
- **Fill-in-the-blank**: prefer execution equivalence (substitute the answer, run, compare output) over string sets, so `i<=n` and `i<n+1` are both accepted. Validate tokens against a whitelist before evaluating. Never use `eval`/`new Function` on raw input. Parse into the subset AST.
- **Reverse tracing / which code produces this**: MCQ. The generator must ensure that exactly one option produces the shown output.
- **EiPE**: MCQ of purpose statements only. Free text would need an LLM or a server, which breaks the client-only constraint.
- **Refute / compare**: the student provides an input. Run both programs in the evaluator and check that the outputs differ. Bound the input domain.
- **Turtle**: render candidate drawings on a canvas from a mini-turtle interpreter. Grade by option ID.
- **Security pitfall**: any approach that runs student-typed text through JS `eval` is unsafe and also wrong for Python semantics. A real tokenizer/parser for the subset avoids both problems.
- **Exam fidelity pitfall**: an over-forgiving normalizer (e.g., ignoring quotes or spaces) can train habits that lose marks on a handwritten exam. Consider a "strict mode" for exam simulation.

### Gaps
- No primary source was retrieved on CodeCheck, Runestone or PrairieLearn grading internals (e.g., how Runestone grades Parsons with distractors and multiple valid orders).
- No empirical study was found comparing normalized vs strict output matching for learning outcomes.
- The bundle size and Python-semantics fidelity of Skulpt, Brython and Pyodide were not verified in this session.
