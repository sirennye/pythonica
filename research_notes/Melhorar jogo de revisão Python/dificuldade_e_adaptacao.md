# Difficulty Levels and Adaptive Progression for an Intro-Python Practice Game (client-side, localStorage)

Context: 1st-year university students preparing a Python intro exam. Topics: operators/precedence, types/input, if/while/break/continue, range/for, strings/slices, tuples, functions/return/scope, turtle/math/random, find-the-bug, order code (Parsons). Constraint: plain ES5 + localStorage, single user, no server. Research date: 2026-10-25.

Note on sourcing: Pelánek's papers (Elo review 2016, Papoušek & Pelánek AIED 2015, Papoušek/Stanislav/Pelánek 2016, Pelánek UMUAI overview 2017) and Slater & Baker (Behaviormetrika) were read in full text, extracted from the PDFs. Most other CS-education sources (Bloom/SOLO/neo-Piagetian, Ericson Parsons, spacing in CS1) were checked only through abstracts and search excerpts, and the bullets flag this.

---

## Q1. How to define difficulty levels for novice programming items (frameworks + item features)

### Takeaway
No single validated "difficulty formula" for CS1 items exists. The usable approach is a two-part rubric. Part one is a cognitive-level axis: trace or predict output, then explain or relate, then write, fix or order. It draws on Bloom-for-CS, SOLO and the neo-Piagetian stages. Part two is a structural-complexity axis: nesting, number of variables, reassignment, loop or control-flow features, and misconception traps. Use the rubric to set a *prior* difficulty for each item, then let data correct it (see Q2).

### Cited Findings
- **Bloom for CS (Thompson et al. 2008):** "Bloom's Taxonomy for CS Assessment" (Thompson, Luxton-Reilly, Whalley, Hu, Robbins; ACE 2008, CRPIT vol. 78, pp. 155–161). Bloom is hard to apply consistently to intro-programming tasks, so the paper gives each Bloom category a consistent interpretation with programming examples, for use in exam design. — [CRPIT abstract](https://crpit.scem.westernsydney.edu.au/abstracts/CRPITV78Thompson.html); [Aston record](https://research.aston.ac.uk/en/publications/blooms-taxonomy-for-cs-assessment/)
- **Whalley et al. 2006 (BRACElet, ACE2006, CRPIT vol. 28, pp. 243–252):** A multi-institutional study of novices' reading and comprehension skills. It used a question set designed around Bloom and SOLO and reported patterns linking the cognitive level of a question to student performance. Abstract only; question-level difficulty data was not retrieved. — [AUT repository](https://openrepository.aut.ac.nz/handle/10292/15405)
- **SOLO applied to code reading (Lister et al.):** In "Explain in plain English" (EiPE) tasks, students explain short code. Answers are classified as multistructural (a line-by-line description) or relational (the code's overall purpose). Educators tend to give relational answers to small reading problems, while students tend to give multistructural ones. Students who gave relational answers did better on the exam overall. — [Lister et al., "Not seeing the forest for the trees" (p118)](https://www.cs.auckland.ac.nz/courses/compsci747s2c/lectures/p118-lister.pdf); [UTS BRACElet report](https://opus.lib.uts.edu.au/bitstream/10453/10806/1/2008001530.pdf)
- **Reliability of SOLO coding:** Classifying responses into SOLO "is not always straightforward". Clear et al. (2008) proposed augmented SOLO categories for programming. — [Clear et al. 2008, UTS](https://opus.lib.uts.edu.au/handle/10453/12626)
- **EiPE predicts writing ability:** Murphy, Fitzgerald, Lister & McCauley (ICER 2012) found a strong correlation between correct EiPE answers and the ability to write code. A 2008 ITiCSE study of 120 students found that SOLO reading responses correlate positively with performance on writing tasks. — [UTS record](https://opus.lib.uts.edu.au/handle/10453/22969); [UTS 2008](https://opus.lib.uts.edu.au/bitstream/10453/12626/1/2008001537.pdf)
- **Neo-Piagetian stages (Lister; Teague & Lister):** Novices pass through four stages:
  - sensorimotor: cannot trace code;
  - preoperational: can trace, but reasons about purpose only by induction from input/output pairs, focuses on small parts and loses the "big picture";
  - concrete operational: the first stage that reasons reliably about code, including conservation, reversibility and transitive inference;
  - formal operational: programming competence.

  Think-aloud data showed many novices reasoning at the sensorimotor or preoperational stage, while instruction implicitly targets the concrete operational stage. — [Teague & Lister ACE 2014 "Manifestations…"](https://opus.cloud1.lib.uts.edu.au/bitstream/10453/33410/1/2014_01_ACE_TeagueAndLister_Manifestations_PDF_AsItAppearedInTheProceedings.pdf); [Macquarie record, think-aloud study](https://researchers.mq.edu.au/en/publications/a-qualitative-think-aloud-study-of-the-early-neo-piagetian-stages/); [CRPIT V136 Teague abstract](https://crpit.scem.westernsydney.edu.au/abstracts/CRPITV136Teague.html)
- **Secondary rule of thumb (not primary data):** A KSU textbook summary says sensorimotor learners "cannot trace code with >= 50% accuracy" and preoperational learners trace at ≥50% but "cannot see relationships between lines". Treat the 50% figure as the textbook's simplification. — [KSU textbook](https://textbooks.cs.ksu.edu/tlcs/2-learning-cs/08-developmental-espistemology)
- **Early assignment-statement test predicts later performance:** Ahadi, Lister & Teague gave a short test on assignment statements in weeks 1–3, inspired by the neo-Piagetian work, and it was a good indication of later performance. The strength of the relationship was not retrieved. — [PPIG 2014 Ahadi](https://ppig.org:443/files/2014-PPIG-25th-Ahadi.pdf)
- **Block model (Schulte):** Whalley & Kasto compared Bloom, SOLO and the Block model. They found the Block model gives finer granularity for describing novice code comprehension. Seen only via a search excerpt. — [search excerpt referencing Whalley & Kasto; see Aston/CRPIT records above](https://research.aston.ac.uk/en/publications/blooms-taxonomy-for-cs-assessment/)
- **Item features linked to difficulty:**
  - A tracing/modification study ordered items from simple selection up to nested iteration-plus-selection. It chose free response over MCQ because MCQ options "give clues" for tracing. — [U-Tokai paper](https://www.u-tokai.ac.jp/uploads/sites/12/2021/03/PP8-14-1.pdf)
  - About 25% of students in a skeleton-code MCQ study performed at a level consistent with guessing. — [UTS BRACElet paper](https://opus.lib.uts.edu.au/bitstream/10453/10806/1/2008001530.pdf)
  - Novices show "single value tracing", tracking only one variable, so more variables or reassignments raise error risk. This comes from a literature review, not a controlled difficulty study. — [NSF PAR](https://par.nsf.gov/biblio/10434209)
  - Tracing fails when students don't trace, trace with wrong language assumptions, or pick inputs that don't reveal behaviour. — [SIGCSE 2023, "On Students' Usage of Tracing"](https://sigcse2023.sigcse.org/details/sigcse-ts-2023-papers/21/On-Students-Usage-of-Tracing-for-Understanding-Code)
  - A brief explicit line-by-line tracing strategy raised scores by about 15% in a block-randomized CS1 experiment (n=24). — [Hassan & Zilles SIGCSE 2022](https://zilles.web.engr.illinois.edu/papers/hassan_tracing_sigcse_2022.pdf)
- **Parsons-problem difficulty knobs:** Distractors make Parsons problems harder. Ericson's adaptive design removes distractors, pairs them with the correct blocks, or merges blocks to make a problem easier, and adds all distractors mixed in to make it harder. — [Ericson dissertation, GA Tech](https://hg.gatech.edu/node/603172); [arXiv 2512.22407](https://arxiv.org/html/2512.22407)

### Inferences
- **Proposed 3-level scale per concept (prior difficulty).** Map each level to an initial Elo item difficulty b0 (logit scale): Level 1 = −1.0, Level 2 = 0.0, Level 3 = +1.0, with Level 4 optional at +1.5.
  - **L1 "Reconhecer/Traçar simples"** (Bloom remember/understand; neo-Piagetian preoperational): 1–3 lines, 1–2 variables, no nesting, no reassignment trap. Example: `print(7 // 2)`, `type(input())`, `"abc"[1]`.
  - **L2 "Traçar com estado"** (Bloom apply/analyse; SOLO multistructural → relational): 4–8 lines, a loop or a branch, 2–3 variables with reassignment, one known misconception trap. Examples: off-by-one in `range`, `break` vs `continue`, negative slices, `return` vs `print`, local vs global scope, operator precedence `-2**2`, string immutability, single-element tuple `(1,)`.
  - **L3 "Relacionar/Depurar/Ordenar"** (SOLO relational; concrete operational): nested loop or loop+if, functions calling functions, find-the-bug with a subtle bug, Parsons with distractors, "what does this function compute?" (EiPE-style MCQ).
- **Structural "difficulty score" for authoring.** A simple additive heuristic (not empirically validated; tune with data):
  `d = 0.15·lines + 0.4·nestingDepth + 0.25·variables + 0.3·reassignments + 0.5·misconceptionTraps + 0.5·[needs relational reasoning] + 0.3·[function call/scope] − 0.3·[MCQ with ≤3 options]`
  Bucket d into L1/L2/L3 by tertiles across the item bank.
- MCQ items should get the guessing correction in the model (Q2). Find-the-bug and order-code items are less guessable, so they warrant a higher prior difficulty.
- Within each topic, order the levels as trace → explain → write/fix/order. This follows the neo-Piagetian sequence and the EiPE ↔ writing correlation.

### Gaps
- I found no empirical study that isolates nesting depth, number of variables or program length as quantitative predictors of CS1 MCQ difficulty (e.g., an IRT difficulty regression). The weights in the heuristic above are therefore inferred, not sourced.
- The full texts of Whalley 2006 and Thompson 2008 were not retrieved, so their item-level difficulty results and Bloom-to-programming examples are not quoted.
- The Block model primary source (Schulte 2008) was not retrieved.

---

## Q2. Adaptive selection algorithms for a tiny client-side app (Elo, Rasch, BKT, PFA): formulas, parameters, robustness with little data, targeting ~70–85% success

### Takeaway
For a single-user localStorage app, the most robust choice is the **Elo rating system with an uncertainty-based step size, plus the multiple-choice guessing correction**: one skill θ per concept and one difficulty b per item. It is simple, works online, and Pelánek reports performance comparable to joint-maximum-likelihood IRT. Item difficulties need about 100 students to calibrate from data, so a single user must rely on authored priors and only slowly adjust item difficulty. Select items whose predicted P(correct) is near a **target of about 75%**, with dynamic adjustment based on the last 10 answers.

### Cited Findings
- **Elo in education:**
  - Treat each answer as a "match" between student and item.
  - The method is simple, has few parameters, works online, and "provides comparable performance to more complex models".
  - It suits "adaptive practice or low stakes testing", but gives no statistical guarantees like calibrated IRT.
  - It needs "at least 100 students to get good estimates of item difficulty".
  - It fits best in domains with simple structure; domains with prerequisite relations need more involved models.

  — [Pelánek 2016, Computers & Education 98:169–179 (preprint)](https://www.fi.muni.cz/~xpelanek/publications/CAE-elo.pdf)
- **Prediction with guessing (k-option MCQ):** P(correct) = 1/k + (1 − 1/k) / (1 + e^−(θs − di)). — [Pelánek 2016](https://www.fi.muni.cz/~xpelanek/publications/CAE-elo.pdf)
- **Uncertainty function:**
  - Step size is U(n) = a/(1 + b·n), where n is the number of previous answers.
  - Grid search found a = 1, b = 0.05 optimal for estimating prior skill and difficulty in a geography system, and "many different choices of a, b provide very similar results".
  - An uncertainty function gives fast coarse estimates first, then fine-tuning.
  - It may be useful to use different uncertainty functions for items and for students, because items accumulate far more answers.

  — [Pelánek 2016](https://www.fi.muni.cz/~xpelanek/publications/CAE-elo.pdf)
- **Asymmetric "learning" update for current skill (PFA-Elo / PFAE):** θ := θ + γ·(1 − P) if the answer is correct, and θ := θ + δ·P if it is incorrect, with separate constants γ and δ. The γ/δ values were not stated in the extracted text. Short-term memory effect: skill is "locally" increased by f(t) = w/t, with w = 80 and t in seconds since the last attempt. PFAE predicted better than standard PFA and BKT, and timing information improved it further. — [Pelánek 2016](https://www.fi.muni.cz/~xpelanek/publications/CAE-elo.pdf)
- **Proportion correct vs. Elo vs. IRT:** With *random* item selection, simple proportion-correct gives good difficulty estimates. With *adaptive* selection it fails, while Elo stays close to the IRT/JMLE estimates. — [Pelánek 2016](https://www.fi.muni.cz/~xpelanek/publications/CAE-elo.pdf)
- **Caveat:** Elo ratings are generally not unbiased, and their variances are context-dependent. When items are chosen adaptively the ratings do not converge. The proposed fix uses two parallel chains of ratings. — [PMC article, 2025/26](https://pmc.ncbi.nlm.nih.gov/articles/PMC12784335)
- **PFA (logistic, online form):** θk := θk + Qik·(γ·c + δ·(1 − c)) for each knowledge component k. Prediction P = 1/(1 + e^−m), with m = Σk Qik·(βk + θk), where βk is the KC difficulty. PFA counts successes and failures separately and drops the student-ability parameter. — [Pelánek, "Bayesian Knowledge Tracing, Logistic Models, and Beyond", UMUAI 2017 preprint](https://www.fi.muni.cz/~xpelanek/publications/umuai-overview.pdf); [Knowledge Tracing survey, arXiv 2201.06953](https://arxiv.org/pdf/2201.06953)
- **Exponential moving average baseline:** Simple techniques such as an EMA of correctness "often provide reasonable predictions" and are easy and efficient to apply. — [Pelánek UMUAI 2017](https://www.fi.muni.cz/~xpelanek/publications/umuai-overview.pdf)
- **BKT parameters:** Each skill has four parameters:
  - P(L0): initially learned
  - P(T): learn rate
  - P(S): slip, a wrong answer when the skill is known
  - P(G): guess, a correct answer when it is unknown

  Forgetting is fixed at 0 in standard BKT. — [Pelánek UMUAI 2017](https://www.fi.muni.cz/~xpelanek/publications/umuai-overview.pdf); [arXiv 1803.05926](https://arxiv.org/pdf/1803.05926)
- **BKT fitting problems:** Different parameter sets fit the data about equally well, with "highly divergent" guess and slip values (identifiability). Some fitted values are conceptually invalid, such as guess > 1 − slip. — [EDM 2018 paper 14](https://educationaldatamining.org/files/conferences/EDM2018/papers/EDM2018_paper_14.pdf); [Baker, Corbett & Aleven 2008](https://www.springerprofessional.de/doi/10.1007/978-3-540-69132-7_44). Slater & Baker studied how sample size distorts BKT parameter estimates. — [Slater & Baker, Behaviormetrika](https://learninganalytics.upenn.edu/ryanbaker/behaviormetrika_vfinal.pdf)
- **Item-selection scoring in a deployed adaptive system (Papoušek & Pelánek, AIED 2015):**
  - S_prob = Pest/Ptarget if Ptarget ≥ Pest, else (1 − Pest)/(1 − Ptarget).
  - S_time = −1/t, where t is seconds since the item was last shown.
  - S_count = 1/√(1 + n), where n is the number of times the student answered the item.
  - Total = W_prob·S_prob + W_count·S_count + W_time·S_time, with W_prob = 1, W_count = 1, W_time = 120 (the extraction read "Wtime= 12" before the section number "2.2"; most likely 120, so verify).
  - Default Ptarget = 75%. 50% is optimal for adaptive *testing*, but "does not seem very encouraging" for practice.
  - The target is dynamically adjusted from the success rate on the last 10 questions: easier for struggling students, harder for successful ones.
  - Number of MCQ options: G = (Ptarget − Pest)/(1 − Pest). If G ≤ 0, ask an open question; otherwise use an MCQ with n ≈ 1/G options, n between 2 and 6. Distractors are chosen in proportion to how often they are confused with the correct answer.
  - Users' preferred success rate was about 65%; students using the system in school preferred easier questions.

  — [Papoušek & Pelánek AIED 2015](https://www.fi.muni.cz/~xpelanek/publications/aied15.pdf)
- **Target-difficulty experiment (Papoušek, Stanislav & Pelánek 2016):**
  - Four conditions targeted 5%, 20%, 35% and 50% error rate.
  - Short-term engagement (survival after 10 answers) favoured easy questions: C5 89.2%, C20 87.0%, C35 84.0%, C50 81.2%.
  - Survival after 100 answers was the same in all conditions (26.0–26.5%).
  - Return rate rose with difficulty: C5 15.2%, C20 16.0%, C35 16.6%, C50 16.8%.
  - Learning was better with harder questions, the main difference being very easy vs. the rest.
  - After about 30 questions, C35 and C50 could no longer reach their target error rates because items were already mastered.

  — [Papoušek, Stanislav, Pelánek, ITS 2016 / FI MU report](https://www.fi.muni.cz/~xpelanek/publications/its-target-difficulty.pdf)
- **Conflicting evidence (MathGarden):** Compared 60%, 75% and 90% target success; the *easiest* condition led to the best learning, mediated by more problems solved. Lomas et al. found that easier problems raise engagement but lower learning. — cited in [Papoušek & Pelánek 2015](https://www.fi.muni.cz/~xpelanek/publications/aied15.pdf) and [Papoušek et al. 2016](https://www.fi.muni.cz/~xpelanek/publications/its-target-difficulty.pdf)
- **"85% rule":** For gradient-descent learners on binary classification, the optimal training error is about 15.87% (about 85% accuracy). Wilson says the specific percentage matters less than the existence of a sweet spot, and the result comes from simple computer tasks and models, not classroom studies. — [Wilson et al. 2019, Nat Commun 10:4646 (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC6831579); [Inverse interview](https://inverse.com/article/60673-learning-optimal-difficulty-level)
- **Response time in Elo:** Klinkenberg et al.'s "high speed, high stakes" score is S = (2·correct − 1)(a·d − a·t), where d is the time limit, a is discrimination and t is response time. It fits only when the UI shows a deadline. — [Pelánek 2016](https://www.fi.muni.cz/~xpelanek/publications/CAE-elo.pdf)

### Inferences
**Recommended ES5 model (single user, localStorage):**

- **State:**
  - `skill[concept] = {theta: 0, n: 0}` for the ~10 topics.
  - `item[id] = {b: prior, n: 0}`, where the prior comes from L1/L2/L3 = −1/0/+1.
  - Optionally a global `thetaG` that seeds new concepts.
- **Predict:** `p = g + (1-g) / (1 + Math.exp(-(theta - b)))`, where g = 1/k for a k-option MCQ and g = 0 for typed answers, Parsons and find-the-bug.
- **Update after the answer** (c = 1 or 0):
  - `Ks = 1 / (1 + 0.05 * skill.n)` (Pelánek's a = 1, b = 0.05). Optionally floor Ks at about 0.2 so the skill keeps moving with learning.
  - `theta += Ks * (c - p)`.
  - Item difficulty can't be calibrated from one user. Use a much smaller step, e.g. `Ki = 0.3 / (1 + 0.05 * item.n)`, then `b -= Ki * (c - p)`, and clamp b to prior ± 1. Otherwise the user's own learning gets misattributed to items getting "easier".
  - Asymmetric variant (PFA-Elo), so the model tracks learning: `theta += (c ? γ*(1-p) : δ*p)` with γ > δ, e.g. γ = 1.0·Ks and δ = 0.6·Ks. These γ/δ values are my suggestion; Pelánek's values were not retrieved.
- **Select the next item:**
  - Score each candidate as `1·S_prob + 1·S_count + 120·S_time` (AIED 2015 weights).
  - Set Ptarget = 0.75 by default. Move it by ±0.05–0.10 using the last 10 answers, within the band [0.65, 0.85]: success rate < 60% → target 0.85; > 90% → target 0.65.
  - For exam prep, a target around 0.70–0.75 balances the conflicting evidence (harder = more learning, easier = more engagement).
- **Robustness:** Elo or EMA is far more robust than BKT with little data, because BKT parameters can't be fitted for one user and fitted values are unidentifiable. If you use BKT, fix its parameters by hand (Q3).
- Within each concept, topic difficulty levels (L1–L3) can be "unlocked" when θ − b(level) > 0, i.e. predicted P(correct) on that level ≥ about 50–60%.

### Gaps
- Pelánek's γ/δ constants for PFAE, and the exact shape of the target-adjustment function in Fig. 1 of AIED 2015, were not in the extracted text.
- I found no study of Elo or adaptive selection specifically for a *single-user offline* app, where item difficulty can't be learned from a population.
- I found no CS1-specific experiment comparing target success rates.

---

## Q3. Mastery thresholds and advance/demote rules

### Takeaway
The two standard stopping rules are **BKT P(known) ≥ 0.95** and **N correct in a row**, commonly N = 3 (ASSISTments). Pelánek & Řihák found that the data used and the threshold matter more than the model, and favour a simple **exponential moving average (EMA)** threshold. Recent ASSISTments data shows that 3-in-a-row can declare mastery too early or too late.

### Cited Findings
- Mastery-learning policy: present items in a knowledge component until a stopping criterion holds, then move to the next KC. Carnegie Learning uses this at large scale. A common criterion is "95% chance that a learner knows the next item". Systems without a model can use a simple "k correct in row" rule. — [Pelánek UMUAI 2017](https://www.fi.muni.cz/~xpelanek/publications/umuai-overview.pdf)
- Slater & Baker use P(Ln) = 0.95 "as it is a commonly-used (almost always-used in systems that use BKT) threshold for determining whether a student has reached mastery". — [Slater & Baker, Behaviormetrika](https://learninganalytics.upenn.edu/ryanbaker/behaviormetrika_vfinal.pdf)
- **ASSISTments Skill Builders:**
  - Mastery is three correct in a row.
  - A wrong answer *or a hint* resets the streak to zero.
  - If mastery isn't reached within 10 questions, more problems become available the next day ("daily limit").

  — [ASSISTments docs](https://www.assistments.org/individual-resource/what-are-skill-builders-and-how-are-they-different-from-the-other-content-within-assistments)
- Students needed 3–40 problems to master a Skill Builder, 8 on average. — [PMC6310403 Table 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC6310403/table/Tab1)
- **AIME-Con 2026 (Niu, Bradley, Waltman, Ma):** An adaptive, measurement-informed model agreed with terminal outcomes far more often at early checkpoints than 3-in-a-row (0.787 vs 0.435). The rule stayed competitive where it already worked, and rule-based mastery varied across skills, templates and hint use. Declaring mastery too early advances students without enough understanding; too late keeps them in unproductive practice. Abstract only. — [ACL Anthology](https://aclanthology.org/2026.aimecon-main.76/)
- **Pelánek & Řihák (UMAP 2017):** The data used for the mastery decision and the threshold choice matter more than the learner-modeling technique. They recommend a simple EMA criterion and suggest ways to choose thresholds. The 2018 follow-up proposes an EMA variant that accounts for response time and reports a deployment. Abstracts only; α and threshold values not retrieved. — [UMAP 2017 record](https://www.ics.muni.cz/en/research/publications/1392193); [2018 NRHM record](https://is.muni.cz/publication/1448676?lang=en)
- **Ericson adaptive Parsons:**
  - Intra-problem: a "Help Me" button becomes available after ≥3 full attempts and removes a distractor or merges blocks.
  - Inter-problem: after a struggle the next problem gets easier (distractors removed or paired); after quick success it gets harder (all distractors, mixed).

  — [GA Tech dissertation record](https://hg.gatech.edu/node/603172); [arXiv 2512.22407](https://arxiv.org/html/2512.22407)

### Inferences
**Concrete rule set for the game (ES5):**

- **EMA per concept-level:**
  - Update: `m = 0.7*m + 0.3*c` (α = 0.7, roughly a 3–5 item memory). Initialize m = 0.
  - Mastery when m ≥ 0.85 and at least 4 attempts on that level. Starting from m = 0, four consecutive correct answers give 1 − 0.7⁴ ≈ 0.76 and five give 0.83, so roughly 5–6 straight correct answers or a strong majority are needed. Tune α and the threshold together.
- **Equivalent simpler rule:** 3 in a row at the current level → advance, with a wrong answer resetting the streak, as in ASSISTments.
- **Demote** when 2 consecutive wrong answers, or when the EMA falls below 0.4 after at least 3 attempts. Then serve one item from the level below, plus the explanation, before returning.
- **Using BKT instead:** fix the parameters per concept rather than fitting them, e.g. P(L0) = 0.2–0.4, P(T) = 0.1–0.2, P(G) = 1/k for MCQ (≤ 0.3), P(S) = 0.1. Declare mastery at P(L) ≥ 0.95. These are conventional values from practice, not sourced here; keep G + S < 1. The standard updates:
  - posterior after a correct answer: `P(L)·(1−S) / [P(L)·(1−S) + (1−P(L))·G]`;
  - after a wrong answer: `P(L)·S / [P(L)·S + (1−P(L))·(1−G)]`;
  - then `P(L) = post + (1 − post)·T`.
- **Use mastery for unlocking, not to stop practice.** Mastered concepts move into the spaced-review queue (Q4) instead of disappearing.
- **Daily-limit idea (from ASSISTments):** if a level isn't mastered within about 10 items, suggest another concept or a review and come back later. This avoids "wheel-spinning".

### Gaps
- The exact EMA α and threshold from Pelánek & Řihák were not retrieved (full text unavailable). The α = 0.7 / 0.85 values above are inferred.
- I found no primary source for "typical" BKT default values (0.3/0.1/0.2/0.1). They are presented as convention and need verification against the Corbett & Anderson 1995 paper or the pyBKT docs.
- No CS1-specific comparison of mastery thresholds was found.

---

## Q4. Spaced repetition / retrieval practice scheduling (Leitner, SM-2, FSRS) and combining it with interleaving

### Takeaway
Practice testing and distributed practice are the two highest-utility learning techniques (Dunlosky et al. 2013). The optimal spacing gap is a shrinking fraction of the time until the test: about 10–20% for a test weeks to months away (Cepeda 2006/2008). For a short exam-prep horizon, a simple **Leitner-box or FSRS-lite schedule per concept** stored in localStorage is enough. Mix due-review items from several topics with new items (interleaving). Expect spaced items to feel harder at practice time even though they produce better long-term retention.

### Cited Findings
- **Dunlosky et al. 2013:** Psychological Science in the Public Interest 14(1):4–58. The review rated 10 techniques. **Practice testing** and **distributed practice** received the highest overall utility. Summarization, highlighting and rereading were rated low. The search results did not confirm interleaving's rating (often reported as "moderate"). — [ScienceDaily/APS](https://www.sciencedaily.com/releases/2013/01/130110111734.htm); [Reading Rockets summary](https://www.readingrockets.org/resources/resource-library/improving-students-learning-effective-learning-techniques-promising)
- **Cepeda et al. 2008 ("temporal ridgeline"):** More than 1,350 participants, gaps up to 3.5 months, tests up to 1 year later. Expressed as a share of the test delay, the optimal gap fell from about 20–40% for a 1-week delay to about 5–10% for a 1-year delay. A gap that is too short hurts retention much more than one that is too long. — [PubMed 19076480](https://pubmed.ncbi.nlm.nih.gov/19076480/); [PDF](https://www.evullab.org/pdf/CepedaVulRohrerWixtedPashler-PS-2008.pdf); [York U news](https://www.yorku.ca/yfile/?p=9454)
- **Cepeda et al. 2006:** Performance was best when the inter-study interval was 10–20% of the retention interval (n = 161, 6-month test). — [APS Observer](https://www.psychologicalscience.org/observer/temporal-spacing-and-learning)
- **FSRS (from a reference implementation, older FSRS-4.5/5-style formula):**
  - Retrievability: R(t, S) = (1 + F·t/S)^C, with F = 19/81 and C = −0.5.
  - Interval for desired retention: I = (S/F)·(Rd^(1/C) − 1). With Rd = 0.9, I = S, since S is by definition the interval at which R = 0.9.
  - Initial stability: S0 = w[G−1] for G ∈ {1 Again, 2 Hard, 3 Good, 4 Easy}.
  - Initial difficulty: D0 = w4 − e^(w5·(G−1)) + 1, clamped to [1, 10].
  - After a successful review: S' = S·(1 + (11−D)·S^(−w9)·(e^(w10·(1−R)) − 1)·h·b·e^(w8)), where h = w15 if Hard, b = w16 if Easy.
  - After a lapse: S' = min(S, w11·D^(−w12)·((S+1)^w13 − 1)·e^(w14·(1−R))).
  - Difficulty update: D' = w7·D0(4) + (1−w7)·(D + ΔD·(10−D)/9), with ΔD = −w6·(G−3).
  - Default w = [0.40255, 1.18385, 3.173, 15.69105, 7.1949, 0.5345, 1.4604, 0.0046, 1.54575, 0.1192, 1.01925, 1.9395, 0.11, 0.29605, 2.2698, 0.2315, 2.9898, 0.51655, 0.6621].

  — [Borretti, "Implementing FSRS in 100 Lines"](https://borretti.me/article/implementing-fsrs-in-100-lines)
- **Newer FSRS-6 form:** a learned decay, with factor = 0.9^(1/−decay) − 1 and R = (1 + factor·t/S)^(−decay). The FSRS-6 default decay is 0.1542; FSRS-5 used 0.5. R(S) = 0.9 in both. — [r-fsrs / open-spaced-repetition](https://github.com/open-spaced-repetition/r-fsrs); [rfsrs getting started](https://chrislongros.r-universe.dev/rfsrs/doc/getting-started.Rmd)
- **Spacing makes practice harder in the moment:**
  - In Calculus I, spacing retrieval practice lowered performance on the practice exercises themselves, while spaced retrieval is associated with better long-term memory. — [NSF PAR 10347027](https://par.nsf.gov/biblio/10347027)
  - A vocabulary study found spaced retrieval works only once learners have had enough prior repetitions to retrieve successfully; more early repetitions helped harder items. — [NSF PAR search result](https://par.nsf.gov/biblio/10620812)
- **Spaced vs. massed retrieval in nine intro STEM courses** (International Journal of STEM Education, Feb 2024; single-paper meta-analysis): retrieval practice was embedded in bi-weekly quizzes, either massed or spaced. Effect sizes were not retrieved. — [DOAJ](https://doaj.org/article/13125faeb142423695a0e121ef8777ef)
- **CS-specific:**
  - YeckehZaare, Resnick & Ericson (ICER 2019), "A Spaced, Interleaved Retrieval Practice Tool that is Motivating and Effective", pp. 71–79, DOI 10.1145/3291279.3339411. Findings not retrieved. — [BibSonomy](https://www.bibsonomy.org/bibtex/3914949ae747e68f6a0015cf7a1ff9d4)
  - Moraes et al. (ICETC 2023) turned CS1 quizzes into repeatable low-stakes retrieval practice and compared students who spaced and interleaved with those who did not. Outcomes not retrieved. — [NSF PAR 10544324](https://par.nsf.gov/servlets/purl/10544324)
  - A survey of spaced repetition in computing teaching. — [SBC WEI](https://sol.sbc.org.br/index.php/wei/article/view/20848)

### Inferences
**Recommended scheduler for an exam weeks away (ES5, per concept or per item):**

- **Option A – Leitner, 5 boxes.** Intervals of 0 (same session), 1, 3, 7 and 14 days. Correct → move up one box; wrong → back to box 1. Store `{box, due}` per item. With a test 2–4 weeks out, Cepeda's 10–20% rule suggests a 2–6 day gap between the first study and the main review. Cap intervals at about the days remaining until the exam × 0.2–0.3.
- **Option B – FSRS-lite.**
  - Store S (stability) and D (difficulty) per item and use the formulas above. Map grades: wrong = 1; correct but slow, or after a hint = 2; correct = 3; fast-correct = 4.
  - Desired retention 0.9.
  - Due date = lastReview + S days. If the exam date is known, clamp it so the item is reviewed again before the exam.
- **Session composition (interleaving):** about 60–70% "frontier" items chosen by the Elo selector (Q2) and about 30–40% due-review items drawn from other topics, shuffled so consecutive items come from different topics. Exception: the first 2–3 items of a brand-new concept can be blocked, given the evidence that retrieval needs enough prior repetitions.
- **Tell the student that spaced or mixed items will feel harder.** This frames the dip in success rate as expected rather than as failure. The Elo target can stay at 0.75 for frontier items and be relaxed (e.g., 0.65) for reviews.
- **Spaced-review answers also update θ via Elo.** A wrong answer on a mastered concept demotes it (Q3) and resets its box or stability.

### Gaps
- The FSRS official wiki (fsrs4anki "The-Algorithm") was not fetched. The formula version above is an older one, so verify it against current FSRS-6 if exact reproduction matters. SM-2 formulas were not retrieved from a primary source.
- Interleaving evidence specific to programming (Rohrer-style interleaving studies, or the YeckehZaare 2019/2022 outcomes) was not retrieved.
- Bjork's "desirable difficulties" primary papers were not fetched. The concept is supported indirectly by the spacing-harder-but-better findings above.

---

## Q5. Evidence on adaptive difficulty in programming practice (CodeWorkout, Runestone, PCRS, adaptive Parsons)

### Takeaway
The strongest programming-specific evidence is Ericson's adaptive Parsons problems:
- learners were about twice as likely to solve adaptive Parsons problems as non-adaptive ones;
- Parsons practice was faster than writing or fixing code with similar learning gains.

There is little rigorous evidence specifically for Elo or BKT adaptivity in CS1 practice games. Most transferable evidence comes from other domains (geography, mathematics).

### Cited Findings
- **Ericson's dissertation (Georgia Tech):** three studies. Students completed Parsons problems significantly faster than fixing or writing code, with the same pre-to-post learning gains. Adaptation helped more learners solve the problems. — [GA Tech news/dissertation](https://hg.gatech.edu/node/603172)
- **Log data from more than 8,000 users:** learners were "nearly twice as likely" to solve adaptive Parsons problems correctly as non-adaptive ones, and teachers mostly preferred the adaptive version. Search excerpt only; the exact paper was not retrieved. — [Raspberry Pi seminar slides (Ericson, Jan 2024)](https://www.raspberrypi.org/app/uploads/2024/01/January-2024-seminar-slides.pdf); [GA Tech](https://hg.gatech.edu/node/474101)
- **Caveat:** adaptive Parsons is more efficient and equally effective practice than writing code, but not when the Parsons solution is unusual. Effects also vary with self-efficacy. — [arXiv 2512.22407](https://arxiv.org/html/2512.22407); [arXiv 2311.18115](https://arxiv.org/pdf/2311.18115)
- **Non-CS adaptive practice (geography):** the adaptive question-construction algorithm outperformed random construction on perceived suitability and willingness to use the system. — [Papoušek & Pelánek AIED 2015](https://www.fi.muni.cz/~xpelanek/publications/aied15.pdf)

### Inferences
- For the "ordenar código" mode, implement Ericson-style adaptation directly:
  - after 2 failed checks, offer "Ajuda" to remove one distractor;
  - after a fast success, serve the next Parsons problem with distractors;
  - after a struggle, serve the next one with distractors paired with the correct lines, or with none.
- For "encontrar o erro" and output-prediction MCQ, map difficulty levels to the structural features in Q1 and let Elo handle selection.

### Gaps
- I found no retrievable results on adaptive difficulty in CodeWorkout or PCRS within the search budget.
- The outcomes of the YeckehZaare/Ericson Runestone retrieval-practice tool were not retrieved.
