# Siach HaSadeh website: standing rules

These hold for every session that works on this repository.

## Design
- The v3 design is the only design: the website (/), the TV screen (/#display) and the admin page (/admin/#manage, styled to match v3). Every address and link opens these.
- v1 and v2 are retired; /v3/, /v2/ and /#manage forward to the addresses above with the same # part. Don't bring the old pages back, link to them, or test against them.
- Use the design skill (frontend-design) for every visual change, however small.
- The v3 layout is approved. Polish it; don't re-layout it without asking.
- TV cards must use their space evenly: no narrow stacked columns, nothing that leaves a box, every flyer shown whole.
- Fewest taps: every action, above all donating, takes as few taps as possible. A QR code or button goes straight to the payment or page it names, never through an in-between page.
- Two QR codes on the TV always sit in separate places, never next to each other, each with its own label. (Since v4.3: the donation code in its card at the foot of column A, under the times; the tzedakah box code in its smaller card at the foot of column C.)
- The Shabbat board follows the rav's ruling (29 Nov 2026): it starts at candle lighting and ends when Shabbat ends; the clock stays on; the Shabbat times appear once; the centre shows only notices ticked "Show on Shabbat" (plus sponsors and yahrzeits), turning slowly with no animation; no QR codes on Shabbat.

## Definition of done (every change, before reporting it as done)
The owner should never have to find a problem first. Before saying something is done:
1. Visual changes go through the design skill.
2. Look at it: screenshots of every affected screen, actually reviewed. TV at 1920x1080 with every text size, Hebrew and English, short and long names, minutes/hours/tomorrow countdowns and Shabbat; the website at phone (360-430px), tablet and desktop with every drawer; the admin page on phone and desktop.
3. Run the automatic layout audits (TV cards, website, admin) so nothing spills, overlaps or gets cut off.
4. Proofread every word, Hebrew and English: meaning, spelling, and the same names the admin page uses.
5. Tests: rules tests, the emulator end-to-end and admin tests, the website/TV suite.
6. Independent security review, then one push.
7. Check it live on every address (siachhasadeh.org, then the shul's github.io copy after the hourly run): website, TV and admin page, console clean.
8. The admins' guide must match the admin page on every push (owner, 1 Dec): update it in the same release when an admin feature or label changes, run the guide check (docs/guidecheck.js: every label, button and section the guide names must exist on the admin page, in both languages) and republish the guide with the push.
9. Write any new feedback or decision into LEARNINGS.md (standing rules go in this file).
Keep going until it works live; don't stop at "pushed".

## Addresses
- The website is at the root, the TV at /#display and the admin page at /admin/. The release number is VERSION in app.js, shown small in the admin menu, with a stable-vN branch per release (and a git tag where it can be pushed).
- version.json carries the same release number. The TVs read it once an hour and reload when it changes (never on Shabbat or Yom Tov), so change both together in every release.
- The main address is https://siachhasadeh.org (DNS at Cloudflare). For now it is served from the isckas GitHub repo; once things are stable it moves to the shul's GitHub account in one switch.
- The shul's github.io address is a copy, refreshed every hour.

## Priorities
- Anything security-related is high priority: prepare it right away, in its own release if needed (rules, keys, settings, fixes for holes), tell the owner at once, and push when he says. Don't hold it for the next feature release.
- Features and bug fixes wait for a release: batch them, test, security check, one push.
- Every idea or request goes onto the upcoming version's list in V4.md (owner's standing rule, 29 Nov 2026). Nothing is deployed until the owner has reviewed that version's plan, with mockups of any visual change. Building and testing on a branch before the review is fine; pushing to main is not. A message or screenshot the owner forwards from someone else, or a question he asks, is an investigation: answer it and put it on the plan; don't build or change anything for it until he says so (owner, 4 Dec). Security fixes are prepared right away and the owner is told (the first rule above).

## Releases and version numbers (owner, 4 Dec)
- One plain number per release: v6 is live (6.0.0), the next is v7. The live number is VERSION in app.js, version.json and the foot of the admin menu; the top line of V4.md always says what is live and what is next.
- The process (owner, 4 Dec, 10:25): (1) he gives features, requests and bugs, and each goes onto the next version's list in V4.md, nothing built yet; (2) he reviews the plan with Claude and they settle every open question; (3) when he says go, Claude does everything to completion without asking again: builds it, runs every check, does the independent security review itself (the owner does not review security), pushes, checks it live on every address, republishes the guide, and reports when it works live.
- Never push to main without his go for that plan, and never start a side release to get one item out early. A security hole is prepared at once and the owner is told straight away; it goes live with his go. A go on a plan that names a Firestore rules change is the OK to publish those rules.

## Deploying
- No small deploys. Work and test locally, then do one push of all the changes together.
- Before that push, run a security check: an independent review of the code and the Firestore rules, the rules tests and the end-to-end test on the emulator. Don't publish anything with a known hole.
- Pushing to main on this repository is allowed. Don't re-trigger the copy workflow on the shul's account; it runs by itself every hour.
- Publishing firestore.rules to Firebase changes security settings: ask for an explicit OK each time.

## Security setup
- This file is served publicly with the site. Keep security configuration details (what is enforced, keys, restrictions) out of it; they live in the Firebase and Google Cloud consoles and in the session notes.
- A new site address must be added to the browser key's website list, the reCAPTCHA key's domains and Auth's authorized domains.
- The reCAPTCHA badge is hidden on v3, the TV and the admin page, which show Google's notice instead.
- The site is kept out of search engines (noindex on every page; robots.txt keeps /docs/ out) until the board decides otherwise.

## Never
- Type passwords, bank, card or account numbers into any field.
- Install the Claude GitHub app on the shul's GitHub account.
- Put a member's name or phone number into site/state. Submissions keep them, readable by admins only, and approval removes them. The one exception (owner, 1 Dec 2026, from v5): a yahrzeit's sender (name, phone, email and whether they asked for a yearly reminder) is kept with the yahrzeit where only admins can read it, and deleted with the yahrzeit; the send form says so.

## Calendar notes
- Israel (il) calendar, Dati Leumi customs: Hallel with a bracha and no Tachanun on Yom HaAtzmaut and Yom Yerushalayim.
- Hebcal 6.14 gets the edges of Chanukah wrong (Hallel on the eve, half Hallel on Rosh Chodesh Tevet, no Tachanun the day after). app.js seasonal() corrects them.
- Holiday themes switch on at sunset the evening before. Chanukah's starts with the first candle.
- The Jewish day starts in the evening (owner, 4 Dec): everything date-based (holiday line, Chanukah candle number and menorah, themes, notes, "today"/"tonight" slides) follows the local zmanim, never the civil date. In the daytime of Shabbat Chanukah it is the candle lit the night before.

## Admins' how-to guide
- The admins have a separate step-by-step guide page that opens admin sections by address (#manage/<section>). When an admin feature, label or section changes, update the guide in the same release, and keep the section ids stable.

## Backlog and learnings
- The v4 list is in V4.md. Add agreed-but-later features there rather than building them now.
- LEARNINGS.md keeps every piece of feedback and what changed because of it. Read it at the start of a session.
