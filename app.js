
(function(){
'use strict';
/* The shul's own address always opens over a secure connection (sign-in and the offline copy need it). */
if(location.protocol==='http:'&&/(^|\.)siachhasadeh\.org$/.test(location.hostname)){location.replace('https://'+location.host+location.pathname+location.search+location.hash);return;}
var TZ='Asia/Jerusalem';
var H=window.hebcal||null;
var BASE=window.SHUL_BASE||'';  /* path back to the site root when a second design lives in a subfolder (v2/) */
var VERSION='6.0.0'; /* the release number; each release also gets a stable-vN branch in git and a line in LEARNINGS.md */
var SKIN=window.SHUL_SKIN||null; /* a second design can draw the website and TV board itself */
var $app=document.getElementById('app');
var SEED=null;                 /* starting content shipped with the site (seed/state.json) */
var state=normalize({});       /* what is live in the database */
var base=clone(state);         /* the version the board member's draft was started from */
var draft=clone(state);        /* the board member's unsaved edits */
var PV_KEY='shul-preview';
var ui={tab:'overview',open:{},docLang:{},docOpen:{},previewDraft:false,publishing:false,ready:false,baseRev:0,zDate:'',slide:0,slideTimer:null,lastMinute:-1,stillFlag:null,armed:null,busy:{},uploaded:{}};
/* Firebase: database, Google sign-in, admin role */
var FB={app:null,db:null,auth:null,user:null,email:'',role:'',checked:false,hasDoc:false,meta:{rev:0,by:'',at:null},admins:[],log:[],subs:[],pending:[],errors:[],contacts:{},screens:[]};
var OWNERS=(window.SHUL_OWNERS||[]).map(function(e){return String(e).toLowerCase();});
function okLang(v){return v==='en'?'en':'he';}
var lang=(function(){try{return okLang(localStorage.getItem('shul-lang')||state.shul.defaultLang);}catch(e){return okLang(state.shul.defaultLang);}})();

/* ---------- strings ---------- */
var L={
  kind:['בית כנסת','Synagogue'], city:['מעלה אדומים',"Ma'ale Adumim"],
  offline_tv:['אין חיבור לאינטרנט · מוצג המידע השמור','Offline · showing saved information'], clock_bad:['השעון של המסך לא מכוון','The screen\'s clock is not set'], clock_bad2:['כוונו תאריך ושעה בהגדרות המכשיר (או חברו אותו לאינטרנט לרגע). הזמנים יחזרו להופיע מיד.','Set the date and time in the device settings (or connect it to the internet for a moment). The times will come back right away.'],
  nav_docs:['פרוטוקולים','Minutes'], docs:['פרוטוקולים ומסמכים','Minutes & documents'], docs_lead:['פרוטוקולים והחלטות של העמותה, בעברית ובתרגום לאנגלית.','The association\'s minutes and decisions, in Hebrew with an English translation.'], tab_docs:['פרוטוקולים ומסמכים','Minutes & documents'], add_doc:['הוספת מסמך','Add document'], f_date:['תאריך','Date'], f_link:['קישור לקובץ המקורי (לא חובה)','Link to the original file (optional)'], doc_original:['המסמך המקורי (PDF)','Original document (PDF)'], docs_hint:['פרוטוקולים, תקנון ומסמכים לקהילה. שורה שמתחילה ב-## הופכת לכותרת, ו-**טקסט** מודגש.','Minutes, bylaws and documents for the community. A line starting with ## becomes a heading; **text** is bold.'], doc_lang:['שפת המסמך','Document language'],
  nav_times:['תפילות','Prayer times'], nav_zmanim:['זמני היום','Zmanim'], nav_notices:['הודעות','Notices'], nav_community:['מזל טוב','Mazal tov'], nav_simchas:['שמחות','Simchas'], nav_shiurim:['שיעורים','Shiurim'], nav_donate:['תרומות','Donate'], nav_contact:['הגעה וקשר','Contact'],
  board:['ניהול','Board'], screen_view:['תצוגת מסך','Screen view'], site_view:['לאתר','Back to site'],
  today:['היום','Today'], next:['התפילה הבאה','Next tefillah'], in_min:['בעוד {n} דק׳','in {n} min'], in_hm:['בעוד {h}:{m} ש׳','in {h}h {m}m'], tomorrow:['מחר','tomorrow'], none_today:['אין עוד תפילות היום','No more tefillot today'],
  weekday:['ימי חול','Weekdays'], shabbat:['שבת','Shabbat'], shiurim:['שיעורים','Shiurim'], shiur:['שיעור','Shiur'],
  candles:['הדלקת נרות','Candle lighting'], havdalah:['צאת השבת','Shabbat ends'], parsha:['פרשת השבוע','Parsha'],
  erev_shabbat:['ערב שבת','Friday'], shabbat_day:['שבת','Shabbat'], this_week:['השבוע','This week'],
  times_note:['זמנים התלויים בשקיעה מחושבים אוטומטית לשבוע הנוכחי.','Times tied to sunset are calculated automatically for this week.'],
  zm_title:['זמני היום','Zmanim'], zm_note:['לפי מיקום בית הכנסת. מעוגל לחומרה.','For the shul\'s location, rounded to the stricter side.'], zm_unavail:['זמני היום לא נטענו. נסו לרענן את הדף.','Zmanim did not load. Try refreshing the page.'],
  prev_day:['יום קודם','Previous day'], next_day:['יום הבא','Next day'], back_today:['היום','Today'],
  zm_alot:['עלות השחר','Dawn (Alot)'], zm_misheyakir:['זמן ציצית ותפילין','Earliest tallit'], zm_netz:['הנץ החמה','Sunrise'], zm_shmaMGA:['סוף ק״ש מג״א','Latest Shema (MGA)'], zm_shma:['סוף ק״ש גר״א','Latest Shema (GRA)'], zm_tfillaMGA:['סוף תפילה מג״א','Latest Shacharit (MGA)'], zm_tfilla:['סוף תפילה גר״א','Latest Shacharit (GRA)'], zm_chatzot:['חצות היום','Midday'], zm_minchaGedola:['מנחה גדולה','Earliest Mincha'], zm_minchaKetana:['מנחה קטנה','Mincha Ketana'], zm_plag:['פלג המנחה','Plag HaMincha'], zm_shkia:['שקיעה','Sunset'], zm_tzeit:['צאת הכוכבים','Nightfall'],
  notices:['הודעות ומודעות','Notices & flyers'], no_notices:['אין הודעות כרגע.','No notices right now.'], until:['עד {d}','until {d}'], from:['מ־{d}','from {d}'], every:['כל {d}','every {d}'],
  community:['מזל טוב ויארצייט','Mazal tov & yahrzeits'], community_lead:['השבוע בקהילה','This week in the community'], simchas:['לוח שמחות','Upcoming simchas'], simchas_lead:['שמחות קרובות בקהילה','Upcoming celebrations in the community'], no_simchas:['עוד לא נרשמו שמחות קרובות.','No upcoming simchas listed yet.'], simcha:['שמחה','Simcha'], yz_short:['יארצייט','Yahrzeit'], no_shiurim:['עוד לא נרשמו שיעורים.','No shiurim listed yet.'], hg_title:['תרומה לבית הכנסת','Donate to the shul'], hg_more:['העברה בנקאית ודרכים נוספות','Bank transfer and other ways'], tz_join:['הצטרפות לקבוצה','Join the group'], sponsors:['חסויות והקדשות','Sponsors & dedications'], mazal:['מזל טוב','Mazal Tov'], yahrzeit:['יארצייט — לעילוי נשמת','Yahrzeits — l\'ilui nishmat'], refuah:['לרפואה שלמה','Refuah Shleima'],
  no_sponsor_kiddush:['הקידוש השבוע עדיין פנוי להקדשה.','This week\'s Kiddush is still open for sponsorship.'], sponsor_cta:['להקדשת קידוש','Sponsor the Kiddush'],
  sp_kiddush:['קידוש','Kiddush'], sp_seudah:['סעודה שלישית','Seudah Shlishit'], sp_learning:['יום לימוד','Day of learning'], sp_tefillot:['תפילות השבוע','This week\'s tefillot'], sp_general:['הקדשה','Dedication'],
  sp_by:['בחסות','Sponsored by'],
  no_mazal:['אין שמחות רשומות השבוע.','No simchas listed this week.'], no_yahrzeit:['אין יארצייטים רשומים השבוע.','No yahrzeits listed this week.'], no_refuah:['הרשימה ריקה.','The list is empty.'],
  donate:['תרומות','Donate'], donate_lead:['תרומתכם מחזיקה את בית הכנסת: חשמל, ספרים, קידושים ושיעורים.','Your donation keeps the shul running: electricity, books, kiddushes and shiurim.'],
  bit:['ביט','Bit'], paybox:['פייבוקס','PayBox'], pay_bit:['תרומה בביט','Donate with Bit'], pay_paybox:['תרומה בפייבוקס','Donate with PayBox'], bit_phone:['למספר','To number'], bank:['העברה בנקאית','Bank transfer'], scan:['סרקו לתרומה','Scan to donate'], no_donate:['פרטי התרומה יעודכנו בקרוב.','Donation details are coming soon.'],
  contact:['הגעה ויצירת קשר','Find us & contact'], address:['כתובת','Address'], waze:['ניווט בוויז','Navigate with Waze'], gmaps:['Google Maps','Google Maps'], phone:['טלפון','Phone'], email:['אימייל','Email'], facebook:['פייסבוק','Facebook'], twitter:['X (טוויטר)','X (Twitter)'], whatsapp:['קבוצת וואטסאפ','WhatsApp group'], rabbi:['רב בית הכנסת','Rabbi'], gabbai:['גבאי','Gabbai'], nusach:['נוסח','Nusach'], about:['על בית הכנסת','About'],
  copy:['העתקה','Copy'], copied:['הועתק','Copied'],
  verse_src:['בראשית ב, ה','Bereshit 2:5'],
  foot_board:['כניסת חברי ועד','Board sign-in'], foot_screen:['מסך בית הכנסת','Shul screen'],
  scan_site:['סרקו לזמנים, הודעות ותרומות','Scan for times, notices & donations'],
  welcome:['ברוכים הבאים','Welcome'],
  fullscreen:['מסך מלא','Full screen'],
  s_mashiv:['משיב הרוח ומוריד הגשם','Mashiv HaRuach'], s_tal:['מוריד הטל','Morid HaTal'], s_umatar:['ותן טל ומטר','V\'ten Tal uMatar'], s_bracha:['ותן ברכה','V\'ten Bracha'], s_yaaleh:['יעלה ויבוא','Ya\'aleh VeYavo'], s_nissim:['על הניסים','Al HaNissim'], s_tach:['אומרים תחנון','Tachanun'], s_tach_s:['תחנון בשחרית בלבד','Tachanun: Shacharit only'], s_notach:['אין אומרים תחנון','No Tachanun'], s_hallel2:['הלל שלם','Full Hallel'], s_hallel1:['חצי הלל','Half Hallel'], s_eruv:['עירוב תבשילין','Eruv Tavshilin'],
  /* manage */
  m_title:['ניהול האתר והמסך','Site & screen manager'], m_lead:['כל שינוי כאן מתעדכן באתר ובמסך בבית הכנסת אחרי לחיצה על "שמירה ופרסום".','Every change here updates the website and the shul screen after you press "Save & publish".'],
  tab_overview:['סקירה','Overview'], tab_times:['זמני תפילות','Prayer times'], tab_notices:['הודעות ומודעות','Notices & flyers'], tab_sponsors:['חסויות','Sponsors'], tab_community:['קהילה','Community'], tab_donate:['תרומות','Donations'], tab_urgent:['הודעה דחופה','Urgent banner'], tab_shul:['פרטי בית הכנסת','Shul details'], tab_screen:['הגדרות מסך','Screen settings'],
  checking:['בודק הרשאות…','Checking your access…'],
  unsaved:['{n} שינויים שלא נשמרו','{n} unsaved changes'], unsaved1:['שינוי אחד שלא נשמר','1 unsaved change'], all_saved:['הכל שמור ומפורסם','Everything is saved and published'], publish:['שמירה ופרסום','Save & publish'], publishing:['מפרסם…','Publishing…'], discard:['ביטול שינויים','Discard changes'], discard2:['לחצו שוב לביטול','Click again to discard'],
  published:['פורסם. האתר והמסך מתעדכנים.','Published. The site and screen are updating.'], conflict:['מישהו שמר באותו רגע. השינויים שלו שולבו עם שלכם — לחצו שוב "שמירה ופרסום".','Someone saved at the same moment. Their changes were merged with yours — press "Save & publish" again.'], save_failed:['השמירה נכשלה. בדקו את החיבור לאינטרנט ונסו שוב.','Saving failed. Check the internet connection and try again.'], perm_denied:['אין הרשאה לשמור. ודאו שאתם מחוברים עם חשבון מנהל.','You don\'t have permission to save. Make sure you\'re signed in with an admin account.'],
  add_time:['הוספת תפילה או שיעור','Add a tefillah or shiur'], add_notice:['הוספת הודעה או מודעה','Add a notice or flyer'], add_sponsor:['הוספת חסות','Add a sponsor'], add_mazal:['הוספת מזל טוב','Add a Mazal Tov'], add_refuah:['הוספת שם','Add a name'], add_yahrzeit:['הוספת יארצייט','Add a yahrzeit'], add_simcha:['הוספת שמחה','Add a simcha'], add_shiur:['הוספת שיעור','Add a shiur'], tab_shiurim:['שיעורים','Shiurim'], shiurim_hint:['שיעורים מופיעים באתר בחלק "שיעורים", ובמסך מתחת לזמני התפילות של היום (רק בימים שבהם הם מתקיימים).','Shiurim show in the Shiurim section of the website, and on the screen under today\'s prayer times on the days they run.'],
  duplicate:['שכפול','Duplicate'], del:['מחיקה','Delete'], del2:['לחצו שוב למחיקה','Click again to delete'], empty_list:['עדיין אין פריטים. הוסיפו את הראשון.','Nothing here yet. Add the first one.'],
  st_on:['מוצג','Showing'], st_soon:['מתחיל {d}','Starts {d}'], st_past:['הסתיים','Expired'], st_hidden:['מוסתר','Hidden'], st_always:['קבוע','Always on'],
  version:['גרסה {v}','Version {v}'],
  wl_btn:['הודעת ברוכים הבאים','Welcome message'], wl_title:['הודעת ברוכים הבאים ל-{email}','Welcome message for {email}'], wl_hint:['ההודעה יוצאת מהחשבון שלכם: באימייל, בוואטסאפ, או בהעתקה.','It goes from your own account: by email, on WhatsApp, or copy it.'],
  wl_email:['שליחה באימייל','Send by email'], wl_wa:['שליחה בוואטסאפ','Send on WhatsApp'], wl_subject:['ברוכים הבאים לצוות האתר של {shul}','Welcome to the {shul} website team'],
  wl_body:['שלום,\n\nהוספתי אותך לצוות שמנהל את האתר ואת מסך בית הכנסת {shul}.\n\nכדי להיכנס יש לפתוח את הקישור ולהתחבר עם החשבון {email} בלחיצה על "כניסה עם Google":\n{url}\n\nבדף הניהול אפשר לאשר מזל טוב והודעות שנשלחו, לעדכן זמני תפילות ולהוסיף מודעות למסך.\n\nתודה!','Hi,\n\nI have added you to the team that runs the {shul} website and TV screen.\n\nTo sign in, open the link and tap "Sign in with Google" with the account {email}:\n{url}\n\nOn the admin page you can approve the mazal tovs and notices people send, update prayer times and add flyers to the screen.\n\nThank you!'],
  pr_btn:['הדפסת לוח הזמנים','Print the schedule'], pr_title:['לוח זמנים לשבת {p}','Schedule for Shabbat {p}'], pr_title0:['לוח זמנים לשבת','Shabbat schedule'], pr_week:['תפילות בימי החול, {a}–{b}','Weekday prayers, {a}–{b}'],
  pr_events:['השבוע בקהילה','This week in the community'], pr_printed:['הודפס {d}','Printed {d}'], pr_fail:['לא הצלחנו להכין את הדף להדפסה. נסו שוב.','The schedule could not be prepared for printing. Try again.'],
  pend_nophone:['לא נמסר טלפון','No phone given'],
  kd_title:['השבתות הקרובות','Upcoming Shabbatot'], kd_hint:['מי הקדיש כל שבת, והאם האתר מזמין להקדיש את הקידוש. ההקדשות מופיעות במסך ובאתר בשבוע של אותה שבת. ההזמנה לקידוש מופיעה רק כל עוד הקידוש לא הוקדש, וכברירת מחדל בשבת מברכים.','Who sponsored each Shabbat, and whether the website invites people to sponsor the Kiddush. Sponsors show on the screen and the website during that Shabbat\'s week. The Kiddush invitation shows only while the Kiddush isn\'t sponsored, and by default on Shabbat Mevarchim.'],
  kd_inv:['הזמנה לקידוש באתר','Kiddush invitation'], kd_add:['הוספת הקדשה לשבת זו','Sponsor this Shabbat'], kd_edit:['עריכה','Edit'], kd_auto_spon:['אוטומטי: לא מוצגת (הוקדש)','Automatic: not shown (sponsored)'],
  kd_auto_yes:['אוטומטי: מוצגת','Automatic: shown'], kd_auto_no:['אוטומטי: לא מוצגת','Automatic: not shown'], kd_yes:['להציג את ההזמנה','Show the invitation'], kd_no:['לא להציג','Don\'t show'], kd_mev:['שבת מברכים','Shabbat Mevarchim'], kd_sponsored:['הקידוש הוקדש','Kiddush sponsored'], f_nameHe:['שם (עברית)','Name (Hebrew)'], f_nameEn:['שם (אנגלית)','Name (English)'], f_group:['סוג','Type'], f_days:['ימים','Days'], f_mode:['שעה','Time'], f_time:['שעה קבועה','Fixed time'], f_base:['ביחס ל','Relative to'], f_offset:['דקות (+ אחרי / − לפני)','Minutes (+ after / − before)'], f_round:['עיגול','Rounding'], f_teacherHe:['מוסר השיעור (עברית)','Teacher (Hebrew)'], f_teacherEn:['מוסר השיעור (אנגלית)','Teacher (English)'], f_noteHe:['הערה (עברית)','Note (Hebrew)'], f_noteEn:['הערה (אנגלית)','Note (English)'], f_hidden:['להסתיר זמנית','Hide for now'],
  g_weekday:['תפילה — ימי חול','Tefillah — weekday'], g_shabbat:['תפילה — שבת','Tefillah — Shabbat'], g_shiur:['שיעור','Shiur'],
  md_fixed:['שעה קבועה','Fixed time'], md_rel:['לפי זמן היום','Tied to a zman'],
  b_candles:['הדלקת נרות','Candle lighting'], b_sunset:['שקיעה','Sunset'], b_sunrise:['הנץ','Sunrise'], b_tzeit:['צאת הכוכבים','Nightfall'], b_havdalah:['צאת השבת','Shabbat end'], b_plag:['פלג המנחה','Plag'], b_minchaKetana:['מנחה קטנה','Mincha Ketana'], b_minchaGedola:['מנחה גדולה','Mincha Gedola'], b_chatzot:['חצות','Chatzot'], b_alot:['עלות השחר','Alot'],
  r_none:['ללא','None'], r_down5:['ל־5 דק׳ למטה','Down to 5 min'], r_up5:['ל־5 דק׳ למעלה','Up to 5 min'], r_near5:['ל־5 דק׳ הקרובות','Nearest 5 min'],
  rule_at:['בזמן {b}','At {b}'], rule_after:['{n} דק׳ אחרי {b}','{n} min after {b}'], rule_before:['{n} דק׳ לפני {b}','{n} min before {b}'],
  f_kind:['סוג ההודעה','Notice type'], k_standard:['קבועה (תמיד מוצגת)','Standard (always on)'], k_ongoing:['שוטפת (חוזרת / עד תאריך)','Ongoing (recurring / until a date)'], k_timed:['לזמן מוגבל (אירוע, מודעה)','Timed (event, flyer)'],
  f_titleHe:['כותרת (עברית)','Title (Hebrew)'], f_titleEn:['כותרת (אנגלית)','Title (English)'], f_bodyHe:['טקסט (עברית)','Text (Hebrew)'], f_bodyEn:['טקסט (אנגלית)','Text (English)'], f_image:['מודעה / תמונה','Flyer / image'], f_start:['מתאריך','From'], f_end:['עד תאריך (כולל)','Until (inclusive)'], f_ndays:['להציג רק בימים','Show only on days'], f_web:['להציג באתר','Show on website'], f_screen:['להציג במסך','Show on screen'], f_shabbat:['להציג במסך בשבת','Show on Shabbat'], f_secs:['שניות בשקופית (ריק = ברירת מחדל)','Seconds on screen (blank = default)'],
  img_pick:['העלאת תמונה','Upload image'], img_remove:['הסרה','Remove'], img_hint:['JPG או PNG בכל גודל — המודעה מותאמת אוטומטית למסך ולא נחתכת, ומודעה רחבה מוצגת על כל המסך. מודעת PDF — שמרו כתמונה והעלו.','JPG or PNG of any size. Flyers are fitted to the TV automatically and never cropped; wide flyers fill the whole screen while they show. For a PDF flyer, save it as an image and upload that.'],
  f_flyerFull:['מודעה רחבה תוצג על כל המסך כשזה מגדיל אותה','Show a wide flyer on the whole screen when that makes it bigger'], f_textSize:['גודל הטקסט במסך','Text size on the screen'], ts_normal:['רגיל (מסך 50 אינץ\' ומעלה)','Normal (50" screens and up)'], ts_large:['גדול (מסך 43 אינץ\', או צפייה מרחוק)','Large (43" screen, or seen from far away)'], ts_xl:['גדול מאוד','Extra large'], img_only:['אפשר להעלות רק תמונות (JPG/PNG).','Only image files (JPG/PNG) can be uploaded.'], img_toobig:['התמונה גדולה מדי גם אחרי דחיסה. נסו תמונה קטנה יותר.','The image is still too large after compressing. Try a smaller image.'], img_fail:['העלאת התמונה נכשלה.','The image upload failed.'], uploading:['מעלה…','Uploading…'],
  f_type:['סוג החסות','Sponsorship'], f_byHe:['בחסות (עברית)','Sponsored by (Hebrew)'], f_byEn:['בחסות (אנגלית)','Sponsored by (English)'], f_forHe:['לרגל / לעילוי נשמת (עברית)','In honor of / in memory of (Hebrew)'], f_forEn:['לרגל / לעילוי נשמת (אנגלית)','In honor of / in memory of (English)'],
  f_textHe:['נוסח (עברית)','Text (Hebrew)'], f_textEn:['נוסח (אנגלית)','Text (English)'], f_name:['שם (למשל: פלוני בן פלונית)','Name (e.g. Ploni ben Plonit)'], f_until:['עד תאריך (לא חובה)','Until (optional)'],
  f_hday:['יום בחודש העברי','Hebrew day'], f_hmonth:['חודש עברי','Hebrew month'], f_hyear:['שנה עברית (לא חובה, למשל 5780)','Hebrew year (optional, e.g. 5780)'], f_relHe:['קרבה / הערה (עברית)','Relation / note (Hebrew)'], f_relEn:['קרבה / הערה (אנגלית)','Relation / note (English)'],
  f_bitPhone:['מספר טלפון לביט','Bit phone number'], f_bitLink:['קישור תשלום בביט (לעסקים/עמותות)','Bit payment link (business/nonprofit)'], f_payboxLink:['קישור לקבוצת/דף פייבוקס','PayBox group or payment link'], f_payboxPhone:['מספר טלפון לפייבוקס','PayBox phone number'], f_leadHe:['טקסט פתיחה (עברית)','Intro text (Hebrew)'], f_leadEn:['טקסט פתיחה (אנגלית)','Intro text (English)'], f_tzTitleHe:['קופה נוספת: שם (עברית)','Second fund: name (Hebrew)'], f_tzTitleEn:['קופה נוספת: שם (אנגלית)','Second fund: name (English)'], f_tzTextHe:['קופה נוספת: טקסט קצר (עברית)','Second fund: short text (Hebrew)'], f_tzTextEn:['קופה נוספת: טקסט קצר (אנגלית)','Second fund: short text (English)'], f_tzLink:['קופה נוספת: קישור לקבוצת פייבוקס','Second fund: PayBox group link'], f_detailsHe:['פרטים: שעה ומקום (עברית)','Details: time and place (Hebrew)'], f_detailsEn:['פרטים: שעה ומקום (אנגלית)','Details: time and place (English)'], f_showZmanim:['להציג את זמני היום במסך','Show the zmanim on the screen'], f_otherLink:['קישור תרומה נוסף (נדרים פלוס וכד׳)','Other donation link (Nedarim Plus etc.)'], f_otherLabelHe:['שם הכפתור (עברית)','Button label (Hebrew)'], f_otherLabelEn:['שם הכפתור (אנגלית)','Button label (English)'], f_bankHe:['פרטי העברה בנקאית (עברית)','Bank details (Hebrew)'], f_bankEn:['פרטי העברה בנקאית (אנגלית)','Bank details (English)'], f_dnoteHe:['הערה (למשל: קבלה לפי סעיף 46)','Note (e.g. Section 46 receipt)'], f_dnoteEn:['הערה (אנגלית)','Note (English)'],
  donate_hint:['הקישורים מוצגים כ"כפתור" באתר וכקוד QR במסך. בדקו כל קישור בטלפון לפני הפרסום.','Links appear as buttons on the site and as QR codes on the screen. Test each link on a phone before publishing.'],
  f_on:['להציג את ההודעה הדחופה','Show the urgent banner'], urgent_hint:['פס אדום בראש האתר והמסך. מתאים לביטול תפילה, שינוי מקום או הנחיות פיקוד העורף.','A red bar at the top of the site and screen. Use it for a cancelled minyan, a change of location or Home Front Command instructions.'],
  f_shulName:['שם (עברית)','Name (Hebrew)'], f_taglineHe:['תיאור קצר (עברית)','Short description (Hebrew)'], f_taglineEn:['תיאור קצר (אנגלית)','Short description (English)'], f_addressHe:['כתובת (עברית)','Address (Hebrew)'], f_addressEn:['כתובת (אנגלית)','Address (English)'], f_directionsHe:['הכוונה (עברית)','Directions (Hebrew)'], f_directionsEn:['הכוונה (אנגלית)','Directions (English)'], f_aboutHe:['על בית הכנסת (עברית)','About (Hebrew)'], f_aboutEn:['על בית הכנסת (אנגלית)','About (English)'], f_rabbiHe:['רב (עברית)','Rabbi (Hebrew)'], f_rabbiEn:['רב (אנגלית)','Rabbi (English)'], f_gabbaiHe:['גבאי (עברית)','Gabbai (Hebrew)'], f_gabbaiEn:['גבאי (אנגלית)','Gabbai (English)'], f_nusachHe:['נוסח (עברית)','Nusach (Hebrew)'], f_nusachEn:['נוסח (אנגלית)','Nusach (English)'], f_phone:['טלפון','Phone'], f_email:['אימייל','Email'], f_whatsapp:['קישור לקבוצת וואטסאפ','WhatsApp group link'], f_facebook:['קישור לדף הפייסבוק','Facebook page link'], f_twitter:['קישור לחשבון X (טוויטר)','X (Twitter) account link'], f_siteUrl:['הקישור הציבורי לאתר (לקוד ה-QR במסך)','Public link to this site (for the screen QR code)'], f_lat:['קו רוחב','Latitude'], f_lng:['קו אורך','Longitude'], f_candleMins:['הדלקת נרות: דקות לפני השקיעה','Candle lighting: minutes before sunset'], f_chanukahShow:['להציג את זמן הדלקת נרות חנוכה באתר ובמסך','Show the Chanukah candle-lighting time on the website and screen'], f_chanukahMins:['נרות חנוכה בימי חול: דקות אחרי השקיעה (0 = בשקיעה)','Chanukah candles on weekdays: minutes after sunset (0 = at sunset)'], f_havdalahMode:['צאת השבת לפי','Shabbat ends by'], hv_tzeit:['צאת הכוכבים (8.5°)','Nightfall (8.5°)'], hv_mins:['דקות אחרי השקיעה','Minutes after sunset'], f_havdalahMins:['דקות אחרי השקיעה','Minutes after sunset'], f_defaultLang:['שפת ברירת המחדל באתר','Default website language'],
  shul_hint:['זמני היום מחושבים לפי המיקום וההגדרות כאן. כדאי לאשר עם הרב את מספר הדקות להדלקת נרות.','Zmanim are calculated from the location and settings here. Confirm the candle-lighting minutes with the Rav.'],
  f_dlang:['שפת המסך','Screen language'], dl_he:['עברית','Hebrew'], dl_en:['אנגלית','English'], dl_both:['עברית + אנגלית','Hebrew + English'], f_slideSecs:['שניות לכל שקופית','Seconds per slide'], f_stillSecs:['שניות לכל שקופית בשבת','Seconds per slide on Shabbat'], f_shabbatMode:['בשבת ובחג','On Shabbat & Yom Tov'], sm_still:['לוח שבת: זמני השבת, והודעות שסומנו לשבת מתחלפות לאט','Shabbat board: the Shabbat times, with notices ticked for Shabbat turning slowly'], sm_normal:['להמשיך כרגיל','Keep rotating as usual'], f_zmanim:['זמני היום במסך','Zmanim on screen'], f_showDonate:['שקופית תרומות','Donation slide'], f_showQr:['קוד QR לאתר בתחתית המסך','QR code to the site at the bottom'],
  screen_hint:['כדי להציג על הטלוויזיה: פתחו בדפדפן המסך (או ב-Yodeck כ"דף אינטרנט") את הכתובת הזו. המסך לא צריך כניסה, ומתעדכן לבד כששומרים שינויים.','To show on the TV, open this address in the screen\'s browser (or as a Yodeck "Web page"). The screen needs no sign-in and updates by itself when changes are saved.'],
  open_screen:['פתיחת תצוגת המסך','Open the screen view'], preview_edits:['תצוגה מקדימה של המסך עם השינויים','Preview the screen with my edits'], preview_on:['תצוגה מקדימה — לא פורסם','Preview — not published'], back_edit:['חזרה לעריכה','Back to editing'],
  ov_screen:['על המסך עכשיו','On the screen now'], ov_slides:['שקופיות','slides'], ov_notices:['הודעות פעילות','active notices'], ov_expiring:['מסתיימים השבוע','ending this week'], ov_quick:['פעולות מהירות','Quick actions'], ov_clean:['הסרת פריטים שפג תוקפם','Remove expired items'], ov_cleaned:['הוסרו {n} פריטים. לחצו "שמירה ופרסום".','Removed {n} items. Press "Save & publish".'], ov_nothing:['אין פריטים שפג תוקפם.','Nothing has expired.'], ov_setup:['חיבור המסך בבית הכנסת','Connecting the shul screen'], ov_link_missing:['הוסיפו את הקישור הציבורי בלשונית "פרטי בית הכנסת" כדי שיופיע קוד QR במסך.','Add the public link under "Shul details" so a QR code shows on the screen.'],
  sub_mazal:['מזל טוב','Mazal Tov'], sub_refuah:['לרפואה שלמה','Refuah Shleima'], sub_yahrzeit:['יארצייט','Yahrzeits'], sub_simchas:['לוח שמחות','Simchas calendar'], simchas_hint:['שמחות קרובות מופיעות באתר לפי התאריך ויורדות לבד אחרי שהתאריך עבר. שמחות של השבוע מופיעות גם במסך.','Upcoming simchas show on the website by date and drop off by themselves once the date has passed. This week\'s also show on the screen.'], yahrzeit_hint:['היארצייט מחושב לפי התאריך העברי ומוצג אוטומטית בשבוע שלפניו, עד היום עצמו. בכל כרטיס מופיעים התאריכים שבהם יוצג בפעם הבאה.','The yahrzeit is calculated from the Hebrew date and shows automatically for the week up to and including the day. Each card gives the dates it will show next.'],
  daily:['כל יום','Daily'], none:['—','—'],
  f_nstart:['מתאריך (לא חובה)','From (optional)'], f_nend:['תאריך הסרה (לא חובה — ריק = ללא הגבלה)','Take down after (optional — blank = no end date)'], f_mstart:['תאריך פרסום','Posted on'], f_mend:['יורד אוטומטית אחרי (שבועיים)','Comes down after (2 weeks)'],
  signin_title:['כניסת חברי ועד','Board sign-in'], signin_body:['הכניסה מיועדת למנהלי האתר בלבד. האתר הציבורי והמסך בבית הכנסת לא דורשים כניסה.','Sign-in is only for the site\'s admins. The public website and the shul screen need no login.'], signin_btn:['כניסה עם Google','Sign in with Google'], signout:['יציאה','Sign out'], other_account:['כניסה עם חשבון אחר','Use a different account'], signin_failed:['הכניסה נכשלה ({c}). נסו שוב.','Sign-in failed ({c}). Try again.'],
  not_admin_title:['החשבון הזה לא ברשימת המנהלים','This account isn\'t on the admin list'], not_admin_body:['{email} לא מורשה לנהל את האתר. בקשו מאחד הבעלים להוסיף את הכתובת בלשונית "מנהלי האתר".','{email} can\'t manage the site. Ask an owner to add this address under "Admins".'],
  no_fb:['האתר עדיין לא מחובר ל-Firebase.','This site isn\'t connected to Firebase yet.'], loading:['טוען…','Loading…'],
  tab_users:['מנהלי האתר','Admins'], users_lead:['רק מי שמופיע כאן יכול להיכנס עם Google ולערוך. בעלים יכולים גם להוסיף ולהסיר מנהלים. אין משתמשים רגילים — כל השאר רואים את האתר בלי כניסה.','Only people listed here can sign in with Google and edit. Owners can also add and remove admins. There are no regular users: everyone else sees the site without signing in.'],
  role_owner:['בעלים','Owner'], role_admin:['מנהל','Admin'], role_builtin:['בעלים קבוע','Built-in owner'], role_owner_d:['עורך תוכן ומנהל משתמשים','Edits content and manages users'], role_admin_d:['עורך תוכן','Edits content'],
  add_user:['הוספת מנהל','Add admin'], user_email:['כתובת חשבון Google','Google account email'], user_role:['הרשאה','Role'], add_btn:['הוספה','Add'], rm_user:['הסרה','Remove'], rm_user2:['לחצו שוב להסרה','Click again to remove'],
  user_added:['{email} נוסף ויכול להיכנס עכשיו.','{email} was added and can sign in now.'], user_removed:['{email} הוסר.','{email} was removed.'], user_updated:['ההרשאה עודכנה.','Role updated.'], user_bad:['הכניסו כתובת אימייל תקינה.','Enter a valid email address.'], only_owner:['רק בעלים יכולים לשנות את רשימת המנהלים.','Only owners can change the admin list.'], user_fail:['השינוי נכשל ({c}).','The change failed ({c}).'],
  you:['את/ה','you'], added_by:['נוסף ע״י {who}','Added by {who}'],
  merged:['{who} שמר שינויים בזמן שערכת. השינויים שולבו עם שלך.','{who} saved changes while you were editing. They were merged with yours.'],
  not_in_db:['התוכן עדיין לא נשמר במסד הנתונים. לחצו "שמירה ופרסום" פעם אחת כדי להעלות אותו.','The content isn\'t in the database yet. Press "Save & publish" once to upload it.'],
  last_saved:['נשמר לאחרונה ע״י {who}, {when}','Last saved by {who}, {when}'], recent:['שינויים אחרונים','Recent changes'], log_line:['{n} שינויים: {what}','{n} changes: {what}'], signed_in_as:['מחובר/ת כ־{email}','Signed in as {email}'],
  mazal_hint:['ברכות מזל טוב יורדות אוטומטית שבועיים אחרי תאריך הפרסום. אפשר לשנות את התאריך ידנית.','Mazal Tov notices come down automatically two weeks after the posted date. You can change the date by hand.']
};
/* v3 additions: memorial wall, birthdays, member submissions, screen switches */
Object.assign(L,{
  screen_addr:['כתובת המסך','Screen address'], screen_addr_d:['זו הכתובת לפתוח בדפדפן של מסך הטלוויזיה. היא לא מופיעה באתר הציבורי.','Open this address in the TV screen\'s browser. It is not shown on the public website.'],
  ov_slides_now:['שקופיות במסך עכשיו','Slides on the screen now'],
  rc_a:['האתר מוגן על ידי reCAPTCHA, וחלים עליו','This site is protected by reCAPTCHA and the Google'], rc_priv:['מדיניות הפרטיות','Privacy Policy'], rc_and:['ו','and'], rc_terms:['תנאי השירות של Google','Terms of Service'], rc_end:['.',' apply.'],
  pv_restored:['השינויים שלא פורסמו חזרו מהתצוגה המקדימה. אפשר לפרסם או לבטל אותם.','Your unpublished edits are back from the preview. Publish or discard them.'],
  mg_brand:['ניהול האתר והמסך','Site & screen manager'], mg_sections:['מדורים','Sections'], mg_close:['סגירה','Close'],
  grp_times:['תפילות ושיעורים','Prayers & shiurim'], grp_board:['לוח המודעות','Notice board'], grp_comm:['קהילה','Community'], grp_shul:['בית הכנסת','The shul'], grp_team:['צוות','Team'],
  pub_none:['הכל מפורסם','Everything is published'], preview_short:['תצוגה מקדימה','Preview'],
  pv_shab:['תצוגת שבת','Preview Shabbat'], pv_shab_hint:['איך המסך ייראה בשבת הקרובה, עם השינויים שעוד לא פורסמו','How the screen will look this coming Shabbat, with your unpublished edits'],
  pv_shab_on:['תצוגת שבת: {p} — לא פורסם','Shabbat preview: {p} — not published'], pv_when:['מתי','When'], pv_m_now:['עכשיו','Now'], pv_m_fri:['ליל שבת','Friday night'], pv_m_sat:['שבת בבוקר','Shabbat morning'], pv_m_end:['לפני צאת השבת','Before Shabbat ends'], pub_dirty1:['שינוי אחד עוד לא פורסם','1 change not published yet'], pub_dirty:['{n} שינויים עוד לא פורסמו','{n} changes not published yet'],
  er_title:['תקלות שנרשמו','Problems recorded'], er_lead:['כשמשהו באתר, במסך, בדף הניהול או בסקריפט האימייל לא עובד, נרשמת כאן שורה קצרה: מה, איפה ומתי. בלי שמות ובלי שום דבר שהוקלד.','When something on the website, the screen, this admin page or the email script fails, a short line is noted here: what, where and when. No names and nothing anyone typed.'],
  er_none:['לא נרשמו תקלות ב-30 הימים האחרונים.','No problems recorded in the last 30 days.'], er_clear:['ניקוי הרשימה','Clear the list'], er_clear2:['לחצו שוב לניקוי','Click again to clear'], er_cleared:['הרשימה נוקתה','The list was cleared'],
  er_w_site:['אתר','Website'], er_w_tv:['מסך','Screen'], er_w_admin:['דף הניהול','Admin page'], er_w_mail:['סקריפט האימייל','Email script'], er_d_phone:['טלפון','phone'], er_d_tablet:['טאבלט','tablet'], er_d_computer:['מחשב','computer'], er_d_tv:['טלוויזיה','TV'],
  er_send:['שליחת עדכון לקהילה','Sending a community update'], er_publish:['שמירה ופרסום','Save & publish'], er_script:['תקלה בדף','Page error'], er_load:['טעינת התוכן','Loading the content'], er_image:['העלאת תמונה','Image upload'], er_signin:['כניסה','Sign-in'], er_mail:['שליחת אימייל','Sending an email'], er_backup:['הגיבוי היומי','The daily backup'], er_remind:['תזכורות היארצייט','Yahrzeit reminders'], er_summary:['הסיכום של יום חמישי','The Thursday summary'],
  ov_errs:['תקלות שנרשמו השבוע','Problems recorded this week'],
  wa_btn:['הודעה לוואטסאפ','WhatsApp message'], wa_title:['ההודעה של השבוע לוואטסאפ','This week\'s WhatsApp message'], wa_lead:['נבנית מהאתר ומכילה רק מה שכבר מופיע בו. מעתיקים ומדביקים בקבוצה של בית הכנסת, או שולחים ישר.','Built from the website, with only what\'s already on it. Copy it and paste it into the shul\'s group, or send it straight.'],
  wa_prayers:['תפילות בשבת','Shabbat prayers'], wa_comm:['השבוע בקהילה','This week in the community'], wa_notices:['הודעות','Notices'], wa_yz:['יארצייט','Yahrzeit'], wa_bd:['יום הולדת','Birthday'], wa_refuah:['רפואה שלמה','Refuah shleimah'], wa_more:['כל הזמנים והעדכונים','All times and updates'], wa_kid:['קידוש','Kiddush'],
  scr_title:['מסכים','Screens'], scr_lead:['כל מסך מדווח כל רבע שעה, ומסך שלא דיווח יותר מחצי שעה מסומן באדום. תנו שם לכל אחד ממסכי בית הכנסת: רק מסך עם שם מופיע ב«מה דורש תשומת לב». מסך שלא מוכר לכם אפשר להסיר.','Each screen reports in every 15 minutes; one that hasn\'t for over half an hour is marked in red. Give each of the shul\'s screens a name: only named screens show under «Needs attention». A screen you don\'t recognise can be removed.'], scr_del:['הסרה','Remove'], scr_deleted:['המסך הוסר. אם זה אחד ממסכי בית הכנסת, הוא יחזור בדיווח הבא שלו.','Screen removed. If it\'s one of the shul\'s screens, it comes back at its next report.'], scr_none:['עוד לא דיווח אף מסך. מסך מדווח מאז שהוא רץ בגרסה 5.','No screen has reported in yet. A screen reports once it runs version 5.'],
  scr_name:['שם המסך','Screen name'], scr_name_ph:['למשל: אולם ראשי','e.g. Main hall'], scr_on:['מחובר · דיווח לפני {m} דק׳','Online · reported {m} min ago'], scr_off:['לא דיווח מאז {w}','Not seen since {w}'], scr_ver:['גרסה {v}','version {v}'], scr_old:['יתעדכן לבד בשעה הקרובה','will update itself within the hour'],
  ov_scr_off:['מסך שלא מדווח','A screen isn\'t reporting in'],
  ov_attn:['מה דורש תשומת לב','Needs attention'], ov_attn_none:['אין כרגע שום דבר שמחכה לך.','Nothing is waiting for you right now.'], ov_go:['לטיפול','Open'], ov_urgent_on:['הודעה דחופה מוצגת עכשיו באתר ובמסך','An urgent banner is showing on the site and screen'],
  tab_pending:['ממתינים לאישור','Pending'], tab_memorial:['לוח הזיכרון','Memorial wall'],
  sub_birthdays:['ימי הולדת','Birthdays'], birthdays_hint:['לפי התאריך העברי, ומוצגים מחדש כל שנה בשבוע שלפני יום ההולדת, עד היום עצמו. בכל כרטיס מופיעים התאריכים שבהם יוצג בפעם הבאה.','By the Hebrew date; shown again every year for the week up to and including the birthday. Each card gives the dates it will show next.'],
  add_birthday:['הוספת יום הולדת','Add a birthday'], add_memorial:['הוספת הנצחה','Add a dedication'],
  memorial_hint:['הנצחות בתשלום, מוצגות במסך בלבד. מוסיפים אחרי שהמשפחה שילמה. התגיות "היום", "חודש הפטירה" ו"השנה הראשונה" מחושבות לבד מהתאריך.','Paid dedications, shown on the screen only. Add one once the family has paid. The "today", "month of passing" and "first year" labels are worked out from the date.'],
  f_bb:['בן / בת','Ben / bat'], bb_ben:['בן','ben'], bb_bat:['בת','bat'],
  f_parentHe:['שם האב או האם (עברית)','Parent\'s name (Hebrew)'], f_parentEn:['שם האב או האם (אנגלית)','Parent\'s name (English)'],
  f_dedByHe:['הונצח על ידי (עברית)','Dedicated by (Hebrew)'], f_dedByEn:['הונצח על ידי (אנגלית)','Dedicated by (English)'],
  f_lineHe:['שורה נוספת (לא חובה, עברית)','Extra line (optional, Hebrew)'], f_lineEn:['שורה נוספת (לא חובה, אנגלית)','Extra line (optional, English)'],
  f_memStart:['מוצג מתאריך','Show from'], f_memEnd:['עד תאריך (ריק = קבוע)','Until (empty = permanent)'],
  f_byear:['שנה עברית (לא חובה)','Hebrew year (optional)'],
  pending_lead:['מה שמתפללים שלחו מהאתר. שום דבר לא מופיע באתר או במסך לפני שמאשרים.','What members sent in from the website. Nothing appears on the website or the screen until it is approved.'],
  pending_none:['אין כרגע שליחות שממתינות לאישור.','Nothing is waiting for approval.'],
  pend_delall:['מחיקת כל {n} הממתינים','Delete all {n} waiting'], pend_delall2:['לחצו שוב למחיקת הכול','Click again to delete all'], pend_delall_done:['נמחקו {n} שליחות','Deleted {n} items'],
  another_admin:['מנהל אחר','another admin'], framed:['אפשר לפתוח את דף הניהול רק ישירות, לא בתוך אתר אחר.','The admin page only opens directly, not inside another site.'],
  pend_approve:['אישור ופרסום','Approve and publish'], pend_edit:['עריכה לפני אישור','Edit first'], pend_reject:['דחייה','Reject'], pend_reject2:['לחצו שוב לדחייה','Click again to reject'],
  pend_rej_label:['הסיבה (נשלחת לשולח באימייל)','Reason (sent to the sender by email)'], pend_rej_ph:['למשל: כבר יש באתר ברכה דומה מאותה משפחה השבוע','e.g. A similar mazal tov from the same family is already up this week'],
  pend_rej_nomail:['לשולח אין אימייל, ולכן לא יישלח דבר.','The sender left no email, so nothing is sent.'], pend_rej_need:['כתבו את הסיבה: היא נשלחת לשולח.','Please write the reason: it goes to the sender.'], pend_rej_cancel:['ביטול','Cancel'],
  pend_rej_quiet:['מחיקה בלי אימייל (ספאם)','Delete without emailing (spam)'], pend_rej_quiet2:['לחצו שוב למחיקה','Click again to delete'], pend_quiet_done:['נמחק, בלי אימייל','Deleted, no email sent'],
  pend_remind_note:['מי ששלח ביקש גם תזכורת שנתית לפני היארצייט.','They also asked for a yearly reminder before the yahrzeit.'],
  pend_rejected_mail:['נדחה. השולח יקבל אימייל עם הסיבה בדקות הקרובות.','Rejected. The sender will get an email with the reason in the next few minutes.'], pend_next:['יוצג בלוח {d}','On the board {d}'],
  ct_from:['נשלח על ידי','Sent in by'], ct_fail:['פורסם, אבל לא נשמר מי שלח את היארצייט.','Published, but who sent the yahrzeit wasn\'t saved.'], ct_remind:['תזכורת שנתית באימייל','Remind each year by email'],
  pend_from:['נשלח על ידי','Sent by'], pend_approved:['אושר ופורסם באתר ובמסך','Approved and published'], pend_rejected:['נדחה ונמחק','Rejected and deleted'],
  pend_mail_note:['כשתאשרו, מי ששלח יקבל על כך אימייל.','When you approve, the sender gets an email saying so.'],
  pend_approved_mail:['אושר ופורסם. מי ששלח יקבל אימייל בדקות הקרובות.','Approved and published. The sender will get an email in the next few minutes.'],
  pend_mail_fail:['אושר ופורסם, אבל האימייל למי ששלח לא נשלח.','Approved and published, but the email to the sender could not be sent.'],
  pend_dup:['כפול','Duplicate'], pend_dup2:['לחצו שוב: כפול','Click again: duplicate'],
  pend_dup_live:['נראה כפול: זה כבר מופיע באתר.','Looks like a duplicate: this is already on the website.'],
  pend_dup_wait:['נראה כפול: דומה לשליחה אחרת שממתינה (נשלחה {w}).','Looks like a duplicate of another item waiting (sent {w}).'],
  pend_duped:['נמחק ככפול','Removed as a duplicate'], pend_duped_mail:['נמחק ככפול. מי ששלח יקבל אימייל שזה כבר אצלנו.','Removed as a duplicate. The sender will get an email saying we already have it.'], pend_duped_nomail:['נמחק ככפול, אבל האימייל למי ששלח לא נשלח.','Removed as a duplicate, but the email to the sender could not be sent.'],
  pend_moved:['הועבר לעריכה. בסיום לוחצים "שמירה ופרסום".','Moved into your edits. Press Save & publish when you are done.'], pend_fail:['הפעולה לא הצליחה ({c})','That didn\'t work ({c})'],
  ov_pending:['ממתינים לאישור','Waiting for approval'],
  typ_mazal:['מזל טוב','Mazal tov'], typ_simcha:['שמחה','Simcha'], typ_yahrzeit:['יארצייט','Yahrzeit'], typ_refuah:['רפואה שלמה','Refuah shleimah'], typ_birthday:['יום הולדת','Birthday'], typ_shiur:['שיעור','Shiur'],
  pk_text:['נוסח','Message'], pk_start:['מתאריך','From'], pk_end:['עד תאריך','Until'], pk_date:['תאריך','Date'], pk_title:['מה','What'], pk_details:['שעה ומקום','Time and place'], pk_who:['שם','Name'], pk_hdate:['תאריך עברי','Hebrew date'], pk_rel:['קרבה','Relationship'], pk_time:['שעה','Time'], pk_days:['ימים','Days'], pk_topic:['נושא','Topic'], pk_gives:['מעביר','Given by'], pk_place:['מקום ופרטים','Place and details'], pk_until:['עד תאריך','Until'],
  f_slYz:['שקופית "יארצייט השבוע"','"This week\'s yahrzeits" slide'], f_slMem:['שקופית "לוח הזיכרון"','"Memorial wall" slide'], f_slSp:['שקופית "השבוע בחסות"','"This week\'s sponsors" slide'], f_slHal:['שקופית "הלכה יומית"','"Halacha Yomit" slide'], f_slHol:['מסכי חגים, צומות וספירת העומר','Holiday, fast and Omer screens'], f_themes:['עיצוב חגים שמתחלף לבד (באתר ובמסך, גרסה 3)','Holiday themes that switch on by themselves (website and screen, version 3)'],
  st_perm:['קבוע','Permanent']
});
var DOW={he:['א׳','ב׳','ג׳','ד׳','ה׳','ו׳','ש׳'],en:['Sun','Mon','Tue','Wed','Thu','Fri','Sat']};
var DOW_LONG={he:['ראשון','שני','שלישי','רביעי','חמישי','שישי','שבת'],en:['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']};
var HMONTHS=[['7','תשרי','Tishrei'],['8','חשוון','Cheshvan'],['9','כסלו','Kislev'],['10','טבת','Tevet'],['11','שבט','Shevat'],['12','אדר','Adar'],['12L','אדר א׳','Adar I'],['13','אדר ב׳','Adar II'],['1','ניסן','Nisan'],['2','אייר','Iyar'],['3','סיוון','Sivan'],['4','תמוז','Tamuz'],['5','אב','Av'],['6','אלול','Elul']];
var ZKEYS=['alot','misheyakir','netz','shmaMGA','shma','tfillaMGA','tfilla','chatzot','minchaGedola','minchaKetana','plag','shkia','tzeit'];
var ZDEADLINE={shmaMGA:1,shma:1,tfillaMGA:1,tfilla:1,chatzot:1,shkia:1};

function t(k,vars,lg){var e=L[k];var s=e?(e[(lg||lang)==='he'?0:1]):k;if(vars)for(var v in vars)s=s.split('{'+v+'}').join(vars[v]);return s;}
function both(k,vars){return esc(t(k,vars,'he'))+'<span class="en">'+esc(t(k,vars,'en'))+'</span>';}
function pick(o,b,lg){if(!o)return '';lg=lg||lang;var a=o[b+(lg==='he'?'He':'En')],c=o[b+(lg==='he'?'En':'He')];return (a&&String(a).trim())?a:(c||'');}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');}
function clone(o){return JSON.parse(JSON.stringify(o));}
/* Text form for comparing content: fields sorted, so the same content compares equal whatever order the database hands its fields back in. */
function canon(v){if(Array.isArray(v))return '['+v.map(canon).join(',')+']';if(v&&typeof v==='object')return '{'+Object.keys(v).sort().map(function(k){return JSON.stringify(k)+':'+canon(v[k]);}).join(',')+'}';return JSON.stringify(v===undefined?null:v);}
var ISO_RE=/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
function uid(p){return (p||'x')+Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
function safeUrl(u){u=String(u||'').trim();return /^https?:\/\//i.test(u)?u:'';}

function normalize(S){
  S.v=S.v||1;
  S.shul=Object.assign({nameHe:'שיח השדה',nameEn:'Siach HaSadeh',lat:31.7795,lng:35.3015,candleMins:30,havdalahMode:'tzeit',havdalahMins:40,defaultLang:'he'},S.shul||{});
  ['times','notices','sponsors','mazal','refuah','yahrzeit','docs','simchas','memorial','birthdays'].forEach(function(k){if(!Array.isArray(S[k]))S[k]=[];
    /* Item ids go into HTML ids and date fields into Date(): anything malformed is replaced so it can't break or inject into a page. */
    S[k]=S[k].filter(function(x){return x&&typeof x==='object';});
    S[k].forEach(function(x){if(typeof x.id!=='string'||!/^[\w-]{1,40}$/.test(x.id))x.id=uid(k.slice(0,2));['date','start','end','until'].forEach(function(f){if(x[f]!=null&&x[f]!==''&&!(typeof x[f]==='string'&&ISO_RE.test(x[f])))x[f]='';});});});
  S.shul.defaultLang=okLang(S.shul.defaultLang);
  S.donate=Object.assign({},S.donate||{});
  S.kiddush=cleanKiddush(S.kiddush);
  S.urgent=Object.assign({on:false,textHe:'',textEn:'',until:''},S.urgent||{});
  S.display=Object.assign({lang:'he',slideSecs:12,stillSecs:60,shabbatMode:'still',zmanim:['alot','netz','shmaMGA','shma','tfilla','chatzot','minchaGedola','plag','shkia','tzeit'],showDonate:true,showQr:true,flyerFull:true,textSize:'normal',showZmanim:false,slYz:true,slMem:true,slSp:true,slHal:true,slHol:true,themes:true},S.display||{});
  return S;
}

/* ---------- dates (always Jerusalem civil time) ---------- */
var JPF=new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23',weekday:'short'});
/* v6: the display's clock. 0 except in the admins' Shabbat preview, which shows the coming Shabbat at a chosen moment. */
var PV_OFF=0;function clockNow(){return new Date(Date.now()+(ui.previewDraft?PV_OFF:0));}
function jp(d){var o={};JPF.formatToParts(d||clockNow()).forEach(function(p){o[p.type]=p.value;});return {iso:o.year+'-'+o.month+'-'+o.day,hh:+o.hour,mm:+o.minute,ss:+o.second,dow:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(o.weekday)};}
function isoAdd(iso,n){var a=iso.split('-').map(Number);return new Date(Date.UTC(a[0],a[1]-1,a[2]+n)).toISOString().slice(0,10);}
function isoDow(iso){var a=iso.split('-').map(Number);return new Date(Date.UTC(a[0],a[1]-1,a[2])).getUTCDay();}
function civil(iso){var a=iso.split('-').map(Number);return new Date(a[0],a[1]-1,a[2],12);}
var HMF=new Intl.DateTimeFormat('en-GB',{timeZone:TZ,hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
function hm(d){return d?HMF.format(d):'';}
function minsOf(s){if(!s)return 99999;var a=s.split(':');return (+a[0])*60+(+a[1]);}
function fmtShort(iso){if(!iso)return '';var a=iso.split('-');return (+a[2])+'/'+(+a[1]);}
function gregLong(iso,lg){return new Intl.DateTimeFormat((lg||lang)==='he'?'he-IL':'en-GB',{timeZone:'UTC',weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date(iso+'T12:00:00Z'));}
function locale(lg){return (lg||lang)==='he'?'he-x-NoNikud':'en';}

/* ---------- calendar engine (Hebcal, runs in the page) ---------- */
var DI={};
function dayInfo(iso,shul){
  if(!H)return null;
  var key=iso+'|'+shul.lat+'|'+shul.lng+'|'+shul.candleMins+'|'+shul.havdalahMode+'|'+shul.havdalahMins;
  if(DI[key])return DI[key];
  var r=null;
  try{
    var loc=new H.Location(+shul.lat||31.7795,+shul.lng||35.3015,true,TZ,"Ma'ale Adumim",'IL');
    var dt=civil(iso),z=new H.Zmanim(loc,dt,false),hd=new H.HDate(dt);
    var opts={start:dt,end:dt,location:loc,il:true,candlelighting:true,candleLightingMins:(+shul.candleMins||30),sedrot:true,omer:true,shabbatMevarchim:true};
    if(shul.havdalahMode==='mins')opts.havdalahMins=(+shul.havdalahMins||40);else opts.havdalahDeg=8.5;
    var evs=[];try{evs=H.HebrewCalendar.calendar(opts);}catch(e){}
    var F=H.flags,mask=F.CHAG|F.MINOR_HOLIDAY|F.MAJOR_FAST|F.MINOR_FAST|F.ROSH_CHODESH|F.MODERN_HOLIDAY|F.CHOL_HAMOED|F.SPECIAL_SHABBAT|F.EREV|(F.SHABBAT_MEVARCHIM||0);
    var candles=null,havdalah=null,parsha=null,omer=null,hol=[],chol=false,chag=false,rc=false;
    evs.forEach(function(e){
      if(e instanceof H.CandleLightingEvent)candles=e.eventTime;
      else if(e instanceof H.HavdalahEvent)havdalah=e.eventTime;
      else if(e instanceof H.ParshaEvent)parsha=e;
      else if(e instanceof H.OmerEvent)omer=e;
      else if(!(e instanceof H.TimedEvent)&&(e.getFlags()&mask)){hol.push(e);var f=e.getFlags();if(f&F.CHOL_HAMOED)chol=true;if(f&F.CHAG)chag=true;if(f&F.ROSH_CHODESH)rc=true;}
    });
    if(havdalah&&shul.havdalahMode!=='mins'){var tz85=z.tzeit(8.5);if(tz85&&!isNaN(tz85.getTime()))havdalah=new Date(Math.ceil(tz85.getTime()/60000)*60000);}
    var zm={alot:z.alotHaShachar(),misheyakir:z.misheyakir(),netz:z.neitzHaChama(),shmaMGA:z.sofZmanShmaMGA(),shma:z.sofZmanShma(),tfillaMGA:z.sofZmanTfillaMGA(),tfilla:z.sofZmanTfilla(),chatzot:z.chatzot(),minchaGedola:z.minchaGedola(),minchaKetana:z.minchaKetana(),plag:z.plagHaMincha(),shkia:z.shkiah(),tzeit:z.tzeit(8.5)};
    r={iso:iso,hd:hd,zm:zm,candles:candles,havdalah:havdalah,parsha:parsha,omer:omer,hol:hol,chol:chol,chag:chag,rc:rc,loc:loc};
  }catch(e){r=null;}
  DI[key]=r;return r;
}
function zText(d,key){if(!d)return '';var ms=d.getTime();ms=ZDEADLINE[key]?Math.floor(ms/60000)*60000:Math.ceil(ms/60000)*60000;return hm(new Date(ms));}
function hebDate(di,lg){if(!di)return '';try{return (lg||lang)==='he'?di.hd.renderGematriya(true):di.hd.render('en');}catch(e){return '';}}
function seasonal(di,dow){
  if(!di)return [];
  var hd=di.hd,m=hd.getMonth(),d=hd.getDate(),out=[];
  var winter=(m===7&&d>=22)||(m>=8&&m<=13)||(m===1&&d<15);
  out.push(winter?'s_mashiv':'s_tal');
  var matar=(m===8&&d>=7)||(m>=9&&m<=13)||(m===1&&d<15);
  if(dow!==6)out.push(matar?'s_umatar':'s_bracha');
  if(di.rc||di.chol||di.chag)out.push('s_yaaleh');
  try{var cs=new H.HDate(25,9,hd.getFullYear());var diff=hd.abs()-cs.abs();var purim=di.hol.some(function(e){return /^Purim$/.test(e.getDesc());});if((diff>=0&&diff<=7)||purim)out.push('s_nissim');}catch(e){}
  /* Hebcal gets the edges of Chanukah wrong (Hallel on the eve, half Hallel on Rosh Chodesh Tevet, no Tachanun the day after), so fix them by distance from 25 Kislev. */
  var chd=null;try{chd=hd.abs()-new H.HDate(25,9,hd.getFullYear()).abs();}catch(e){}
  try{var hl=H.HebrewCalendar.hallel(hd,true);if(chd===-1)hl=0;else if(chd>=0&&chd<=7)hl=2;if(hl===2)out.push('s_hallel2');else if(hl===1)out.push('s_hallel1');}catch(e){}
  if(dow!==6&&!di.chag){try{var tc=H.HebrewCalendar.tachanun(hd,true);if(chd===8&&!tc.shacharit)tc={shacharit:true,mincha:dow!==5};if(tc.shacharit&&tc.mincha)out.push('s_tach');else if(tc.shacharit)out.push('s_tach_s');else out.push('s_notach');}catch(e){}}
  try{if(H.HebrewCalendar.eruvTavshilin(civil(di.iso),true))out.push('s_eruv');}catch(e){}
  return out;
}
function weekInfo(iso,shul){
  var dow=isoDow(iso),sat=isoAdd(iso,(6-dow+7)%7),fri=isoAdd(sat,-1);
  var dF=dayInfo(fri,shul),dS=dayInfo(sat,shul);
  return {fri:fri,sat:sat,candles:dF&&dF.candles,havdalah:dS&&dS.havdalah,parsha:dS&&dS.parsha,hol:dS?dS.hol:[]};
}
/* Kiddush invitation: a Kiddush is usually held on Shabbat Mevarchim (the Shabbat before Rosh Chodesh), so the website invites sponsors then by default. Admins can add or remove a particular Shabbat: S.kiddush = {'<Shabbat date>':'yes'|'no'}. */
function cleanKiddush(o){var out={},old='';try{old=isoAdd(jp().iso,-7);}catch(e){}  /* past Shabbatot are dropped (not on the very first, early call, before the clock helpers exist) */
  if(o&&typeof o==='object'&&!Array.isArray(o))Object.keys(o).forEach(function(k){if(ISO_RE.test(k)&&k>=old&&(o[k]==='yes'||o[k]==='no'))out[k]=o[k];});return out;}
function isMevarchim(sat,shul){var d=dayInfo(sat,shul),f=H&&H.flags&&H.flags.SHABBAT_MEVARCHIM;return !!(d&&f&&d.hol.some(function(e){return e.getFlags()&f;}));}
function kiddushPlanned(S,sat){var o=S.kiddush&&S.kiddush[sat];if(o==='yes')return true;if(o==='no')return false;return isMevarchim(sat,S.shul);}
function parshaText(wk,lg){if(!wk)return '';if(wk.parsha)return wk.parsha.render(locale(lg));if(wk.hol&&wk.hol.length)return wk.hol[0].render(locale(lg));return '';}
/* Shabbat or Yom Tov now: from candle lighting (the rav's ruling for the Shabbat board) until it ends. */
/* v6: is melacha forbidden at this moment (Shabbat or Yom Tov, until nightfall)? The TV holds the day until then (skin.js ctx). */
function restAt(shul,d){if(!H)return false;try{return !!H.isAssurBemlacha(d,new H.Location(+shul.lat||31.7795,+shul.lng||35.3015,true,TZ),false);}catch(e){return false;}}
function isShabbatNow(shul){if(!H)return false;try{var loc=new H.Location(+shul.lat||31.7795,+shul.lng||35.3015,true,TZ),now=clockNow();if(H.isAssurBemlacha(now,loc,false))return true;var di=dayInfo(jp(now).iso,shul);return !!(di&&di.candles&&now.getTime()>=di.candles.getTime());}catch(e){return false;}}
/* Chanukah lighting on the evening that starts on civil date iso: {n (candles), time (Date), when} or null.
   Weekday nights: sunset plus the shul's chosen minutes (shul.chanukahMins, 0 = at sunset; the rav's choice).
   Friday: before the Shabbat candles (time = candle lighting). Motzei Shabbat: after Havdalah (time = Shabbat ends). */
function chanukahTonight(S,iso){
  var di=dayInfo(iso,S.shul);if(!di)return null;var n=0;
  di.hol.forEach(function(e){var m=/^Chanukah: (\d) Candles?$/.exec(e.getDesc());if(m)n=+m[1];});
  if(!n)return null;var dw=isoDow(iso);
  if(dw===5)return di.candles?{n:n,time:di.candles,when:'friday'}:null;
  if(dw===6)return di.havdalah?{n:n,time:di.havdalah,when:'motzash'}:null;
  var sk=di.zm&&di.zm.shkia;if(!sk||isNaN(sk.getTime()))return null;
  var mins=Math.max(0,Math.min(90,Math.round(+S.shul.chanukahMins)||0));
  return {n:n,time:new Date(Math.floor(sk.getTime()/60000)*60000+mins*60000),when:'weekday'};  /* counted from the sunset minute the board shows, so 16:34 + 20 reads 16:54 */
}

/* ---------- prayer & shiur times ---------- */
function baseDate(en,di,shul){
  if(!di)return null;
  switch(en.base){
    case 'candles':return di.candles||new Date(di.zm.shkia.getTime()-(+shul.candleMins||30)*60000);
    case 'havdalah':return di.havdalah||di.zm.tzeit;
    case 'sunset':return di.zm.shkia;
    case 'sunrise':return di.zm.netz;
    default:return di.zm[en.base]||null;
  }
}
function entryTime(en,iso,shul){
  if(en.mode!=='relative')return en.time||'';
  var b=baseDate(en,dayInfo(iso,shul),shul);if(!b)return '';
  var ms=Math.floor((b.getTime()+(+en.offset||0)*60000)/60000)*60000,step=300000;
  if(en.round==='down5')ms=Math.floor(ms/step)*step;else if(en.round==='up5')ms=Math.ceil(ms/step)*step;else if(en.round==='near5')ms=Math.round(ms/step)*step;
  return hm(new Date(ms));
}
function ruleText(en,lg){
  if(en.mode!=='relative')return '';
  var b=t('b_'+en.base,null,lg),n=+en.offset||0;
  if(!n)return t('rule_at',{b:b},lg);
  return n>0?t('rule_after',{n:n,b:b},lg):t('rule_before',{n:-n,b:b},lg);
}
function daysLabel(days,lg){
  days=(days||[]).slice().sort();if(!days.length)return '';if(days.length===7)return t('daily',null,lg);
  var names=DOW[(lg||lang)==='he'?'he':'en'],runs=[],s=days[0],p=days[0];
  for(var i=1;i<=days.length;i++){var c=days[i];if(c===p+1){p=c;continue;}runs.push([s,p]);s=c;p=c;}
  return runs.map(function(r){return r[0]===r[1]?names[r[0]]:(r[1]-r[0]===1?names[r[0]]+', '+names[r[1]]:names[r[0]]+'–'+names[r[1]]);}).join(', ');
}
function dayTimes(S,iso,inclShiur){
  var dow=isoDow(iso);
  return S.times.filter(function(e){return !e.hidden&&(e.days||[]).indexOf(dow)>=0&&(inclShiur||e.group!=='shiur');})
    .map(function(e){return {e:e,time:entryTime(e,iso,S.shul)};})
    .sort(function(a,b){return minsOf(a.time)-minsOf(b.time);});
}
function nextTefillah(S,now){
  var P=jp(now),nowM=P.hh*60+P.mm;
  for(var add=0;add<2;add++){
    var iso=isoAdd(P.iso,add),list=dayTimes(S,iso,false);
    for(var i=0;i<list.length;i++){var x=list[i];if(!x.time)continue;var diff=add*1440+minsOf(x.time)-nowM;if(diff>=0)return {e:x.e,time:x.time,mins:diff,tomorrow:add>0};}
  }
  return null;
}
/* ---------- printable weekly schedule ----------
   One A4 page in Hebrew and English, built from the live data when the button is pressed: this Shabbat, the weekday prayers of the week after it, the shiurim and the week's simchas and sponsors. No zmanim. Light on ink: white page, black text, thin lines, nothing filled. The device's own print window prints it or saves a PDF. */
function bi(he,en,cls){he=he||'';en=en||'';return '<span class="'+(cls||'bi')+'"><span class="ph">'+esc(he||en)+'</span>'+(en&&en!==he?'<span class="pe" lang="en" dir="ltr">'+esc(en)+'</span>':'')+'</span>';}
function biT(k,v){return bi(t(k,v,'he'),t(k,v,'en'));}
function prHol(di){var f=H&&H.flags&&H.flags.SHABBAT_MEVARCHIM;return di?di.hol.filter(function(e){return !(f&&(e.getFlags()&f));}):[];}
function printSheet(S){
  var today=jp().iso,wk=weekInfo(today,S.shul),sat=wk.sat,dS=dayInfo(sat,S.shul),days=[1,2,3,4,5,6].map(function(i){return isoAdd(sat,i);});
  var row=function(nameHe,nameEn,time,cls){return '<tr'+(cls?' class="'+cls+'"':'')+'><th scope="row">'+bi(nameHe,nameEn)+'</th><td>'+esc(time||'—')+'</td></tr>';};
  var fri='',shab='';
  if(wk.candles)fri+=row(t('candles',null,'he'),t('candles',null,'en'),hm(wk.candles),'cdl');
  shabbatList(S,wk).forEach(function(x){var r=row(pick(x.e,'name','he'),pick(x.e,'name','en'),x.time);if(x.dw===5)fri+=r;else shab+=r;});
  if(wk.havdalah)shab+=row(t('havdalah',null,'he'),t('havdalah',null,'en'),hm(wk.havdalah),'cdl');
  var hol=prHol(dS),mev=isMevarchim(sat,S.shul)?dS.hol.filter(function(e){return e.getFlags()&H.flags.SHABBAT_MEVARCHIM;}):[];
  var special=hol.concat(mev);
  /* weekdays: one row per prayer, one column per day */
  var ids=[],byId=Object.create(null);days.forEach(function(d,i){dayTimes(S,d,false).forEach(function(x){if(x.e.group==='shabbat')return;if(!byId[x.e.id]){byId[x.e.id]={e:x.e,t:{},first:minsOf(x.time)};ids.push(x.e.id);}byId[x.e.id].t[i]=x.time;});});
  ids.sort(function(a,b){return byId[a].first-byId[b].first;});
  var head='<tr><td></td>'+days.map(function(d,i){var di=dayInfo(d,S.shul),h=prHol(di)[0];return '<th scope="col"><span class="ph">'+esc(DOW.he[i])+' '+esc(fmtShort(d))+'</span><span class="pe" lang="en" dir="ltr">'+esc(DOW.en[i])+'</span>'+(h?'<small>'+esc(h.render(locale('he')))+'</small>':'')+'</th>';}).join('')+'</tr>';
  var wkRows=ids.map(function(id){var x=byId[id];return '<tr><th scope="row">'+bi(pick(x.e,'name','he'),pick(x.e,'name','en'))+'</th>'+days.map(function(_,i){return '<td>'+esc(x.t[i]||'')+'</td>';}).join('')+'</tr>';}).join('');
  /* shiurim, with their days and times over the Shabbat and the week after it */
  var range=[sat].concat(days),shi=S.times.filter(function(e){return !e.hidden&&e.group==='shiur';}).map(function(e){var g=Object.create(null),order=[];range.forEach(function(d){var dw=isoDow(d);if((e.days||[]).indexOf(dw)<0)return;var tm=entryTime(e,d,S.shul);if(!g[tm]){g[tm]=[];order.push(tm);}if(g[tm].indexOf(dw)<0)g[tm].push(dw);});return {e:e,when:order.map(function(tm){return {tm:tm,days:g[tm]};})};}).filter(function(x){return x.when.length;});
  var shiRows=shi.map(function(x){var tch=[pick(x.e,'teacher','he'),pick(x.e,'teacher','en')];return '<tr><th scope="row">'+bi(pick(x.e,'name','he'),pick(x.e,'name','en'))+(tch[0]||tch[1]?'<small>'+bi(tch[0],tch[1],'bi-s')+'</small>':'')+'</th><td class="when">'+x.when.map(function(w){return '<span>'+esc(daysLabel(w.days.slice().sort(),'he'))+' <b>'+esc(w.tm||'—')+'</b><span class="pe" lang="en" dir="ltr">'+esc(daysLabel(w.days.slice().sort(),'en'))+'</span></span>';}).join('')+'</td></tr>';}).join('');
  /* the week's events: this Shabbat's sponsors and the simchas up to the next Friday */
  var ev=sponsorsFor(S,sat).map(function(x){var by=[pick(x,'by','he'),pick(x,'by','en')],fr=[pick(x,'for','he'),pick(x,'for','en')];return '<li>'+bi(t('sp_'+(x.type||'general'),null,'he')+': '+[by[0],fr[0]].filter(Boolean).join(', '),t('sp_'+(x.type||'general'),null,'en')+': '+[by[1],fr[1]].filter(Boolean).join(', '))+'</li>';})
    .concat(simchasFor(S,wk.fri).filter(function(x){return x.date<=days[5];}).map(function(x){return '<li>'+bi('\u2066'+fmtShort(x.date)+'\u2069: '+[pick(x,'title','he'),pick(x,'details','he')].filter(Boolean).join(', '),fmtShort(x.date)+': '+[pick(x,'title','en'),pick(x,'details','en')].filter(Boolean).join(', '))+'</li>';})).join('');
  var url=safeUrl(S.shul.siteUrl)||(location.origin+'/'),ptH=parshaText(wk,'he'),ptE=parshaText(wk,'en');
  return '<article class="pr" dir="rtl" lang="he">'+
    '<header class="pr-h"><div>'+bi(pick(S.shul,'name','he'),pick(S.shul,'name','en'),'bi pr-name')+'</div><div class="pr-t">'+bi(ptH?t('pr_title',{p:ptH},'he'):t('pr_title0',null,'he'),ptE?t('pr_title',{p:ptE},'en'):t('pr_title0',null,'en'),'bi pr-title')+
    '<p class="pr-d"><span>'+esc(hebDate(dS,'he'))+'</span><span dir="ltr">'+esc(fmtShort(wk.fri)+'–'+fmtDate(sat))+'</span></p>'+(special.length?'<p class="pr-sp">'+bi(special.map(function(e){return e.render(locale('he'));}).join(', '),special.map(function(e){return e.render('en');}).join(', '))+'</p>':'')+'</div></header>'+
    '<section class="pr-shab"><div><h2>'+bi(t('erev_shabbat',null,'he')+' \u2066'+fmtShort(wk.fri)+'\u2069','Friday '+fmtShort(wk.fri))+'</h2><table>'+(fri||'<tr><td>—</td></tr>')+'</table></div><div><h2>'+bi(t('shabbat_day',null,'he')+' \u2066'+fmtShort(sat)+'\u2069','Shabbat '+fmtShort(sat))+'</h2><table>'+(shab||'<tr><td>—</td></tr>')+'</table></div></section>'+
    (wkRows?'<section><h2>'+bi(t('pr_week',{a:'\u2066'+fmtShort(days[0]),b:fmtShort(days[5])+'\u2069'},'he'),t('pr_week',{a:fmtShort(days[0]),b:fmtShort(days[5])},'en'))+'</h2><table class="pr-grid"><thead>'+head+'</thead><tbody>'+wkRows+'</tbody></table></section>':'')+
    (shiRows?'<section><h2>'+biT('shiurim')+'</h2><table class="pr-shi">'+shiRows+'</table></section>':'')+
    (ev?'<section><h2>'+biT('pr_events')+'</h2><ul class="pr-ev">'+ev+'</ul></section>':'')+
    '<footer class="pr-f"><span dir="ltr">'+esc(url.replace(/^https?:\/\//,'').replace(/\/$/,''))+'</span><span>'+bi(t('pr_printed',{d:'\u2066'+fmtDate(today)+'\u2069'},'he'),t('pr_printed',{d:fmtDate(today)},'en'))+'</span></footer></article>';
}
function printSchedule(S){
  var el=document.getElementById('print-sheet');if(!el){el=document.createElement('div');el.id='print-sheet';document.body.appendChild(el);}
  try{el.innerHTML=printSheet(S);}catch(e){toast(t('pr_fail'));return;}
  document.documentElement.classList.add('printing');setTimeout(function(){try{window.print();}catch(e){}},60);
}
window.addEventListener('afterprint',function(){document.documentElement.classList.remove('printing');});
function inText(mins){if(mins<60)return t('in_min',{n:mins});var h=Math.floor(mins/60),m=mins%60;return t('in_hm',{h:h,m:(m<10?'0':'')+m});}

/* ---------- content activity ---------- */
function inRange(it,iso){if(it.start&&iso<it.start)return false;if(it.end&&iso>it.end)return false;return true;}
function noticeOn(n,iso,dow,where){
  if(n.hidden)return false;if(where==='web'&&n.web===false)return false;if(where==='screen'&&n.screen===false)return false;
  if(!inRange(n,iso))return false;if(n.kind==='standard')return true;
  if(n.kind==='ongoing'&&n.days&&n.days.length&&n.days.indexOf(dow)<0)return false;return true;
}
function status(it,iso,kind){
  if(it.hidden)return ['off','st_hidden'];
  if(it.start&&iso<it.start)return ['warn','st_soon',{d:fmtShort(it.start)}];
  var end=it.end||it.until;if(end&&iso>end)return ['bad','st_past'];
  if(kind==='standard'&&!end)return ['','st_always'];
  return ['','st_on'];
}
function overlaps(it,a,b){var s=it.start||a,e=it.end||it.start||b;return s<=b&&e>=a;}
function sponsorsFor(S,iso){var wk=weekInfo(iso,S.shul);return S.sponsors.filter(function(s){return !s.hidden&&overlaps(s,iso,wk.sat);});}
var MAZAL_DAYS=14;
function mazalEnd(m){return m.end||(m.start?isoAdd(m.start,MAZAL_DAYS):'');}
function mazalFor(S,iso){return S.mazal.filter(function(m){var e=mazalEnd(m);return !m.hidden&&(!m.start||iso>=m.start)&&(!e||iso<=e);});}
function simchasFor(S,iso,days){var last=days?isoAdd(iso,days):'';return S.simchas.filter(function(x){return !x.hidden&&typeof x.date==='string'&&ISO_RE.test(x.date)&&x.date>=iso&&(!last||x.date<=last);}).sort(function(a,b){return a.date<b.date?-1:1;});}
function shiurimOn(S,dow){return S.times.filter(function(e){return !e.hidden&&e.group==='shiur'&&(dow==null||(e.days||[]).indexOf(dow)>=0);});}
function refuahFor(S,iso){return S.refuah.filter(function(r){return !r.hidden&&(!r.until||r.until>=iso);});}
/* The yahrzeit that falls within `days` days from fromIso (7 by default: the board and website show it for the week up to and including the day). */
function yahrzeitIso(y,fromIso,days){
  if(!H||!y.hday||!y.hmonth)return null;
  try{
    var mv=String(y.hmonth),month=mv==='12L'?12:+mv,leapRef=(mv==='12L'||mv==='13');
    var oy=+y.hyear||(leapRef?5784:5785);
    var orig=new H.HDate(+y.hday,month,oy);
    var cur=new H.HDate(civil(fromIso)).getFullYear();
    for(var hy=cur-1;hy<=cur+2;hy++){
      var a=H.HebrewCalendar.getYahrzeit(hy,orig);if(!a)continue;
      var g=a.greg(),iso=g.getFullYear()+'-'+String(g.getMonth()+1).padStart(2,'0')+'-'+String(g.getDate()).padStart(2,'0');
      if(iso>=fromIso&&iso<=isoAdd(fromIso,(days||7)-1))return {iso:iso,hd:a};
    }
  }catch(e){}
  return null;
}
function yahrzeitsFor(S,iso){var out=[];S.yahrzeit.forEach(function(y){if(y.hidden)return;var r=yahrzeitIso(y,iso);if(r)out.push({y:y,iso:r.iso,hd:r.hd});});return out.sort(function(a,b){return a.iso<b.iso?-1:1;});}
/* Flyers live in Firestore (images/{fid}, one data URL per document), or as static files shipped with the site (img.src). */
var BLANK='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
var IMGDATA={},IMGP={};
function imgSrc(img){if(!img)return '';if(img.data)return img.data;if(img.src)return /^(data:|https?:|\/)/.test(img.src)?img.src:BASE+img.src;if(img.fid)return IMGDATA[img.fid]||'';return '';}
function loadImage(fid){
  if(IMGDATA[fid])return Promise.resolve(IMGDATA[fid]);if(IMGP[fid])return IMGP[fid];if(!FB.db)return Promise.resolve('');
  var ref=FB.db.collection('images').doc(fid);
  IMGP[fid]=ref.get({source:'cache'}).then(function(s){return s.exists?s:ref.get();},function(){return ref.get();}).then(function(snap){
    var d=snap.exists?snap.data().data:'';
    if(d&&/^data:image\//.test(d)){IMGDATA[fid]=d;[].forEach.call(document.querySelectorAll('img[data-fid="'+fid+'"]'),function(el){el.src=d;el.removeAttribute('data-fid');});return d;}
    delete IMGP[fid];return '';
  }).catch(function(){delete IMGP[fid];return '';});
  return IMGP[fid];
}
function imgUrl(img){var s=imgSrc(img);if(s)return Promise.resolve(s);if(img&&img.fid)return loadImage(img.fid);return Promise.resolve('');}
function imgAttr(img){if(!img)return '';var s=imgSrc(img);if(s)return 'src="'+esc(s)+'"';if(img.fid){loadImage(img.fid);return 'src="'+BLANK+'" data-fid="'+esc(img.fid)+'"';}return '';}
function screenUrl(S){try{return new URL(BASE+'#display',location.href).href;}catch(e){return '';}}  /* the TV address comes from the page the admin is on, never from an editable field */
function siteUrl(S){return safeUrl(S.shul.siteUrl)||(/^https?:/.test(location.protocol)?location.origin+location.pathname:'');}
var QRC={};
function qrSvg(text){
  text=String(text||'');if(!text||!window.qrcode)return '';if(QRC[text])return QRC[text];
  try{var q=window.qrcode(0,'M');q.addData(text);q.make();QRC[text]=q.createSvgTag({cellSize:4,margin:2,scalable:true});}catch(e){QRC[text]='';}
  return QRC[text];
}
var SPRIG='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 30V9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M16 21c-4.6-.4-8-3.6-8.6-8.4 4.7.3 8.2 3.6 8.6 8.4z" fill="currentColor" opacity=".9"/><path d="M16 15.5c3.9-.5 6.8-3.6 7-7.7-4 .4-6.9 3.5-7 7.7z" fill="currentColor" opacity=".7"/><path d="M16 26c4.3-.1 7.6-2.4 9-6.2-4.3-.4-7.8 2-9 6.2z" fill="currentColor" opacity=".55"/><circle cx="16" cy="7" r="1.7" fill="currentColor"/></svg>';

/* ---------- routing & render ---------- */
function route(){var h=(location.hash||'').slice(1);if(h==='manage'||h.indexOf('manage/')===0)return 'manage';return h==='display'?h:'home';}
function render(){
  var r=route(),root=document.documentElement;
  if(!SKIN&&r!=='manage'){if(location.hash)location.replace(BASE+location.hash);else location.replace('#manage');return;}  /* this page is only the admin page; the website and TV live at the root */
  clearTimeout(ui.slideTimer);ui.slideTimer=null;
  if(!ui.ready&&r==='manage'&&!SKIN){root.classList.add('mg-mode');$app.innerHTML='<div class="mg-loading" role="status"><span>'+esc(t('loading'))+'</span></div>';return;}
  if(!ui.ready){root.classList.remove('tv-mode');$app.innerHTML=SKIN&&SKIN.loading?SKIN.loading(API):'<div class="loading">'+SPRIG+'<span>'+esc(t('loading'))+'</span></div>';return;}
  if(r==='manage'&&window.top!==window.self){$app.innerHTML='<p class="empty">'+esc(t('framed'))+'</p>';return;}
  if(SKIN){
    if(r==='manage'){location.replace(BASE+'admin/#manage'+(hashTab()?'/'+hashTab():''));return;}
    root.classList.toggle('tv-mode',r==='display');
    if(r==='display'){var S2=screenState(),dl2=S2.display.lang;ui.stillFlag=S2.display.shabbatMode==='still'&&isShabbatNow(S2.shul);root.lang=dl2==='en'?'en':'he';root.dir=dl2==='en'?'ltr':'rtl';}
    else{root.lang=lang;root.dir=lang==='he'?'rtl':'ltr';}
    clearInterval(ui.scT);$app.innerHTML=(r==='display'&&ui.previewDraft?'<div class="pv-bar'+(ui.pvShab?' shab':'')+'" role="status" lang="'+lang+'" dir="'+(lang==='he'?'rtl':'ltr')+'"><span>'+esc(ui.pvShab?t('pv_shab_on',{p:pvParsha()}):t('preview_on'))+'</span><span class="pv-m" role="group" aria-label="'+esc(t('pv_when'))+'">'+['now','fri','sat','end'].map(function(m){return '<button type="button" data-act="pvmoment" data-m="'+m+'" aria-pressed="'+((ui.pvShab||'now')===m)+'">'+esc(t('pv_m_'+m))+'</button>';}).join('')+'</span><button type="button" data-act="endpreview">'+esc(t('back_edit'))+'</button></div>':'')+SKIN[r](API);if(SKIN.after)SKIN.after(r,API);if(r==='display'){keepAwake();armFs();}return;
  }
  root.classList.toggle('tv-mode',r==='display');
  root.lang=lang;root.dir=lang==='he'?'rtl':'ltr';root.classList.toggle('mg-mode',r==='manage');
  $app.innerHTML=renderManage();
  if(r==='manage'){var mh=document.querySelector('.mgh');if(mh)root.style.setProperty('--mgh-h',mh.offsetHeight+'px');if(FB.role)syncTabHash();}
}
function pvParsha(){try{var S=screenState(),wk=weekInfo(jp().iso,S.shul);return parshaText(wk,lang==='en'?'en':'he')||t('shabbat');}catch(e){return t('shabbat');}}
function screenState(){return ui.previewDraft?normalize(clone(ui.previewData||draft)):state;}
function loadPreview(){try{var pv=JSON.parse(sessionStorage.getItem(PV_KEY)||'null');if(pv&&typeof pv.at==='number'&&Date.now()-pv.at<30*60e3&&pv.at<=Date.now()+60e3&&pv.d&&typeof pv.d==='object'){ui.previewData=pv.d;ui.previewDraft=true;ui.pvAt=pv.at;ui.previewTab=typeof pv.t==='string'&&/^[a-z]{1,12}$/.test(pv.t)?pv.t:'';setPvShab(pv.sh);}else sessionStorage.removeItem(PV_KEY);}catch(e){}}
/* v6 (owner, 2 Dec): the Shabbat preview. The display's clock moves to a moment of the coming Shabbat: Friday night (1.5 hours after candle lighting),
   Shabbat morning (10:30) or before Shabbat ends (20 minutes before). Only in the preview; the real screen's clock is untouched. */
function pvTarget(m){var S=screenState(),t=jp(new Date()).iso,wk=weekInfo(t,S.shul),end=function(w){var z=w.havdalah||((dayInfo(w.sat,S.shul)||{}).zm||{}).tzeit;return z&&z.getTime();};
  if(end(wk)&&Date.now()>end(wk))wk=weekInfo(isoAdd(t,1),S.shul);
  if(!wk.candles)return null;if(m==='fri')return wk.candles.getTime()+90*60e3;if(m==='end'){var e=end(wk);return e?e-20*60e3:null;}
  var c=jp(wk.candles);return wk.candles.getTime()+(24*60-(c.hh*60+c.mm)+630)*60e3;}   /* Shabbat morning, 10:30 (no clock change falls between) */
function setPvShab(m){ui.pvShab=m==='fri'||m==='sat'||m==='end'?m:'';PV_OFF=0;if(ui.pvShab){var x=pvTarget(ui.pvShab);if(x)PV_OFF=x-Date.now();else ui.pvShab='';}}
/* Back on the admin page after a preview: take the unpublished edits back, merged onto anything published meanwhile. */
var PV_MAX=30*60e3,ID_RE=/^[\w-]{1,40}$/;
/* Only when the admin came straight back from this site's board preview (its "Back to editing" button), not from any other page. */
function fromOurPreview(){try{var r=new URL(document.referrer);return r.origin===location.origin&&r.pathname===new URL(BASE||'./',location.href).pathname;}catch(e){return false;}}
function takeBackPreview(S,meta){var pv=null;try{pv=JSON.parse(sessionStorage.getItem(PV_KEY)||'null');sessionStorage.removeItem(PV_KEY);}catch(e){}
  if(!fromOurPreview())return;
  if(!pv||typeof pv.at!=='number'||Date.now()-pv.at>PV_MAX||!pv.d||typeof pv.d!=='object'||Array.isArray(pv.d))return;
  try{var d=normalize(clone(pv.d));draft=pv.rev===meta.rev?d:merge3(normalize(clone(pv.b&&typeof pv.b==='object'?pv.b:S)),d,S);}catch(e){return;}
  ui.fromSub={};var fs=pv.s&&typeof pv.s==='object'?pv.s:{};Object.keys(fs).forEach(function(k){var e=fs[k];if(ID_RE.test(k)&&e&&typeof e.sub==='string'&&ID_RE.test(e.sub)&&LISTS.indexOf(e.col)>=0)ui.fromSub[k]={col:e.col,sub:e.sub};});
  (Array.isArray(pv.u)?pv.u:[]).forEach(function(f){if(typeof f==='string'&&ID_RE.test(f))ui.uploaded[f]=1;});
  ui.restored=true;}
function endPreview(){try{sessionStorage.removeItem(PV_KEY);}catch(e){}ui.previewDraft=false;ui.previewData=null;setPvShab('');}

function weekdayList(S,P){return S.times.filter(function(e){return !e.hidden&&e.group==='weekday';}).map(function(e){var dd=(e.days||[]).indexOf(P.dow)>=0?P.iso:isoAdd(P.iso,1);return {e:e,time:entryTime(e,dd,S.shul)};}).sort(function(a,b){return minsOf(a.time)-minsOf(b.time);});}
function shabbatList(S,wk){return S.times.filter(function(e){return !e.hidden&&e.group==='shabbat';}).map(function(e){var d=(e.days||[]).indexOf(5)>=0&&(e.days||[]).indexOf(6)<0?wk.fri:wk.sat;var dw=(e.days||[]).indexOf(5)>=0&&(e.days||[]).indexOf(6)<0?5:6;return {e:e,dw:dw,time:entryTime(e,d,S.shul)};}).sort(function(a,b){return a.dw-b.dw||minsOf(a.time)-minsOf(b.time);});}
function shiurList(S){var today=jp().iso;return shiurimOn(S).map(function(e){var d=(e.days||[])[0];var iso=d==null?today:isoAdd(today,((d-isoDow(today))+7)%7);return {e:e,time:entryTime(e,iso,S.shul)};}).sort(function(a,b){return minsOf(a.time)-minsOf(b.time);});}
function urgentText(S,iso,lg){var u=S.urgent;if(!u||!u.on)return '';if(u.until&&iso>u.until)return '';return pick(u,'text',lg);}
/* ---------- minutes & documents (Hebrew original + English translation) ---------- */
function docsFor(S){return (S.docs||[]).filter(function(d){return !d.hidden&&(d.bodyHe||d.bodyEn||d.titleHe||d.titleEn);}).sort(function(a,b){return (b.date||'')<(a.date||'')?-1:1;});}
function fmtDate(iso){if(!iso)return '';var a=iso.split('-');return (+a[2])+'/'+(+a[1])+'/'+a[0];}
function docLink(u){u=String(u||'').trim();return /^https?:\/\//i.test(u)?u:(/^docs\/[\w.\-]+$/.test(u)?BASE+u:'');}
function docHtml(txt){
  var out='',para=[];
  var inline=function(x){return esc(x).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');};
  var flush=function(){if(para.length){out+='<p>'+para.join('<br>')+'</p>';para=[];}};
  String(txt||'').replace(/\r/g,'').split('\n').forEach(function(line){
    var l=line.trim();
    if(!l){flush();return;}
    if(/^##\s+/.test(l)){flush();out+='<h4>'+inline(l.replace(/^##\s+/,''))+'</h4>';return;}
    para.push(inline(l));
  });
  flush();return out;
}
function copyRow(txt){return '<div class="copyrow"><code>'+esc(txt)+'</code><button class="btn sm" data-act="copy" data-text="'+esc(txt)+'">'+esc(t('copy'))+'</button></div>';}
/* ---------- TV display ---------- */
function TL(S,k,vars){var m=S.display.lang;return m==='both'?both(k,vars):esc(t(k,vars,m==='en'?'en':'he'));}
function TP(S,o,b){var m=S.display.lang;if(m==='both'){var h=pick(o,b,'he'),e=o[b+'En'];return esc(h)+(e&&e!==h?'<span class="en">'+esc(e)+'</span>':'');}return esc(pick(o,b,m==='en'?'en':'he'));}
function tvLang(S){return S.display.lang==='en'?'en':'he';}
function clockOk(){return new Date().getFullYear()>=2026;}
var TSCALE={large:1.15,xl:1.3};
function slidesFor(S){
  var P=jp(),iso=P.iso,lg=tvLang(S),out=[],secs=Math.max(5,+S.display.slideSecs||12);
  S.notices.filter(function(n){return noticeOn(n,iso,P.dow,'screen');}).forEach(function(n){
    var ia=imgAttr(n.image),title=TP(S,n,'title'),body=TP(S,n,'body'),s=Math.max(5,+n.secs||secs);
    if(ia&&!title&&!body)out.push({cls:'img',html:'<img '+ia+' alt="">',secs:s,img:n.image});
    else if(ia)out.push({cls:'split',html:'<img '+ia+' alt=""><div class="fitcol">'+(title?'<h2>'+title+'</h2>':'')+(body?'<div class="body">'+body+'</div>':'')+'</div>',secs:s,img:n.image});
    else out.push({cls:'',html:'<div class="kick">'+TL(S,'notices')+'</div>'+(title?'<h2>'+title+'</h2>':'')+(body?'<div class="body">'+body+'</div>':''),secs:s});
  });
  var dow=P.dow;
  if(dow===4||dow===5||dow===6){
    var wk=weekInfo(iso,S.shul),rows='';
    if(wk.candles)rows+='<div><span>'+TL(S,'candles')+'</span><b class="tn">'+hm(wk.candles)+'</b></div>';
    S.times.filter(function(e){return !e.hidden&&e.group==='shabbat';}).map(function(e){var f=(e.days||[]).indexOf(5)>=0&&(e.days||[]).indexOf(6)<0;return {e:e,f:f,time:entryTime(e,f?wk.fri:wk.sat,S.shul)};}).sort(function(a,b){return (a.f?0:1)-(b.f?0:1)||minsOf(a.time)-minsOf(b.time);}).forEach(function(x){rows+='<div><span>'+TP(S,x.e,'name')+'</span><b class="tn">'+esc(x.time)+'</b></div>';});
    if(wk.havdalah)rows+='<div><span>'+TL(S,'havdalah')+'</span><b class="tn">'+hm(wk.havdalah)+'</b></div>';
    out.push({cls:'',html:'<div class="kick">'+TL(S,'shabbat')+'</div><h2>'+esc(parshaText(wk,lg))+'</h2><div class="big-rows">'+rows+'</div>',secs:secs});
  }
  var sp=sponsorsFor(S,iso);
  if(sp.length)out.push({cls:'',html:'<div class="kick">'+TL(S,'sponsors')+'</div><div class="sp">'+sp.map(function(s){var by=TP(S,s,'by'),fr=TP(S,s,'for');return '<div><span>'+TL(S,'sp_'+(s.type||'general'))+'</span>'+(by?TL(S,'sp_by')+' '+by:'')+(fr?(by?' — ':'')+fr:'')+'</div>';}).join('')+'</div>',secs:secs});
  var rf=refuahFor(S,iso);
  if(rf.length)out.push({cls:'',html:'<h2>'+TL(S,'refuah')+'</h2><div class="names">'+rf.map(function(r){return '<span>'+esc(r.name)+'</span>';}).join('')+'</div>',secs:secs});
  var d=S.donate,bit=safeUrl(d.bitLink),pb=safeUrl(d.payboxLink),ot=safeUrl(d.otherLink),bank=pick(d,'bank'),tz=safeUrl(d.tzLink);
  if(S.display.showDonate&&(bit||pb||ot||d.bitPhone||d.payboxPhone||bank||tz)){
    var figs='',lines='';
    if(bit)figs+='<figure><div class="qr">'+qrSvg(bit)+'</div>'+TL(S,'bit')+'</figure>';
    if(pb)figs+='<figure><div class="qr">'+qrSvg(pb)+'</div>'+TL(S,'paybox')+'</figure>';
    if(ot)figs+='<figure><div class="qr">'+qrSvg(ot)+'</div>'+(TP(S,d,'otherLabel')||TL(S,'donate'))+'</figure>';
    if(d.bitPhone)lines+='<div><span>'+TL(S,'bit')+'</span><b class="tn"><bdi dir="ltr">'+esc(d.bitPhone)+'</bdi></b></div>';
    if(d.payboxPhone)lines+='<div><span>'+TL(S,'paybox')+'</span><b class="tn"><bdi dir="ltr">'+esc(d.payboxPhone)+'</bdi></b></div>';
    if(bank)lines+='<div><span>'+TL(S,'bank')+'</span><b>'+TP(S,d,'bank')+'</b></div>';
    out.push({cls:'',html:'<div class="kick">'+TL(S,'scan')+'</div><h2>'+TL(S,'donate')+'</h2><div class="body">'+(pick(d,'lead')?TP(S,d,'lead'):TL(S,'donate_lead'))+'</div><div class="payrow">'+(figs?'<div class="pays">'+figs+'</div>':'')+(lines?'<div class="paylines">'+lines+'</div>':'')+'</div>'+(tz?'<div class="paysmall"><div class="qr">'+qrSvg(tz)+'</div><div>'+(pick(d,'tzTitle')?'<b>'+TP(S,d,'tzTitle')+'</b>':'')+(pick(d,'tzText')?'<span>'+TP(S,d,'tzText')+'</span>':'')+'</div></div>':''),secs:secs});
  }
  if(!out.length)out.push({cls:'welcome',html:'<div>'+SPRIG.replace('<svg','<svg style="width:12vmin;height:12vmin;color:var(--tv-sage)"')+'</div><h2>'+TL(S,'welcome')+'</h2><p>וְכֹל שִׂיחַ הַשָּׂדֶה טֶרֶם יִהְיֶה בָאָרֶץ</p>',secs:secs});
  return out;
}
var fsIdle=null;
function armFs(){var b=document.querySelector('.tv-fs');if(!b)return;b.classList.remove('idle');clearTimeout(fsIdle);fsIdle=setTimeout(function(){var x=document.querySelector('.tv-fs');if(x)x.classList.add('idle');},8000);}
document.addEventListener('pointermove',function(){if(route()==='display')armFs();});
var IMGC={};
function preload(src){if(!src)return null;var im=IMGC[src];if(!im){im=new Image();im.src=src;IMGC[src]=im;}return im;}
var wakeLock=null;
function keepAwake(){try{if(navigator.wakeLock&&!wakeLock)navigator.wakeLock.request('screen').then(function(w){wakeLock=w;w.addEventListener('release',function(){wakeLock=null;});}).catch(function(){});}catch(e){}}

/* ---------- board manager ---------- */
var TAB_GROUPS=[['',['overview','pending']],['grp_times',['times','shiurim']],['grp_board',['notices','sponsors','urgent']],['grp_comm',['community','memorial']],['grp_shul',['docs','donate','shul','screen']],['grp_team',['users']]];
/* Each section has its own address (#manage/notices), so a link (the admins' how-to guide) can open it, and a refresh stays put. */
function hashTab(){var m=/^#manage\/([a-z]+)\/?$/.exec(location.hash||'');if(!m)return '';for(var i=0;i<TAB_GROUPS.length;i++)if(TAB_GROUPS[i][1].indexOf(m[1])>=0)return m[1];return '';}
function syncTabHash(){var want='#manage'+(ui.tab&&ui.tab!=='overview'?'/'+ui.tab:'');if(location.hash!==want){try{history.replaceState(history.state,'',want);}catch(e){}}}
var LISTS=['times','notices','sponsors','mazal','refuah','yahrzeit','docs','simchas','memorial','birthdays'],SECTS=['donate','urgent','shul','display','kiddush'];
function changes(B,D){B=B||base;D=D||draft;var out=[];
  LISTS.forEach(function(k){var a={},b={},n=0;B[k].forEach(function(x){a[x.id]=canon(x);});D[k].forEach(function(x){b[x.id]=canon(x);});Object.keys(b).forEach(function(id){if(a[id]!==b[id])n++;});Object.keys(a).forEach(function(id){if(!(id in b))n++;});if(n)out.push([k,n]);});
  SECTS.forEach(function(k){var o=B[k],d=D[k],n=0;Object.keys(Object.assign({},o,d)).forEach(function(f){if(canon(o[f])!==canon(d[f]))n++;});if(n)out.push([k,n]);});
  return out;}
function changeCount(B,D){return changes(B,D).reduce(function(a,c){return a+c[1];},0);}
/* Three-way merge: another admin's save (theirs) plus this admin's unsaved edits (relative to base). */
function merge3(B,mine,theirs){
  var out=clone(theirs);
  LISTS.forEach(function(k){
    var b={};B[k].forEach(function(x){b[x.id]=canon(x);});
    var m={};mine[k].forEach(function(x){m[x.id]=1;});
    var list=out[k].filter(function(x){return !(x.id in b)||(x.id in m);});
    mine[k].forEach(function(x){var js=canon(x);if(js===b[x.id])return;var j=-1;for(var i=0;i<list.length;i++)if(list[i].id===x.id){j=i;break;}if(j>=0)list[j]=clone(x);else list.unshift(clone(x));});
    out[k]=list;
  });
  SECTS.forEach(function(k){Object.keys(Object.assign({},B[k],mine[k])).forEach(function(f){if(canon(mine[k][f])!==canon(B[k][f])){if(f in mine[k])out[k][f]=clone(mine[k][f]);else delete out[k][f];}});});
  return out;
}
function fmtWhen(d){if(!d)return '';try{return new Intl.DateTimeFormat(lang==='he'?'he-IL':'en-GB',{timeZone:TZ,day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'}).format(d);}catch(e){return '';}}
function metaPanel(){
  var m=FB.meta,lines='';
  if(!FB.hasDoc)return '<div class="banner"><span>'+esc(t('not_in_db'))+'</span></div>';
  if(m.by)lines+='<p class="muted small">'+esc(t('last_saved',{who:whoIs(m.by),when:fmtWhen(m.at)}))+'</p>';
  if(FB.log.length)lines+='<div class="panel"><h3>'+esc(t('recent'))+'</h3><ul class="list">'+FB.log.map(function(l){return '<li><span class="k">'+esc(l.by||'')+' · '+esc(fmtWhen(l.at))+'</span>'+esc(t('log_line',{n:l.count||0,what:(l.sections||[]).map(function(x){return t('tab_'+(x==='mazal'||x==='refuah'||x==='yahrzeit'||x==='simchas'||x==='birthdays'?'community':x==='display'?'screen':x==='kiddush'?'sponsors':x))}).filter(function(v,i,a){return a.indexOf(v)===i;}).join(', ')}))+'</li>';}).join('')+'</ul></div>';
  return lines;
}
function mgHeader(){
  var S=state,on=!!(FB.role&&FB.user),sun='';
  try{var di=dayInfo(jp().iso,S.shul),z=di&&di.zm,now=Date.now();if(z&&z.netz&&z.shkia&&now>z.netz&&now<z.shkia){var f=(now-z.netz)/(z.shkia-z.netz);sun='<i class="sun" style="inset-inline-start:'+(6+f*88).toFixed(1)+'%"></i>';}}catch(e){}
  return '<header class="mgh"><div class="mgh-in"><button class="mgh-brand" data-act="nav" data-to="" aria-label="'+esc(t('site_view'))+'"><b>'+esc(pick(S.shul,'name'))+'</b><span>'+esc(t('mg_brand'))+'</span></button>'+
    (on?'<button class="mgh-sec" data-act="mgnav" aria-expanded="'+(!!ui.navOpen)+'" aria-controls="mg-nav"><span>'+esc(t('tab_'+ui.tab))+'</span><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4.5 6 8.5 10 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>':'')+
    (on?'<span class="mgh-me" title="'+esc(t('signed_in_as',{email:FB.email}))+'" aria-label="'+esc(t('signed_in_as',{email:FB.email}))+'">'+esc((FB.email||'?').charAt(0).toUpperCase())+'</span>':'')+'<div class="mgh-tools"><div class="lang" role="group" aria-label="language"><button data-act="lang" data-lang="he" aria-pressed="'+(lang==='he')+'">עברית</button><button data-act="lang" data-lang="en" aria-pressed="'+(lang==='en')+'">English</button></div><button class="mgh-link" data-act="nav" data-to="">'+esc(t('site_view'))+'</button></div></div>'+
    '<div class="th-line" aria-hidden="true">'+sun+'</div></header>';
}
function mgNav(){
  var pend=FB.pending.length,urg=draft.urgent&&draft.urgent.on;
  var btn=function(k){if(k==='users'&&!FB.role)return '';return '<button data-act="tab" data-tab="'+k+'" aria-current="'+(ui.tab===k)+'"><span>'+esc(t('tab_'+k))+'</span>'+(k==='pending'?'<span class="count'+(pend?' hot':'')+'">'+pend+'</span>':(k==='urgent'&&urg?'<span class="dot" title="'+esc(t('ov_urgent_on'))+'"></span>':''))+'</button>';};
  return '<nav class="mg-tabs'+(ui.navOpen?' open':'')+'" id="mg-nav" aria-label="'+esc(t('mg_sections'))+'">'+TAB_GROUPS.map(function(g){return '<div class="mg-grp">'+(g[0]?'<span class="mg-gh">'+esc(t(g[0]))+'</span>':'')+g[1].map(btn).join('')+'</div>';}).join('')+
    '<div class="whoami"><span title="'+esc(FB.email)+'">'+esc(t('signed_in_as',{email:FB.email}))+'</span><button class="linkbtn" data-act="signout">'+esc(t('signout'))+'</button><p class="rc-note">'+rcNote()+'</p><p class="mg-ver">'+esc(t('version',{v:VERSION}))+'</p></div></nav>';
}
function renderManage(){
  var body;
  if(!FB.app)body='<div class="panel gate"><h3>'+esc(t('signin_title'))+'</h3><p>'+esc(t('no_fb'))+'</p></div>';
  else if(!FB.checked)body='<p class="empty" style="padding:40px 0">'+esc(t('checking'))+'</p>';
  else if(!FB.user)body='<div class="panel gate"><h3>'+esc(t('signin_title'))+'</h3><p>'+esc(t('signin_body'))+'</p><button class="btn primary gbtn" data-act="signin">'+GLOGO+esc(t('signin_btn'))+'</button><p class="rc-note">'+rcNote()+'</p></div>';
  else if(!FB.role)body='<div class="panel gate"><h3>'+esc(t('not_admin_title'))+'</h3><p>'+esc(t('not_admin_body',{email:FB.email}))+'</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary" data-act="switch">'+esc(t('other_account'))+'</button><button class="btn" data-act="signout">'+esc(t('signout'))+'</button></div></div>';
  else body='<div class="mg'+(ui.navOpen?' nav-open':'')+'">'+mgNav()+'<section class="mg-body" id="mg-body">'+tabBody()+'</section></div>'+saveBar();
  return mgHeader()+'<div class="wrap">'+body+'</div><div class="toast" aria-live="polite"><div id="toast" hidden></div></div>';
}
function saveBar(){
  var n=changeCount(),dirty=n>0||!FB.hasDoc;
  return '<div class="savebar'+(dirty?' dirty':'')+'" id="savebar" data-sig="'+esc(sbSig(n,dirty))+'"><div class="wrap"><span class="sb-state" role="status">'+esc(n?(n===1?t('pub_dirty1'):t('pub_dirty',{n:n})):t('pub_none'))+'</span><span class="sb-acts">'+
    (n?'<button class="btn sm ghost" data-act="discard">'+esc(t('discard'))+'</button>':'')+'<button class="btn sm ghost" data-act="preview" title="'+esc(t('preview_edits'))+'">'+esc(t('preview_short'))+'</button>'+
    '<button class="btn publish" data-act="publish" '+((!dirty||ui.publishing)?'disabled':'')+'>'+esc(ui.publishing?t('publishing'):t('publish'))+'</button></span></div></div>';
}
function sbSig(n,dirty){return [n,dirty?1:0,ui.publishing?1:0,okLang(lang)].join('-');}
/* Only redraw the bar when what it says changes: redrawing it on every keystroke or blur would swallow a click on its buttons. */
function updateBar(){var b=document.getElementById('savebar');if(!b)return;var n=changeCount();if(b.dataset.sig===sbSig(n,n>0||!FB.hasDoc))return;b.outerHTML=saveBar();}
/* The next Shabbatot (v5.1, owner 1 Dec): each with its sponsors (Edit opens the sponsor below), "Sponsor this Shabbat" (a new sponsor
   already set to that Shabbat), and Automatic / Show / Don't show for the website's Kiddush invitation. */
function kiddushPanel(D){var sat=weekInfo(jp().iso,D.shul).sat,rows='';
  for(var i=0;i<8;i++){var d=isoAdd(sat,7*i),wk=weekInfo(d,D.shul),pt=parshaText(wk),v=(D.kiddush||{})[d]||'',mev=isMevarchim(d,D.shul),fid='f-kiddush-'+d,
    sps=D.sponsors.filter(function(s){return overlaps(s,isoAdd(d,-1),d);}),
    spon=sps.some(function(s){return !s.hidden&&s.type==='kiddush';});
    rows+='<div class="kd-row"><div class="kd-top"><span class="kd-d"><b>'+esc(pt||t('shabbat'))+'</b><small>'+esc(fmtShort(d))+(mev?' · '+esc(t('kd_mev')):'')+'</small></span>'+
      '<label class="kd-inv" for="'+fid+'"><span>'+esc(t('kd_inv'))+'</span><select id="'+fid+'" data-col="kiddush" data-id="" data-k="'+d+'"><option value=""'+(v===''?' selected':'')+'>'+esc(t(spon?'kd_auto_spon':(mev?'kd_auto_yes':'kd_auto_no')))+'</option><option value="yes"'+(v==='yes'?' selected':'')+'>'+esc(t('kd_yes'))+'</option><option value="no"'+(v==='no'?' selected':'')+'>'+esc(t('kd_no'))+'</option></select></label></div>'+
      (sps.length?'<ul class="kd-sp">'+sps.map(function(x){var by=pick(x,'by'),fr=pick(x,'for');return '<li'+(x.hidden?' class="off"':'')+'><span class="k">'+esc(t('sp_'+(x.type||'general')))+'</span><span class="kd-who">'+(by?'<b>'+esc(by)+'</b>':'')+(fr?'<span>'+esc(fr)+'</span>':'')+(x.hidden?'<em>'+esc(t('st_hidden'))+'</em>':'')+(!by&&!fr?'<span>—</span>':'')+'</span><button type="button" class="btn sm" data-act="spedit" data-id="'+esc(x.id)+'">'+esc(t('kd_edit'))+'</button></li>';}).join('')+'</ul>':'')+
      '<button type="button" class="btn sm kd-add" data-act="spadd" data-d="'+d+'">+ '+esc(t('kd_add'))+'</button></div>';}
  return '<div class="panel kd"><h3>'+esc(t('kd_title'))+'</h3><p class="muted small">'+esc(t('kd_hint'))+'</p><div class="kd-list">'+rows+'</div></div>';}
function mgTitle(k,lead){return '<div class="mg-title"><div><h2>'+esc(t('tab_'+k))+'</h2>'+(lead?'<p>'+esc(lead)+'</p>':'')+'</div></div>';}
function tabBody(){
  var D=draft,iso=jp().iso;
  switch(ui.tab){
    case 'overview':return overview();
    case 'times':return mgTitle('times',t('times_note'))+listEditor('times',D.times.filter(function(e){return e.group!=='shiur';}),TIME_F,sumTime,'add_time');
    case 'shiurim':return mgTitle('shiurim',t('shiurim_hint'))+listEditor('times',D.times.filter(function(e){return e.group==='shiur';}),TIME_F,sumTime,'add_shiur','shiur');
    case 'notices':return mgTitle('notices',t('img_hint'))+listEditor('notices',D.notices,NOTICE_F,sumNotice,'add_notice');
    case 'sponsors':return mgTitle('sponsors')+kiddushPanel(D)+listEditor('sponsors',D.sponsors,SPONSOR_F,sumSponsor,'add_sponsor');
    case 'community':return mgTitle('community')+'<div class="subhead">'+esc(t('sub_mazal'))+'</div><p class="muted small">'+esc(t('mazal_hint'))+'</p>'+listEditor('mazal',D.mazal,MAZAL_F,sumMazal,'add_mazal')+'<div class="subhead">'+esc(t('sub_yahrzeit'))+'</div><p class="muted small">'+esc(t('yahrzeit_hint'))+'</p>'+listEditor('yahrzeit',D.yahrzeit,YZ_F,sumYz,'add_yahrzeit')+'<div class="subhead">'+esc(t('sub_birthdays'))+'</div><p class="muted small">'+esc(t('birthdays_hint'))+'</p>'+listEditor('birthdays',D.birthdays,BDAY_F,sumBday,'add_birthday')+'<div class="subhead">'+esc(t('sub_refuah'))+'</div>'+listEditor('refuah',D.refuah,REFUAH_F,sumRefuah,'add_refuah')+'<div class="subhead">'+esc(t('sub_simchas'))+'</div><p class="muted small">'+esc(t('simchas_hint'))+'</p>'+listEditor('simchas',D.simchas,SIMCHA_F,sumSimcha,'add_simcha');
    case 'pending':return pendingTab();
    case 'memorial':return mgTitle('memorial',t('memorial_hint'))+listEditor('memorial',D.memorial,MEM_F,sumMem,'add_memorial');
    case 'donate':return mgTitle('donate',t('donate_hint'))+'<div class="panel"><div class="ed-body" style="padding:0">'+fields('donate','',D.donate,DONATE_F)+'</div></div>';
    case 'urgent':return mgTitle('urgent',t('urgent_hint'))+'<div class="panel"><div class="ed-body" style="padding:0">'+fields('urgent','',D.urgent,URGENT_F)+'</div></div>';
    case 'shul':return mgTitle('shul',t('shul_hint'))+'<div class="panel"><div class="ed-body" style="padding:0">'+fields('shul','',D.shul,SHUL_F)+'</div></div>';
    case 'docs':return mgTitle('docs',t('docs_hint'))+listEditor('docs',D.docs,DOC_F,sumDoc,'add_doc');
    case 'users':return usersTab();
    case 'screen':return mgTitle('screen',t('screen_hint'))+(siteUrl(D)?'<div class="panel"><h3>'+esc(t('screen_addr'))+'</h3>'+copyRow(screenUrl(D))+'<p class="muted small" style="margin-top:8px">'+esc(t('screen_addr_d'))+'</p></div>':'')+'<div class="panel"><div class="ed-body" style="padding:0">'+fields('display','',D.display,SCREEN_F)+'</div></div><div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn" href="'+esc(BASE+'#display')+'" target="_blank" rel="noopener">'+esc(t('open_screen'))+'</a><button class="btn" data-act="preview">'+esc(t('preview_edits'))+'</button><button class="btn" data-act="preview" data-sh="sat" title="'+esc(t('pv_shab_hint'))+'">'+esc(t('pv_shab'))+'</button></div>';
  }
  return '';
}
function overview(){
  var D=normalize(clone(draft)),P=jp(),iso=P.iso,slides=slidesFor(D).length;
  var act=D.notices.filter(function(n){return noticeOn(n,iso,P.dow,'screen')||noticeOn(n,iso,P.dow,'web');}).length;
  var wkEnd=isoAdd(iso,6),exp=0;['notices','sponsors','mazal'].forEach(function(k){D[k].forEach(function(x){var e=k==='mazal'?mazalEnd(x):x.end;if(e&&e>=iso&&e<=wkEnd)exp++;});});
  var url=siteUrl(D);
  var attn=[];
  if(FB.pending.length)attn.push(['hot',t('ov_pending')+': '+FB.pending.length,'pending']);
  if(D.urgent.on&&!(D.urgent.until&&iso>D.urgent.until))attn.push(['warn',t('ov_urgent_on'),'urgent']);
  if(exp)attn.push(['',t('ov_expiring')+': '+exp,'notices']);
  var scrOff=(FB.screens||[]).filter(function(x){var a=x.at&&x.at.getTime();return x.name&&a&&Date.now()-a>30*60e3&&Date.now()-a<7*864e5;}).length;   /* named screens only: the shul's own */if(scrOff)attn.push(['warn',t('ov_scr_off')+(scrOff>1?': '+scrOff:''),'#scr']);
  var wkErr=(FB.errors||[]).filter(function(x){return x.at&&x.at.getTime()>=Date.now()-7*864e5;}).length;if(wkErr)attn.push(['warn',t('ov_errs')+': '+wkErr,'']);
  var attnHtml='<div class="panel attn"><h3>'+esc(t('ov_attn'))+'</h3>'+(attn.length?'<ul class="attn-l">'+attn.map(function(a){return '<li class="'+a[0]+'"><span>'+esc(a[1])+'</span>'+(a[2]&&a[2].charAt(0)!=='#'?'<button class="btn sm" data-act="tab" data-tab="'+a[2]+'">'+esc(t('ov_go'))+'</button>':'<a class="btn sm" href="'+(a[2]&&a[2].charAt(0)==='#'?a[2]:'#errs')+'">'+esc(t('ov_go'))+'</a>')+'</li>';}).join('')+'</ul>':'<p class="muted">'+esc(t('ov_attn_none'))+'</p>')+'</div>';
  return mgTitle('overview',t('m_lead'))+attnHtml+
    '<div class="stat"><div><b class="tn">'+slides+'</b><span>'+esc(t('ov_slides_now'))+'</span></div><div><b class="tn">'+act+'</b><span>'+esc(t('ov_notices'))+'</span></div><div><b class="tn">'+exp+'</b><span>'+esc(t('ov_expiring'))+'</span></div></div>'+
    '<div class="panel"><h3>'+esc(t('ov_quick'))+'</h3><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" data-act="quick" data-col="notices">+ '+esc(t('add_notice'))+'</button><button class="btn" data-act="quick" data-col="sponsors">+ '+esc(t('add_sponsor'))+'</button><button class="btn" data-act="quick" data-col="mazal">+ '+esc(t('add_mazal'))+'</button><button class="btn" data-act="quick" data-col="simchas">+ '+esc(t('add_simcha'))+'</button><button class="btn" data-act="quick" data-col="times" data-group="shiur">+ '+esc(t('add_shiur'))+'</button><button class="btn" data-act="tab" data-tab="urgent">'+esc(t('tab_urgent'))+'</button><button class="btn" data-act="clean">'+esc(t('ov_clean'))+'</button><button class="btn" data-act="print">'+esc(t('pr_btn'))+'</button><button class="btn" data-act="wa" aria-expanded="'+(!!ui.waOpen)+'">'+esc(t('wa_btn'))+'</button></div></div>'+(ui.waOpen?waPanel(state):'')+scrPanel()+
    '<div class="panel"><h3>'+esc(t('ov_setup'))+'</h3><p style="margin-bottom:10px">'+esc(t('screen_hint'))+'</p>'+(url?copyRow(screenUrl(D)):'<p class="muted small">'+esc(t('ov_link_missing'))+'</p>')+'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><a class="btn" href="'+esc(BASE+'#display')+'" target="_blank" rel="noopener">'+esc(t('open_screen'))+'</a><button class="btn" data-act="preview">'+esc(t('preview_edits'))+'</button><button class="btn" data-act="preview" data-sh="sat" title="'+esc(t('pv_shab_hint'))+'">'+esc(t('pv_shab'))+'</button></div></div>'+errPanel()+metaPanel();
}
/* v5 (owner, 1 Dec): this week's message for the shul's WhatsApp, built from what the website shows (nothing else), in Hebrew or English.
   WhatsApp shows *words* in bold. Copy it, or open WhatsApp with it ready to send. */
/* "שבת וישב, שבת חנוכה" / "Shabbat Vayeshev, Shabbat Chanukah": the Shabbat by its parsha, then its special days (Chanukah by name, not Saturday night's candle count). The mail script's Thursday summary uses the same rule. */
function shabbatName(dS,lg){if(!dS)return '';var loc=locale(lg),name='';
  if(dS.parsha)name=lg==='he'?'שבת '+dS.parsha.render(loc).replace(/^פרשת\s+/,''):'Shabbat '+dS.parsha.render(loc).replace(/^Parashat\s+/,'');
  var hol=prHol(dS).map(function(e){return /^Chanukah/.test(e.getDesc())?(lg==='he'?'שבת חנוכה':'Shabbat Chanukah'):e.render(loc);}).filter(function(h,i,a2){return !/^(Shabbat|שבת)$/.test(h)&&a2.indexOf(h)===i;});
  if(!name)name=hol.shift()||(lg==='he'?'שבת':'Shabbat');return [name].concat(hol).join(', ');}
function waHd(hd,lg){if(!hd)return '';try{if(lg!=='he')return hd.getDate()+' '+hd.getMonthName();var p=hd.renderGematriya(true).split(' ');return p[0]+' ב'+p.slice(1,-1).join(' ');}catch(e){return '';}}
function waText(S,lg){
  lg=lg==='en'?'en':'he';var T2=function(k,v){return t(k,v,lg);},iso=jp().iso,wk=weekInfo(iso,S.shul),dS=dayInfo(wk.sat,S.shul),L=[],flat=function(x){return String(x||'').replace(/\s+/g,' ').trim();};
  var dayName=function(i){var d=isoDow(i);return lg==='en'&&d===6?'Shabbat':DOW_LONG[lg][d];};   /* "Shabbat", as in the Thursday summary */
  L.push('*'+flat(pick(S.shul,'name',lg))+' · '+shabbatName(dS,lg)+'*');
  if(wk.candles)L.push(T2('candles')+': '+dayName(wk.fri)+' '+hm(wk.candles));
  if(wk.havdalah)L.push(T2('havdalah')+': '+hm(wk.havdalah));
  var pr=shabbatList(S,wk).filter(function(x){return x.time;}).sort(function(a,b){return a.dw-b.dw||minsOf(a.time)-minsOf(b.time);});
  if(pr.length){L.push('');L.push('*'+T2('wa_prayers')+'*');pr.forEach(function(x){L.push(flat(pick(x.e,'name',lg))+': '+x.time);});}
  var comm=[];
  mazalFor(S,iso).forEach(function(m){comm.push(flat(pick(m,'text',lg)));});
  simchasFor(S,iso,7).forEach(function(x){comm.push(flat(pick(x,'title',lg))+' ('+dayName(x.date)+' '+fmtShort(x.date)+')');});
  yahrzeitsFor(S,iso).forEach(function(x){var rel=flat(pick(x.y,'rel',lg));comm.push(T2('wa_yz')+': '+flat(pick(x.y,'name',lg))+(rel?', '+rel:'')+' ('+waHd(x.hd,lg)+', '+dayName(x.iso)+')');});
  birthdaysFor(S,iso,7).forEach(function(x){comm.push(T2('wa_bd')+': '+flat(x.b.name)+' ('+waHd(x.hd,lg)+')');});
  var rf=refuahFor(S,iso).map(function(r){return flat(r.name);}).filter(Boolean);if(rf.length)comm.push(T2('wa_refuah')+': '+rf.join(', '));
  if(comm.length){L.push('');L.push('*'+T2('wa_comm')+'*');comm.forEach(function(x){L.push(x);});}
  var no=S.notices.filter(function(n){return noticeOn(n,iso,isoDow(iso),'web')&&pick(n,'title',lg);}).map(function(n){return flat(pick(n,'title',lg));});
  var sp=sponsorsFor(S,iso).map(function(x){return flat(t('sp_'+(x.type||'general'),null,lg)+(pick(x,'by',lg)?': '+pick(x,'by',lg):'')+(pick(x,'for',lg)?', '+pick(x,'for',lg):''));});
  if(no.length||sp.length){L.push('');L.push('*'+T2('wa_notices')+'*');sp.concat(no).forEach(function(x){L.push(x);});}
  var url=siteUrl(S);if(url){L.push('');L.push(T2('wa_more')+': '+url);}
  return L.join('\n');
}
function waPanel(S){var lg=ui.waLang||(lang==='en'?'en':'he'),txt=waText(S,lg);
  return '<div class="panel wl" id="wa"><div class="wl-h"><h3>'+esc(t('wa_title'))+'</h3><div class="lang" role="group" aria-label="'+esc(t('f_dlang'))+'"><button type="button" data-act="walang" data-lg="he" aria-pressed="'+(lg==='he')+'">עברית</button><button type="button" data-act="walang" data-lg="en" aria-pressed="'+(lg==='en')+'">English</button></div></div>'+
    '<p class="muted small">'+esc(t('wa_lead'))+'</p><pre class="wl-msg" dir="'+(lg==='he'?'rtl':'ltr')+'" lang="'+lg+'">'+esc(txt)+'</pre>'+
    '<div class="wl-a"><button class="btn primary" data-act="copy" data-text="'+esc(txt)+'">'+esc(t('copy'))+'</button><a class="btn" href="https://wa.me/?text='+esc(encodeURIComponent(txt))+'" target="_blank" rel="noopener">'+esc(t('wl_wa'))+'</a></div></div>';}
/* v5 (owner, 1 Dec): each screen reports in every 15 minutes (a random id kept on the device, and the version it runs); the overview shows when each was last seen */
var SCR_KEY='shul-screen-id';
function screenId(){var id='';try{id=localStorage.getItem(SCR_KEY)||'';if(!/^[A-Za-z0-9]{20}$/.test(id)){id=FB.db.collection('screens').doc().id;localStorage.setItem(SCR_KEY,id);if(localStorage.getItem(SCR_KEY)!==id)id='';}}catch(e){id='';}return id;}
function screenPing(){var id=screenId();if(!id)return;var ts=firebase.firestore.FieldValue.serverTimestamp(),b=FB.db.batch(),OK=SCR_KEY+'-ok',known=false;
  try{known=localStorage.getItem(OK)===id;}catch(e){}
  var st={last:ts,id:id};if(!known)st.lastNew=ts;   /* a screen's first check-in also moves the new-screen stamp */
  b.set(FB.db.collection('screens').doc(id),{ver:VERSION,at:ts},{merge:true});b.set(FB.db.collection('meta').doc('scrthrottle'),st,{merge:true});
  b.commit().then(function(){try{localStorage.setItem(OK,id);}catch(e){}},function(){
    ui.scrAt=Date.now()-14*60e3;   /* busy or too soon: try again in a minute, */
    try{if(known)localStorage.removeItem(OK);else localStorage.setItem(OK,id);}catch(e){}   /* guessing the other way next time (the screen may have been removed, or be there already) */
  });}
function scrPanel(){var now=Date.now(),list=(FB.screens||[]).filter(function(x){return x.at&&now-x.at.getTime()<30*864e5;});
  return '<div class="panel" id="scr"><h3>'+esc(t('scr_title'))+'</h3><p class="muted small" style="margin-bottom:10px">'+esc(t('scr_lead'))+'</p>'+
    (list.length?'<ul class="scr-l">'+list.map(function(x){var m=Math.max(0,Math.round((now-x.at.getTime())/60e3)),on=m<=30;
      return '<li class="'+(on?'on':'off')+'"><span class="dot" aria-hidden="true"></span><input type="text" data-scrname="'+esc(x.id)+'" value="'+esc(x.name||'')+'" maxlength="40" placeholder="'+esc(t('scr_name_ph'))+'" aria-label="'+esc(t('scr_name'))+'">'+
        '<span class="small">'+esc(on?t('scr_on',{m:m}):t('scr_off',{w:fmtWhen(x.at)}))+' · '+esc(t('scr_ver',{v:x.ver||'?'}))+(x.ver&&x.ver!==VERSION?' ('+esc(t('scr_old'))+')':'')+'</span>'+
        '<button class="btn sm" data-act="scrdel" data-id="'+esc(x.id)+'" aria-label="'+esc(t('scr_del')+': '+(x.name||t('scr_name_ph')))+'">'+esc(t('scr_del'))+'</button></li>';}).join('')+'</ul>':'<p class="muted">'+esc(t('scr_none'))+'</p>')+'</div>';}
/* v4.5 (owner, 30 Nov): the problems the website, the screen and the admin page noted in the last 30 days (see logError) */
function errPanel(){
  var since=Date.now()-30*864e5,list=(FB.errors||[]).filter(function(x){return !x.at||x.at.getTime()>=since;});
  return '<div class="panel" id="errs"><h3>'+esc(t('er_title'))+'</h3><p class="muted small" style="margin-bottom:10px">'+esc(t('er_lead'))+'</p>'+
    (list.length?'<ul class="list">'+list.map(function(x){return '<li><span class="k">'+esc([fmtWhen(x.at),t('er_w_'+x.where),x.where==='tv'||x.where==='mail'?'':t('er_d_'+x.dev),x.ver].filter(Boolean).join(' · '))+'</span>'+esc(t('er_'+x.what))+(x.code?' <span class="muted">('+esc(x.code)+')</span>':'')+'</li>';}).join('')+'</ul>'+
      '<div class="ed-actions" style="justify-content:flex-start;margin-top:12px"><button class="btn sm" data-errclear="1">'+esc(t('er_clear'))+'</button></div>':'<p class="muted">'+esc(t('er_none'))+'</p>')+'</div>';
}

/* field schemas */
var DAYS_OPT=[0,1,2,3,4,5,6];
var TIME_F=[
  {k:'group',type:'select',opts:[['weekday','g_weekday'],['shabbat','g_shabbat'],['shiur','g_shiur']],re:1},
  {k:'days',type:'days'},
  {k:'nameHe',type:'text'},{k:'nameEn',type:'text'},
  {k:'mode',type:'select',opts:[['fixed','md_fixed'],['relative','md_rel']],re:1},
  {k:'time',type:'time',show:function(x){return x.mode!=='relative';}},
  {k:'base',type:'select',opts:['candles','sunset','sunrise','tzeit','havdalah','plag','minchaKetana','minchaGedola','chatzot','alot'].map(function(b){return [b,'b_'+b];}),show:function(x){return x.mode==='relative';}},
  {k:'offset',type:'number',show:function(x){return x.mode==='relative';}},
  {k:'round',type:'select',opts:[['none','r_none'],['down5','r_down5'],['up5','r_up5'],['near5','r_near5']],show:function(x){return x.mode==='relative';}},
  {k:'teacherHe',type:'text',show:function(x){return x.group==='shiur';}},{k:'teacherEn',type:'text',show:function(x){return x.group==='shiur';}},
  {k:'noteHe',type:'text'},{k:'noteEn',type:'text'},
  {k:'hidden',type:'check',full:1}
];
var NOTICE_F=[
  {k:'kind',type:'select',opts:[['standard','k_standard'],['ongoing','k_ongoing'],['timed','k_timed']],re:1,full:1},
  {k:'titleHe',type:'text'},{k:'titleEn',type:'text'},
  {k:'bodyHe',type:'textarea'},{k:'bodyEn',type:'textarea'},
  {k:'image',type:'image',full:1},
  {k:'start',l:'f_nstart',type:'date'},{k:'end',l:'f_nend',type:'date'},
  {k:'days',l:'f_ndays',type:'days',show:function(x){return x.kind==='ongoing';},full:1},
  {k:'web',type:'check'},{k:'screen',type:'check'},{k:'shabbat',type:'check'},{k:'secs',type:'number'},
  {k:'hidden',type:'check'}
];
var SPONSOR_F=[
  {k:'type',type:'select',opts:['kiddush','seudah','learning','tefillot','general'].map(function(x){return [x,'sp_'+x];}),full:1},
  {k:'byHe',type:'text'},{k:'byEn',type:'text'},{k:'forHe',type:'textarea'},{k:'forEn',type:'textarea'},   /* v5.1: room for a longer message */
  {k:'start',type:'date'},{k:'end',type:'date'},{k:'hidden',type:'check',full:1}
];
var DOC_F=[{k:'titleHe',type:'text'},{k:'titleEn',type:'text'},{k:'date',type:'date'},{k:'link',type:'text',full:1},{k:'bodyHe',type:'textarea',tall:1},{k:'bodyEn',type:'textarea',tall:1},{k:'hidden',type:'check',full:1}];
var MAZAL_F=[{k:'textHe',type:'textarea'},{k:'textEn',type:'textarea'},{k:'start',l:'f_mstart',type:'date'},{k:'end',l:'f_mend',type:'date'},{k:'hidden',type:'check',full:1}];
var SIMCHA_F=[{k:'date',type:'date'},{k:'titleHe',type:'text'},{k:'titleEn',type:'text'},{k:'detailsHe',type:'text'},{k:'detailsEn',type:'text'},{k:'hidden',type:'check',full:1}];
var REFUAH_F=[{k:'name',type:'text'},{k:'until',type:'date'},{k:'hidden',type:'check',full:1}];
var YZ_F=[{k:'nameHe',type:'text'},{k:'nameEn',type:'text'},{k:'hday',type:'number'},{k:'hmonth',type:'hmonth'},{k:'hyear',type:'number'},{k:'relHe',l:'f_relHe',type:'text'},{k:'relEn',l:'f_relEn',type:'text'},{k:'hidden',type:'check',full:1}];
var MEM_F=[{k:'nameHe',type:'text'},{k:'bb',l:'f_bb',type:'select',opts:[['ben','bb_ben'],['bat','bb_bat']],re:1},{k:'parentHe',l:'f_parentHe',type:'text'},{k:'nameEn',type:'text'},{k:'parentEn',l:'f_parentEn',type:'text'},{k:'hday',type:'number'},{k:'hmonth',type:'hmonth'},{k:'hyear',type:'number'},{k:'byHe',l:'f_dedByHe',type:'text'},{k:'byEn',l:'f_dedByEn',type:'text'},{k:'lineHe',l:'f_lineHe',type:'text'},{k:'lineEn',l:'f_lineEn',type:'text'},{k:'start',l:'f_memStart',type:'date'},{k:'end',l:'f_memEnd',type:'date'},{k:'hidden',type:'check',full:1}];
var BDAY_F=[{k:'name',type:'text'},{k:'hday',type:'number'},{k:'hmonth',type:'hmonth'},{k:'hidden',type:'check',full:1}];
var DONATE_F=[{k:'leadHe',type:'textarea'},{k:'leadEn',type:'textarea'},{k:'bitPhone',type:'tel'},{k:'bitLink',type:'url'},{k:'payboxPhone',type:'tel'},{k:'payboxLink',type:'url'},{k:'otherLink',type:'url'},{k:'otherLabelHe',type:'text'},{k:'otherLabelEn',type:'text'},{k:'bankHe',type:'textarea'},{k:'bankEn',type:'textarea'},{k:'noteHe',l:'f_dnoteHe',type:'text'},{k:'noteEn',l:'f_dnoteEn',type:'text'},{k:'tzTitleHe',type:'text'},{k:'tzTitleEn',type:'text'},{k:'tzTextHe',type:'text'},{k:'tzTextEn',type:'text'},{k:'tzLink',type:'url',full:1}];
var URGENT_F=[{k:'on',type:'check',full:1},{k:'textHe',type:'textarea'},{k:'textEn',type:'textarea'},{k:'until',type:'date'}];
var SHUL_F=[{k:'nameHe',l:'f_shulName',type:'text'},{k:'nameEn',type:'text'},{k:'taglineHe',type:'text'},{k:'taglineEn',type:'text'},{k:'addressHe',type:'text'},{k:'addressEn',type:'text'},{k:'directionsHe',type:'text'},{k:'directionsEn',type:'text'},{k:'aboutHe',type:'textarea'},{k:'aboutEn',type:'textarea'},{k:'rabbiHe',type:'text'},{k:'rabbiEn',type:'text'},{k:'gabbaiHe',type:'text'},{k:'gabbaiEn',type:'text'},{k:'nusachHe',type:'text'},{k:'nusachEn',type:'text'},{k:'phone',type:'tel'},{k:'email',type:'email'},{k:'whatsapp',type:'url'},{k:'facebook',type:'url'},{k:'twitter',type:'url'},{k:'siteUrl',type:'url',full:1},{k:'candleMins',type:'number'},{k:'chanukahShow',type:'check',re:1},{k:'chanukahMins',type:'number',show:function(x){return !!x.chanukahShow;}},{k:'havdalahMode',type:'select',opts:[['tzeit','hv_tzeit'],['mins','hv_mins']],re:1},{k:'havdalahMins',type:'number',show:function(x){return x.havdalahMode==='mins';}},{k:'defaultLang',type:'select',opts:[['he','dl_he'],['en','dl_en']]},{k:'lat',type:'number'},{k:'lng',type:'number'}];
var SCREEN_F=[{k:'lang',l:'f_dlang',type:'select',opts:[['he','dl_he'],['en','dl_en'],['both','dl_both']]},{k:'textSize',type:'select',opts:[['normal','ts_normal'],['large','ts_large'],['xl','ts_xl']]},{k:'slideSecs',type:'number'},{k:'stillSecs',type:'number'},{k:'shabbatMode',type:'select',opts:[['still','sm_still'],['normal','sm_normal']],full:1},{k:'showZmanim',type:'check',full:1},{k:'zmanim',type:'zm',full:1},{k:'showDonate',type:'check'},{k:'showQr',type:'check'},{k:'flyerFull',type:'check',full:1},{k:'slYz',type:'check'},{k:'slMem',type:'check'},{k:'slSp',type:'check'},{k:'slHal',type:'check'},{k:'slHol',type:'check',full:1},{k:'themes',type:'check',full:1}];

function fieldDir(k){return /He$/.test(k)?'rtl':(/En$/.test(k)||/(Link|Url|url|phone|Phone|email|whatsapp|facebook|twitter|lat|lng)$/.test(k)?'ltr':'auto');}
function fields(col,id,obj,F){
  return F.filter(function(f){return !f.show||f.show(obj);}).map(function(f){
    var k=f.k,lab=t(f.l||('f_'+k)),v=obj[k],a='data-col="'+col+'" data-id="'+esc(id)+'" data-k="'+k+'"',fid='f-'+col+'-'+esc(id||'x')+'-'+k,cls='f'+(f.full||f.type==='textarea'?' full':'');
    switch(f.type){
      case 'textarea':return '<label class="'+cls+'"><span>'+esc(lab)+'</span><textarea id="'+fid+'"'+(f.tall?' class="tall"':'')+' dir="'+fieldDir(k)+'" '+a+'>'+esc(v||'')+'</textarea></label>';
      case 'select':return '<label class="'+cls+'"><span>'+esc(lab)+'</span><select id="'+fid+'" '+a+(f.re?' data-re="1"':'')+'>'+f.opts.map(function(o){return '<option value="'+esc(o[0])+'"'+(String(v)===String(o[0])?' selected':'')+'>'+esc(t(o[1]))+'</option>';}).join('')+'</select></label>';
      case 'hmonth':return '<label class="'+cls+'"><span>'+esc(lab)+'</span><select id="'+fid+'" '+a+'><option value="">—</option>'+HMONTHS.map(function(m){return '<option value="'+m[0]+'"'+(String(v)===m[0]?' selected':'')+'>'+esc(lang==='he'?m[1]:m[2])+'</option>';}).join('')+'</select></label>';
      case 'check':return '<label class="'+cls+' toggle"><input type="checkbox" id="'+fid+'" '+a+(v?' checked':'')+(f.re?' data-re="1"':'')+'><span style="color:var(--ink);font-weight:500;font-size:.92rem">'+esc(lab)+'</span></label>';
      case 'days':return '<div class="'+cls+'"><span>'+esc(lab)+'</span><div class="checks">'+DAYS_OPT.map(function(d){return '<label><input type="checkbox" id="'+fid+'-'+d+'" '+a+' data-day="'+d+'"'+((v||[]).indexOf(d)>=0?' checked':'')+'>'+esc(DOW[lang][d])+'</label>';}).join('')+'</div></div>';
      case 'zm':return '<div class="'+cls+'"><span>'+esc(lab)+'</span><div class="checks">'+ZKEYS.map(function(z){return '<label><input type="checkbox" id="'+fid+'-'+z+'" '+a+' data-multi="'+z+'"'+((v||[]).indexOf(z)>=0?' checked':'')+'>'+esc(t('zm_'+z))+'</label>';}).join('')+'</div></div>';
      case 'image':var src=v?imgAttr(v):'';return '<div class="'+cls+'"><span>'+esc(lab)+'</span><div class="imgf">'+(src?'<img '+src+' alt="">':'')+'<label class="btn sm">'+esc(ui.busy[id]?t('uploading'):t('img_pick'))+'<input type="file" accept="image/*" id="'+fid+'" '+a+' hidden></label>'+(src?'<button class="btn sm danger" data-act="rmimg" data-col="'+col+'" data-id="'+esc(id)+'" data-k="'+k+'">'+esc(t('img_remove'))+'</button>':'')+'</div><span class="hint">'+esc(t('img_hint'))+'</span></div>';
      default:var ty=f.type==='number'?'number':f.type;return '<label class="'+cls+'"><span>'+esc(lab)+'</span><input type="'+ty+'" id="'+fid+'" dir="'+fieldDir(k)+'" '+a+' value="'+esc(v==null?'':v)+'"'+(f.type==='number'?' step="any"':'')+'></label>';
    }
  }).join('');
}
function listEditor(col,items,F,sum,addKey,group){
  var iso=jp().iso;
  return '<div><button class="btn primary" data-act="add" data-col="'+col+'"'+(group?' data-group="'+group+'"':'')+'>+ '+esc(t(addKey))+'</button></div>'+
    (items.length?items.map(function(it){return card(col,it,F,sum,iso);}).join(''):'<p class="empty">'+esc(t('empty_list'))+'</p>');
}
function card(col,it,F,sum,iso){
  var s=sum(it,iso);
  return '<details class="ed" data-col="'+col+'" data-id="'+esc(it.id)+'"'+(ui.open[it.id]?' open':'')+'><summary id="sum-'+esc(it.id)+'">'+summaryHtml(s)+'</summary><div class="ed-body" id="body-'+esc(it.id)+'">'+cardBody(col,it,F)+'</div></details>';
}
function cardBody(col,it,F){return (col==='yahrzeit'?contactLine(it.id):'')+fields(col,it.id,it,F)+'<div class="ed-actions"><button class="btn sm" data-act="dup" data-col="'+col+'" data-id="'+esc(it.id)+'">'+esc(t('duplicate'))+'</button><button class="btn sm danger" data-act="del" data-col="'+col+'" data-id="'+esc(it.id)+'">'+esc(t('del'))+'</button></div>';}
function summaryHtml(s){var st=s.st;return '<span class="s-main"><b>'+esc(s.title||'—')+'</b><span>'+esc(s.sub||'')+'</span></span><span class="s-side">'+(st?'<span class="pill '+st[0]+'">'+esc(t(st[1],st[2]))+'</span>':'')+'</span>';}
function sumTime(x){var iso=jp().iso;return {title:pick(x,'name'),sub:t('g_'+(x.group||'weekday'))+' · '+daysLabel(x.days)+' · '+(x.mode==='relative'?ruleText(x):(x.time||'')),st:x.hidden?['off','st_hidden']:null};}
function sumNotice(x,iso){return {title:pick(x,'title')||(x.image?t('f_image'):''),sub:t('k_'+(x.kind||'standard'))+(x.end?' · '+t('until',{d:fmtShort(x.end)}):''),st:status(x,iso,x.kind)};}
function sumSponsor(x,iso){return {title:t('sp_'+(x.type||'general'))+(pick(x,'by')?' — '+pick(x,'by'):''),sub:pick(x,'for')+(x.start?' · '+fmtShort(x.start):''),st:status(x,iso)};}
function sumMazal(x,iso){var e=mazalEnd(x);return {title:pick(x,'text'),sub:x.start?fmtShort(x.start)+(e?'–'+fmtShort(e):''):'',st:status({hidden:x.hidden,start:x.start,end:e},iso)};}
function sumDoc(x){return {title:pick(x,'title'),sub:x.date?fmtDate(x.date):'',st:x.hidden?['off','st_hidden']:null};}
function sumSimcha(x,iso){return {title:pick(x,'title'),sub:(x.date?fmtDate(x.date):'')+(pick(x,'details')?' · '+pick(x,'details'):''),st:status({hidden:x.hidden,end:x.date},iso)};}
function sumRefuah(x,iso){return {title:x.name,sub:x.until?t('until',{d:fmtShort(x.until)}):'',st:status({hidden:x.hidden,until:x.until},iso)};}
/* v4.5 (owner, 30 Nov): each yahrzeit and birthday card says when it is next shown (the seven days up to and including its date) and whether it is showing now. */
/* The board's date: after sunset it already counts as tomorrow, as on the TV and the website (worked out once a minute). */
var BIso={k:'',v:''};
function boardIso(){var P=jp(),k=P.iso+Math.floor(Date.now()/60000);if(BIso.k!==k){var di=dayInfo(P.iso,draft.shul),sh=di&&di.zm&&di.zm.shkia;BIso={k:k,v:sh&&Date.now()>=sh.getTime()?isoAdd(P.iso,1):P.iso};}return BIso.v;}
/* A date more than ten months off carries its year, so "13/12" a year away isn't read as next month. */
function showWin(d,iso){if(!d)return null;var s=isoAdd(d,-6),far=s>isoAdd(iso,300),y=function(x){return fmtShort(x)+(far?'/'+x.slice(0,4):'');};return {txt:fmtShort(s)+'–'+y(d),st:iso>=s?['','st_on']:['warn','st_soon',{d:y(s)}]};}
function sumYz(x){var iso=boardIso(),m=HMONTHS.filter(function(h){return h[0]===String(x.hmonth);})[0],r=yahrzeitIso(x,iso,400),w=showWin(r&&r.iso,iso);return {title:pick(x,'name'),sub:(x.hday||'')+' '+(m?(lang==='he'?m[1]:m[2]):'')+(w?' · '+w.txt:''),st:x.hidden?['off','st_hidden']:(w?w.st:null)};}

function hmName(v){var m=HMONTHS.filter(function(h){return h[0]===String(v);})[0];return m?(lang==='he'?m[1]:m[2]):'';}
function memName(x,lg){lg=lg||lang;var he=lg==='he'||!x.nameEn,n=he?(x.nameHe||x.nameEn):x.nameEn,p=he?(x.parentHe||x.parentEn):(x.parentEn||x.parentHe),bb=x.bb==='bat'?(he?'בת':'bat'):(he?'בן':'ben');return (n||'')+(p?' '+bb+' '+p:'')+(n?(he?' ז״ל':' z"l'):'');}
function sumMem(x,iso){return {title:memName(x),sub:(x.hday||'')+' '+hmName(x.hmonth)+(x.hyear?' '+x.hyear:'')+(pick(x,'by')?' · '+pick(x,'by'):''),st:x.hidden?['off','st_hidden']:(x.start&&iso<x.start?['warn','st_soon',{d:fmtShort(x.start)}]:(x.end&&iso>x.end?['bad','st_past']:(x.end?['','st_on']:['','st_perm'])))};}
function bdayNext(b,iso){if(!H)return '';var cur=new H.HDate(civil(iso)).getFullYear();for(var hy=cur-1;hy<=cur+2;hy++){var hd=hdateIn(b.hday,b.hmonth,hy);if(!hd)continue;var i=isoOfH(hd);if(i>=iso)return i;}return '';}
function sumBday(x){var iso=boardIso(),w=showWin(bdayNext(x,iso),iso);return {title:x.name,sub:(x.hday||'')+' '+hmName(x.hmonth)+(w?' · '+w.txt:''),st:x.hidden?['off','st_hidden']:(w?w.st:null)};}
var DEFAULTS={
  times:function(){return {group:'weekday',nameHe:'',nameEn:'',days:[0,1,2,3,4],mode:'fixed',time:'',base:'sunset',offset:-15,round:'down5',noteHe:'',noteEn:'',teacherHe:'',teacherEn:'',hidden:false};},
  notices:function(){var i=jp().iso;return {kind:'timed',titleHe:'',titleEn:'',bodyHe:'',bodyEn:'',image:null,start:i,end:isoAdd(i,14),days:[],web:true,screen:true,shabbat:false,secs:'',hidden:false};},
  sponsors:function(){var i=jp().iso,w=weekInfo(i,draft.shul);return {type:'kiddush',byHe:'',byEn:'',forHe:'',forEn:'',start:w.sat,end:w.sat,hidden:false};},
  mazal:function(){var i=jp().iso;return {textHe:'',textEn:'',start:i,end:isoAdd(i,MAZAL_DAYS),hidden:false};},
  refuah:function(){return {name:'',until:'',hidden:false};},
  simchas:function(){return {date:isoAdd(jp().iso,7),titleHe:'',titleEn:'',detailsHe:'',detailsEn:'',hidden:false};},
  docs:function(){return {titleHe:'',titleEn:'',date:jp().iso,link:'',bodyHe:'',bodyEn:'',hidden:false};},
  yahrzeit:function(){return {nameHe:'',nameEn:'',hday:'',hmonth:'',hyear:'',relHe:'',relEn:'',hidden:false};},
  memorial:function(){return {nameHe:'',bb:'ben',parentHe:'',nameEn:'',parentEn:'',hday:'',hmonth:'',hyear:'',byHe:'',byEn:'',lineHe:'',lineEn:'',start:jp().iso,end:'',hidden:false};},
  birthdays:function(){return {name:'',hday:'',hmonth:'',hidden:false};}
};
function target(col,id){if(!col)return null;if(!id)return draft[col];var arr=draft[col];if(!Array.isArray(arr))return null;for(var i=0;i<arr.length;i++)if(arr[i].id===id)return arr[i];return null;}
var SCHEMA={times:[TIME_F,sumTime],notices:[NOTICE_F,sumNotice],sponsors:[SPONSOR_F,sumSponsor],mazal:[MAZAL_F,sumMazal],refuah:[REFUAH_F,sumRefuah],yahrzeit:[YZ_F,sumYz],docs:[DOC_F,sumDoc],simchas:[SIMCHA_F,sumSimcha],memorial:[MEM_F,sumMem],birthdays:[BDAY_F,sumBday]};
function refreshCard(col,id,body){
  var it=target(col,id),sc=SCHEMA[col];if(!it||!sc)return;var iso=jp().iso;
  var s=document.getElementById('sum-'+id);if(s)s.innerHTML=summaryHtml(sc[1](it,iso));
  if(body){var b=document.getElementById('body-'+id);if(b)b.innerHTML=cardBody(col,it,sc[0]);}
}
function refreshPanel(){var b=document.getElementById('mg-body');if(b){var y=window.scrollY;b.innerHTML=tabBody();window.scrollTo(0,y);}}
/* ---------- users (admins only; owners manage the list) ---------- */
function usersTab(){
  var owner=FB.role==='owner',rows='';
  OWNERS.forEach(function(e){rows+='<li class="urow"><span class="s-main"><b>'+esc(e)+'</b><span>'+esc(t('role_builtin'))+(e===FB.email?' · '+esc(t('you')):'')+'</span></span><span class="pill">'+esc(t('role_owner'))+'</span></li>';});
  FB.admins.filter(function(a){return OWNERS.indexOf(a.email)<0;}).forEach(function(a){
    var me=a.email===FB.email;
    rows+='<li class="urow"><span class="s-main"><b>'+esc(a.email)+'</b><span>'+(a.addedBy?esc(t('added_by',{who:a.addedBy})):'')+(me?' · '+esc(t('you')):'')+'</span></span><span class="s-side">'+
      (owner&&!me?'<select id="role-'+esc(a.email)+'" data-userrole="'+esc(a.email)+'" aria-label="'+esc(t('user_role'))+'"><option value="admin"'+(a.role!=='owner'?' selected':'')+'>'+esc(t('role_admin'))+'</option><option value="owner"'+(a.role==='owner'?' selected':'')+'>'+esc(t('role_owner'))+'</option></select><button class="btn sm ghost" data-act="welcome" data-email="'+esc(a.email)+'">'+esc(t('wl_btn'))+'</button><button class="btn sm danger" data-act="rmuser" data-email="'+esc(a.email)+'">'+esc(t('rm_user'))+'</button>':'<span class="pill">'+esc(t(a.role==='owner'?'role_owner':'role_admin'))+'</span>')+'</span></li>';
  });
  return mgTitle('users',t('users_lead'))+
    (owner?'<form class="panel uadd" id="uadd"><h3>'+esc(t('add_user'))+'</h3><div class="ed-body" style="padding:0"><label class="f"><span>'+esc(t('user_email'))+'</span><input type="email" id="u-email" dir="ltr" autocomplete="off" placeholder="name@gmail.com" required></label><label class="f"><span>'+esc(t('user_role'))+'</span><select id="u-role"><option value="admin">'+esc(t('role_admin'))+' — '+esc(t('role_admin_d'))+'</option><option value="owner">'+esc(t('role_owner'))+' — '+esc(t('role_owner_d'))+'</option></select></label><div class="ed-actions"><button class="btn primary" type="submit">'+esc(t('add_btn'))+'</button></div></div></form>':'<p class="muted small">'+esc(t('only_owner'))+'</p>')+
    (owner&&ui.welcome?welcomePanel(ui.welcome):'')+
    '<ul class="panel ulist">'+rows+'</ul>';
}
/* A ready-made welcome for a new admin, sent from the owner's own email or WhatsApp. Nothing is sent automatically. */
function adminUrl(){try{return new URL(BASE+'admin/#manage',location.href).href;}catch(e){return '';}}  /* from the page the owner is on, never from an editable field */
function welcomePanel(email){
  var shul=pick(draft.shul,'name'),subj=t('wl_subject',{shul:shul}),body=t('wl_body',{shul:shul,email:email,url:adminUrl()});
  return '<div class="panel wl" id="wl"><div class="wl-h"><h3>'+esc(t('wl_title',{email:email}))+'</h3><button class="btn sm ghost" data-act="welcome-x">'+esc(t('close'))+'</button></div><p class="muted small">'+esc(t('wl_hint'))+'</p>'+
    '<pre class="wl-msg" dir="auto">'+esc(body)+'</pre><div class="wl-a"><a class="btn primary" href="mailto:'+esc(encodeURIComponent(email))+'?subject='+esc(encodeURIComponent(subj))+'&amp;body='+esc(encodeURIComponent(body))+'">'+esc(t('wl_email'))+'</a>'+
    '<a class="btn" href="https://wa.me/?text='+esc(encodeURIComponent(body))+'" target="_blank" rel="noopener">'+esc(t('wl_wa'))+'</a><button class="btn" data-act="copy" data-text="'+esc(body)+'">'+esc(t('copy'))+'</button></div></div>';
}
function addUser(email,role){
  email=String(email||'').trim().toLowerCase();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){toast(t('user_bad'));return;}
  FB.db.collection('admins').doc(email).set({role:role==='owner'?'owner':'admin',addedBy:FB.email,addedAt:firebase.firestore.FieldValue.serverTimestamp()})
    .then(function(){toast(t('user_added',{email:email}));var i=document.getElementById('u-email');if(i)i.value='';ui.welcome=email;if(ui.tab==='users'){refreshPanel();var w=document.getElementById('wl');if(w)w.scrollIntoView({block:'nearest'});}})
    .catch(function(e){toast(t('user_fail',{c:e.code||'error'}));});
}

function onField(e){
  var el=e.target;if(el&&el.dataset&&el.dataset.rej){ui.rejText=ui.rejText||{};ui.rejText[el.dataset.rej]=el.value;if(ui.rejErr&&ui.rejErr[el.dataset.rej]&&el.value.trim()){delete ui.rejErr[el.dataset.rej];var er=el.closest('.pend-rej').querySelector('.err');if(er)er.remove();}return;}
  if(el&&el.dataset&&el.dataset.scrname){if(e.type==='change')FB.db.collection('screens').doc(el.dataset.scrname).update({name:String(el.value||'').trim().slice(0,40)}).catch(function(err){toast(t('pend_fail',{c:(err&&err.code)||'error'}));});return;}
  if(el&&el.dataset&&el.dataset.remind&&e.type==='change'){var cid=el.dataset.remind;if(FB.contacts[cid])FB.db.collection('contacts').doc(cid).update({remind:!!el.checked}).catch(function(err){el.checked=!el.checked;toast(t('pend_fail',{c:(err&&err.code)||'error'}));});return;}
  if(!el||!el.dataset||!el.dataset.k)return;
  var col=el.dataset.col,id=el.dataset.id,k=el.dataset.k,obj=target(col,id);if(!obj)return;
  var v;
  if(el.type==='file'){if(e.type==='change')handleImage(el,obj,col,id,k);return;}
  if(el.type==='checkbox'&&el.dataset.day!=null){var a=(obj[k]||[]).slice(),d=+el.dataset.day,i=a.indexOf(d);if(el.checked&&i<0)a.push(d);if(!el.checked&&i>=0)a.splice(i,1);v=a.sort();}
  else if(el.type==='checkbox'&&el.dataset.multi){var b=(obj[k]||[]).slice(),z=el.dataset.multi,j=b.indexOf(z);if(el.checked&&j<0)b.push(z);if(!el.checked&&j>=0)b.splice(j,1);v=ZKEYS.filter(function(q){return b.indexOf(q)>=0;});}
  else if(el.type==='checkbox')v=el.checked;
  else if(el.type==='number')v=el.value===''?'':+el.value;
  else v=el.value;
  obj[k]=v;
  if(col==='kiddush'&&v==='')delete obj[k];
  if(col==='mazal'&&k==='start'&&/^\d{4}-\d{2}-\d{2}$/.test(v)){obj.end=isoAdd(v,MAZAL_DAYS);var ef=document.getElementById('f-mazal-'+id+'-end');if(ef)ef.value=obj.end;}
  if(id)refreshCard(col,id,el.dataset.re==='1'&&e.type==='change');
  else if(el.dataset.re==='1'&&e.type==='change')refreshPanel();
  if(col==='sponsors'&&e.type==='change')refreshKd();   /* v5.1: the Shabbat list above shows the sponsor as edited */
  updateBar();
}
function refreshKd(){var p=document.querySelector('.panel.kd');if(p&&draft)p.outerHTML=kiddushPanel(draft);}
/* Compress to a JPEG data URL that fits in one Firestore document (under ~1 MB), as sharp as possible. */
function encodeImage(file){
  return new Promise(function(res,rej){
    var url=URL.createObjectURL(file),im=new Image();
    im.onload=function(){
      URL.revokeObjectURL(url);
      var tries=[[2560,.85],[2560,.75],[2048,.8],[2048,.7],[1800,.7],[1600,.7],[1400,.65],[1200,.6]];
      for(var i=0;i<tries.length;i++){
        var w=im.naturalWidth,h=im.naturalHeight,sc=Math.min(1,tries[i][0]/Math.max(w,h)),c=document.createElement('canvas');
        c.width=Math.round(w*sc);c.height=Math.round(h*sc);var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);
        var d=c.toDataURL('image/jpeg',tries[i][1]);
        if(d.length<990000){res({data:d,w:c.width,h:c.height});return;}
      }
      rej(new Error('toobig'));
    };
    im.onerror=function(){URL.revokeObjectURL(url);rej(new Error('decode'));};
    im.src=url;
  });
}
function handleImage(el,obj,col,id,k){
  var f=el.files&&el.files[0];if(!f)return;
  if(!/^image\//.test(f.type)){toast(t('img_only'));return;}
  ui.busy[id]=1;refreshCard(col,id,true);
  encodeImage(f).then(function(r){
    var fid=uid('i');
    return FB.db.collection('images').doc(fid).set({data:r.data,w:r.w,h:r.h,by:FB.user.uid,at:firebase.firestore.FieldValue.serverTimestamp()}).then(function(){
      IMGDATA[fid]=r.data;ui.uploaded[fid]=1;obj[k]={fid:fid,w:r.w,h:r.h};
    });
  }).catch(function(err){if(!(err&&err.message==='toobig'))logError('image',err&&err.code);toast(err&&err.message==='toobig'?t('img_toobig'):t('img_fail'));})
  .then(function(){delete ui.busy[id];refreshCard(col,id,true);updateBar();});
}
function toast(msg){var el=document.getElementById('toast');if(!el)return;el.textContent=msg;el.hidden=false;clearTimeout(toast._t);toast._t=setTimeout(function(){el.hidden=true;},5200);}

/* ---------- saving to Firestore ---------- */
function fids(S){var out=[];(S.notices||[]).forEach(function(n){if(n.image&&n.image.fid)out.push(n.image.fid);});return out;}
function dropImages(list){list.forEach(function(fid){FB.db.collection('images').doc(fid).delete().catch(function(){});});}
function publish(){
  if(!FB.role||ui.publishing)return;
  var S=normalize(clone(draft)),ref=FB.db.collection('site').doc('state'),baseRev=ui.baseRev||0,ch=changes(base,S),prevFids=fids(base);
  var prevYz=(base.yahrzeit||[]).map(function(y){return y.id;});
  ui.publishing=true;updateBar();
  FB.db.runTransaction(function(tx){
    return tx.get(ref).then(function(snap){
      var cur=snap.exists?(snap.data().rev||0):0;
      if(cur!==baseRev){var e=new Error('conflict');e.code='conflict';throw e;}
      var doc=clone(S);delete doc.updated;doc.rev=cur+1;doc.updatedBy=FB.user.uid;doc.updatedAt=firebase.firestore.FieldValue.serverTimestamp();
      tx.set(ref,doc);
    });
  }).then(function(){
    var now=fids(S);dropImages(prevFids.filter(function(f){return now.indexOf(f)<0;}));ui.uploaded={};
    /* v5: a yahrzeit taken off the list takes its sender's details with it */
    prevYz.filter(function(id){return !(S.yahrzeit||[]).some(function(y){return y.id===id;});}).forEach(function(id){if(FB.contacts[id])FB.db.collection('contacts').doc(id).delete().catch(function(){});});
    FB.db.collection('log').add({by:FB.email,uid:FB.user.uid,at:firebase.firestore.FieldValue.serverTimestamp(),count:ch.reduce(function(a,c){return a+c[1];},0),sections:ch.map(function(c){return c[0];})}).catch(function(){});
    toast(t('published'));clearMovedSubs(S);try{sessionStorage.removeItem(PV_KEY);}catch(e){}
  }).catch(function(err){
    var c=err&&err.code;
    if(c!=='conflict'&&c!=='aborted')logError('publish',c);
    toast(c==='conflict'||c==='aborted'?t('conflict'):(c==='permission-denied'?t('perm_denied'):t('save_failed')));
  }).then(function(){ui.publishing=false;updateBar();});
}
function discardDraft(){
  try{sessionStorage.removeItem(PV_KEY);}catch(e){}
  var keep=fids(state);dropImages(Object.keys(ui.uploaded).filter(function(f){return keep.indexOf(f)<0;}));ui.uploaded={};
  draft=clone(base);
}

/* ---------- member submissions (v3) ---------- */
var SUB_TYPES={mazal:'mazal',simcha:'simchas',yahrzeit:'yahrzeit',refuah:'refuah',birthday:'birthdays',shiur:'times'};   /* a one-time shiur becomes a notice instead (subToItem) */
var SUB_TAB={mazal:'community',simchas:'community',yahrzeit:'community',refuah:'community',birthdays:'community',times:'shiurim',notices:'notices'};
function heb(s){return /[֐-׿]/.test(String(s||''));}
function subToItem(x){
  var d=x.data||{},col=x.type==='shiur'&&d.date?'notices':SUB_TYPES[x.type],it={id:uid(col.charAt(0)),hidden:false},side=function(k,v){if(!v)return;it[k+(heb(v)?'He':'En')]=v;};
  if(x.type==='mazal'){var st=d.start||jp().iso;side('text',d.text);it.start=st;it.end=d.end||isoAdd(st,MAZAL_DAYS);}
  else if(x.type==='simcha'){it.date=d.date||'';side('title',d.title);side('details',d.details);}
  else if(x.type==='yahrzeit'){side('name',d.who);it.hday=+d.hday||'';it.hmonth=String(d.hmonth||'');it.hyear=+d.hyear||'';side('rel',d.rel);}
  else if(x.type==='refuah'){it.name=d.who||'';it.until=d.until||'';}
  else if(x.type==='birthday'){it.name=d.who||'';it.hday=+d.hday||'';it.hmonth=String(d.hmonth||'');}
  /* v5: a weekly shiur joins the shiurim list; a one-time shiur becomes a notice that shows from today until its date */
  else if(x.type==='shiur'&&col==='times'){it.group='shiur';side('name',d.title);side('teacher',d.who);it.days=String(d.days||'').split(',').filter(function(v){return /^[0-6]$/.test(v);}).map(Number);it.mode='fixed';it.time=d.time||'';side('note',d.details);}
  else if(x.type==='shiur'){var he=heb(d.title||d.who||''),body=[d.who,(d.date?fmtDate(d.date):'')+(d.time?', '+d.time:''),d.details].filter(Boolean).join(' · ');it.kind='timed';it[he?'titleHe':'titleEn']=d.title||'';it[he?'bodyHe':'bodyEn']=body;it.start=jp().iso;it.end=d.date||'';}
  ['textHe','textEn','titleHe','titleEn','detailsHe','detailsEn','nameHe','nameEn','relHe','relEn','teacherHe','teacherEn','noteHe','noteEn','bodyHe','bodyEn'].forEach(function(k){if(!(k in it)&&DEFAULTS[col]&&k in DEFAULTS[col]())it[k]='';});
  return {col:col,item:Object.assign(DEFAULTS[col](),it)};
}
function subLines(x){
  var d=x.data||{},rows=[];
  var add=function(k,v){if(v!==''&&v!=null)rows.push('<li><small>'+esc(t('pk_'+k))+'</small><span>'+esc(v)+'</span></li>');};
  if(x.type==='shiur'){add('topic',d.title);add('gives',d.who);add('days',d.days?String(d.days).split(',').map(function(i){return DOW_LONG[lang][+i]||'';}).join(', '):'');add('date',d.date?fmtDate(d.date):'');add('time',d.time);add('place',d.details);return '<ul class="list psub">'+rows.join('')+'</ul>';}
  add('who',d.who);add('text',d.text);add('title',d.title);add('details',d.details);add('date',d.date?fmtDate(d.date):'');
  if(d.hday||d.hmonth)add('hdate',[d.hday,hmName(d.hmonth),d.hyear].filter(Boolean).join(' '));
  add('rel',d.rel);add('start',d.start?fmtDate(d.start):'');add('end',d.end?fmtDate(d.end):'');add('until',d.until?fmtDate(d.until):'');
  return '<ul class="list psub">'+rows.join('')+'</ul>';
}
/* Duplicates: the same item sent twice, or sent again when it is already on the board. Items are compared on the words that identify
   them (the mazal tov text; the simcha's title and date; the name, with the Hebrew date for yahrzeits and birthdays), ignoring case,
   niqqud, punctuation and emoji. A mazal tov also counts when almost all of its words are the same. */
function normKey(s){return String(s||'').toLowerCase().replace(/[\u0591-\u05C7]/g,'').replace(/[^0-9a-z\u05D0-\u05EA]+/g,' ').trim();}
function subKey(type,d){d=d||{};var k=type==='mazal'?[d.text]:type==='simcha'?[d.title,d.date]:type==='refuah'?[d.who]:type==='shiur'?[d.title,d.time]:[d.who,d.hday,d.hmonth];return type+'|'+k.map(normKey).join('|');}
function liveKeys(S,type){
  var col=SUB_TYPES[type],today=jp().iso,out=[];if(!col)return out;
  (S&&Array.isArray(S[col])?S[col]:[]).forEach(function(it){
    if(!it||it.hidden)return;
    if(type==='mazal'&&it.end&&it.end<today)return;if(type==='simcha'&&it.date&&it.date<today)return;if(type==='refuah'&&it.until&&it.until<today)return;
    if(type==='shiur'&&it.group!=='shiur')return;
    var names=type==='mazal'?[it.textHe,it.textEn]:type==='simcha'?[it.titleHe,it.titleEn]:(type==='refuah'||type==='birthday')?[it.name]:[it.nameHe,it.nameEn];
    names.filter(Boolean).forEach(function(n){out.push(subKey(type,type==='mazal'?{text:n}:type==='simcha'?{title:n,date:it.date}:type==='refuah'?{who:n}:type==='shiur'?{title:n,time:it.time}:{who:n,hday:it.hday,hmonth:it.hmonth}));});
  });
  return out;
}
function nearSame(a,b){
  var wa=normKey(a).split(' ').filter(function(w){return w.length>1;}),wb=normKey(b).split(' ').filter(function(w){return w.length>1;});
  if(wa.length<3||wb.length<3)return false;var seen={},all={},n=0;wa.forEach(function(w){seen[w]=1;all[w]=1;});wb.forEach(function(w){all[w]=1;if(seen[w]===1){n++;seen[w]=2;}});
  return n/Object.keys(all).length>=0.8;
}
function sameItem(type,k1,k2){if(k1===k2)return true;return type==='mazal'&&nearSame(k1.slice(6),k2.slice(6));}
function dupNote(x){
  var k=subKey(x.type,x.data);
  if(liveKeys(state,x.type).some(function(l){return sameItem(x.type,k,l);}))return t('pend_dup_live');
  var t0=x.at?x.at.getTime():Infinity,y=FB.pending.filter(function(o){return o.id!==x.id&&o.type===x.type&&(o.at?o.at.getTime():0)<t0&&sameItem(x.type,k,subKey(o.type,o.data));})[0];
  return y?t('pend_dup_wait',{w:fmtWhen(y.at)}):'';
}
function pendingTab(){
  var list=FB.pending;
  return mgTitle('pending',t('pending_lead'))+(list.length>1?'<div class="ed-actions" style="justify-content:flex-start;margin-bottom:12px"><button class="btn sm danger" data-pdelall="1">'+esc(t('pend_delall',{n:list.length}))+'</button></div>':'')+(list.length?list.map(function(x){
    var dup=dupNote(x);
    var nx=pendNext(x),rj=ui.rejOpen&&ui.rejOpen[x.id];
    return '<div class="panel pend'+(dup?' is-dup':'')+'" id="pend-'+esc(x.id)+'"><div class="pend-h"><span class="pill">'+esc(t('typ_'+x.type))+'</span><span class="muted small">'+esc(fmtWhen(x.at))+'</span></div>'+subLines(x)+(nx?'<p class="pend-next">'+esc(t('pend_next',{d:nx}))+'</p>':'')+
      '<p class="muted small">'+esc(t('pend_from'))+': <b>'+esc(x.name)+'</b>'+(x.phone?' · <a href="tel:'+esc(x.phone.replace(/[^\d+]/g,''))+'" dir="ltr">'+esc(x.phone)+'</a>':' · '+esc(t('pend_nophone')))+(x.email?' · <span dir="ltr">'+esc(x.email)+'</span>':'')+'</p>'+
      (x.email?'<p class="muted small pend-mail">'+esc(t('pend_mail_note'))+(x.remind===true&&x.type==='yahrzeit'?' '+esc(t('pend_remind_note')):'')+'</p>':'')+(dup?'<p class="pend-dup" role="note">'+esc(dup)+'</p>':'')+
      '<div class="ed-actions" style="justify-content:flex-start"><button class="btn primary sm" data-pact="approve" data-id="'+esc(x.id)+'">'+esc(t('pend_approve'))+'</button><button class="btn sm" data-pact="edit" data-id="'+esc(x.id)+'">'+esc(t('pend_edit'))+'</button><button class="btn sm" data-pact="dup" data-id="'+esc(x.id)+'">'+esc(t('pend_dup'))+'</button><button class="btn sm danger" data-pact="reject" data-id="'+esc(x.id)+'"'+(rj?' aria-expanded="true"':'')+'>'+esc(t('pend_reject'))+'</button></div>'+(rj?rejBox(x):'')+'</div>';
  }).join(''):'<p class="empty">'+esc(t('pending_none'))+'</p>');
}
/* v5 (owner, 1 Dec): a yahrzeit or birthday waiting for approval says when it will show, and Reject asks for a reason that goes to the sender */
function pendNext(x){if(x.type!=='yahrzeit'&&x.type!=='birthday')return '';var d=x.data||{},iso=boardIso(),r=x.type==='yahrzeit'?yahrzeitIso({hday:d.hday,hmonth:d.hmonth,hyear:d.hyear},iso,400):null,w=showWin(x.type==='yahrzeit'?(r&&r.iso):bdayNext({hday:d.hday,hmonth:d.hmonth},iso),iso);return w?w.txt:'';}
function rejBox(x){var v=(ui.rejText||{})[x.id]||'';
  return '<div class="pend-rej">'+(x.email?'<label class="f" for="rej-'+esc(x.id)+'"><span>'+esc(t('pend_rej_label'))+'</span><textarea id="rej-'+esc(x.id)+'" data-rej="'+esc(x.id)+'" rows="2" maxlength="300" placeholder="'+esc(t('pend_rej_ph'))+'">'+esc(v)+'</textarea></label>':'<p class="muted small">'+esc(t('pend_rej_nomail'))+'</p>')+
    ((ui.rejErr||{})[x.id]?'<p class="err" role="alert">'+esc(t('pend_rej_need'))+'</p>':'')+
    '<div class="ed-actions" style="justify-content:flex-start"><button class="btn sm danger" data-pact="reject-go" data-id="'+esc(x.id)+'">'+esc(t('pend_reject'))+'</button><button class="btn sm" data-pact="reject-cancel" data-id="'+esc(x.id)+'">'+esc(t('pend_rej_cancel'))+'</button>'+
    (x.email?'<button class="btn sm danger pend-quiet" data-pact="reject-quiet" data-id="'+esc(x.id)+'">'+esc(t('pend_rej_quiet'))+'</button>':'')+'</div></div>';}   /* release review (1 Dec): spam with a stranger's address can go without emailing them */
function contactLine(id){var c=FB.contacts[id];if(!c)return '';
  return '<div class="contact"><p class="muted small">'+esc(t('ct_from'))+': <b>'+esc(c.name||'')+'</b>'+(c.phone?' · <a href="tel:'+esc(String(c.phone).replace(/[^\d+]/g,''))+'" dir="ltr">'+esc(c.phone)+'</a>':'')+(c.email?' · <span dir="ltr">'+esc(c.email)+'</span>':'')+'</p>'+
    (c.email&&c.asked?'<label class="f toggle"><input type="checkbox" data-remind="'+esc(id)+'"'+(c.remind?' checked':'')+'><span style="color:var(--ink);font-weight:500;font-size:.92rem">'+esc(t('ct_remind'))+'</span></label>':'')+'</div>';}
function rcNote(lg){var T2=function(k){return t(k,null,lg);};return esc(T2('rc_a'))+' <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">'+esc(T2('rc_priv'))+'</a> '+esc(T2('rc_and'))+(T2('rc_and')==='ו'?'':' ')+'<a href="https://policies.google.com/terms" target="_blank" rel="noopener">'+esc(T2('rc_terms'))+'</a>'+esc(T2('rc_end'));}
function whoIs(by){if(!by)return '';if(by.indexOf('@')>0)return by;if(FB.user&&by===FB.user.uid)return FB.email;var l=FB.log.filter(function(x){return x.uid===by;})[0];return l?l.by:t('another_admin');}
function pendById(id){return FB.pending.filter(function(x){return x.id===id;})[0];}
function approveSub(x){
  var cv=subToItem(x),ref=FB.db.collection('site').doc('state');
  return FB.db.runTransaction(function(tx){return tx.get(ref).then(function(snap){
    var d=snap.exists?snap.data():{},list=Array.isArray(d[cv.col])?d[cv.col].slice():[];list.unshift(cv.item);
    var upd={};upd[cv.col]=list;upd.rev=(d.rev||0)+1;upd.updatedBy=FB.user.uid;upd.updatedAt=firebase.firestore.FieldValue.serverTimestamp();
    if(snap.exists)tx.update(ref,upd);else{var full=normalize(clone(draft));full[cv.col]=list;full.rev=upd.rev;full.updatedBy=FB.user.uid;full.updatedAt=upd.updatedAt;tx.set(ref,full);}
  });}).then(function(){
    FB.db.collection('log').add({by:FB.email,uid:FB.user.uid,at:firebase.firestore.FieldValue.serverTimestamp(),count:1,sections:[cv.col]}).catch(function(){});
    return closeSub(x,'published',cv.item.id);
  });
}
/* A submission is closed by deleting it. When the sender left an email, the same write leaves a short notice (address, language, type and
   what happened) for the shul's mail script, which sends the email within minutes and deletes the notice; so the address is kept only until then.
   If the notice can't be written, the submission is still deleted and the caller hears 'nomail'. */
/* v5 (owner, 1 Dec): a published yahrzeit keeps its sender (name, phone, email, reminder wish) in contacts/<item id>, which only admins can read,
   written in the same batch that deletes the submission; a rejection carries the admin's reason for the email. */
function closeSub(x,kind,itemId,reason){
  var del=function(){return FB.db.collection('submissions').doc(x.id).delete();},ts=firebase.firestore.FieldValue.serverTimestamp();
  var contact=null;if(kind==='published'&&itemId&&x.type==='yahrzeit'){contact={name:x.name,lang:x.lang==='en'?'en':'he',sub:x.id,asked:x.remind===true,at:ts};if(x.phone)contact.phone=x.phone;if(x.email)contact.email=x.email;if(x.remind)contact.remind=true;}
  var batch=function(withMail){var b=FB.db.batch();
    if(withMail){var n={email:x.email,lang:x.lang==='en'?'en':'he',type:x.type,kind:kind,at:ts};if(kind==='rejected')n.reason=reason;if(contact&&contact.remind&&contact.email)n.remind=true;b.set(FB.db.collection('notify').doc(x.id),n);}
    if(contact)b.set(FB.db.collection('contacts').doc(itemId),contact);
    b.delete(FB.db.collection('submissions').doc(x.id));return b.commit();};
  var mail=!!(x.email&&kind&&(kind!=='rejected'||reason));
  if(!mail&&!contact)return del();
  return batch(mail).then(function(){return mail?'mail':'';},function(){
    if(!contact)return del().then(function(){return mail?'nomail':'';});
    return batch(false).then(function(){return mail?'nomail':'';},function(){return del().then(function(){return 'noct';});});   /* the sender couldn't be kept: say so */
  });
}
function clearMovedSubs(S){var m=ui.fromSub||{};Object.keys(m).forEach(function(itemId){var e=m[itemId];if(!pendById(e.sub)){delete m[itemId];return;}if((S[e.col]||[]).some(function(it){return it.id===itemId;})){closeSub(pendById(e.sub),'published',itemId).then(function(r){if(r==='nomail'||r==='noct')setTimeout(function(){toast(t(r==='noct'?'ct_fail':'pend_mail_fail'));},1800);},function(){});delete m[itemId];}});}
/* v4.5 (owner, 30 Nov): an error log. When something fails, a short note goes to errors/: what failed, where (website, screen, admin page),
   an error code, the version and the kind of device. Never names, phones or anything typed. Each kind is noted once per page load,
   and the database lets in one note a minute, site-wide, so it can't be flooded. Only admins can read the notes (the overview lists them). */
var ERR_SEEN={};
function logError(what,code){
  try{
    if(!FB.db||['send','publish','script','load','image','signin'].indexOf(what)<0)return;
    code=String(code||'error').replace(/[^A-Za-z0-9 ._:\/()-]/g,'').slice(0,40);
    var k=what+'|'+code;if(ERR_SEEN[k])return;ERR_SEEN[k]=1;
    var r=route(),adm=r==='manage'||/\/admin\//.test(location.pathname),where=adm?'admin':(r==='display'?'tv':'site'),w=window.innerWidth||0;
    var dev=where==='tv'?'tv':(w<700?'phone':(w<1100?'tablet':'computer')),ts=firebase.firestore.FieldValue.serverTimestamp(),b=FB.db.batch();
    var ref=FB.db.collection('errors').doc();b.set(ref,{what:what,where:where,code:code,ver:VERSION,dev:dev,at:ts});
    b.set(FB.db.collection('meta').doc('errthrottle'),{last:ts,id:ref.id});
    b.commit().catch(function(){});
  }catch(e){}
}
function submitItem(type,data,name,phone,email,remind){
  if(!FB.db)return Promise.reject({code:'unavailable'});
  var once=function(){var ts=firebase.firestore.FieldValue.serverTimestamp(),b=FB.db.batch();
    var doc={type:type,data:data,name:name,lang:lang,status:'pending',at:ts};if(phone)doc.phone=phone;if(email)doc.email=email;if(remind&&email&&type==='yahrzeit')doc.remind=true;  /* the phone and email are optional: left out when not given; v5: a yahrzeit's sender can ask for a yearly reminder */
    var ref=FB.db.collection('submissions').doc();b.set(ref,doc);
    b.set(FB.db.collection('meta').doc('throttle'),{last:ts,id:ref.id});return b.commit();};   /* v5: the shared stamp names the one submission written with it */
  return once().catch(function(e){if(!e||e.code!=='permission-denied')throw e;return new Promise(function(r){setTimeout(r,21000);}).then(once);});
}
/* Click-jacking guard for actions that change live data (approve, reject, delete all, publish, admin changes): a click right after the page
   loads, the window gets focus or comes back into view, or the address changes doesn't count, nor does a "click again" that follows the first
   click too fast. Another site that opens this page can't time a double-click onto one of these buttons. */
var calmAt=Date.now();function unsettle(){calmAt=Date.now();}
['focus','pageshow','hashchange'].forEach(function(v){window.addEventListener(v,unsettle);});document.addEventListener('visibilitychange',function(){if(!document.hidden)unsettle();});
function settled(e){return !!(e&&e.isTrusted)&&Date.now()-calmAt>700;}
function armNow(b){b._armAt=Date.now();}
function armedLong(b){return Date.now()-(b._armAt||0)>=500;}
$app.addEventListener('click',function(e){
  var ec=e.target.closest('[data-errclear]');
  if(ec&&FB.role){
    if(!settled(e))return;
    if(ui.armed!==ec){if(ui.armed)disarm();ui.armed=ec;armNow(ec);ec.dataset.label=ec.textContent;ec.textContent=t('er_clear2');ec.classList.add('armed');ec._t=setTimeout(disarm,3500);return;}
    if(!armedLong(ec))return;
    clearTimeout(ec._t);ui.armed=null;ec.disabled=true;var eb=FB.db.batch();FB.errors.forEach(function(x){eb.delete(FB.db.collection('errors').doc(x.id));});
    eb.commit().then(function(){toast(t('er_cleared'));},function(err){ec.disabled=false;toast(t('pend_fail',{c:(err&&err.code)||'error'}));});return;
  }
  var da=e.target.closest('[data-pdelall]');
  if(da&&FB.role){
    if(!settled(e))return;
    if(ui.armed!==da){if(ui.armed)disarm();ui.armed=da;armNow(da);da.dataset.label=da.textContent;da.textContent=t('pend_delall2');da.classList.add('armed');da._t=setTimeout(disarm,3500);return;}
    if(!armedLong(da))return;
    clearTimeout(da._t);ui.armed=null;da.disabled=true;var ids=FB.pending.map(function(x){return x.id;}),bt=FB.db.batch();ids.forEach(function(id){bt.delete(FB.db.collection('submissions').doc(id));});
    bt.commit().then(function(){toast(t('pend_delall_done',{n:ids.length}));},function(err){da.disabled=false;toast(t('pend_fail',{c:(err&&err.code)||'error'}));});return;
  }
  var b=e.target.closest('[data-pact]');if(!b||!FB.role)return;var act=b.dataset.pact,x=pendById(b.dataset.id);if(!x)return;
  if(act!=='edit'&&!settled(e))return;
  if(act==='approve'){b.disabled=true;approveSub(x).then(function(r){toast(t(r==='mail'?'pend_approved_mail':r==='nomail'?'pend_mail_fail':r==='noct'?'ct_fail':'pend_approved'));},function(err){b.disabled=false;toast(t('pend_fail',{c:(err&&err.code)||'error'}));});return;}
  if(act==='dup'){
    if(ui.armed!==b){if(ui.armed)disarm();ui.armed=b;armNow(b);b.dataset.label=b.textContent;b.textContent=t('pend_dup2');b.classList.add('armed');b._t=setTimeout(disarm,3500);return;}
    if(!armedLong(b))return;
    clearTimeout(b._t);ui.armed=null;b.disabled=true;closeSub(x,'duplicate').then(function(r){toast(t(r==='mail'?'pend_duped_mail':r==='nomail'?'pend_duped_nomail':'pend_duped'));},function(err){b.disabled=false;toast(t('pend_fail',{c:(err&&err.code)||'error'}));});return;
  }
  if(act==='edit'){var cv=subToItem(x);draft[cv.col].unshift(cv.item);ui.open[cv.item.id]=1;ui.fromSub=ui.fromSub||{};ui.fromSub[cv.item.id]={col:cv.col,sub:x.id};ui.tab=SUB_TAB[cv.col]||'community';render();window.scrollTo(0,0);toast(t('pend_moved'));return;}
  if(act==='reject'){ui.rejOpen=ui.rejOpen||{};ui.rejOpen[x.id]=!ui.rejOpen[x.id];refreshPanel();var ta=document.getElementById('rej-'+x.id);if(ta)try{ta.focus();}catch(e2){}return;}
  if(act==='reject-quiet'){
    if(ui.armed!==b){if(ui.armed)disarm();ui.armed=b;armNow(b);b.dataset.label=b.textContent;b.textContent=t('pend_rej_quiet2');b.classList.add('armed');b._t=setTimeout(disarm,3500);return;}
    if(!armedLong(b))return;
    clearTimeout(b._t);ui.armed=null;b.disabled=true;closeSub(x,null).then(function(){if(ui.rejOpen)delete ui.rejOpen[x.id];if(ui.rejText)delete ui.rejText[x.id];if(ui.rejErr)delete ui.rejErr[x.id];toast(t('pend_quiet_done'));},function(err){b.disabled=false;toast(t('pend_fail',{c:(err&&err.code)||'error'}));});return;
  }
  if(act==='reject-cancel'){if(ui.rejOpen)delete ui.rejOpen[x.id];if(ui.rejErr)delete ui.rejErr[x.id];refreshPanel();return;}
  if(act==='reject-go'){var why=String((ui.rejText||{})[x.id]||'').trim().slice(0,300);ui.rejErr=ui.rejErr||{};
    if(x.email&&!why){ui.rejErr[x.id]=1;refreshPanel();var t2=document.getElementById('rej-'+x.id);if(t2)try{t2.focus();}catch(e3){}return;}
    b.disabled=true;closeSub(x,x.email?'rejected':null,null,why).then(function(r){if(ui.rejOpen)delete ui.rejOpen[x.id];if(ui.rejText)delete ui.rejText[x.id];delete ui.rejErr[x.id];toast(t(r==='mail'?'pend_rejected_mail':r==='nomail'?'pend_mail_fail':'pend_rejected'));},function(err){b.disabled=false;toast(t('pend_fail',{c:(err&&err.code)||'error'}));});return;
  }
});
/* Hebrew-date helpers for the memorial wall and birthdays */
function hMonthNum(v,hy){v=String(v||'');var leap=H&&H.HDate.isLeapYear(hy);if(v==='12L')return leap?12:12;if(v==='13')return leap?13:12;if(v==='12')return leap?13:12;return +v;}
function hdateIn(day,mv,hy){if(!H||!day||!mv)return null;try{var m=hMonthNum(mv,hy),dim=H.HDate.daysInMonth(m,hy);return new H.HDate(Math.min(+day,dim),m,hy);}catch(e){return null;}}
function isoOfH(hd){var g=hd.greg();return g.getFullYear()+'-'+String(g.getMonth()+1).padStart(2,'0')+'-'+String(g.getDate()).padStart(2,'0');}
function birthdaysFor(S,iso,days){
  if(!H)return [];var out=[],last=isoAdd(iso,(days||7)-1),cur=new H.HDate(civil(iso)).getFullYear();
  S.birthdays.forEach(function(b){if(b.hidden)return;for(var hy=cur-1;hy<=cur+1;hy++){var hd=hdateIn(b.hday,b.hmonth,hy);if(!hd)continue;var i=isoOfH(hd);if(i>=iso&&i<=last){out.push({b:b,iso:i,hd:hd});break;}}});
  return out.sort(function(a,c){return a.iso<c.iso?-1:1;});
}
function memorialFor(S,iso){return S.memorial.filter(function(m){return !m.hidden&&(m.nameHe||m.nameEn)&&(!m.start||iso>=m.start)&&(!m.end||iso<=m.end);});}

/* ---------- events ---------- */
$app.addEventListener('input',onField);
$app.addEventListener('change',onField);
document.addEventListener('toggle',function(e){var d=e.target;if(d&&d.classList&&d.classList.contains('ed')){if(d.open)ui.open[d.dataset.id]=1;else delete ui.open[d.dataset.id];}},true);
$app.addEventListener('click',function(e){
  var b=e.target.closest('[data-act]');if(!b)return;var act=b.dataset.act;
  if(act==='doclang'){var id=b.dataset.id,lg=b.dataset.lang,box=document.getElementById('doc-'+id);ui.docLang[id]=lg;if(box){[].forEach.call(box.querySelectorAll('[data-doclang]'),function(el){el.hidden=el.dataset.doclang!==lg;});[].forEach.call(box.querySelectorAll('[data-act=doclang]'),function(x){x.setAttribute('aria-pressed',String(x.dataset.lang===lg));});}return;}
  if(act==='print'){printSchedule(state);return;}
  if(act==='wa'){ui.waOpen=!ui.waOpen;refreshPanel();if(ui.waOpen){var w=document.getElementById('wa');if(w)w.scrollIntoView({block:'nearest'});}return;}
  if(act==='scrdel'){var sid=b.dataset.id;if(/^[A-Za-z0-9]{20}$/.test(sid||''))FB.db.collection('screens').doc(sid).delete().then(function(){toast(t('scr_deleted'));},function(err){toast(t('pend_fail',{c:(err&&err.code)||'error'}));});return;}
  if(act==='walang'){ui.waLang=b.dataset.lg==='en'?'en':'he';refreshPanel();return;}
  if(act==='go'){var s=document.getElementById(b.dataset.to);if(s)s.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});return;}
  if(act==='nav'){ui.previewDraft=false;setPvShab('');if(b.dataset.to){location.hash=b.dataset.to;}else{history.replaceState(null,'',location.pathname+location.search);render();window.scrollTo(0,0);}return;}
  if(act==='lang'){lang=okLang(b.dataset.lang);try{localStorage.setItem('shul-lang',lang);}catch(err){}render();return;}
  if(act==='copy'){e.preventDefault();var txt=b.dataset.text;var done=function(){var o=b.textContent;b.textContent=t('copied');setTimeout(function(){b.textContent=o;},1500);};try{navigator.clipboard.writeText(txt).then(done,function(){selectNear(b);});}catch(err){selectNear(b);}return;}
  if(act==='fs'){var de=document.documentElement;if(de.requestFullscreen)de.requestFullscreen().catch(function(){});b.hidden=true;keepAwake();return;}
  if(act==='endpreview'){ui.previewDraft=false;setPvShab('');location.href=BASE+'admin/#manage'+(ui.previewTab?'/'+ui.previewTab:'');return;}  /* straight to the admin page (a hash change here would drop the preview copy before the admin page could take it back) */
  if(act==='tab'){ui.tab=b.dataset.tab;ui.navOpen=false;render();window.scrollTo(0,0);return;}
  if(act==='mgnav'){ui.navOpen=!ui.navOpen;render();if(ui.navOpen){var f=document.querySelector('.mg-tabs [aria-current="true"]');if(f)f.focus();}return;}
  if(act==='spadd'||act==='spedit'){   /* v5.1: from a Shabbat in "Upcoming Shabbatot" to its sponsor, opened, with the cursor in "Sponsored by" */
    var sid=b.dataset.id;if(act==='spadd'){var ns=DEFAULTS.sponsors();ns.id=uid('s');ns.start=b.dataset.d;ns.end=b.dataset.d;draft.sponsors.unshift(ns);sid=ns.id;updateBar();}
    ui.open[sid]=1;render();var bd=document.getElementById('body-'+sid),det=bd&&bd.closest('details');   /* by id, not a selector built from the id (release review) */if(det){det.open=true;det.scrollIntoView({block:'start'});var inp=document.getElementById('f-sponsors-'+sid+'-'+(lang==='en'?'byEn':'byHe'));if(inp)try{inp.focus({preventScroll:true});}catch(e){inp.focus();}}return;
  }
  if(act==='add'||act==='quick'){var col=b.dataset.col,it=DEFAULTS[col]();it.id=uid(col.charAt(0));if(b.dataset.group){it.group=b.dataset.group;if(it.group==='shiur'){it.days=[0,1,2,3,4];it.nameHe='';it.nameEn='';}}draft[col].unshift(it);ui.open[it.id]=1;if(act==='quick')ui.tab=(col==='mazal'||col==='simchas'?'community':(it.group==='shiur'?'shiurim':col));render();if(act==='quick')window.scrollTo(0,0);return;}
  if(act==='dup'){var c2=b.dataset.col,src=target(c2,b.dataset.id);if(!src)return;var cp=clone(src);cp.id=uid(c2.charAt(0));var arr=draft[c2];arr.splice(arr.indexOf(src)+1,0,cp);ui.open[cp.id]=1;refreshPanel();updateBar();return;}
  if(act==='del'||act==='discard'){
    if(ui.armed!==b){if(ui.armed)disarm();ui.armed=b;b.dataset.label=b.textContent;b.textContent=t(act==='del'?'del2':'discard2');b.classList.add('armed','danger');b._t=setTimeout(disarm,3500);return;}
    clearTimeout(b._t);ui.armed=null;
    if(act==='del'){var c3=b.dataset.col,a3=draft[c3],o3=target(c3,b.dataset.id);if(o3)a3.splice(a3.indexOf(o3),1);refreshPanel();}
    else{discardDraft();refreshPanel();}
    updateBar();return;
  }
  if(act==='rmimg'){var o4=target(b.dataset.col,b.dataset.id);if(o4){o4[b.dataset.k]=null;refreshCard(b.dataset.col,b.dataset.id,true);updateBar();}return;}
  if(act==='publish'){if(settled(e))publish();return;}
  if(act==='preview'){var shm=b.dataset.sh==='fri'||b.dataset.sh==='sat'||b.dataset.sh==='end'?b.dataset.sh:'';try{sessionStorage.setItem(PV_KEY,JSON.stringify({at:Date.now(),d:draft,b:base,rev:ui.baseRev,s:ui.fromSub||{},u:Object.keys(ui.uploaded||{}),t:ui.tab,sh:shm}));location.href=BASE+'#display';}catch(e){ui.previewDraft=true;ui.previewTab=ui.tab;setPvShab(shm);location.hash='display';}return;}
  if(act==='pvmoment'){if(ui.previewDraft){setPvShab(b.dataset.m);render();}return;}
  if(act==='signin'){signIn(false);return;}
  if(act==='switch'){signIn(true);return;}
  if(act==='signout'){if(FB.auth)FB.auth.signOut().then(function(){stopAdminData();return FB.db.terminate();}).then(function(){return FB.db.clearPersistence();}).catch(function(){}).then(function(){location.reload();});return;}
  if(act==='welcome'){var we=String(b.dataset.email||'');if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(we)){ui.welcome=we;refreshPanel();var wp=document.getElementById('wl');if(wp)wp.scrollIntoView({block:'nearest'});}return;}
  if(act==='welcome-x'){ui.welcome='';refreshPanel();return;}
  if(act==='rmuser'){
    if(!settled(e))return;
    if(ui.armed!==b){if(ui.armed)disarm();ui.armed=b;armNow(b);b.dataset.label=b.textContent;b.textContent=t('rm_user2');b.classList.add('armed');b._t=setTimeout(disarm,3500);return;}
    if(!armedLong(b))return;
    clearTimeout(b._t);ui.armed=null;var em=b.dataset.email;
    FB.db.collection('admins').doc(em).delete().then(function(){toast(t('user_removed',{email:em}));}).catch(function(e2){toast(t('user_fail',{c:e2.code||'error'}));});return;
  }
  if(act==='clean'){var iso=jp().iso,n2=0;['notices','sponsors','mazal'].forEach(function(k){var before=draft[k].length;draft[k]=draft[k].filter(function(x){var e=k==='mazal'?mazalEnd(x):x.end;return !(e&&e<iso);});n2+=before-draft[k].length;});var b2=draft.refuah.length;draft.refuah=draft.refuah.filter(function(x){return !(x.until&&x.until<iso);});n2+=b2-draft.refuah.length;toast(n2?t('ov_cleaned',{n:n2}):t('ov_nothing'));refreshPanel();updateBar();return;}
});
function disarm(){var b=ui.armed;if(!b)return;b.textContent=b.dataset.label||b.textContent;b.classList.remove('armed');if(b.dataset.act==='discard')b.classList.remove('danger');ui.armed=null;}
$app.addEventListener('submit',function(e){if(e.target&&e.target.id==='uadd'){e.preventDefault();addUser(document.getElementById('u-email').value,document.getElementById('u-role').value);}});
$app.addEventListener('change',function(e){var el=e.target;if(!el||!el.dataset||!el.dataset.userrole)return;if(!settled(e)){refreshPanel();return;}FB.db.collection('admins').doc(el.dataset.userrole).set({role:el.value==='owner'?'owner':'admin'},{merge:true}).then(function(){toast(t('user_updated'));}).catch(function(e2){toast(t('user_fail',{c:e2.code||'error'}));});});
function selectNear(b){var c=b.parentNode&&b.parentNode.querySelector('code');if(!c)return;var r=document.createRange();r.selectNodeContents(c);var s=window.getSelection();s.removeAllRanges();s.addRange(r);}
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&ui.navOpen){ui.navOpen=false;render();var m=document.querySelector('.mgh-sec');if(m)m.focus();}});
window.addEventListener('pageshow',function(e){if(e.persisted&&route()==='manage'){try{sessionStorage.removeItem(PV_KEY);}catch(err){}}});
window.addEventListener('hashchange',function(){
  /* The admin page runs without the offline copy, so member details never land in it: reload into it if this tab has one. */
  if(route()==='manage'&&FB.persist){location.reload();return;}
  if(route()==='manage'&&FB.role)watchAdminData();else if(route()!=='manage'&&FB.watching){stopAdminData();}
  if(route()==='manage'){ui.tab=hashTab()||'overview';ui.navOpen=false;}
if(route()!=='display'){if(ui.previewData)endPreview();else ui.previewDraft=false;}render();if(!jumpToHash())window.scrollTo(0,0);});
document.addEventListener('toggle',function(e){var d=e.target;if(d&&d.classList&&d.classList.contains('doc'))ui.docOpen[d.id.slice(4)]=d.open;},true);
function jumpToHash(){var h=(location.hash||'').slice(1);if(SKIN)return SKIN.jump?SKIN.jump(h):false;if(h!=='docs'&&h!=='minutes')return false;var el=document.getElementById('sec-docs');if(!el)return false;var first=el.querySelector('details.doc');if(first&&!first.open){first.open=true;}el.scrollIntoView({block:'start'});return true;}
var GLOGO='<svg class="glogo" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>';
document.addEventListener('visibilitychange',function(){if(!document.hidden&&route()==='display')keepAwake();});
var rsT=null;window.addEventListener('resize',function(){if(SKIN&&SKIN.resize){clearTimeout(rsT);rsT=setTimeout(function(){SKIN.resize(route());},200);}});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){if(SKIN&&SKIN.fit&&ui.ready)SKIN.fit(route());});

/* ---------- new releases reach the board within the hour ----------
   Once an hour (at :07) the board reads version.json and reloads only when it names a release other than the one running.
   Never on Shabbat or Yom Tov, during an admin preview, or offline. At most 3 tries for the same new release, in case
   GitHub's cache still serves the old files for a while; the nightly 3:30 reload runs as before. Notices and times don't
   need this: they arrive live from the database. */
var REL_KEY='shul-rel';
ui.relHour=jp().hh;   /* a board that has just loaded waits for the next hour, so a reload at :07 never checks again straight away */
function checkRelease(S){
  /* without the calendar or a sane clock we can't tell whether it's Shabbat, so do nothing */
  if(!H||!clockOk()||ui.previewDraft||navigator.onLine===false||isShabbatNow(S.shul))return;
  fetch(BASE+'version.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.ok?r.json():null;}).then(function(j){
    var v=j&&typeof j.v==='string'&&/^\d{1,3}(\.\d{1,3}){0,3}$/.test(j.v)?j.v:'';
    if(!v||v===VERSION||route()!=='display'||ui.previewDraft||!H||!clockOk()||isShabbatNow(screenState().shul))return;
    var g={};try{g=JSON.parse(localStorage.getItem(REL_KEY)||'{}')||{};}catch(e){}
    var same=g.to===v,n=same?(+g.n||0):0,at=same?(+g.at||0):0;
    if(n>=3||(at&&Date.now()-at<50*60e3&&Date.now()>=at))return;   /* at most 3 tries per release, at least 50 minutes apart */
    try{localStorage.setItem(REL_KEY,JSON.stringify({to:v,n:n+1,at:Date.now()}));if(JSON.parse(localStorage.getItem(REL_KEY)).n!==n+1)return;}catch(e){return;}   /* can't record the try: don't reload */
    location.reload();
  }).catch(function(){});
}

/* ---------- clock ---------- */
setInterval(function(){
  var r=route(),P=jp();
  if(r==='display'){
    if(ui.previewDraft&&ui.pvAt&&Date.now()-ui.pvAt>PV_MAX){endPreview();render();return;}   /* the edits can't come back after that either (takeBackPreview) */
    var S=screenState();
    if(P.hh===3&&P.mm===30&&P.ss<2&&!ui.previewDraft&&navigator.onLine!==false&&!isShabbatNow(S.shul)){location.reload();return;}
    if(P.mm===7&&ui.relHour!==P.hh){ui.relHour=P.hh;checkRelease(S);}
    if(!ui.scrAt)ui.scrAt=Date.now()-14*60e3;   /* the first check-in a minute after loading, once sign-in is known */
    if(FB.db&&!ui.previewDraft&&!FB.user&&Date.now()-ui.scrAt>=15*60e3){ui.scrAt=Date.now();screenPing();}   /* an admin opening the screen view isn't a screen */
    if(!clockOk()!==!!document.querySelector('.tv-clockbad,.tv3.bad')){render();return;}
    var still=S.display.shabbatMode==='still'&&isShabbatNow(S.shul);
    if(still!==ui.stillFlag){render();return;}
    if(SKIN&&SKIN.tick)SKIN.tick(r,P,S,still);
  }else if(r==='home'){
    if(P.mm!==ui.lastMinute){var dayChanged=ui.lastDay&&ui.lastDay!==P.iso;ui.lastMinute=P.mm;ui.lastDay=P.iso;if(dayChanged){ui.zDate=P.iso;render();return;}if(SKIN&&SKIN.tick)SKIN.tick(r,P,state,false);}
  }
},1000);

/* ---------- Firebase ---------- */
function fbInit(){
  var cfg=window.SHUL_FIREBASE;
  if(!window.firebase||!cfg||!cfg.apiKey){FB.checked=true;loadSeed().then(function(sd){state=normalize(clone(sd));base=clone(state);draft=clone(state);ready();});return;}
  FB.app=firebase.initializeApp(cfg);
  /* App Check (Google reCAPTCHA, invisible): proves requests come from the real site, so scripts can't spam the database. Watch-only until enforced.
     reCAPTCHA is loaded here and App Check is switched on only once it has loaded: if Google's script can't load (offline, a hotspot without data),
     the database and sign-in carry on without it instead of waiting forever, and it tries again every minute.
     When App Check is enforced for Firestore, start Firestore only after this has loaded (with a ~10 s fallback), or the first requests go out without a token. */
  (function ac(){
    if(window.SHUL_EMULATOR||!window.SHUL_APPCHECK_KEY||!firebase.appCheck)return;
    var sc=document.createElement('script');sc.src='https://www.google.com/recaptcha/enterprise.js';sc.async=true;
    sc.onload=function(){if(window.grecaptcha&&grecaptcha.enterprise){try{firebase.appCheck().activate(new firebase.appCheck.ReCaptchaEnterpriseProvider(window.SHUL_APPCHECK_KEY),true);}catch(e){}}};
    sc.onerror=function(){sc.remove();setTimeout(ac,60000);};
    document.head.appendChild(sc);
  })();
  FB.db=firebase.firestore();FB.auth=firebase.auth();
  if(window.SHUL_EMULATOR){FB.db.useEmulator(SHUL_EMULATOR.host,SHUL_EMULATOR.firestore);FB.auth.useEmulator('http://'+SHUL_EMULATOR.host+':'+SHUL_EMULATOR.auth,{disableWarnings:true});}
  else if(route()!=='manage'){FB.persist=true;FB.db.enablePersistence({synchronizeTabs:true}).catch(function(){FB.persist=false;});}
  FB.db.collection('site').doc('state').onSnapshot(onState,function(e){logError('load',e&&e.code);loadSeed().then(function(sd){if(!ui.ready){state=normalize(clone(sd));base=clone(state);draft=clone(state);ready();}});});
  FB.auth.onAuthStateChanged(onUser);
  FB.auth.getRedirectResult().catch(function(e){if(e&&e.code){logError('signin',e.code);toast(t('signin_failed',{c:e.code}));}});
  /* script errors from this site's own files (not from browser add-ons), noted as file:line */
  window.addEventListener('error',function(e){var f=e&&e.filename||'';if(f.indexOf(location.origin+'/')===0)logError('script',(f.split('/').pop()||'').split('?')[0]+':'+(e.lineno||0));});
}
function loadSeed(){if(SEED)return Promise.resolve(SEED);return fetch(BASE+'seed/state.json',{cache:'no-cache'}).then(function(r){return r.json();}).catch(function(){return {};}).then(function(j){SEED=j||{};return SEED;});}
function ready(){if(ui.ready)return;ui.ready=true;if(ui.restored)setTimeout(function(){toast(t('pv_restored'));},400);if(SKIN&&route()==='display')loadPreview();try{lang=okLang(localStorage.getItem('shul-lang')||state.shul.defaultLang);}catch(e){lang=okLang(state.shul.defaultLang);}render();jumpToHash();}
function onState(snap){
  var d=snap.exists?snap.data():null;
  if(!d){loadSeed().then(function(sd){applyState(normalize(clone(sd)),{rev:0,by:'',at:null},false);});return;}
  var meta={rev:d.rev||0,by:d.updatedBy||'',at:d.updatedAt&&d.updatedAt.toDate?d.updatedAt.toDate():null};
  var S=clone(d);delete S.rev;delete S.updatedBy;delete S.updatedAt;
  applyState(normalize(S),meta,true);
}
function applyState(S,meta,hasDoc){
  var dirty=changeCount(base,draft)>0;
  state=S;FB.meta=meta;FB.hasDoc=hasDoc;
  if(!dirty){draft=clone(S);base=clone(S);ui.baseRev=meta.rev;if(!ui.ready&&!SKIN&&route()==='manage')takeBackPreview(S,meta);}
  else if(meta.rev!==ui.baseRev){draft=merge3(base,draft,S);base=clone(S);ui.baseRev=meta.rev;if(meta.by&&meta.by!==FB.email&&!(FB.user&&meta.by===FB.user.uid))setTimeout(function(){toast(t('merged',{who:whoIs(meta.by)}));},50);}
  if(!ui.ready){ready();return;}
  var r=route();
  if(r==='manage'){if(document.getElementById('mg-body')){refreshPanel();updateBar();}else render();}
  else if(r==='display'&&ui.previewDraft){/* preview shows the draft; keep it */}
  else render();
}
function onUser(user){
  stopAdminData();
  FB.user=user||null;FB.email=user&&user.email?user.email.toLowerCase():'';FB.role='';FB.checked=false;
  if(!user){FB.checked=true;rerenderAuth();return;}
  var done=function(role){FB.role=role;FB.checked=true;if(role){watchAdminData();try{localStorage.setItem('shul-admin','1');}catch(e){}}rerenderAuth();};  /* an admin's browser is marked, so the website's visitor stats leave it out */
  if(OWNERS.indexOf(FB.email)>=0){done('owner');return;}
  FB.db.collection('admins').doc(FB.email).get().then(function(s){done(s.exists?(s.data().role==='owner'?'owner':'admin'):'');},function(){done('');});
}
function stopAdminData(){FB.subs.forEach(function(u){try{u();}catch(e){}});FB.subs=[];FB.admins=[];FB.log=[];FB.pending=[];FB.watching=false;}
function watchAdminData(){
  if(FB.watching||route()!=='manage'||FB.persist||window.top!==window.self)return;FB.watching=true;
  FB.subs.push(FB.db.collection('admins').onSnapshot(function(q){FB.admins=q.docs.map(function(d){var x=d.data();return {email:d.id,role:x.role||'admin',addedBy:x.addedBy||''};}).sort(function(a,b){return a.email<b.email?-1:1;});
    var me=FB.admins.filter(function(a){return a.email===FB.email;})[0];
    if(OWNERS.indexOf(FB.email)<0){var nr=me?(me.role==='owner'?'owner':'admin'):'';if(nr!==FB.role){FB.role=nr;rerenderAuth();return;}}
    if(route()==='manage'&&ui.tab==='users')refreshPanel();},function(e){if(e&&e.code==='permission-denied'&&OWNERS.indexOf(FB.email)<0){FB.role='';rerenderAuth();}}));
  FB.subs.push(FB.db.collection('log').orderBy('at','desc').limit(8).onSnapshot(function(q){FB.log=q.docs.map(function(d){var x=d.data();return {by:x.by,uid:x.uid||'',at:x.at&&x.at.toDate?x.at.toDate():null,count:x.count,sections:x.sections};});
    if(route()==='manage'&&ui.tab==='overview')refreshPanel();},function(){}));
  FB.subs.push(FB.db.collection('screens').orderBy('at','desc').limit(50).onSnapshot(function(q){FB.screens=q.docs.map(function(d){var x=d.data();return {id:d.id,name:x.name||'',ver:x.ver||'',at:x.at&&x.at.toDate?x.at.toDate():null};}).sort(function(a,b){return (a.name||'~')<(b.name||'~')?-1:1;});
    if(route()==='manage'&&ui.tab==='overview'&&!(document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.scrname))refreshPanel();},function(){}));
  FB.db.collection('screens').where('at','<',new Date(Date.now()-30*864e5)).limit(50).get().then(function(q){if(q.empty)return;var bt=FB.db.batch();q.docs.forEach(function(d){bt.delete(d.ref);});return bt.commit();}).catch(function(){});
  FB.subs.push(FB.db.collection('contacts').onSnapshot(function(q){var m={};q.docs.forEach(function(d){m[d.id]=d.data();});FB.contacts=m;if(route()==='manage'&&ui.tab==='community')refreshPanel();},function(){}));
  FB.subs.push(FB.db.collection('errors').orderBy('at','desc').limit(30).onSnapshot(function(q){FB.errors=q.docs.map(function(d){var x=d.data();return {id:d.id,what:x.what||'',where:x.where||'',code:x.code||'',ver:x.ver||'',dev:x.dev||'',at:x.at&&x.at.toDate?x.at.toDate():null};});
    if(route()==='manage'&&ui.tab==='overview')refreshPanel();},function(){}));
  FB.db.collection('errors').where('at','<',new Date(Date.now()-30*864e5)).limit(100).get().then(function(q){if(q.empty)return;var bt=FB.db.batch();q.docs.forEach(function(d){bt.delete(d.ref);});return bt.commit();}).catch(function(){});
  FB.subs.push(FB.db.collection('submissions').orderBy('at','desc').limit(100).onSnapshot(function(q){FB.pending=q.docs.map(function(d){var x=d.data();return {id:d.id,type:x.type,data:x.data||{},name:x.name||'',phone:x.phone||'',email:x.email||'',remind:x.remind===true,lang:x.lang||'he',at:x.at&&x.at.toDate?x.at.toDate():null};});
    if(route()==='manage'){var c=document.querySelector('[data-tab="pending"] .count');if(c){c.textContent=FB.pending.length;c.classList.toggle('hot',FB.pending.length>0);}if(ui.tab==='pending'||ui.tab==='overview')refreshPanel();}},function(){}));
}
function rerenderAuth(){if(!ui.ready)return;if(route()!=='display')render();}
function signIn(choose){
  if(!FB.auth)return;
  var p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});
  var go=function(){return FB.auth.signInWithPopup(p).catch(function(e){
    var c=e&&e.code||'error';
    if(c==='auth/popup-blocked'||c==='auth/operation-not-supported-in-this-environment')return FB.auth.signInWithRedirect(p);
    if(c!=='auth/popup-closed-by-user'&&c!=='auth/cancelled-popup-request'){logError('signin',c);toast(t('signin_failed',{c:c}));}
  });};
  if(choose&&FB.user)FB.auth.signOut().then(go);else go();
}

/* ---------- offline ---------- */
function netBadge(){var n=document.getElementById('tv-net');if(n)n.hidden=navigator.onLine!==false;}
var offlineSince=navigator.onLine===false?Date.now():0;
window.addEventListener('offline',function(){if(!offlineSince)offlineSince=Date.now();netBadge();});
window.addEventListener('online',function(){
  netBadge();var was=offlineSince;offlineSince=0;
  if(!was||Date.now()-was<120000)return;
  setTimeout(function(){
    if(navigator.onLine===false||route()!=='display'||ui.previewDraft)return;
    if(isShabbatNow(screenState().shul))return;
    location.reload();
  },20000);
});
if('serviceWorker' in navigator&&window.isSecureContext&&!window.SHUL_EMULATOR){window.addEventListener('load',function(){navigator.serviceWorker.register(BASE+'sw.js').catch(function(){});});}

/* ---------- for a second design (v2/skin.js): read-only helpers over the same data ---------- */
var API={rcNote:rcNote,
  get state(){return state;},screenState:screenState,get lang(){return lang;},get ready(){return ui.ready;},get role(){return FB.role;},base:BASE,ui:ui,render:render,
  addStrings:function(o){for(var k in o)L[k]=o[k];},t:t,pick:pick,esc:esc,jp:jp,isoAdd:isoAdd,isoDow:isoDow,hm:hm,minsOf:minsOf,fmtShort:fmtShort,kiddushPlanned:kiddushPlanned,fmtDate:fmtDate,gregLong:gregLong,locale:locale,DOW:DOW,
  dayInfo:dayInfo,weekInfo:weekInfo,shabbatName:shabbatName,chanukahTonight:chanukahTonight,hebDate:hebDate,parshaText:parshaText,seasonal:seasonal,isShabbatNow:isShabbatNow,restAt:restAt,clockNow:clockNow,clockOk:clockOk,ZKEYS:ZKEYS,zText:zText,
  dayTimes:dayTimes,entryTime:entryTime,ruleText:ruleText,daysLabel:daysLabel,nextTefillah:nextTefillah,inText:inText,weekdayList:weekdayList,shabbatList:shabbatList,shiurList:shiurList,shiurimOn:shiurimOn,
  noticeOn:noticeOn,sponsorsFor:sponsorsFor,mazalFor:mazalFor,simchasFor:simchasFor,refuahFor:refuahFor,yahrzeitsFor:yahrzeitsFor,urgentText:urgentText,docsFor:docsFor,docHtml:docHtml,docLink:docLink,
  imgAttr:imgAttr,imgUrl:imgUrl,preload:preload,qrSvg:qrSvg,safeUrl:safeUrl,siteUrl:siteUrl,TSCALE:TSCALE,keepAwake:keepAwake,
  HMONTHS:HMONTHS,yahrzeitIso:yahrzeitIso,birthdaysFor:birthdaysFor,memorialFor:memorialFor,memName:memName,hdateIn:hdateIn,isoOfH:isoOfH,civil:civil,submit:submitItem,logError:logError,subKey:subKey,liveKeys:liveKeys,get canSubmit(){return !!FB.db;},toast:toast
};
window.SHUL_API=API;

/* ---------- boot ---------- */
if(window.SHUL_EMULATOR)window.T={ui:ui,render:render,get draft(){return draft;},get state(){return state;},setLang:function(l){lang=l;render();}};/* test hook, local emulator only */
if(route()==='manage'&&hashTab())ui.tab=hashTab();
render();
fbInit();
setTimeout(function(){if(!ui.ready)loadSeed().then(function(sd){if(!ui.ready){state=normalize(clone(sd));base=clone(state);draft=clone(state);ready();}});},4000);
})();
