# Instant curriculum conversion guide — Worksheet Generator

## 1. Scope and authoritative references

Use this guide for completed 13-section curriculum TXT files, not for developing new educational content. The output is an unapproved content-first JSON draft for [Curriculum Review Studio](https://andydoane.github.io/worksheet-generator/review.html).

Consult these repository files once per conversion chat:

- `docs/INSTANT-CURRICULUM-CONVERSION-GUIDE.md` (this workflow).
- `curriculum/schema/lesson-v1.schema.json` (authoritative structure, types and enums).
- `curriculum/examples/lesson-v1-instant-conversion.example.json` (complete structural example, once available). Until that example is added, use `curriculum/examples/lesson-v1-content-first-unapproved.example.json`, which is intentionally incomplete.

The existing `docs/CURRICULUM-CONVERSION-GUIDE.md` remains the comprehensive reference. Consult relevant sections only if a specific technical question cannot be resolved from the three references above. Do not audit unrelated code. If the current schema is unavailable, report the blocker rather than inventing a format. Never copy lesson content or approval evidence from an example into a different lesson.

Use Instant mode as requested by the teacher. If the task appears to require higher effort, ask before escalating. This workflow does not control model selection or guarantee usage savings.

## 2. Preserve the completed curriculum

Read all 13 sections. Preserve wording, capitalization, punctuation, answers, chronology, marked words, correction pairs and optional custom selections. Do not regenerate, shorten or replace educational content. Remove only formatting artifacts such as artificial line wrapping and section separators.

Authorized adjustments:

- Normalize the lesson title to normal title case without changing its wording.
- Normalize unnecessary ALL-CAPS emphasis in Story Order and Large Draw the Story to sentence capitalization; retain uppercase puzzle answers where appropriate.
- Preserve Important Ideas and Scripture text exactly.
- Exclude Romans 15:4 from supporting Scriptures; it is a recurring curriculum reference, not a supporting passage for these lessons.
- Retain the supplied memory verse wording and actual translation. Record pending BSB verification with `requiresTextReview: true` when applicable; do not relabel non-BSB text as BSB or claim verification. The teacher handles verse review in Review Studio.

**Content reuse (PR #124):** Different activity types may reuse facts, words, phrases, Important Ideas and memory verses. Do not replace supplied selections merely to avoid cross-type repetition. Repeated instances of the same activity type in a preset require distinct content (notably the two Small Draw a Picture instances in Preset 1). Each preset is independent. Individual activity restrictions still apply.

## 3. Required JSON structure

Use `schemaVersion: 1`, a stable lesson `id`, `curriculum` (series and integer lessonNumber), `lessonDetails`, `facts`, `preparedActivities` and `publication`. Follow the current schema and example for exact nested structures and allowed origin values. Use truthful origin metadata where required; do not fabricate source citations.

In `lessonDetails`, store the title, `scripturePassages` (main and supporting references), `scriptureDisplay` (title story chapters only), `bigIdeas` (objects with text and origin), and `memoryVerse` (reference, translation, text, isExcerpt and applicable review flag).

Keep printable alternative pools where supplied and useful: `vocabulary`, `characters`, `matchingPairs`, `drawingPrompts`, `keyPhrases`. Do not add historical archives, source IDs, original questions, readiness records or validation metadata merely to fill fields.

Set `publication` to `{"status":"pending-teacher-approval","approved":false}`. Do not include teacher signoff, rights clearance or measured Review Studio verification on a conversion draft.

## 4. Source-to-JSON mapping

All activity keys below belong to `preparedActivities` unless explicitly identified as top-level fields.

| Source section | Destination and mapping |
| --- | --- |
| 01 Lesson Information | `curriculum`, `lessonDetails`; preserve all Important Ideas. |
| 02 Memory Verse | `lessonDetails.memoryVerse`; derive the five unmarked verse activities below. |
| 03 True and False Statements | Top-level `facts[]`: stable unique `id`, `statement`, `isTrue`, and required origin. Preserve all eight true and six false statements when supplied. |
| 04 Multiple Choice | `multipleChoice[]`: `id`, `question`, `correctAnswer`, `choices[]`, `origin`. Each choice has `text`, `isCorrect`, `origin`. |
| 05 Who Am I and Match Words | `whoAmI: {clue, answer}`; `matchWords[]: {left, right}`. Retain useful character and matching pools. |
| 06 Word Search and Unscramble | `wordSearch: {words}`, `mediumWordSearch: {words}`, `unscrambleWords: {answers}`. |
| 07 Odd Words and Check Boxes | `oddWords: {related, unrelated}`, `checkboxes: {correct, incorrect}`. |
| 08 Crossword | `crossword[]: {answer, clue}`. |
| 09 Drawing | Top-level `drawingPrompts[]: {id, prompt}`; `drawPicture: {prompt}`; `drawStory[]: {prompt}`. |
| 10 Story Order | `storyOrder[]: {order, text}`; preserve chronological numbering. |
| 11 Finish the Story | `finishStory: {markedParagraph}`; retain bracketed answer words. |
| 12 Circle the Mistakes | `circleMistakes: {paragraph, mistakeCount, mistakes}`; each mistake has `incorrect` and `correction`. |
| 13 Optional Custom Selections | `trueFalse`, `trueFalseMaze`, `sortStory`, `finishVerse`, `unscrambleVerse`, `bigIdeaCryptogram`, `connectBigIdea`, `pixelPicture`. Preserve supplied selections. |

### Derived and custom activities

- `firstLetters`, `upsideDownVerse`, `verseCryptogram`, `spiralVerse`, `connectVerse`: each is an object with `reference` and `verse`, using the exact supplied memory verse.
- `finishVerse`, `unscrambleVerse`: each has `reference` and `markedVerse`; retain the supplied brackets. Removing only bracket delimiters must reconstruct the memory verse exactly.
- `trueFalse`, `trueFalseMaze`: each has `factId`, `statement`, `isTrue`. `sortStory` is an array of the same structure. Link to existing canonical facts by exact statement and truth value; do not invent new facts or change truth values to fit a selection.
- `bigIdeaCryptogram`, `connectBigIdea`, `pixelPicture`: each has `phrase`, preserving the supplied Important Idea selection.

These mappings cover all 27 prepared activity types. Use schema-required metadata in addition to the abbreviated shapes above.

## 5. Focused compatibility checks

Preserve supplied quantities and flag deviations rather than silently changing content. These are common authoring checks, not a replacement for the live schema or generator.

- Multiple Choice: normally six questions, each up to 105 characters; exactly three distinct choices up to 42 characters each, one correct flag matching `correctAnswer` exactly.
- Small True/False: up to 80 characters; Maze: up to 65; Sort the Story: 4–8 distinct canonical facts up to 115 characters each, with balanced truth values.
- Small drawing: retain all four supplied distinct scene phrases in `drawingPrompts` with unique IDs; use the first in `drawPicture`. Each must naturally complete “Draw a picture of …”, be at most 105 characters, and have no instruction prefix or ending punctuation. Do not copy full narrative sentences into this pool.
- Large drawing: 4–6 distinct chronological complete sentences, up to 105 characters each, with ending punctuation. Story Order: 5–8 chronological events.
- Large Word Search: up to 12 words, 2–12 letters each; Medium: up to 6 words, 2–9 letters each. Unscramble Words: exactly two distinct scrambleable answers. Check duplicates within individual puzzles, not across activity types.
- Matching: up to six pairs; Crossword: up to ten entries; Who Am I clue: up to 120 characters. Preserve all supplied correct/incorrect word pools for Odd Words and Checkboxes.
- Finish the Story: 6–12 marked words. Circle the Mistakes: preserve the deliberate errors, count and exact correction pairs.

If a restriction requires an educational change, retain the original content where the draft format permits and report the issue. Do not silently omit, truncate or substitute material. Continue unaffected mappings. If required content is missing, report it; do not claim complete coverage or fabricate a selection.

## 6. Two-part Instant workflow

**Part 1 — Read and map:** Retrieve the references, read the complete source, establish all field mappings and canonical fact IDs. Return a brief summary of lesson identity, section coverage, activity mappability and unresolved issues. Do not create the final JSON yet. Continue in the same chat for Part 2.

**Part 2 — Build and verify:** Reuse the source and mapping from Part 1. Create the actual UTF-8 `.lesson.json` file using the repository filename convention (for example, `ot-067-elishas-many-miracles.lesson.json`). Do not repeat repository research unless a missing technical detail requires it.

Before delivery:

1. Parse the JSON and read the saved file back from disk.
2. Check required fields, all 27 activity keys and meaningful content coverage against all 13 source sections.
3. Check fact IDs, truth values, correct choices, matching pairs, correction counts, chronological order, marked-verse reconstruction and drawing alternatives.
4. Run current schema validation if readily available. Distinguish executed validation from manual inspection; report unavailable checks.
5. Confirm pending/unapproved publication status and provide the actual downloadable file.

Do not install dependencies, build the application, generate every puzzle, render PDFs or simulate all four presets merely to complete a conversion. Full schema checking when unavailable locally, semantic validation, actual 27-activity generation, four-preset preflight, Scripture verification, rights review and teacher approval remain Review Studio responsibilities. Populated activity fields are not proof of successful preflight.

## 7. Delivery report

Provide a concise report outside the JSON: lesson identity; sections converted; activity fields populated; checks actually executed and results; checks not run; authorized adjustments; unresolved issues and teacher-review items. Never claim a test or validator passed unless it ran successfully. Do not commit, publish or approve the lesson without explicit teacher instruction.
