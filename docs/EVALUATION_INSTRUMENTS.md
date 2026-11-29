# Evaluation Instruments — Blank Templates

**Preparation only.** Instructor and participating-library approvals, schedule, participants, and measurement procedures are pending. Do not enter real student identifiers. Use participant codes only if human evaluation is approved. These blank forms are not test results or UAT evidence.

## 1. Reservation task time: manual versus system

Use the same predefined scenario and success condition for both methods. Record time from the agreed start point until the participant successfully checks availability and submits the reservation request, or stops. Record help, errors, and incomplete tasks. Decide task order and timing rules before evaluation; do not selectively omit slow or incomplete attempts.

| Participant code | Method (manual/system) | Task order | Start time | End time | Duration (seconds) | Completed? (Y/N) | Help/errors/notes |
|---|---|---:|---|---|---:|---|---|
|  |  |  |  |  |  |  |  |
|  |  |  |  |  |  |  |  |

**Calculations**

- Mean manual time = sum of valid manual durations ÷ number of valid manual attempts.
- Mean system time = sum of valid system durations ÷ number of valid system attempts.
- Reduction (%) = `((mean manual time − mean system time) ÷ mean manual time) × 100`.
- Target from original objective: at least 50% reduction. If the manual mean is zero, methods/scenarios differ, or there are no valid paired attempts, report the calculation as not valid; do not substitute a value.
- Report counts, exclusions with reasons, and both means alongside the percentage. Do not report a percentage without the baseline.

| Quantity | Value (leave blank until actual data exists) |
|---|---:|
| Valid manual attempts |  |
| Valid system attempts |  |
| Mean manual time (seconds) |  |
| Mean system time (seconds) |  |
| Reduction (%) |  |
| Reached 50% target? |  |

## 2. Borrowing and return transaction verification

Create one row for every transaction actually processed during the approved evaluation period. Use a synthetic transaction reference or approved coded reference; do not enter a student name, email, ID, or other direct identifier in this worksheet.

| Evaluation period/session | Coded transaction reference | Type (borrow/return) | Processed? | Matching system record found? | Correct linked book/copy and status? | Duplicate/missing/error? | Notes/defect reference |
|---|---|---|---|---|---|---|---|
|  |  |  |  |  |  |  |  |
|  |  |  |  |  |  |  |  |

- Recording completeness (%) = `valid matching system records ÷ all transactions actually processed × 100`.
- Count a record as valid only if the transaction exists and its relevant type, linked book/copy, and status match the observed transaction. State any additional criteria before the evaluation.
- Original objective target: 100%. If zero transactions were processed, report “not applicable”; do not report 100%.

| Quantity | Value (leave blank until actual data exists) |
|---|---:|
| Borrowing transactions processed |  |
| Return transactions processed |  |
| Total transactions processed |  |
| Valid matching system records |  |
| Missing, duplicate, or incorrect records |  |
| Recording completeness (%) |  |
| Reached 100% target? |  |

## 3. User task completion

Agree on task scripts and success criteria before sessions. Mark success only when the participant completes the task without staff completing it for them. Follow the approved rule for assisted completion, abandonment, and invalid attempts.

| Participant code | Role (student/librarian) | Task code | Attempted? | Successful? | Assistance/error | Notes |
|---|---|---|---|---|---|---|
|  |  |  |  |  |  |  |
|  |  |  |  |  |  |  |

- Task completion rate (%) = `successful attempted tasks ÷ all attempted tasks × 100`.
- Original target: at least 85%. Report numerator and denominator. Do not count unattempted tasks as failures or successes.
- If reporting by role or task, show each denominator. Do not hide a low subgroup result in an overall average.

| Quantity | Value (leave blank until actual data exists) |
|---|---:|
| Tasks attempted |  |
| Tasks completed successfully |  |
| Task completion rate (%) |  |
| Reached 85% target? |  |

## 4. User satisfaction questionnaire

Administer only after an approved session. Participation is voluntary. Use a participant code if needed; do not collect names or student numbers on this form. The original separate target is at least 80% positive feedback. Agree with the instructor beforehand which response values count as “positive” and how blank answers are handled.

Suggested response scale (subject to instructor approval): 1 = strongly disagree, 2 = disagree, 3 = neither, 4 = agree, 5 = strongly agree.

| Participant code (optional) | Role | Easy to find book information (1–5) | Reservation steps clear (1–5) | Borrow/return information understandable (1–5) | Overall satisfaction (1–5) | Optional comment (no personal data) |
|---|---|---:|---:|---:|---:|---|
|  |  |  |  |  |  |  |
|  |  |  |  |  |  |  |

- Positive feedback (%) = `valid overall-satisfaction responses classified positive under the approved rule ÷ all valid overall-satisfaction responses × 100`.
- Report the rule and valid-response count. If there are no valid responses, report “not applicable.”
- Do not treat task completion or automated tests as satisfaction evidence.

| Quantity | Value (leave blank until actual data exists) |
|---|---:|
| Valid overall-satisfaction responses |  |
| Positive responses (approved definition) |  |
| Positive feedback (%) |  |
| Reached 80% target? |  |

## 5. User Acceptance Testing (UAT)

UAT is human evaluation of whether intended users can complete agreed tasks and whether the system meets their needs. It is separate from automated tests and developer-run browser checks. Obtain instructor/library approval and participant consent before sessions. Run only with approved accounts and synthetic demonstration records; never ask participants to enter real student or library data.

For each task, record the result shown by the participant's actual session. “Not tested” is not a pass. File defects separately without personal identifiers.

| ID | Role | Task and expected result | Result (Pass/Fail/Not tested) | Observed issue or defect ID | Participant comment (optional, de-identified) |
|---|---|---|---|---|---|
| S1 | Student | Find a book by title/author and view its details and copy availability. |  |  |  |
| S2 | Student | Submit an eligible reservation and locate its status in My Reservations. |  |  |  |
| S3 | Student | View own active borrowing, due date, and borrowing history. |  |  |  |
| S4 | Student | Ask a library question in the AI assistant and see a safe response or fallback. |  |  |  |
| L1 | Librarian | Find and review a pending reservation; perform an allowed decision. |  |  |  |
| L2 | Librarian | Locate a student-approved reservation and record a borrowing transaction with a staff-entered due date. |  |  |  |
| L3 | Librarian | Record a return and verify the resulting status and copy availability. |  |  |  |
| A1 | Administrator | Find users and view role/status information without exposing unnecessary personal details. |  |  |  |
| A2 | Administrator | View or manage a policy record while distinguishing provisional from officially approved content. |  |  |  |
| A3 | Administrator | View database-based reports and apply an agreed filter. |  |  |  |

These scripts are proposed for review; participants, task selection, success criteria, timing, and order require approval. Do not mark any row until actual UAT occurs.

### Session summary

| Session code | Date/time (after approval) | Approved role(s) | Tasks attempted | Pass | Fail | Not tested | Defect references | Notes |
|---|---|---|---:|---:|---:|---:|---|---|
|  |  |  |  |  |  |  |  |  |

UAT pass rate may be calculated as `passed attempted tasks ÷ attempted tasks × 100`, but it does not replace the proposal's 85% task-completion metric unless the instructor approves that interpretation. Report failed and untested tasks explicitly.
