# Siach HaSadeh: feedback and what we learned

Every piece of feedback from the owner, newest first, with what changed because of it. Read this at the start of every session so nothing has to be said twice. Standing rules that come out of it live in CLAUDE.md.

## How to work
- Be proactive. The owner should not have to babysit: find problems before they do, finish the job end to end, and check it live before reporting back. (CLAUDE.md, "Definition of done".)
- Don't stop at "pushed". Keep going until the live address works.
- Use the design skill for everything visual, and proofread every screen visually, not just in code.
- Write feedback down here and in CLAUDE.md instead of relying on memory.
- Use APIs where they are reachable; don't ask for secret tokens to be pasted into chat for one-off setup.
- Anything security-related is done right away; features and fixes go out in one tested release.

## 2026-12-01
- **4.4.1: a security fix found by the independent review of v5** (1 Dec, overnight). The shared 20-second stamp that limits members' sends counted writes, not submissions: one write could carry dozens of submissions under a single stamp (tested: 60 went in at once), and the stamp could be moved on its own to block everyone's sends. Fixed: the stamp names the one submission written with it, and can't move without it; the website writes the stamp that way. Rules and website change together, so they go out back to back. Waiting for the owner's OK to publish the rules (each rules change needs it); v5 carries the same fix for its error log and screens. Lesson: a throttle has to bind to the thing it counts.

## 2026-11-29
- **Standing rule: every idea goes onto the upcoming version, and nothing is deployed until its plan is reviewed** (owner, 18:37). Written into CLAUDE.md. It came up while a quick follow-up release was being prepared: the TV community lines (no bullets) and the community box changes were built and tested, and were held back from the push to wait for the v4.4 plan review.
- **TV community column: lines yes, bullets no** (owner, 18:28, with a photo of the live board): "remove the bullet points and keep the lines in between, to keep the spacing as optimal as possible". On the TV, space for the text comes first; a divider alone is enough there. The website keeps its gold markers. (v4.4)
- **Website community box: empty sections hidden, one send link, the form starts blank** (owner, 18:30-18:35, with screenshots): empty sections were pushing Refuah shleimah out of view. Of the options shown (send buttons at the top, at the bottom, hide empties only, or one link), the owner chose one link, named after the form it opens ("Send to the community"), with the type left blank and required. (v4.4)
- **The TV's community column now has the website's markers too** (owner, 17:42, with a screenshot of the website: "add these dividers and bullets to the TV as well"). v4.3.1: each item starts with the gold diamond, with a hairline between items; sizes in em so they follow the TV's text size; the refuah names stay one comma list, as on the website. Lesson: when a list style changes on one screen, change it on every screen that shows the same list.
- **"The board shows last week's Shabbat times"** (owner, with a photo): it didn't. The footer read ו׳ 4/12 15:59 / 17:14, which is the coming Shabbat; the week before was 27/11 16:00 / 17:14. In early December the times barely move, so the numbers look unchanged. Checked with the board's own engine before answering. For v4.4: name the Shabbat (parasha) beside the times so it can't be misread.
- **The Chanukah lighting time is an option, off by default** (owner, 16:25): it stays off until the shul decides which time to show; everything else in v4.3 goes ahead.
- **v4.3** (planned and mocked up in the "Siach HaSadeh v4.3 plan" doc, built the same afternoon). The owner approved the mockups and made the Chanukah lighting time an admin option, off until the rav decides (0 = sunset, 15 = Rav Ovadia, about 20 = tzeit as widespread in Israel). Learned while building: the donation card is bigger than the tzedakah box card, so moving it under the times costs column A about one text-scale step on ordinary days (normal size 0.85 to 0.82; large unchanged), even with the card made tighter around the same 132px code; the Shabbat-box print control must stay narrower than the dates or the title wraps; the lighting time counts from the sunset minute shown, so the numbers add up on screen; the Simchas drawer's mazal tov list needed the same markers as the community box, or the two looked different. The independent review found the release check could use up its 3 tries in seconds right after a reload at :07 (and keep retrying if storage was blocked); fixed before the push: a board waits for the next hour after it loads, tries are at least 50 minutes apart, it never reloads without recording the try, and it does nothing if the calendar or the clock is broken.
- **Halachic attributions get checked against sources before they reach the owner.** Rav Ovadia Yosef was first listed under "at sunset"; Kol Torah cites him at 15 minutes after sunset in Israel. Corrected in the v4.3 plan with sources.
- **How updates reach the TVs:** content (mazal tovs, notices, times) arrives live through the database connection within seconds; code releases arrive when the page reloads (nightly at 3:30 except Shabbat and Yom Tov, on a Fully restart, or by hand). The owner chose an hourly release check built into the board (v4.3) over a reload timer in Fully Kiosk, which would also flash the screen on Shabbat.
- **Admin email alerts are running** (v4 item 14): from the shul's own Google account. The emails carry counts and a link only, never names, phones or texts, and they are rate-limited against spam. The setup details are kept privately, not in this public file.
- **Visitor stats are on** (v4.0.3): Cloudflare Web Analytics, set up for siachhasadeh.org with the JS snippet (the domain's DNS is not proxied through Cloudflare, so automatic setup can't inject it). They count only the main address, never the TV or the github.io copy. Results are in the owner's Cloudflare dashboard under Web Analytics.
- **Daily halacha on the TV:** it follows Sefaria's Halacha Yomit, usually two or three se'ifim a day, one se'if per turn of the slide. The owner checked and is happy with that (no change).
- **The phone number is optional on the send-in forms** (the owner's call). Only the name is required; a number that is given must still look like one. The database rules accept a submission without a phone (published with the owner's OK), and the admin page simply shows no number. v4.0.2.
- **The print button is too hidden.** The owner couldn't find it on the live site: it sits at the very bottom of the full-schedule drawer, below a long list. Fixed the same morning in v4.0.1: a "Print" button beside the full schedule's title, and "Print the schedule" at the foot of the Shabbat box. Lesson: a new action goes where people already look, not at the end of a list.
- **v4.0 built and released the same day.** Decisions taken that day: the Shabbat board starts at candle lighting (the rav), so the engine's "Shabbat now" begins at candle lighting rather than sunset; with the board at the root, "Back to editing" after a preview must go straight to /admin/ (a hash change on the same page dropped the preview copy, which the preview test caught).
- **Yahrzeit donation line:** "לעילוי נשמת" needs a name after it, so the thank-you step uses the name the member typed ("לעילוי נשמת {name}"), or "לעילוי הנשמה" without one.
- **Release tags:** pushing a git tag from the cloud session is refused by its network policy, so each release is marked by a stable-vN branch (stable-v4) and the VERSION in app.js; the tag is added from a computer when convenient.
- **Hebrew-only names in English screens** are wrapped in <bdi> so a Hebrew name doesn't swallow the English date next to it.
- **v4 decisions.** Membership dues and PayBox are left for a later version, after v4 is stable. A Kiddush is usually only on Shabbat Mevarchim, so the Kiddush invitation follows that, with admin overrides. All admins get the new-submission emails. Facebook and Twitter links are built as admin fields, shown once filled. The donation invitation is approved. The printable schedule is in Hebrew and English, with no zmanim. Cookieless analytics are approved. The site stays off Google.
- **The rav on the Shabbat board:** the clock may be shown; other automatic changes continue as on the first Shabbat; announcements may change slowly; the Shabbat board starts at candle lighting.

## 2026-11-28
- **Fewest taps, especially for donations.** The owner turned down a single "Donate" QR code that opens the website's donation section: it adds a step. Every QR code and button goes straight to what it names. Now a standing rule in CLAUDE.md.
- **The two donation QR codes stay two,** but in separate places on the TV, each with its own label (v4).
- **v4 ideas:** a light-ink printable weekly schedule (agreed: built from live data with the phone's or computer's own print window), membership dues tracking (research continuing), one permanent address without a version number in it.

## 2026-11-27
- **Screens installed at the shul.** The TV models differ from the original plan, so the setup guide (kept privately) uses their own menu names.
- **The box darkened the board.** The TV box ran in dark mode and its kiosk browser followed it, recolouring the board: dark cards, light text and blank QR codes. Fixed on the boxes (dark mode off in the kiosk app); since v4 every page also declares itself light-only so devices can't darken it.
- **One screen didn't come back after a power cut.** The box lost the kiosk app's permissions because it saves settings on a timer and the power was cut too soon after granting them. Rule: after changing anything on a box, wait about 30 minutes or restart it from its settings before unplugging. The full steps are in the private setup guide.
- **Check on the real device.** Desktop screenshots didn't show the darkening; the TV setup checklist ends with a look at the board on the TV itself (cream cards, readable QR codes).
- **v3 is stable and frozen** (branch stable-v3 on GitHub, the live code at siachhasadeh.org). No more revisions to v3; agreed changes go to V4.md.
- **Visitor analytics** wanted for v4.
- **Kiddush invitation** should show only when a Kiddush is planned (v4; see V4.md).
- **v3 everywhere.** The new domain showed the old v1 page. v3 is the website, the screen and the admin look; every internal link points to v3. v1 and v2 are retired and taken offline (/ and /v2/ open v3).
- **Main address: siachhasadeh.org.** Bought at Cloudflare; served from the isckas GitHub repo for now, one switch to the shul's account later.
- **TV next-tefillah card.** The time stuck out of the navy box, and later a long name was squeezed into a narrow stacked column. Now: label and countdown on the top line, the name across the full width, the time below. Layouts must stay balanced at every text size and name length.
- **Flyers on the TV were cut off at the bottom.** Found by the new layout audit. Flyers always show whole.
- **Admin publish bar.** After publishing it still said there were unpublished changes, because the live database returns fields in its own order. Content is now compared field by field in a fixed order.
- **Prayer times from the printed weekly sheet** (Vayishlach): weekday Shacharit 7:00 and 7:45 (the second is entered as the Sephardi minyan), Arvit 21:00, Daf Yomi 20:15 Sun–Thu and 15:15 on Shabbat, Shabbat Shacharit 8:30, Mincha & Kabbalat Shabbat 20 min after candle lighting, Shabbat Mincha 35 min before sunset, Arvit Motzei Shabbat 3 min before Shabbat ends rounded down to 5.
- **Directions:** the parking lot is behind Super Sapir (it used to be Yeinot Bitan).
- **Admins' how-to guide** is a separate interactive page that opens admin sections directly; it is updated with every admin change.

## 2026-11-26
- **Admin page redesign** to match v3 and be as simple as possible; the admins start using it now, so it shouldn't change under them later.
- **Shul screen link removed from the website.** The screen address is shown to admins in the admin page instead.
- **Search engines:** the site stays hidden (no-index) until the board decides.
- **Welcome message for new admins** and **sign-in lower on the page** are v4 items (V4.md).
- **Rosh Hashana theme:** the shofar drawing was redrawn so it reads clearly as a shofar.
