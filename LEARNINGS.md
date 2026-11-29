# Siach HaSadeh: feedback and what we learned

Every piece of feedback from the owner, newest first, with what changed because of it. Read this at the start of every session so nothing has to be said twice. Standing rules that come out of it live in CLAUDE.md.

## How to work
- Be proactive. The owner should not have to babysit: find problems before they do, finish the job end to end, and check it live before reporting back. (CLAUDE.md, "Definition of done".)
- Don't stop at "pushed". Keep going until the live address works.
- Use the design skill for everything visual, and proofread every screen visually, not just in code.
- Write feedback down here and in CLAUDE.md instead of relying on memory.
- Use APIs where they are reachable; don't ask for secret tokens to be pasted into chat for one-off setup.
- Anything security-related is done right away; features and fixes go out in one tested release.

## 2026-11-29
- **v4.0 built and released the same day** (Yossi going to shul at 13:30). Decisions taken that day: the Shabbat board starts at candle lighting (the rav), so the engine's "Shabbat now" begins at candle lighting rather than sunset; with the board at the root, "Back to editing" after a preview must go straight to /admin/ (a hash change on the same page dropped the preview copy, which the preview test caught).
- **Yahrzeit donation line:** "לעילוי נשמת" needs a name after it, so the thank-you step uses the name the member typed ("לעילוי נשמת {name}"), or "לעילוי הנשמה" without one.
- **Hebrew-only names in English screens** are wrapped in <bdi> so a Hebrew name doesn't swallow the English date next to it.
- **v4 decisions.** Membership dues and PayBox are left for a later version, after v4 is stable. A Kiddush is usually only on Shabbat Mevarchim, so the Kiddush invitation follows that, with admin overrides. All admins get the new-submission emails. Facebook and Twitter links are built as admin fields, shown once filled. The donation invitation is approved. The printable schedule is in Hebrew and English, with no zmanim. Cookieless analytics are approved. The site stays off Google.
- **The rav on the Shabbat board:** the clock may be shown; other automatic changes continue as on the first Shabbat; announcements may change slowly; the Shabbat board starts at candle lighting.

## 2026-11-28
- **Fewest taps, especially for donations.** Yossi turned down a single "Donate" QR code that opens the website's donation section: it adds a step. Every QR code and button goes straight to what it names. Now a standing rule in CLAUDE.md.
- **The two donation QR codes stay two,** but in separate places on the TV, each with its own label (v4).
- **v4 ideas:** a light-ink printable weekly schedule (agreed: built from live data with the phone's or computer's own print window), membership dues tracking (research continuing), one permanent address without a version number in it.

## 2026-11-27
- **Screens installed at the shul.** The TVs are LG webOS 2026 models (Nano 4K, NU830B), not the planned TCL, so the setup guide needs the LG menu names (everything is under Settings → All Settings → System; "Home Auto Launch" is now "Power On Screen").
- **The box darkened the board.** Google TV runs in dark mode and Fully Kiosk's Dark Mode followed it, so the box's browser recoloured the board: dark cards, light text and blank QR codes (white dots on white). Fix on each box: Fully → Other Settings → Dark Mode **Off**, then restart Fully. Graphics Acceleration Mode stays on Hardware. The board itself should also tell devices not to darken it (V4.md, Fixes).
- **One screen didn't come back after a power cut.** Fully needs Display over other apps, Usage data access and Schedule exact alarms. The Xiaomi box saves permission changes on a timer (about 30 minutes), so pulling the plug soon after granting them wiped them; Fully then asked again on every start and couldn't launch at boot. Fixed from a laptop with adb: `appops set` for the three permissions, then `appops write-settings`. Rule: after changing anything on a box, wait 30 minutes or restart it from Settings before unplugging. The Home button needed Fully turned on under Accessibility. The setup guide has the full steps.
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
