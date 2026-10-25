# Concepts and Misconceptions of Novice Python Programmers (CS1 Syllabus Map)

> **How to read the evidence labels** (needed because several key papers were paywalled or their PDFs could not be extracted in this session):
> - **[V]** = verified in this session from the fetched source (page text, abstract or database entry).
> - **[D]** = a Python 3 language fact, cited to the official Python documentation. Use it as the "correct answer" anchor.
> - **[B]** = bibliographic reference from the established CS-education literature that was **not re-read in this session**. Treat the attribution as likely but unverified, and check the paper before quoting specifics or numbers.
> - IDs such as `AR-1` are proposed tags for the game's item bank. Each misconception is phrased as **the belief a student holds**, so it can become a distractor ("the answer this belief predicts") and a feedback hook ("You may be thinking that…").
>
> **Corrections to the brief:**
> - Swidan, Hermans & Smit 2018 was published at **ICER '18**, not Koli Calling, and it used **Scratch**, not Python [V] ([VU research portal](https://research.vu.nl/en/publications/programming-misconceptions-for-school-students/); [TU Delft SERG](https://serg.ewi.tudelft.nl/publications/programming-misconceptions-for-school-students/)).
> - The "~160 misconceptions" count for Sorva's 2012 appendix could not be verified, because the Aalto repository returned 403. See Gaps.

---

## Q1. Which misconceptions are documented in the literature, and how do they map onto each syllabus topic (concepts in prerequisite order + misconceptions)?

### Takeaway
There is a well-documented, largely language-independent core of novice misconceptions about assignment, sequential execution, conditionals, loops and function return. They are catalogued by du Boulay (1986), Pea (1986), Sorva (2012), Qian & Lehman (2017) and, in machine-readable form with Python entries, the **progmiscon.org** inventory (Chiodini et al.). Python adds its own traps: `/` vs `//`, `**` being right-associative, `input()` returning `str`, the single-element tuple, the exclusive end of `range`, `randint` including both ends, string immutability, and `print` vs `return`. These are best anchored in the official Python docs. Error-message data from Python novices (CS Circles) shows that SyntaxError, NameError and IndentationError dominate.

### Cited Findings

**General catalogues and sources (cross-topic)**
- The progmiscon.org inventory lists 30 Python misconceptions [V]. Their names and descriptions are used below: AssignCompares, AssignmentCopiesObject, ComparisonWithBoolLiteral, ConditionalIsSequence, DeferredReturn, IfIsLoop, MapToBooleanWithIf, MultipleValuesReturn, NoReservedWords, NoShortCircuit, NoSingleLogicAnd, OutsideInFunctionNesting, ParenthesesOnlyIfArgument, ReturnCall, ReturnUnwindsMultipleFrames, StringLiteralNoObject, VariablesHoldExpressions, VariablesHoldObjects, among others. — [progmiscon.org Python list](https://progmiscon.org/misconceptions/Python/). The inventory is described in Chiodini, Moreno Santos, Gallidabino, Tafliovich, Santos & Hauswirth, "A Curated Inventory of Programming Language Misconceptions," ITiCSE 2021 [B] ([DOI 10.1145/3430665.3456343](https://doi.org/10.1145/3430665.3456343)).
- Qian & Lehman 2017, "Students' Misconceptions and Other Difficulties in Introductory Programming: A Literature Review," *ACM TOCE* 18(1):1–24 [V citation]. Secondary summaries say it groups difficulties into syntactic, conceptual and strategic knowledge. It links them to unfamiliar syntax, **natural-language transfer**, **math knowledge**, inaccurate mental models, lack of strategies, programming environments, teacher knowledge and instruction [V via secondary] — [SciTePress 2025 summary](https://scitepress.org/Papers/2025/132031/132031.pdf); [Purdue dissertation (Qian 2018)](https://docs.lib.purdue.edu/dissertations/AAI10791835). DOI: [10.1145/3077618](https://doi.org/10.1145/3077618) [B].
- Swidan, Hermans & Smit 2018 (ICER '18, pp. 151–159) [V]:
  - Method: a multiple-choice Scratch questionnaire covering **11 known misconceptions**, taken by 145 students aged 7–17.
  - Most common: **sequential execution of statements**, **"a variable holds one value at a time"** (students believe it can hold several), and **program interactivity when user input is needed**.
  - Influencing factors: the "mathematical effect of numbers," the **semantic meaning of identifiers**, and over-high expectations of what the computer can do.
  - Sources: [VU](https://research.vu.nl/en/publications/programming-misconceptions-for-school-students/); [TU Delft repository](https://repository.tudelft.nl/file/File_44464443-cbe7-4591-a3e3-b51ca04cb907?preview=1).
- Kaczmarczyk, Petrick, East & Herman 2010, "Identifying Student Misconceptions of Programming," SIGCSE '10 [V]:
  - The paper is one stage of building a CS1 concept inventory. Interviews revealed four themes, and three misconceptions are detailed: two about **memory models** and one about **data assignment when primitives are declared**.
  - It was named No. 1 in SIGCSE's all-time top-10 papers in 2019.
  - Sources: [NJIT record](https://researchwith.njit.edu/en/publications/identifying-student-misconceptions-of-programming/); [Illinois news](https://siebelschool.illinois.edu/news/paper-co-authored-geoffrey-herman-chosen-no-1-sigcse-symposium-s-all-time-top-10). DOI [10.1145/1734263.1734299](https://doi.org/10.1145/1734263.1734299).
- Sorva 2012, *Visual Program Simulation in Introductory Programming Education*, doctoral thesis, Aalto University [V existence] — [Aaltodoc record](https://aaltodoc.aalto.fi/items/ec037bc2-ced9-4672-aca5-b7f80c64e157). The appendix with the misconception catalogue was not accessible (HTTP 403).
  - Related paper: Sirkiä & Sorva 2012, "Exploring programming misconceptions: an analysis of student mistakes in visual program simulation exercises," Koli Calling '12 [V] — [DOI 10.1145/2401796.2401799](https://unpaywall.org/10.1145%2F2401796.2401799).
- du Boulay 1986, "Some difficulties of learning to program," *J. Educational Computing Research* 2(1):57–73 [B] ([DOI 10.2190/3LFX-9RRF-67T8-UVK9](https://doi.org/10.2190/3LFX-9RRF-67T8-UVK9)). It introduced the **notional machine** idea and described problems with the "variable as a box" analogy and with `=` read as mathematical equality.
- Pea 1986, "Language-independent conceptual 'bugs' in novice programming," *JECR* 2(1):25–36 [B] ([DOI 10.2190/689T-1R2A-X4W4-29J2](https://doi.org/10.2190/689T-1R2A-X4W4-29J2)). It describes the **parallelism** bug (the belief that a condition is monitored continuously), the **intentionality** bug and the **egocentrism** bug (the belief that the computer "knows what I meant").
- Altadmri & Brown 2015, "37 Million Compilations: Investigating Novice Programming Mistakes in Large-Scale Student Data," SIGCSE '15 [V]:
  - Data: one year of Blackbox (BlueJ/Java) data from more than 250,000 students. The study analyses frequency, time-to-fix and spread across users — [Kent repository](https://kar.kent.ac.uk/46742).
  - It covers 18 mistake categories (syntax, type, semantic), including confusing `=` with `==`, mismatched brackets/parentheses, and `&` vs `&&` [V via replication] — [arXiv 2410.09193](https://arxiv.org/pdf/2410.09193).
  - Unbalanced parentheses reported as the top mistake [V via secondary] — [i-programmer](https://www.i-programmer.info/professional-programmer/67-certification/9675-blackbox-big-data-on-discovering-the-most-frequent-mistakes-in-programming-.html).
  - DOI [10.1145/2676723.2677258](https://doi.org/10.1145/2676723.2677258).
  - Two other categories are recalled but not verified [B]: "a non-void method is called and its return value ignored," and "inserting a condition after `else`." Both transfer directly to Python (`s.upper()` without assignment; `else x > 5:`).
- Smith & Rixner 2019, "The Error Landscape: Characterizing the Mistakes of Novice Programmers," SIGCSE '19, pp. 538–544 [V metadata]. It is a quantitative study of a large Python novice dataset that looks at the distribution, duration and evolution of errors. Detailed numbers were not retrieved — [DOI 10.1145/3287324.3287394](https://www.springerprofessional.de/doi/10.1145/3287324.3287394).
- Pritchard 2015, "Frequency Distribution of Error Messages," PLATEAU '15 [V]. It analyses 643,248 Python errors from the CS Circles site. The top 5 messages:
  1. `SyntaxError: invalid syntax`: 179,624 (≈27.9%)
  2. `NameError: name 'X' is not defined`: 97,186 (≈15.1%)
  3. `EOFError: EOF when reading a line`: 76,026 (≈11.8%)
  4. `SyntaxError: unexpected EOF while parsing`: 26,097 (≈4.1%)
  5. `IndentationError: unindent does not match any outer indentation level`: 20,758 (≈3.2%)
  - Pritchard notes that "invalid syntax" is very generic: it can come from two tokens in a row (a missing comma or quote), from assignment used where a comparison was meant, or from mismatched parentheses. He also notes that students got stuck on messages they could not understand, for example `can't assign to function call` after writing `sqrt(y)=x`.
  - Sources: [ar5iv 1509.07238](https://ar5iv.labs.arxiv.org/html/1509.07238); [arXiv PDF](https://arxiv.org/pdf/1509.07238).
- A Croatian study of Python learners (98 fifth-graders) detected seven misconceptions, including datatype, sequencing, and swapping variable values [V via search summary; not opened] — [CROSBI 304147](https://www.bib.irb.hr/1172136).

---

### Topic-by-topic concept map

Format: **Concepts (prerequisite order)**, then **Misconceptions** (`ID` belief → item example → correct answer + source).

#### 1. Arithmetic operators and precedence
**Concepts:** numeric literals (int vs float) → `+ - *` → `/` (true division, always returns float) → `//` (floor division) and `%` (remainder; `a == (a//b)*b + a%b`) → `**` → precedence (`**` > unary `-` > `* / // %` > `+ -`) → associativity (left-to-right, except `**`, which is right-to-left) → result type (int op float → float; `7.0 // 2 == 3.0`) → negative operands with `//`/`%` → `ZeroDivisionError`.
Docs: [Python reference: operator precedence](https://docs.python.org/3/reference/expressions.html#operator-precedence) [D]; [Binary arithmetic operations](https://docs.python.org/3/reference/expressions.html#binary-arithmetic-operations) [D].

- `AR-1` **"`/` between two ints gives an int (truncates)."** This carries over from Python 2, Java or C. `7 / 2` → distractor `3`; correct `3.5`, and `6 / 3` is `2.0` (float). [D] `/` always yields float. Prior language and math knowledge as a source of misconceptions: Qian & Lehman 2017 [V via secondary].
- `AR-2` **"`//` rounds to the nearest integer" / "`//` truncates toward zero."** `-7 // 2` → distractors `-3` and `-3.5`; correct `-4`. Also `-7 % 2` → `1`, not `-1`. [D] floor division "floors."
- `AR-3` **"`%` is a percentage" / "`%` gives the quotient."** `17 % 5` → distractors `3` and `0.17`; correct `2`. [D]
- `AR-4` **"`**` is left-associative like the others."** `2 ** 3 ** 2` → distractor `64`; correct `512`. [D] (the precedence table notes `**` groups right-to-left).
- `AR-5` **"Unary minus binds tighter than `**`."** `-2 ** 2` → distractor `4`; correct `-4`. [D]
- `AR-6` **"Operators are evaluated strictly left-to-right" (precedence ignored).** `2 + 3 * 4` → distractor `20`; correct `14`. The math-knowledge factor appears in Qian & Lehman [V via secondary] and the "mathematical effect of numbers" in Swidan et al. [V].
- `AR-7` **"Multiplication always comes before division" (PEMDAS misread).** `8 / 2 * 4` → distractor `1.0`; correct `16.0`, because operators of equal precedence are evaluated left to right. [D] The PEMDAS origin is an inference (see Inferences).
- `AR-8` **"`^` is exponentiation."** `2 ^ 3` → distractor `8`; correct `1` (bitwise XOR). [D] [Bitwise ops](https://docs.python.org/3/reference/expressions.html#binary-bitwise-operations)

#### 2. Variables, assignment, augmented assignment
**Concepts:** a name is bound to a value → `=` means assignment, not equality → the right-hand side is evaluated first, then bound to the left-hand name → statements run in sequence → reassignment overwrites (a variable holds one value at a time) → a variable must be assigned before use (`NameError`) → names are case-sensitive, and reserved words cannot be names → augmented assignment `x += 1` ≡ `x = x + 1` → swap via a temporary variable or `a, b = b, a`.
Docs: [Assignment statements](https://docs.python.org/3/reference/simple_stmts.html#assignment-statements) [D]; [Augmented assignment](https://docs.python.org/3/reference/simple_stmts.html#augmented-assignment-statements) [D]; [Keywords](https://docs.python.org/3/reference/lexical_analysis.html#keywords) [D].

- `VA-1` **"`=` compares two values" (AssignCompares).** The student writes `if x = 5:` → SyntaxError, or reads `x = x + 1` as a false equation. — [progmiscon](https://progmiscon.org/misconceptions/Python/) [V]; `=`/`==` confusion is one of Altadmri & Brown's categories [V via replication](https://arxiv.org/pdf/2410.09193); du Boulay 1986 [B].
- `VA-2` **"Assignment goes left-to-right" (`a = b` copies a into b) / "`5 = x` is valid."** Item: `a = 1; b = 2; a = b` → distractor `b == 1`. — du Boulay 1986 [B]; Ma, Ferguson, Roper & Wood 2011, *Computer Science Education* 21(1) [B] ([DOI 10.1080/08993408.2011.554722](https://doi.org/10.1080/08993408.2011.554722)); Sorva 2012 catalogue [B].
- `VA-3` **"A variable stores the expression, so it updates when its inputs change" (VariablesHoldExpressions).** `y = 2; x = y + 1; y = 10; print(x)` → distractor `11`; correct `3`. — [progmiscon](https://progmiscon.org/misconceptions/Python/) [V]; Kohn 2017, "Variable Evaluation: An Exploration of Novice Programmers' Understanding and Common Misconceptions," SIGCSE '17 [B] ([DOI 10.1145/3017680.3017724](https://doi.org/10.1145/3017680.3017724)).
- `VA-4` **"A variable can hold several values / remembers its previous values."** `x = 3; x = 7; print(x)` → distractors `3 7` and `10`. — Swidan et al. 2018 found this among the most common [V].
- `VA-5` **"Statements run all at once / in the order that makes sense."** Students trace with a later assignment affecting an earlier `print`. — Swidan et al. 2018 (sequential execution most common) [V]; Pea 1986 parallelism bug [B].
- `VA-6` **"The name means what it says"** (a variable called `maior` must contain the maximum). — Swidan et al. 2018 (semantic meaning of identifiers) [V]. Find-the-bug items can use misleading names on purpose.
- `VA-7` **"Swapping works with `a = b; b = a`."** Both end up equal to the old `b`. — Croatian Python study (swapping) [V via search summary](https://www.bib.irb.hr/1172136); Sorva catalogue [B].
- `VA-8` **"`x =+ 1` is the same as `x += 1`."** `x =+ 1` assigns `+1` to `x`. Also: "`x += 1` works even if `x` was never assigned" → actually `NameError`. [D]
- `VA-9` **"Any letter sequence can be a name" (NoReservedWords).** `class = 3` and `if = 2` → SyntaxError. — [progmiscon](https://progmiscon.org/misconceptions/Python/) [V]; [D] keywords list.

#### 3. Types, `type()`, conversions, `input()`, TypeError
**Concepts:** values have types (int, float, str, bool) → `type(x)` → literal forms (`5` vs `"5"` vs `5.0`) → operators depend on types (`"5" + "3" == "53"`, `"5" * 3 == "555"`) → conversion functions return new values (`int()`, `float()`, `str()`) → `int(3.9) == 3` (truncation toward zero) → `int("3.5")` raises ValueError, `int(float("3.5"))` works → `input()` always returns `str` → mixing str and int with `+` raises TypeError → `bool("False") is True` (a non-empty string is truthy).
Docs: [input()](https://docs.python.org/3/library/functions.html#input) [D] ("converts it to a string… and returns that"); [int()](https://docs.python.org/3/library/functions.html#int) [D]; [Built-in types / truth testing](https://docs.python.org/3/library/stdtypes.html#truth-value-testing) [D].

- `TY-1` **"`input()` returns a number when the user types digits."** `idade = input(); print(idade + 1)` → distractor "prints 19"; correct `TypeError: can only concatenate str (not "int") to str`. [D] User-input interactivity is a top misconception area in Swidan et al. [V] (in Scratch, a related but different issue).
- `TY-2` **"`int()` rounds."** `int(3.9)` → distractor `4`; correct `3`. And `int(-3.9)` → `-3`. [D]
- `TY-3` **"`int()` accepts any numeric-looking string."** `int("3.5")` → distractor `3`; correct `ValueError`. [D]
- `TY-4` **"Python converts automatically when mixing str and int."** `"5" + 3` → distractors `8` and `"53"`; correct TypeError. [D]
- `TY-5` **"Calling a conversion changes the variable."** `x = "7"; int(x); print(x + 1)` → still TypeError. Inference from immutability and return-value semantics. Compare Altadmri & Brown's "return value ignored" category [B].
- `TY-6` **"A whole-number float is an int."** `type(6 / 3)` → distractor `int`; correct `float`. [D]
- `TY-7` **"`str()` is needed to create a string from a literal" (StringLiteralNoObject).** — [progmiscon](https://progmiscon.org/misconceptions/Python/) [V].
- `TY-8` **"Quotes don't matter / `print("x")` prints x's value."** Confusing a string literal with a variable name; leads to `NameError` (`print(ola)`) or to printing the literal text. du Boulay 1986 [B]. The high NameError frequency in Pritchard 2015 [V] is consistent with this, although Pritchard does not break NameError down by cause.

#### 4. Booleans and `and` / `or` / `not`
**Concepts:** `True`/`False` (capitalised) → comparison operators return bool (`== != < <= > >=`) → chained comparisons (`0 < x < 10`) → truth tables of `and`, `or`, `not` → precedence `not` > `and` > `or` → short-circuit evaluation → truthiness (`0`, `""`, `None`, empty containers are falsy) → `x == 1 or 2` pitfall → a boolean expression can be returned/assigned directly.
Docs: [Boolean operations](https://docs.python.org/3/reference/expressions.html#boolean-operations) [D]; [Comparisons](https://docs.python.org/3/reference/expressions.html#comparisons) [D].

- `BO-1` **"`x == 1 or 2` means 'x is 1 or 2'"** (natural-language transfer). `x = 5; if x == 1 or 2: print("sim")` → distractor "prints nothing"; correct "prints sim", because `2` is truthy. [D] Natural-language transfer as a source: Qian & Lehman [V via secondary].
- `BO-2` **"`and`/`or` always evaluate both sides" (NoShortCircuit).** `False and 1/0` → distractor ZeroDivisionError; correct `False`. — [progmiscon](https://progmiscon.org/misconceptions/Python/) [V]; [D].
- `BO-3` **"`and` and `or` have equal precedence, evaluated left-to-right."** `True or False and False` → distractor `False`; correct `True`. [D]
- `BO-4` **"You must compare to True" (ComparisonWithBoolLiteral) / "You need an `if` to produce a bool" (MapToBooleanWithIf).** Style and understanding items: `if ok == True:` and `if x > 0: return True else: return False`. — [progmiscon](https://progmiscon.org/misconceptions/Python/) [V].
- `BO-5` **"`&` is the logical AND" (NoSingleLogicAnd), or `&&` exists in Python.** `&&` → SyntaxError. — [progmiscon](https://progmiscon.org/misconceptions/Python/) [V]; Altadmri & Brown `&` vs `&&` category [V via replication](https://arxiv.org/pdf/2410.09193).
- `BO-6` **"`true`/`false` lowercase are booleans."** → NameError. [D]
- `BO-7` **"`bool("False")` is False."** → it is `True`. [D]

#### 5. `if` / `elif` / `else`
**Concepts:** a condition selects a block → indentation defines the block → `else` has no condition → an `elif` chain is evaluated top-down and **only the first true branch runs** → independent `if`s vs an `elif` chain → nesting → order of conditions matters (more specific first).
Docs: [The if statement](https://docs.python.org/3/reference/compound_stmts.html#the-if-statement) [D].

- `IF-1` **"`if/else` is the same as two separate `if`s" (ConditionalIsSequence)** and its elif version: **"every `elif` whose condition is true runs."** `n = 15; if n > 10: print("A") elif n > 5: print("B")` → distractor `A B`; correct `A`. — [progmiscon](https://progmiscon.org/misconceptions/Python/) [V].
- `IF-2` **"An `if` repeats while its condition is true" (IfIsLoop).** — [progmiscon](https://progmiscon.org/misconceptions/Python/) [V].
- `IF-3` **"The condition is watched continuously; when it becomes true later, the block runs"** (parallelism bug). — Pea 1986 [B]; Swidan et al. sequential-execution finding [V].
- `IF-4` **"`else` can take a condition."** `else x > 5:` → SyntaxError. — Altadmri & Brown category [B]; [D].
- `IF-5` **"Indentation is cosmetic."** A line meant to be outside the `if` is indented (or the reverse). Mixed indentation causes IndentationError, which is one of the top-5 Python messages in Pritchard 2015 [V](https://ar5iv.labs.arxiv.org/html/1509.07238).
- `IF-6` **"The order of conditions doesn't matter."** `if nota >= 10: "Aprovado" elif nota >= 18: "Excelente"` → the second branch is unreachable. — Ettles, Luxton-Reilly & Denny 2018, "Common logic errors made by novice programmers," ACE '18 [B] ([DOI 10.1145/3160489.3160493](https://doi.org/10.1145/3160489.3160493)).

#### 6. `while` loops, `break`, `continue`
**Concepts:** the condition is checked **before each iteration**, not continuously → the body must change something the condition depends on (otherwise an infinite loop) → the loop may run zero times → loops controlled by a counter, a sentinel or `input()` → `while True` + `break` → `break` exits only the **innermost** loop → `continue` jumps to the next condition check (skipping the rest of the body) → tracing tables.
Docs: [while statement](https://docs.python.org/3/reference/compound_stmts.html#the-while-statement) [D]; [break and continue](https://docs.python.org/3/tutorial/controlflow.html#break-and-continue-statements-and-else-clauses-on-loops) [D].

- `WH-1` **"The loop stops the instant the condition becomes false, even mid-body."** `i = 0; while i < 3: i += 1; print(i)` → distractor "prints 1 2" (student stops at 3); correct `1 2 3`. — Pea 1986 parallelism [B]; Sorva 2012 catalogue [B]; du Boulay 1986 [B].
- `WH-2` **"The counter increments automatically" (transfer from `for`).** A forgotten `i += 1` gives an infinite loop. This is a find-the-bug item. Inference; plan-composition errors in Spohrer & Soloway 1986, *CACM* 29(7) [B] ([DOI 10.1145/6138.6145](https://doi.org/10.1145/6138.6145)).
- `WH-3` **"A `while` body always runs at least once"** (do-while transfer). `x = 10; while x < 5: print(x)` → prints nothing. [D]
- `WH-4` **"`break` exits all loops / the function / the `if`."** [D] (innermost loop only).
- `WH-5` **"`continue` ends the loop" / "`continue` restarts the body without re-checking the condition."** [D]
- `WH-6` **Off-by-one boundary (`<` vs `<=`).** — Ettles et al. 2018 [B].

#### 7. `range()`, `for` loops, accumulators
**Concepts:** `for` iterates over the items of a sequence → `range(stop)` = 0..stop−1 → `range(start, stop)` → `range(start, stop, step)` → the **end is exclusive**, so `len(range(a, b)) == b − a` for `a ≤ b` → a negative step needs `start > stop` → an empty range runs zero times → the loop variable takes each value in turn, and reassigning it inside the body does not change the next value → after the loop the variable keeps its **last** value → accumulator pattern: initialise **before** the loop (`soma = 0`, `prod = 1`, `s = ""`, `cont = 0`), update **inside**, use **after**.
Docs: [range](https://docs.python.org/3/library/stdtypes.html#range) [D]; [for statement](https://docs.python.org/3/reference/compound_stmts.html#the-for-statement) [D]. The for-statement reference says assignments to the loop variable in the suite are overwritten by the next item.

- `RG-1` **"The end of `range` is inclusive."** `list(range(1, 5))` → distractor `[1,2,3,4,5]`; correct `[1,2,3,4]`. [D] Off-by-one as a top logic error: Ettles et al. 2018 [B].
- `RG-2` **"`range(5)` starts at 1."** → distractor `1..5`; correct `0..4`. [D]
- `RG-3` **"`range(10, 0)` counts down automatically."** → it is empty. **"`range(10, 0, -1)` includes 0"** → it ends at 1. [D]
- `RG-4` **"`range(0, 10, -1)` loops forever / counts down."** → empty. [D]
- `RG-5` **"Changing `i` inside the `for` body changes the next iteration."** `for i in range(3): print(i); i = 10` → prints `0 1 2`. [D]
- `RG-6` **"After `for i in range(5)`, `i` is 5."** → it is 4. [D]
- `AC-1` **"The accumulator can be initialised inside the loop."** `for x in nums: soma = 0; soma += x` → returns only the last number. — Soloway 1986 plans / Rainfall [B] ([DOI 10.1145/6592.6594](https://doi.org/10.1145/6592.6594)); Spohrer & Soloway 1986 [B].
- `AC-2` **"A product accumulator starts at 0."** → result is always 0. Inference (plan error).
- `AC-3` **"A `print`/`return` indented inside the loop is the same as after the loop."** Prints running totals, or returns after the first iteration (see FN-7). [D]/Inference.

#### 8. Strings
**Concepts:** a string is a sequence of characters → `len(s)` → indices `0..len(s)−1` → negative indices (`s[-1]` is the last character) → `IndexError` when an index is out of range → slicing `s[a:b]` (end exclusive; bounds can be omitted; step; slices never raise IndexError) → **immutability** (`s[0] = "x"` raises TypeError) → methods **return new strings** (`upper`, `lower`, `replace`, `strip`, `split`) → `find` returns −1 if not found (`index` raises ValueError) → `count` counts non-overlapping occurrences → `in` → `+` and `*` → comparison is lexicographic by Unicode code point (`"Z" < "a"`, `"10" < "9"`) → iterating over a string.
Docs: [Text sequence type str & string methods](https://docs.python.org/3/library/stdtypes.html#string-methods) [D]; [Common sequence operations (slicing)](https://docs.python.org/3/library/stdtypes.html#common-sequence-operations) [D]; [Value comparisons](https://docs.python.org/3/reference/expressions.html#value-comparisons) [D].

- `ST-1` **"The first index is 1" / "the last character is `s[len(s)]`."** → IndexError. [D]
- `ST-2` **"`s[-0]` is the last character."** → it is `s[0]`. [D]
- `ST-3` **"The slice end is inclusive."** `"Python"[1:4]` → distractor `"ytho"`; correct `"yth"`. [D]
- `ST-4` **"Slicing beyond the length raises IndexError."** `"abc"[1:100]` → `"bc"`. [D]
- `ST-5` **"String methods change the string in place."** `s = "ola"; s.upper(); print(s)` → distractor `OLA`; correct `ola`. [D] (strings are immutable); Altadmri & Brown "return value ignored" category [B].
- `ST-6` **"Strings can be modified by index."** `s[0] = "O"` → TypeError: 'str' object does not support item assignment. [D]
- `ST-7` **"`find` raises an error / returns False when the substring is absent" or "`find` returns the count."** → `-1`. [D]
- `ST-8` **"`replace` replaces only the first occurrence."** → replaces all unless `count` is given. [D]
- `ST-9` **"Strings are compared by length" / "alphabetically ignoring case" / "numerically."** `"banana" > "abacaxi"` True; `"Zebra" < "apple"` True; `"10" < "9"` True. [D]
- `ST-10` **"`count` counts overlapping matches."** `"aaaa".count("aa")` → `2`, not 3. [D]

#### 9. Tuples
**Concepts:** a tuple is created by **commas** (parentheses are optional, except for the empty tuple `()`) → single-element tuple `(5,)` → indexing/slicing like strings → **immutable** (TypeError on item assignment; no `append`) → `+` concatenation and `*` repetition return **new** tuples → `t + 4` is a TypeError (needs `t + (4,)`) → unpacking `a, b = t` (counts must match, otherwise ValueError) → swap `a, b = b, a` → `return a, b` returns **one** tuple → `len`, `in`, `.count`, `.index`.
Docs: [Tuples and sequences (tutorial)](https://docs.python.org/3/tutorial/datastructures.html#tuples-and-sequences) [D]; [tuple type](https://docs.python.org/3/library/stdtypes.html#tuple) [D].

- `TU-1` **"`(5)` is a tuple."** `type((5))` → distractor `tuple`; correct `int`. [D] The tutorial calls this out: a single-item tuple needs a trailing comma.
- `TU-2` **"Parentheses make a tuple."** `t = 1, 2, 3` → it *is* a tuple. [D]
- `TU-3` **"Tuples can be changed like lists."** `t[0] = 9` / `t.append(4)` → TypeError / AttributeError. [D]
- `TU-4` **"`+` adds an element"** (`t + 4`) → TypeError: can only concatenate tuple (not "int") to tuple. [D]
- `TU-5` **"Concatenation modifies the original tuple."** `t = (1,2); t + (3,); print(t)` → `(1, 2)`. [D] Same immutability idea as ST-5.
- `TU-6` **"Unpacking drops/fills extra values."** `a, b = (1, 2, 3)` → ValueError: too many values to unpack. [D]
- `TU-7` **"A function returns several separate values" (MultipleValuesReturn).** In Python, `return a, b` returns one tuple. — [progmiscon](https://progmiscon.org/misconceptions/Python/) [V].

#### 10. Functions
**Concepts:** `def` *defines* (it does not run) → a call runs the body → parameters (in the definition) vs arguments (in the call); positional matching by **order, not name** → default parameters (must follow non-default ones; the default value is evaluated once, at definition time) → `return` sends a value back and **ends the function immediately** → no `return` → `None` → `print` displays text and does not give a value back → use the return value (assign, print, use in an expression) → local scope; a variable assigned inside a function is local unless declared `global` → `UnboundLocalError` → `return` inside a loop → nested calls evaluate inside-out.
Docs: [Defining functions](https://docs.python.org/3/tutorial/controlflow.html#defining-functions) [D]; [Default argument values](https://docs.python.org/3/tutorial/controlflow.html#default-argument-values) [D]; [Naming and binding / scope](https://docs.python.org/3/reference/executionmodel.html#naming-and-binding) [D]; [global](https://docs.python.org/3/reference/simple_stmts.html#the-global-statement) [D].

- `FN-1` **"Defining a function runs it."** A script with only `def f(): print("oi")` → prints nothing. Sorva 2012 catalogue [B]; [D].
- `FN-2` **"`print` and `return` are the same" / "a function that prints returns that value."** `def dobro(x): print(x*2)` then `y = dobro(3); print(y)` → distractor `6`; correct `6` followed by `None`. [D] This is a long-standing and widely reported confusion, but no peer-reviewed frequency figure was retrieved (see Gaps).
- `FN-3` **"`return` in the middle doesn't exit right away" (DeferredReturn).** — [progmiscon](https://progmiscon.org/misconceptions/Python/) [V].
- `FN-4` **"`return` needs parentheses" (ReturnCall)** / **"`return` exits several functions at once" (ReturnUnwindsMultipleFrames).** — [progmiscon](https://progmiscon.org/misconceptions/Python/) [V].
- `FN-5` **"`f(g(x))` calls f first" (OutsideInFunctionNesting).** — [progmiscon](https://progmiscon.org/misconceptions/Python/) [V].
- `FN-6` **"`()` is optional when there are no arguments" (ParenthesesOnlyIfArgument).** `print(f)` → `<function f at …>`. — [progmiscon](https://progmiscon.org/misconceptions/Python/) [V].
- `FN-7` **`return` inside a loop** (find-the-bug): `def contem(lst, alvo): for x in lst: if x == alvo: return True else: return False` → only checks the first element. DeferredReturn [V] + loop plan error (Ettles et al. 2018 [B]).
- `FN-8` **"Parameters must have the same name as the variables passed in" / "arguments are matched by name."** `def f(a, b): return a - b`; `b, a = 1, 5`; `f(b, a)` → `-4`. Sorva 2012 catalogue [B].
- `FN-9` **"Assigning to a variable inside a function changes the global with the same name."** `x = 1; def f(): x = 5`; `f(); print(x)` → `1`. Related: reading then assigning `x` inside a function → `UnboundLocalError`. [D]; Sorva catalogue [B].
- `FN-10` **"A default parameter can come before a non-default one."** `def f(a=1, b):` → SyntaxError. The wording changed across versions; 3.12+ says "parameter without a default follows parameter with a default." [D]
- `FN-11` **"A function with no `return` returns 0 or an empty string."** → `None`. [D]
- `FN-12` **"The return value is shown automatically."** This is true in the interactive shell (REPL echo) but not in a script. Mention it explicitly in feedback, since it explains why students "saw it work." [D] [Interactive mode](https://docs.python.org/3/tutorial/interpreter.html#interactive-mode)

#### 11. Modules: `math`, `random`, `turtle`
**Concepts:** `import math` → qualified access `math.sqrt` → `from math import sqrt` → unqualified access `sqrt` (the name `math` is **not** defined) → `from math import *` (namespace pollution) → `math.pi`, `math.sqrt` (returns float), `math.floor`/`ceil` → `random.randint(a, b)` includes **both ends**, while `random.randrange(a, b)` excludes `b`, and `random.random()` is in [0, 1) → naming your own file `random.py` or `math.py` shadows the standard module → turtle: `forward/backward`, `left/right(angle)` turn **relative to the current heading**, in **degrees** by default; `setheading` is absolute (0 = east, counter-clockwise in standard mode); `penup/pendown`, `goto`, `circle`, `color`, `speed`, `done` → for a regular n-gon, turn by the **exterior** angle `360/n`.
Docs: [import statement](https://docs.python.org/3/reference/simple_stmts.html#the-import-statement) [D]; [random.randint](https://docs.python.org/3/library/random.html#random.randint) [D] ("Return a random integer N such that a <= N <= b"); [math](https://docs.python.org/3/library/math.html) [D] (trig functions take radians); [turtle](https://docs.python.org/3/library/turtle.html) [D]; [sys.path initialization (script dir first)](https://docs.python.org/3/library/sys_path_init.html) [D].

- `MO-1` **"After `import math`, I can call `sqrt()` directly."** → `NameError: name 'sqrt' is not defined`. [D]
- `MO-2` **"After `from math import sqrt`, `math.sqrt` also works."** → `NameError: name 'math' is not defined`. [D]
- `MO-3` **"`randint(1, 6)` excludes 6, like `range`"** (over-generalising the exclusive-end rule). → it includes 6. [D] Item: "Which call simulates a die?" with `randrange(1, 6)` and `randint(0, 6)` as distractors.
- `MO-4` **"`math.sqrt(16)` returns int 4."** → `4.0`. [D]
- `MO-5` **"`math.sin(90)` is 1"** (degrees vs radians). Turtle uses degrees, but `math` uses radians. [D]
- `MO-6` **"`left(90)` points the turtle north" (absolute vs relative turn).** It turns 90° from the current heading. [D]
- `MO-7` **"To draw a triangle, turn by the interior angle (60°)."** Correct: `left(120)` (exterior angle). The Total Turtle Trip theorem appears in Abelson & diSessa, *Turtle Geometry* (MIT Press, 1981) [B]. Inference as a novice misconception.
- `MO-8` **"Naming my file `turtle.py`/`random.py` is harmless."** → `AttributeError: module 'random' has no attribute 'randint'`. [D]

#### 12. Reading error messages
**Concepts:** a traceback is read **bottom-up**: the last line gives the exception type and message, and the lines above show file and line number → SyntaxError/IndentationError are raised **before any code runs** (parse time) → the reported line may come *after* the real cause (an unclosed bracket or quote) → NameError: a typo, missing quotes, use before assignment, or out of scope → TypeError: wrong type for an operation or wrong number of arguments → IndexError: index out of range (slicing never raises it) → ValueError: right type, bad value (`int("abc")`) → ZeroDivisionError → since Python 3.10, messages are better ("'(' was never closed", "Did you mean…?").
Docs: [Built-in exceptions](https://docs.python.org/3/library/exceptions.html) [D]; [What's New 3.10: Better error messages](https://docs.python.org/3/whatsnew/3.10.html#better-error-messages) [D].

- `ER-1` **"The error is always on the line reported."** A missing `)` on line 3 is reported on line 4 (older versions), or as "'(' was never closed" (3.10+). — Pritchard 2015: "invalid syntax" is generic and often caused by a missing comma/quote/parenthesis [V](https://ar5iv.labs.arxiv.org/html/1509.07238); Becker et al. 2019 [B].
- `ER-2` **"The first line of the traceback is the error."** → the last line is. [D]
- `ER-3` **"With a SyntaxError, the lines before it still run."** → nothing runs. [D]
- `ER-4` **"NameError means the variable has the wrong value."** → the name is unknown (a typo such as `Print`, missing quotes `print(ola)`, a different case, or used before assignment). The second most common Python error in Pritchard 2015 [V].
- `ER-5` **"TypeError and ValueError are interchangeable."** `int("abc")` → ValueError; `"a" + 1` → TypeError; `len(5)` → TypeError. [D]
- `ER-6` **"IndentationError is about style, not structure."** It is in the top 5 of Pritchard 2015 [V].
- `ER-7` **"`can't assign to function call` is a bug in Python"** (from `sqrt(y) = x`). This is reversed assignment direction plus `=` vs `==`. — Pritchard 2015 example [V].

### Inferences
- The richest distractor sources for this syllabus are: (a) **over-generalising a correct rule** from one construct to another (the exclusive end of `range` applied to `randint`; immutability not applied to string methods; `for` auto-increment applied to `while`); (b) **math/natural-language transfer** (`=` as equality, `or` in English, PEMDAS, `^` as power); (c) **Python 2 / other-language transfer** (`/` truncation, `&&`, do-while). This follows the source categories in Qian & Lehman [V via secondary] and Swidan et al.'s influencing factors [V].
- The AR-7 PEMDAS origin and the turtle interior/exterior confusion (MO-7) are plausible but **not documented** in the CS-ed sources retrieved. Label them as "observed by teachers" rather than "documented."
- Several distractors should be **predicted outputs of a specific misconception** (e.g., `64` for `2**3**2`). The game can then diagnose which misconception the student holds, the way two-tier concept inventories do (Kaczmarczyk et al. built a concept inventory from interview-derived misconceptions [V]).

### Gaps
- **Sorva 2012 appendix** (the misconception catalogue, reportedly ~160 items) could not be opened (Aaltodoc 403). Its item numbering and exact wording are not quoted here. All "Sorva catalogue [B]" attributions should be checked against the thesis PDF (Aalto University publication series Doctoral Dissertations 61/2012, as recalled; also unverified).
- **Qian & Lehman 2017** full text was not retrieved. The categories come from secondary summaries.
- **Altadmri & Brown 2015:** the full ranked frequency and time-to-fix tables were not extracted (the PDF could not be parsed in this environment). Only "= vs ==", "mismatched brackets", "& vs &&" and "unbalanced parentheses as top" are verified via secondary sources.
- **"return vs print"**: no peer-reviewed study with a frequency figure for Python was retrieved, despite its prominence in teaching practice. Candidate sources to check: Kohn 2017 ETH thesis on Python novice misconceptions; Sorva catalogue.
- **Smith & Rixner 2019:** distribution numbers not retrieved.
- No source found specifically on novice misconceptions about the **turtle** module, `random.randint` inclusivity, or **single-element tuples**. These rest on the Python docs plus teaching inference.

---

## Q2. Which misconceptions are most frequent/persistent, and which teaching interventions address them?

### Takeaway
Frequency data is strongest for **error messages** (Python: SyntaxError ≈28%, NameError ≈15%, IndentationError among the top 5) and for **school-age conceptual misconceptions** (sequential execution, one value per variable, input interactivity). Assignment and variable models are repeatedly reported as persistent. The interventions with the best support are **making the notional machine visible** (visualisation, visual program simulation, tracing before writing), **cognitive conflict / refutation** (make the student predict, then show the contradicting output), **contrasting cases**, and **misconception-targeted feedback**, together with enhanced error messages.

### Cited Findings
- Python CS Circles error frequency: `SyntaxError: invalid syntax` 27.9%, `NameError` 15.1%, `EOFError` 11.8%, `unexpected EOF while parsing` 4.1%, `IndentationError` 3.2% of 643,248 errors. The distribution is roughly Zipf-Mandelbrot, so a small number of messages covers most cases — [Pritchard 2015, ar5iv](https://ar5iv.labs.arxiv.org/html/1509.07238); [neverworkintheory summary](https://neverworkintheory.org/2016/06/12/error-message-frequency.html) [V]. A later Stack Overflow study gives the CS Circles distribution as ≈48% SyntaxError (all subtypes), 15% NameError, 12% EOFError and 3% IndentationError — [arXiv 1907.07803](https://arxiv.org/pdf/1907.07803) [V via search summary].
- Most common school-student misconceptions: sequential execution, a variable holding one value at a time, and input interactivity. Older students did better, and students who had only used Scratch had more difficulty — [Swidan et al. 2018](https://research.vu.nl/en/publications/programming-misconceptions-for-school-students/) [V].
- Java-scale data (250k+ students): Altadmri & Brown measured frequency, time-to-fix and spread, with unbalanced brackets reported as the most frequent mistake — [Kent repository](https://kar.kent.ac.uk/46742) [V]; [i-programmer](https://www.i-programmer.info/professional-programmer/67-certification/9675-blackbox-big-data-on-discovering-the-most-frequent-mistakes-in-programming-.html) [V secondary].
- Brown & Altadmri 2014, "Investigating novice programming mistakes: educator beliefs vs. student data," ICER '14, reports that educators' predictions of the most common mistakes matched the data poorly [B] ([DOI 10.1145/2632320.2632343](https://doi.org/10.1145/2632320.2632343)). Implication: pick items from data, not intuition.
- Spohrer & Soloway 1986 argued that many novice bugs come from **plan composition** (combining loops, accumulators and conditions) rather than misunderstanding individual constructs [B] ([DOI 10.1145/6138.6145](https://doi.org/10.1145/6138.6145)).
- Interventions:
  - **Notional machines:** du Boulay 1986 [B] ([DOI](https://doi.org/10.2190/3LFX-9RRF-67T8-UVK9)); Sorva 2013, "Notional machines and introductory programming education," *ACM TOCE* 13(2) [B] ([DOI 10.1145/2483710.2483713](https://doi.org/10.1145/2483710.2483713)).
  - **Visual program simulation** (students drive the execution step by step themselves, as in UUhistle): Sorva 2012 thesis [V existence](https://aaltodoc.aalto.fi/items/ec037bc2-ced9-4672-aca5-b7f80c64e157). Analysis of student mistakes in VPS exercises: Sirkiä & Sorva 2012 [V citation](https://unpaywall.org/10.1145%2F2401796.2401799).
  - **Program visualisation for Python:** Guo 2013, "Online Python Tutor," SIGCSE '13 [B] ([DOI 10.1145/2445196.2445368](https://doi.org/10.1145/2445196.2445368)).
  - **Tracing before writing:** Lister et al. 2004 ITiCSE working group on reading/tracing skills [B] ([DOI 10.1145/1044550.1041673](https://doi.org/10.1145/1044550.1041673)); Nelson, Xie & Ko 2017, "Comprehension First" (PLTutor), ICER '17 [B] ([DOI 10.1145/3105726.3106178](https://doi.org/10.1145/3105726.3106178)); Xie et al. 2019, "A theory of instruction for introductory programming skills," *CSE* 29(2–3) [B] ([DOI 10.1080/08993408.2019.1565235](https://doi.org/10.1080/08993408.2019.1565235)).
  - **Cognitive conflict + visualisation for assignment models:** Ma et al. 2011 [B] ([DOI](https://doi.org/10.1080/08993408.2011.554722)).
  - **Refutation texts** (state the misconception, refute it explicitly, explain the correct idea): Tippett 2010 review, *Int. J. Science and Mathematics Education* 8:951–970 [B] ([DOI 10.1007/s10763-010-9203-x](https://doi.org/10.1007/s10763-010-9203-x)).
  - **Contrasting cases:** Schwartz, Chase, Oppezzo & Chin 2011, *J. Educational Psychology* 103(4) [B] ([DOI 10.1037/a0025140](https://doi.org/10.1037/a0025140)).
  - **Misconception-driven feedback in CS1:** Gusukuma, Bart, Kafura & Ernst 2018, "Misconception-Driven Feedback: Results from an Experimental Study," ICER '18 [B] ([DOI 10.1145/3230977.3231002](https://doi.org/10.1145/3230977.3231002)). Feedback messages were tied to specific identified misconceptions and evaluated experimentally. The direction of the results was recalled but not verified in this session.
  - **Enhanced error messages:** Becker 2016, "An effective approach to enhancing compiler error messages," SIGCSE '16 [B] ([DOI 10.1145/2839509.2844584](https://doi.org/10.1145/2839509.2844584)); Becker et al. 2019, "Compiler Error Messages Considered Unhelpful," ITiCSE-WGR [B] ([DOI 10.1145/3344429.3372508](https://doi.org/10.1145/3344429.3372508)); Denny, Prather, Becker et al. 2021, "On Designing Programming Error Messages for Novices: Readability and its Constituent Factors," CHI '21 [B] ([DOI 10.1145/3411764.3445696](https://doi.org/10.1145/3411764.3445696)).
  - Python 3.10+ already includes some enhanced messages ("'(' was never closed", "Did you mean…") — [What's New 3.10](https://docs.python.org/3/whatsnew/3.10.html#better-error-messages) [D].

### Inferences
- For the game, the most valuable items are the ones that **force a prediction**: "What does this print?", with distractors generated by misconceptions. After that comes a step-by-step trace (a mini notional machine: a variable table that updates line by line). This combines tracing-first, cognitive conflict and refutation in one interaction.
- Assignment/sequence (VA-2..VA-5), `range` off-by-one (RG-1..3), `print` vs `return` (FN-2) and in-place string methods (ST-5) are likely the highest-yield clusters. They map to documented persistent areas (variables, sequence, loops, functions) and to the most common error types. Prioritise them for spaced repetition.
- The error-message topic should train **bottom-up traceback reading** with real CPython 3.10+ messages, since the Pritchard data shows a handful of messages dominate.

### Gaps
- No longitudinal "persistence" numbers (e.g., the percentage of students still holding misconception X at the end of CS1) were retrieved for Python. Ma et al. 2011 and Qian's dissertation may have them.
- Effect sizes for the interventions were not extracted in this session. Refutation-text and contrasting-case evidence comes mostly from science/math education, so transfer to programming is an inference.

---

## Q3. How should feedback for a wrong answer be written to address the misconception (elaborated feedback)?

### Takeaway
Feedback should be **elaborated, specific and non-evaluative**. Beyond right/wrong (verification), it should name what the student's answer implies (knowledge about mistakes), explain the correct concept (knowledge about concepts) and say how to proceed (knowledge about how to proceed). Novice and low-performing learners benefit most from immediate, directive elaboration. Automated programming feedback tools mostly *identify* mistakes and rarely help with fixing them or with the next step. That is the gap a misconception-tagged item bank can fill.

### Cited Findings
- Shute 2008, "Focus on Formative Feedback," *Review of Educational Research* 78(1):153–189 [V citation/abstract]:
  - It defines formative feedback as information meant to change the learner's thinking or behaviour to improve learning.
  - It recommends that feedback be **nonevaluative, supportive, timely and specific**.
  - It covers feedback types including verification, explanation of the correct answer, hints and worked examples, and ends with guidelines.
  - Sources: [SAGE DOI 10.3102/0034654307313795](https://journals.sagepub.com/doi/10.3102/0034654307313795); [ETS report](https://www.ets.org/research/policy_research_reports/publications/report/2007/hslv.html); [full-text PDF](https://myweb.fsu.edu/vshute/pdf/shute%202008_b.pdf).
  - A secondary source lists Shute's guidelines as including: focus feedback on the task, not the learner; give elaborated feedback (what, how, why); present it in manageable units [V via secondary] — [IATED 2017](https://library.iated.org/view/MOREIRA2017PRO).
  - As recalled, not re-verified [B]: Shute's guidelines also say to avoid comparing learners with each other and to avoid overly long or complex feedback, and they suggest immediate feedback for difficult tasks and low-achieving learners, with delayed feedback for simple tasks and high-achievers.
- Keuning, Jeuring & Heeren 2018, "A Systematic Literature Review of Automated Feedback Generation for Programming Exercises," *ACM TOCE* 19(1) [V]:
  - It coded 101 tools using **Narciss' feedback content categories**.
  - Feedback mostly **identifies mistakes** and less often helps **fix problems / take a next step**. Teachers cannot easily adapt the tools. Feedback diversity has increased over time.
  - Sources: [OU research portal](https://research.ou.nl/en/publications/a-systematic-literature-review-of-automated-feedback-generation-f/); [author page](https://cs.ou.nl/members/bastiaan/AutomatedFeedbackGeneration.html); [extended tech report](https://dspace.library.uu.nl/handle/1874/346321).
- Narciss 2008, "Feedback strategies for interactive learning tasks," in *Handbook of Research on Educational Communications and Technology* (3rd ed.), pp. 125–144 [B]. Its components:
  - Simple: knowledge of performance, **knowledge of result (KR)**, **knowledge of correct response (KCR)**.
  - Elaborated: knowledge about **task constraints (KTC)**, **concepts (KC)**, **mistakes (KM)**, **how to proceed (KH)**, and **meta-cognition (KMC)**.
- Hattie & Timperley 2007, "The Power of Feedback," *RER* 77(1):81–112 [B] ([DOI 10.3102/003465430298487](https://doi.org/10.3102/003465430298487)). Feedback should answer "Where am I going? How am I going? Where to next?". Task- and process-level feedback works better than self-level praise.
- Van der Kleij, Feskens & Eggen 2015 meta-analysis on computer-based feedback, *RER* 85(4):475–511 [B] ([DOI 10.3102/0034654314564881](https://doi.org/10.3102/0034654314564881)). Elaborated feedback is more effective than KR or KCR alone, especially for higher-order learning outcomes.
- Misconception-targeted CS1 feedback: Gusukuma et al. 2018 [B] ([DOI](https://doi.org/10.1145/3230977.3231002)). Refutation structure: Tippett 2010 [B] ([DOI](https://doi.org/10.1007/s10763-010-9203-x)). Error-message readability guidelines (plain language, short sentences, avoid jargon, point to the fix): Becker et al. 2019 and Denny et al. 2021 [B] (DOIs above).

### Inferences
**A feedback template for the game, derived from Narciss, Shute, refutation-text research and Keuning's gap.** One short card per distractor, in four beats:
1. **Verification (KR):** "Not quite." Neutral tone, no judgement of the person (Shute: task-focused, nonevaluative).
2. **Name the belief (KM):** "If you chose `64`, you may have computed `(2**3)**2`, evaluating left to right." This is tied to the specific distractor, not generic.
3. **Refute + explain the rule (KC), with a concrete trace or a contrasting case:** "`**` is evaluated **right to left**: `2**(3**2) = 2**9 = 512`. Compare: `(2**3)**2 = 64`." Contrasting pairs make the critical feature salient.
4. **Next step (KH):** a micro-action or a transfer item: "Try `2**2**3` now." Or a "check it" tip: "In Python, test it with `print(...)`." This addresses Keuning's finding that tools rarely give next steps.

Further design points:
- Keep each card to two or three sentences, with code in monospace. Show the line-by-line variable table for VA/WH/RG/FN items (a visible notional machine).
- **Timing:** immediate elaborated feedback during practice, which suits novices (Shute [B]). In the "exam/simulado" mode, delay feedback until the end, then group it by misconception tag.
- **Diagnose across items:** if the same tag (e.g., `RG-1` inclusive end) is triggered at least twice, surface a short refutation-text mini-lesson and schedule spaced re-tests, including **transfer variants** (RG-1 → MO-3 `randint`, ST-3 slices) so the student learns the boundaries of the rule.
- For error-message items, the feedback should model reading the traceback: "Read the last line: `TypeError: can only concatenate str (not "int") to str` → the type is TypeError → `input()` returns `str` → convert with `int()`."
- Example rewrites, generic → elaborated:
  - Generic: "Wrong. The answer is `[1,2,3,4]`."
  - Elaborated: "Not quite. `[1,2,3,4,5]` would be right if `range` included the end value, but **`range(a, b)` stops before `b`**. That is why `len(range(1, 5))` is `5 − 1 = 4`. To include 5, use `range(1, 6)`. Watch out: `random.randint(1, 5)` *does* include 5."

### Gaps
- Shute's full guideline tables and Narciss' chapter could not be extracted in this session (PDF parsing failed), so the specific do/avoid lists beyond the abstract are marked [B].
- No programming-specific RCT comparing *refutation-style* vs *plain-explanation* feedback in Python MCQ games was found. Gusukuma et al. 2018 is the closest and should be read for effect details.
- No evidence was gathered on optimal feedback **length** or on gamified contexts specifically (another researcher may cover gamification).
