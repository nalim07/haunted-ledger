# Requirements Document

## Introduction

Haunted Ledger is a personal finance and subscription tracker with a gothic Halloween theme. It runs entirely in the browser and stores data in LocalStorage, so reviewers can test it without an account or backend.

## Glossary

- **Bill**: a recurring subscription or a one-time expense with a name, amount, category, and due date.
- **Spectral Bill**: a Bill shown as a floating ghost card because it is due within 5 days, is overdue, or pushes the month's total past the budget.
- **Outstanding Total**: the sum of all Bills due on or before the last day of the current month, including overdue Bills.
- **Haunting Ratio**: Outstanding Total divided by the monthly budget.
- **Haunting Level**: Calm, Uneasy, or Possessed, derived from the Haunting Ratio.
- **Graveyard Ledger**: the history log of banished Bills.
- **Currency Code**: a 3-letter ISO 4217 code such as `USD` or `IDR`. The ledger has exactly one Currency Code, and `USD` is the default.
- **Ledger Currency**: the Currency Code that every amount in the vault (Bills, budget, Graveyard entries) is shown in.

## Requirements

### Requirement 1: The Cursed Vault (dashboard and budget health)

**User Story:** As a user, I want to set a monthly budget and see how close my spending is to it, so that I know whether I am safe.

#### Acceptance Criteria

1. The dashboard SHALL provide a numeric input for the monthly budget limit. A valid change (a finite number of 0 or more) SHALL be saved immediately.
2. The dashboard SHALL display the Outstanding Total, the remaining safe budget, and the budget limit, formatted in the Ledger Currency (see Requirement 8).
3. WHEN the Outstanding Total exceeds the budget, the dashboard SHALL replace "Remaining safe budget" with "Over the limit by" and show the overage in crimson.
4. The dashboard SHALL display a Haunting Level meter with these levels:
   - Calm when the Haunting Ratio is below 0.60.
   - Uneasy when it is at least 0.60 and below 0.90.
   - Possessed when it is 0.90 or higher.
5. WHEN the budget is 0 and the Outstanding Total is above 0, the Haunting Level SHALL be Possessed.
6. WHEN the Haunting Level changes, the page glow, the vault border color, and the level label SHALL change to match: ectoplasm green for Calm, phantom purple for Uneasy, blood crimson for Possessed.
7. WHILE the level is Possessed, the level label SHALL flicker.
8. The meter fill SHALL be capped at 100% width, and the text value SHALL still report a ratio above 100%.
9. The default budget for a new vault SHALL be 1,000 in the Ledger Currency, which is `USD` for a new vault.

### Requirement 2: Spectral Bills (recurring subscriptions and expenses)

**User Story:** As a user, I want to record my subscriptions and one-off costs, so that the ones demanding attention stand out.

#### Acceptance Criteria

1. The system SHALL provide a form with name, amount, category, due date, and type (Recurring or One-time). The type SHALL be a two-option segmented control built from radio inputs, so it stays keyboard and screen-reader accessible.
2. The category SHALL be one of Streaming, Cloud, Fitness, Utilities, Housing, Food, Software, or Other.
3. WHEN the user submits the form with an empty name, an amount that is not greater than 0, or an invalid due date, the system SHALL NOT add the Bill and SHALL show a themed error message in an alert region.
4. WHEN the form is valid, the system SHALL add the Bill, round the amount to cents, trim the name to at most 60 characters, and clear the name and amount fields.
5. A Bill SHALL be a Spectral Bill IF it is due within 5 days (including overdue), OR the running total of in-month Bills in due-date order passes the budget at that Bill.
6. Spectral Bills SHALL appear in the "Spectral Bills" section as ghost cards that float, with a crimson tone for overdue or over-budget Bills and a purple tone otherwise.
7. All other Bills SHALL appear in the "Lurking in the Shadows" section.
8. Each card SHALL show the name, category, type, due date, a relative due label ("Due tonight", "Due tomorrow", "Due in N days", "Overdue by N days"), and the amount.
9. WHEN a Bill pushes the total over budget, its card SHALL show a "Pushes you over budget" chip.
10. Bills SHALL be ordered by due date, then by amount.
11. Bills due after the end of the current month SHALL NOT count toward the Outstanding Total.

### Requirement 3: The Exorcism Ritual (pay or cancel)

**User Story:** As a user, I want to banish a bill by paying it or cancelling it, so that my haunting level drops and I keep a record.

#### Acceptance Criteria

1. Every Bill card SHALL have an "Exorcise" button that marks the Bill as paid.
2. Every recurring Bill card SHALL also have a "Cancel" button that cancels the subscription.
3. WHEN the user clicks "Exorcise" or "Cancel", the card SHALL play a banishing animation (fade, blur, scale down, rise) with a particle burst, and both buttons on that card SHALL be disabled until it finishes.
4. WHEN the animation finishes, the system SHALL record a Graveyard entry with the Bill's name, amount, category, type, outcome (paid or cancelled), and the current timestamp.
5. WHEN a one-time Bill is exorcised, or any Bill is cancelled, the system SHALL remove it from the active Bills.
6. WHEN a recurring Bill is paid, the system SHALL keep it and move its due date to the next monthly occurrence after today, keeping the original day of the month and clamping to the month's last day.
7. WHEN a Bill is banished, the Outstanding Total and Haunting Level SHALL be recalculated, and a screen-reader announcement SHALL state which Bill was banished or severed.
8. WHEN the user prefers reduced motion, the system SHALL banish the Bill immediately without the animation.

### Requirement 4: The Graveyard Ledger (history)

**User Story:** As a user, I want a history of banished expenses, so that I can see what I paid and what I cut.

#### Acceptance Criteria

1. The Graveyard Ledger SHALL list banished Bills, newest first, with name, outcome ("banished" for paid, "severed" for cancelled), date, and amount.
2. The Graveyard Ledger SHALL show a summary with the number of entries, the total paid, and the monthly amount saved by cancelling.
3. WHEN the Graveyard is empty, it SHALL show a themed empty-state message.
4. The system SHALL keep at most the 200 most recent Graveyard entries.
5. The list SHALL scroll within a bounded height and be reachable by keyboard.

### Requirement 5: Summon Demo Data and Reset Vault

**User Story:** As a hackathon judge, I want to fill the app with realistic data in one click, so that I can try the exorcism experience immediately.

#### Acceptance Criteria

1. The header SHALL show a "Summon Demo Data" button and a "Reset Vault" button on every screen size.
2. WHEN the user clicks "Summon Demo Data", the system SHALL replace the vault with a 1,200 budget, 10 Bills, and 3 Graveyard entries, and SHALL set the Ledger Currency to `USD` so the sample figures are realistic.
3. Demo due dates SHALL be calculated relative to today and SHALL NOT fall after the end of the current month, so the demo works on any date.
4. The demo SHALL include at least one overdue Bill, Bills due within 5 days, and enough total to reach the Possessed level.
5. WHEN the vault already contains Bills or Graveyard entries, the first click on "Summon Demo Data" SHALL change the label to a confirmation prompt, and the data SHALL be replaced only on a second click within 4 seconds.
6. "Reset Vault" SHALL use the same two-step confirmation, and WHEN confirmed SHALL reset the budget to 1,000, reset the Ledger Currency to `USD`, and remove all Bills and Graveyard entries.
7. WHEN the vault is empty, the page SHALL show a message that points to "Summon Demo Data" and the add form.

### Requirement 6: Persistence

**User Story:** As a user, I want my ledger to survive a page reload without creating an account, so that I do not lose my bills and budget.

#### Acceptance Criteria

1. The system SHALL store the whole ledger in LocalStorage under the key `haunted-ledger:v1`.
2. The server render and first client render SHALL show the same "Opening the crypt doors…" placeholder, so hydration does not mismatch. The ledger SHALL appear right after hydration.
3. IF the stored data is missing, is not valid JSON, or is not an object, the system SHALL use an empty vault with the default budget.
4. IF a stored Bill or Graveyard entry has an invalid field, the system SHALL drop that entry and keep the valid ones.
5. IF LocalStorage is unavailable or full, the app SHALL keep working with in-memory state for the session without throwing.
6. WHEN the ledger changes in another tab, this tab SHALL pick up the change.
7. The stored ledger SHALL include the Ledger Currency as a Currency Code.
8. IF the stored Ledger Currency is missing (a ledger saved before currencies existed) or is not a valid Currency Code, the system SHALL use `USD` and SHALL keep the rest of the ledger.

### Requirement 7: Accessibility

**User Story:** As a user with assistive technology or motion sensitivity, I want the spooky experience to remain usable, so that I can manage my money without barriers.

#### Acceptance Criteria

1. The page SHALL provide a "Skip to the ledger" link that becomes visible on focus.
2. Every form field SHALL have a visible `<label>`, and radio buttons SHALL be grouped in a `<fieldset>` with a `<legend>`.
3. Form validation errors SHALL be announced through `role="alert"`.
4. The Haunting Level meter SHALL use `role="meter"` with `aria-valuenow` and an `aria-valuetext` such as "Possessed, 94% of budget".
5. Icon-only or ambiguous buttons SHALL have an `aria-label` that names the Bill and the action. Decorative icons and background ghosts SHALL be `aria-hidden`.
6. A polite live region SHALL announce banished Bills and vault resets.
7. All interactive elements SHALL show a visible focus ring.
8. WHEN the user's system requests reduced motion, CSS animations (fog, ghost drift, flicker) SHALL be disabled and Framer Motion animations SHALL be reduced.
9. Level and status SHALL NOT be conveyed by color alone. Each SHALL also have a text label.
10. The layout SHALL work from 320px wide phones to desktop with no horizontal scrolling.
11. Every control in the add and edit Bill forms SHALL be at least 44px tall, and text fields SHALL use 16px text on phones so that mobile browsers do not zoom on focus.
12. On desktop the Bill form fields SHALL sit in one aligned row of equal height. On a phone they SHALL stack in one or two columns, and the submit and cancel buttons SHALL be full width.
13. On a phone, a form error SHALL appear above the buttons so the on-screen keyboard does not hide it.
14. The amount field SHALL open a numeric keypad, and a decimal keypad only for currencies that have decimals.

### Requirement 8: Universal currency

**User Story:** As a user outside the United States, I want to see my money in my own currency, so that the amounts match what I actually pay.

#### Acceptance Criteria

1. The Cursed Vault header SHALL show a currency selector, labeled "Currency", that defaults to `USD`.
2. The selector SHALL list these popular currencies with their names: USD, EUR, GBP, JPY, IDR, SGD, MYR, AUD, CAD, KRW, INR, CNY, BRL, MXN, PHP, THB, and VND.
3. The selector SHALL offer an "Other code…" option that reveals a labeled text field for any other 3-letter ISO 4217 Currency Code.
4. WHEN the user submits a code in that field, the system SHALL accept it only if it is exactly 3 letters (letters are uppercased as typed) and is a currency code the browser recognizes. Otherwise the system SHALL keep the current currency and show a message in a `role="alert"` region that says what is wrong.
5. WHEN a currency is chosen, the system SHALL save it in LocalStorage and SHALL show it again after a reload.
6. WHEN a currency is chosen, every amount in the app (Vault statistics, Bill cards, the Graveyard Ledger) SHALL be formatted with that currency's symbol or code through `Intl.NumberFormat`.
7. Amounts SHALL be shown with 0 decimal places for IDR, JPY, KRW, and VND, and with the currency's standard number of decimal places for every other currency (2 for USD, EUR, GBP, and similar).
8. The budget field and the Bill amount field SHALL use `step="1"` for zero-decimal currencies and `step="0.01"` for two-decimal currencies. Their labels SHALL include the Currency Code, for example "Amount (EUR)".
9. WHEN the user submits a Bill, the system SHALL round the amount to the Ledger Currency's decimal places and SHALL reject an amount that rounds to zero.
10. Changing the Ledger Currency SHALL NOT change any stored number. The system SHALL NOT convert between currencies. Only the symbol and the displayed precision change.
11. WHEN the Ledger Currency changes, a polite live region SHALL announce the new currency and that amounts are not converted.
12. IF `formatMoney` is given a code that is not a valid Currency Code, it SHALL format in `USD` instead of throwing.

### Requirement 9: Atmosphere

**User Story:** As a judge, I want the app to feel like a haunted house, so that the costume is memorable without making the finances harder to read.

#### Acceptance Criteria

1. The page background SHALL show an overhead spotlight that changes smoothly with the Haunting Level: emerald for Calm, violet for Uneasy, crimson for Possessed.
2. WHILE the level is Possessed, a crimson vignette SHALL pulse around the screen edges.
3. The background SHALL include drifting mist and a film-grain overlay drawn from an inline SVG, with no network request.
4. The Cursed Vault, Bill cards, and Graveyard Ledger SHALL be frosted dark glass or stone with a top-edge highlight, and the Cursed Vault SHALL have SVG corner ornaments.
5. The Haunting Level gauge SHALL show a glowing liquid fill, and the percentage of budget SHALL be the largest number in the Cursed Vault. WHILE the level is Possessed, embers SHALL rise from the fill.
6. Each Bill card SHALL show an SVG spirit whose mood is overdue, budget breaker, due soon, or lurking, in that order of priority. The status SHALL also be written as text in the card.
7. Each Spectral Bill card SHALL levitate with its own timing and tilt toward a mouse pointer.
8. WHEN a Bill is exorcised or severed, the system SHALL play an expanding mystic shield, soul wisps rising, and a dissolving card, within 850 ms.
9. Each Graveyard Ledger entry SHALL appear as an engraved tombstone, and a new entry SHALL animate in.
10. WHEN the user prefers reduced motion, all looping animations, embers, the exorcism burst, levitation, and tilt SHALL be disabled and the Bill SHALL banish immediately.
11. Body text and numbers SHALL keep a contrast ratio of at least 4.5:1 against the glass surfaces.

### Requirement 10: Sound effects

**User Story:** As a player, I want optional spooky sound, so that the rituals feel real without surprising me.

#### Acceptance Criteria

1. The header SHALL provide a sound toggle that is muted by default, has an accessible name, and exposes its state with `aria-pressed`. The choice SHALL persist across reloads, and an invalid stored value SHALL mean muted.
2. WHEN sound is on, exorcising SHALL play a ghostly wail with a bell chime, severing SHALL play a creaking door, summoning demo data SHALL play an arpeggio, adding a valid Bill SHALL play a short, quiet conjuring sound (and a failed validation SHALL stay silent), and the Haunting Level climbing into Possessed SHALL play a heartbeat. The heartbeat SHALL NOT play on first load, nor right after Summon Demo Data. WHEN sound is off, the system SHALL NOT create an audio context.
3. WHEN the user prefers reduced motion, sound SHALL be limited to soft bell chimes and the Summon arpeggio, with no whoosh, wail, creak, thump, or heartbeat.
