/* Siach HaSadeh, version 3: the shul under its own sky.
   Website: the shul's own wall and flag stand at the bottom of the night-blue header, with the next tefillah above them,
   then five Jerusalem-stone blocks. TV board: a slim header, fixed times and community columns, and a rotating centre
   (notices, yahrzeits, the memorial wall, sponsors, Halacha Yomit, holiday, fast and Omer screens).
   Holiday themes switch on by themselves from the calendar. Same data, engine and board manager as v1/v2 (../app.js). */
(function(){
'use strict';
var A=null,ART=window.SHUL_ART||{emblem:function(){return '';},chanukiah:function(){return '';},has:function(){return false;}};
var D={dr:'',drArg:'',focusDr:false,ni:0,lastMin:-1,slide:0,slideT:null,scT:null,sc:{pos:0,hold:90},theme:null,
  send:{type:'',done:false,err:'',busy:false,greg:false,v:{}}};
function Hc(){return window.hebcal;}
function LY(){return window.HebcalLeyning;}
var reduce=function(){return !!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);};

var STR={
  v3_next:['התפילה הבאה','Next tefillah'], v3_today:['תפילות היום','Today\'s tefillot'], v3_tomorrow_t:['תפילות מחר','Tomorrow\'s tefillot'],
  v3_shiurim:['שיעורים','Shiurim'], v3_daf_today:['היום: {d}','Today: {d}'], v3_full:['לוח הזמנים המלא','Full schedule'],
  v3_haft:['הפטרה: {h}','Haftarah: {h}'], v3_erev:['ערב שבת','Friday'], v3_shabbat_day:['שבת','Shabbat'], v3_shabbat_of:['שבת {p}','Shabbat {p}'],
  v3_kiddush_cta:['להקדשת הקידוש','Sponsor the Kiddush'],
  v3_notices:['הודעות','Notices'], v3_all_notices:['כל ההודעות','All notices'], v3_prev:['ההודעה הקודמת','Previous notice'], v3_nextn:['ההודעה הבאה','Next notice'], v3_of:['{a} מתוך {b}','{a} of {b}'],
  v3_comm:['השבוע בקהילה','This week in the community'],
  v3_c_mazal:['מזל טוב','Mazal tov'], v3_c_simcha:['שמחות קרובות','Upcoming simchas'], v3_c_birthday:['ימי הולדת','Birthdays'], v3_c_yahrzeit:['יארצייט','Yahrzeits'], v3_c_refuah:['רפואה שלמה','Refuah shleimah'],
  v3_send_mazal:['+ שליחת מזל טוב','+ Send a mazal tov'], v3_send_simcha:['+ שליחת שמחה','+ Send a simcha'], v3_send_birthday:['+ שליחת יום הולדת','+ Send a birthday'], v3_send_yahrzeit:['+ שליחת יארצייט','+ Send a yahrzeit'], v3_send_refuah:['+ הוספת שם','+ Add a name'],
  v3_c_none:['אין עדיין השבוע','None yet this week'],
  v3_give:['תרומה לבית הכנסת','Donate to the shul'], v3_more_give:['העברה בנקאית ודרכים נוספות','Bank transfer and other ways'],
  v3_simchas_all:['לוח שמחות','Simchas calendar'], v3_docs:['פרוטוקולים ומסמכים','Minutes and documents'], v3_contact:['הגעה ויצירת קשר','Directions and contact'],
  v3_screen:['מסך בית הכנסת','Shul screen'], v3_board:['כניסת חברי ועד','Board sign-in'], v3_manage:['ניהול','Manage'], v3_close:['סגירה','Close'],
  v3_old:['העיצובים הקודמים','Previous designs'], v3_v1:['גרסה 1','Version 1'], v3_v2:['גרסה 2','Version 2'],
  v3_kiddush_how:['להקדשת קידוש, סעודה שלישית או שיעור, פנו לגבאי{g}.','To sponsor a Kiddush, Seudah Shlishit or a shiur, speak to the gabbai{g}.'],
  v3_wall_alt:['חזית בית הכנסת שיח השדה, עם שם בית הכנסת באותיות מתכת ודגל ישראל','The front wall of the Siach HaSadeh shul, its name in metal letters and the Israeli flag'],
  /* send-in form */
  v3_send_title:['שליחה לקהילה','Send to the community'], v3_what:['מה תרצו לשלוח?','What would you like to send?'],
  f3_text:['נוסח הברכה','Your message'], f3_text_ph:['למשל: מזל טוב למשפחת כהן להולדת הבת','e.g. Mazal tov to the Cohen family on the birth of their daughter'],
  f3_from:['להציג מתאריך','Show from'], f3_until:['עד תאריך','Until'],
  f3_date:['תאריך השמחה','Date'], f3_title:['מה השמחה','What is the simcha'], f3_title_ph:['למשל: בר המצווה של נועם כהן','e.g. Noam Cohen\'s bar mitzvah'], f3_details:['שעה ומקום (לא חובה)','Time and place (optional)'],
  f3_who_yahrzeit:['שם הנפטר או הנפטרת','Name of the departed'], f3_who_yahrzeit_ph:['למשל: משה בן אברהם','e.g. Moshe ben Avraham'],
  f3_hdate_yahrzeit:['תאריך הפטירה העברי','Hebrew date of passing'], f3_hdate_birthday:['יום ההולדת העברי','Hebrew birthday'],
  f3_hday:['יום','Day'], f3_hmonth:['חודש','Month'], f3_hyear:['שנה (לא חובה)','Year (optional)'], f3_hyear_ph:['למשל: תשמ״ח','e.g. 5748'],
  f3_greg_q:['יודעים רק את התאריך הלועזי?','Only know the regular date?'], f3_greg:['התאריך הלועזי','Regular date'], f3_after:['אחרי השקיעה','After sunset'], f3_greg_res:['התאריך העברי: {d}','Hebrew date: {d}'],
  f3_rel:['קרבה, בגוף שלישי (לא חובה)','Relationship, in the third person (optional)'], f3_rel_ph:['למשל: אביו של ראובן לוי','e.g. father of Reuven Levi'],
  f3_who_refuah:['שם לרפואה','Name for a refuah'], f3_who_refuah_ph:['למשל: יעקב בן שרה','e.g. Yaakov ben Sarah'], f3_until_opt:['עד תאריך (לא חובה)','Until (optional)'],
  f3_who_birthday:['של מי יום ההולדת','Whose birthday'], f3_who_birthday_ph:['למשל: שירה כהן','e.g. Shira Cohen'],
  f3_name:['השם שלך','Your name'], f3_phone:['הטלפון שלך (לא חובה)','Your phone (optional)'],
  f3_email:['האימייל שלך (לא חובה)','Your email (optional)'], f3_email_hint:['נכתוב לך כשזה יאושר. עותק של ההודעה נשמר בתיבת הדואר של בית הכנסת.','We\'ll email you once it\'s approved. The shul\'s mailbox keeps a copy of that email.'],
  f3_privacy_yz:['היארצייט יופיע באתר ובמסך בית הכנסת אחרי אישור הגבאים. השם, הטלפון והאימייל שלך לא מוצגים: רק הגבאים רואים אותם. הם נשמרים עם היארצייט, כדי שהגבאים יידעו למי לפנות ויוכלו לשלוח תזכורת אם ביקשת, ונמחקים כשהיארצייט יורד מהרשימה.','The yahrzeit appears on the website and the shul screen once the gabbaim approve it. Your name, phone and email are not shown: only the gabbaim see them. They\'re kept with the yahrzeit, so the gabbaim know whom to contact and can send the reminder if you asked for one, and they\'re deleted when the yahrzeit is taken off the list.'],
  f3_sh_title:['נושא השיעור','Topic'], f3_sh_title_ph:['למשל: הלכות שבת','e.g. Hilchot Shabbat'], f3_sh_who:['מי מעביר','Who gives it'], f3_sh_who_ph:['למשל: הרב משה כהן','e.g. Rabbi Moshe Cohen'],
  f3_sh_when:['מתי','When'], f3_sh_weekly:['כל שבוע','Every week'], f3_sh_once:['פעם אחת','Once'], f3_sh_days:['באילו ימים','Which days'], f3_sh_date:['תאריך','Date'], f3_sh_time:['שעה','Time'],
  f3_sh_where:['מקום ופרטים (לא חובה)','Place and details (optional)'], f3_sh_where_ph:['למשל: בבית המדרש, לנשים','e.g. In the beit midrash, for women'],
  f3_sh_dnames:[['ראשון','שני','שלישי','רביעי','חמישי','שישי','שבת'],['Sun','Mon','Tue','Wed','Thu','Fri','Sat']],
  f3_remind:['שלחו לי תזכורת באימייל שבוע לפני היארצייט, בכל שנה','Email me a reminder a week before the yahrzeit, every year'], f3_remind_mail:['כדי לקבל תזכורת, צריך למלא אימייל.','To get the reminder, please add your email.'],
  f3_privacy:['זה יופיע באתר ובמסך בית הכנסת אחרי אישור הגבאים. השם, הטלפון והאימייל שלך לא מוצגים: רק הגבאים רואים אותם, והם נמחקים מהאתר אחרי שהגבאים מטפלים בשליחה.','This appears on the website and the shul screen once the gabbaim approve it. Your name, phone and email are not shown: only the gabbaim see them, and they are deleted from the site once the gabbaim have dealt with it.'],
  f3_submit:['שליחה לאישור','Send for approval'], f3_sending:['שולח…','Sending…'],
  f3_done_t:['תודה, קיבלנו','Thank you, we have it'], f3_done:['זה יופיע באתר ובמסך אחרי שהגבאים יאשרו.','It will appear on the website and the screen once the gabbaim approve it.'], f3_another:['שליחה נוספת','Send another'],
  f3_done_mail:['נעדכן אותך באימייל כשזה יאושר.','We\'ll email you once it\'s approved.'],
  f3_req:['צריך למלא את השדות המסומנים.','Please fill in the marked fields.'], f3_phone_bad:['מספר הטלפון לא נראה תקין.','That phone number doesn\'t look right.'], f3_email_bad:['כתובת האימייל לא נראית תקינה.','That email address doesn\'t look right.'],
  f3_dup_sent:['כבר שלחת את זה מהמכשיר הזה. זה יופיע אחרי שהגבאים יאשרו.','You\'ve already sent this from this device. It will appear once the gabbaim approve it.'],
  f3_dup_live:['זה כבר מופיע באתר, כך שאין צורך לשלוח שוב.','This is already on the website, so there\'s no need to send it again.'],
  f3_name_short:['נא לכתוב שם מלא, לפחות שתי אותיות.','Please write your full name, at least two letters.'], f3_date_bad:['התאריך המסומן לא תקין. בדקו אותו ונסו שוב.','The marked date isn\'t valid. Check it and try again.'],
  f3_refused:['השליחה לא התקבלה. נסו שוב בעוד דקה, ואם זה חוזר, ספרו לגבאי.','It didn\'t go through. Try again in a minute, and if it keeps happening, please tell the gabbai.'],
  f3_fail:['השליחה לא הצליחה. נסו שוב בעוד כמה דקות.','Sending didn\'t work. Try again in a few minutes.'], f3_offline:['אין חיבור לאינטרנט. נסו שוב כשיהיה חיבור.','You\'re offline. Try again when you\'re connected.'],
  f3_required:['חובה','required'],
  /* dates and TV */
  v3_leil:['ליל {d}','{d} night'], v3_leil_shabbat:['ליל שבת','Friday night'], v3_motzash:['מוצאי שבת','Motzaei Shabbat'],
  v3_kind:['בית כנסת בצמח השדה, מעלה אדומים','Tzemach HaSadeh, Ma\'ale Adumim'],
  v3_chan_nr:['חנוכה, נר {o}','Chanukah, {o} candle'], v3_zot:['זאת חנוכה','Zot Chanukah'], v3_erev_chan:['ערב חנוכה','Erev Chanukah'],
  v3_yz_title:['יארצייט השבוע','This week\'s yahrzeits'], v3_nishmat:['תהא נשמתם צרורה בצרור החיים','May their souls be bound up in the bond of life'],
  v3_d_today:['היום','Today'], v3_d_tom:['מחר','Tomorrow'], v3_d_tom_fri:['מחר, ערב שבת','Tomorrow, Friday'], v3_d_shabbat:['בשבת קודש','On Shabbat'], v3_d_on:['ביום {d}','On {d}'],
  v3_mem_title:['לוח הזיכרון','Memorial wall'], v3_mem_today:['יום הפטירה היום','Yahrzeit today'], v3_mem_month:['חודש הפטירה','Month of passing'], v3_mem_first:['השנה הראשונה','First year'], v3_mem_by:['הונצח על ידי {b}','Dedicated by {b}'],
  v3_sp_title:['השבת תרומת','This Shabbat, donated by'], v3_sp_thanks:['תודה למשפחות שהקדישו השבוע','Thank you to this week\'s sponsors'], v3_sp_cta:['רוצים להקדיש קידוש, סעודה שלישית או שיעור? פנו לגבאים.','Want to sponsor a Kiddush, Seudah Shlishit or a shiur? Speak to the gabbaim.'],
  v3_hal_title:['הלכה יומית','Halacha Yomit'], v3_hal_seif:['סעיף {s}','Se\'if {s}'], v3_hal_full:['ההלכה המלאה עם המפרשים','The full halacha with commentaries'], v3_hal_scan:['סרקו לקריאה בספריא','Scan to read it on Sefaria'], v3_hal_src:['הטקסט מספריא','Text from Sefaria'],
  v3_next_up:['בהמשך','Coming up'],
  v3_tonight_n:['הלילה מדליקים {n} נרות','Tonight we light {n} candles'], v3_tonight_1:['הלילה מדליקים נר אחד','Tonight we light one candle'],
  v43_chan:['הדלקת נרות חנוכה','Chanukah candles'], v43_chan_fri:['לפני נרות שבת','before the Shabbat candles'], v43_chan_motz:['אחרי הבדלה','after Havdalah'],
  v43_fly_open:['פתיחת המודעה בגודל מלא','Open the flyer full size'],
  v43_send_comm:['+ שליחה לקהילה','+ Send to the community'], v43_comm_empty:['עוד אין עדכונים השבוע.','Nothing posted this week yet.'],
  v3_sunset:['שקיעה','Sunset'], v3_tzeit:['צאת הכוכבים','Nightfall'], v3_read_tmr:['קריאת התורה מחר','Tomorrow\'s Torah reading'], v3_read_today:['קריאת התורה היום','Today\'s Torah reading'],
  v3_fast_start:['תחילת הצום','Fast begins'], v3_fast_end:['סיום הצום','Fast ends'], v3_fast_tmr:['מחר: {n}','Tomorrow: {n}'],
  v3_reading:['קריאת התורה','Torah reading'], v3_reading_both:['{r}, בשחרית ובמנחה','{r}, at Shacharit and Mincha'], v3_in_tefilla:['בתפילה','In davening'], v3_fast_adds:['עננו, סליחות ואבינו מלכנו','Aneinu, Selichot and Avinu Malkeinu'],
  v3_kaddish_klali:['יום הקדיש הכללי','Yom HaKaddish HaKlali'], v3_kaddish_klali_d:['לזכר הנספים בשואה שיום מותם אינו ידוע','For Holocaust victims whose day of death is unknown'],
  v3_omer_t:['ספירת העומר','Sefirat HaOmer'], v3_omer_tonight:['הלילה סופרים','Tonight we count'],
  v3_hallel_bracha:['הלל בברכה','Hallel with a bracha'], v3_in_shacharit:['בתפילת שחרית','At Shacharit'],
  v3_atz_n:['יום העצמאות ה־{n} למדינת ישראל','Israel\'s {n}th Independence Day'], v3_yy_n:['{n} שנים לאיחוד ירושלים','{n} years since Jerusalem was reunited'],
  v3_siren_eve:['צפירה בערב','Evening siren'], v3_siren_day:['צפירה בבוקר','Morning siren'], v3_yehi:['יהי זכרם ברוך','May their memory be a blessing'],
  v3_candles:['הדלקת נרות','Candle lighting'], v3_chag_end:['צאת החג','Yom Tov ends'], v3_shab_end:['צאת השבת','Shabbat ends'],
  v3_shabbat_shalom:['שבת שלום','Shabbat Shalom'], v3_chag_sameach:['חג שמח','Chag Sameach'],
  v3_aneinu:['עננו','Aneinu'], v3_selichot:['סליחות','Selichot'], v3_avinu:['אבינו מלכנו','Avinu Malkeinu'],
  g_rh:['שנה טובה ומתוקה','Shana Tova U\'Metuka'], g_yk:['גמר חתימה טובה','G\'mar Chatima Tova'], g_sukkot:['חג סוכות שמח','Chag Sukkot Sameach'], g_moadim:['מועדים לשמחה','Moadim LeSimcha'],
  g_simchat:['חג שמח','Chag Sameach'], g_chanukah:['חנוכה שמח','Happy Chanukah'], g_tubishvat:['ט״ו בשבט שמח','Happy Tu BiShvat'], g_purim:['פורים שמח','Purim Sameach'],
  g_pesach:['חג כשר ושמח','Chag Kasher V\'Sameach'], g_lag:['ל״ג בעומר שמח','Happy Lag BaOmer'], g_shavuot:['חג שבועות שמח','Chag Shavuot Sameach'],
  g_atzmaut:['חג עצמאות שמח','Chag Atzmaut Sameach'], g_yerushalayim:['יום ירושלים שמח','Happy Yom Yerushalayim'], g_rc:['חודש טוב','Chodesh Tov'],
  v3_give_scan:['סרקו לתרומה','Scan to donate'],
  v4_print:['הדפסה','Print'],
  v4_give_simcha:['לכבוד השמחה, רוצים להוסיף תרומה לבית הכנסת?','In honour of the simcha, would you like to add a donation to the shul?'],
  v4_give_refuah:['לזכות רפואה שלמה, רוצים לתרום לבית הכנסת?','For a refuah shleimah, would you like to donate to the shul?'],
  v4_give_yz:['לעילוי הנשמה, רוצים לתרום לבית הכנסת?','In their memory, would you like to donate to the shul?'],
  v4_give_yz_n:['לעילוי נשמת {n}, רוצים לתרום לבית הכנסת?','In memory of {n}, would you like to donate to the shul?'],
  v3_welcome:['ברוכים הבאים לבית הכנסת שיח השדה','Welcome to Siach HaSadeh']
};
var WD={he:['ראשון','שני','שלישי','רביעי','חמישי','שישי','שבת'],en:['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']};
var ORD={he:['ראשון','שני','שלישי','רביעי','חמישי','שישי','שביעי','שמיני'],en:['1st','2nd','3rd','4th','5th','6th','7th','8th']};

/* ---------- small helpers ---------- */
function T(k,v,lg){return A.t(k,v,lg);}
function E(s){return A.esc(s);}
function pad(n){return String(n).padStart(2,'0');}
function rtl(lg){return (lg||A.lang)==='he';}
function inLong(mins,lg){
  var h=Math.floor(mins/60),m=mins%60;
  if(rtl(lg)){var dm=function(n){return n===1?'דקה':n+' דקות';};if(!h)return 'בעוד '+dm(m);return 'בעוד '+(h===1?'שעה':(h===2?'שעתיים':h+' שעות'))+(m?' ו־'+dm(m):'');}
  return 'in '+(h?h+' hr'+(m?' '+m+' min':''):m+' min');
}
function cp(txt){return '<span class="cp"><bdi dir="ltr">'+E(txt)+'</bdi><button type="button" data-act="copy" data-text="'+E(txt)+'">'+E(T('copy'))+'</button></span>';}
function gem(n){var H=Hc();try{return H?H.gematriya(n):String(n);}catch(e){return String(n);}}
function nik(s){return String(s||'').replace(/־/g,'-').replace(/[֑-ׇ]/g,'');}
function daysBetween(a,b){return Math.round((Date.parse(b+'T12:00:00Z')-Date.parse(a+'T12:00:00Z'))/864e5);}
function noticeHas(n){return !!(n.image||String(n.titleHe||n.titleEn||'').trim()||String(n.bodyHe||n.bodyEn||'').trim());}
var IC={
  zoom:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  print:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9V4h10v5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><rect x="3.5" y="9" width="17" height="8" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M7 14h10v6H7z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  week:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 9.5h17M8 3v4M16 3v4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  simchas:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5h5l-.6 5.2a2 2 0 0 1-3.8 0zM9.5 10.8v8M7 19h5M14.5 6.5h5l-.6 5.2a2 2 0 0 1-3.8 0zM17 13.8v5.2M14.5 19.2h5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  docs:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5h7.5L19 8v12.5H7z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M14.5 3.5V8H19M10 12h6M10 15.5h6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  contact:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="10" r="2.3" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
  give:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.3-7-9.6A4 4 0 0 1 12 8a4 4 0 0 1 7 2.4C19 15.7 12 20 12 20z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  x:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  fwd:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  back:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  candle:'<svg viewBox="0 0 28 44" aria-hidden="true"><path d="M14 2c4 6 6 9 6 12a6 6 0 0 1-12 0c0-3 2-6 6-12z" fill="var(--flame,#F2B94B)"/><rect x="9" y="21" width="10" height="20" rx="2" fill="#F3EBDD" stroke="#B8A27C"/></svg>'
};

/* ---------- calendar layer: sunset rollover, themes, readings ---------- */
/* After sunset the Hebrew date and day move on ("ליל שישי"), except at the end of Shabbat or Yom Tov, which holds until nightfall. */
function ctx(S,now){
  now=now||(A.clockNow?A.clockNow():new Date());var P=A.jp(now),di=A.dayInfo(P.iso,S.shul),sh=di&&di.zm&&di.zm.shkia;
  /* v7 (owner, 4 Dec): the Jewish day starts in the evening. It turns at sunset, and on Friday and holiday eves at candle lighting, when the
     Shabbat board starts (candle lighting is before sunset only then: on a Saturday night into Yom Tov it is after, and sunset stays). */
  var sw=sh&&di.candles&&di.candles.getTime()<sh.getTime()?di.candles:sh;
  var eve=!!(sw&&now.getTime()>=sw.getTime());
  /* The prayer notes still turn at sunset: Mincha after candle lighting on Friday is Friday's Mincha (release review, 4 Dec). */
  var night=!!(sh&&now.getTime()>=sh.getTime());
  /* v6 (found 2 Dec): from sunset until Shabbat or Yom Tov ends, it is still that day: the header, the parasha and the times don't move
     to the next week until nightfall. Only when the next day is not Shabbat or Yom Tov too (then the evening is its eve, as before). */
  if(eve&&A.restAt&&A.restAt(S.shul,now)&&!A.restAt(S.shul,new Date(now.getTime()+3*3600e3))){eve=false;night=false;}
  var eIso=eve?A.isoAdd(P.iso,1):P.iso,edi=eve?A.dayInfo(eIso,S.shul):di;
  return {now:now,P:P,di:di,eve:eve,night:night,eIso:eIso,edi:edi,shul:S.shul};
}
function hebLong(hd,lg){
  if(!hd)return '';
  try{if(!rtl(lg))return hd.render('en');var p=hd.renderGematriya(true).split(' ');if(p.length<3)return p.join(' ');return p[0]+' ב'+p.slice(1,-1).join(' ')+' '+p[p.length-1];}catch(e){return '';}
}
function ptLabel(pt,lg){if(!pt)return '';return /^(פרשת|Parashat|Parshat)/.test(pt)?pt:T('v3_shabbat_of',{p:pt},lg);}
function dayLine(c,lg){
  var d=c.P.dow,pre='';
  if(c.eve)pre=d===5?T('v3_leil_shabbat',null,lg):(d===6?T('v3_motzash',null,lg):T('v3_leil',{d:WD[rtl(lg)?'he':'en'][(d+1)%7]},lg));
  var h=hebLong(c.edi&&c.edi.hd,lg);return pre?pre+', '+h:h;
}
var KEEP_MODERN={"Yom HaShoah":1,"Yom HaZikaron":1,"Yom HaAtzma'ut":1,"Yom Yerushalayim":1,"Swords of Iron War Memorial Day":1};
var DROP={"Chag HaBanot":1,"Rosh Hashana LaBehemot":1};
function holsOf(di){
  var H=Hc();if(!di||!H)return [];
  return di.hol.filter(function(e){var d=e.getDesc();if(e.getFlags()&H.flags.MODERN_HOLIDAY)return !!KEEP_MODERN[d];return !DROP[d];});
}
function descs(di){return holsOf(di).map(function(e){return e.getDesc();});}
var THEME_RULES=[
  [/^Rosh Hashana( \d+| II)?$/,'rh'],[/^Yom Kippur$/,'yk'],[/^Sukkot/,'sukkot'],[/^(Shmini Atzeret|Simchat Torah)/,'simchat'],
  [/^Chanukah: ([2-8] Candles|8th Day)/,'chanukah'],[/^Tu BiShvat$/,'tubishvat'],[/^(Purim|Shushan Purim)$/,'purim'],[/^Pesach [IV]/,'pesach'],[/^Lag BaOmer$/,'lag'],[/^Shavuot/,'shavuot'],
  [/^Yom HaShoah$/,'shoah'],[/^(Yom HaZikaron|Swords of Iron)/,'zikaron'],[/^Yom HaAtzma/,'atzmaut'],[/^Yom Yerushalayim$/,'yerushalayim'],
  [/^(Tzom Gedaliah|Asara B'Tevet|Ta'anit Esther|Tzom Tammuz|Tish'a B'Av)$/,'fast'],[/^Rosh Chodesh/,'rc']
];
function themeOfDi(di){var ds=descs(di);for(var i=0;i<THEME_RULES.length;i++){for(var j=0;j<ds.length;j++)if(THEME_RULES[i][0].test(ds[j]))return THEME_RULES[i][1];}return '';}
function themeNow(S,c){if(S.display.themes===false)return '';var th=themeOfDi(c.edi);return th;}
function evOf(di,re){var out=null;holsOf(di).forEach(function(e){if(!out&&re.test(e.getDesc()))out=e;});return out;}
function candlesOn(di){var e=evOf(di,/^Chanukah: \d Candles?$/);if(!e)return 0;var m=e.getDesc().match(/^Chanukah: (\d) Candles?$/);return m?+m[1]:0;}
/* The candle lit this civil evening (the calendar puts each candle on the civil date of its evening): for "tonight we light" and the lighting time. */
function candlesTonight(c){return candlesOn(c.di);}
/* v7 (owner, 4 Dec): the candle of the Jewish day. From the evening switch it is tonight's; in the daytime it is the one lit the night before
   (Shabbat morning of the first day: the first candle). */
function candleOfDay(c){if(c.eve)return candlesOn(c.di);return candlesOn(A.dayInfo(A.isoAdd(c.P.iso,-1),c.shul||A.state.shul));}
/* Header line: holidays of the (rolled-over) day, with Chanukah as "נר שלישי" and the Omer. */
function holLine(c,lg){
  var out=[],loc=A.locale(lg),chan=false;
  holsOf(c.edi).forEach(function(e){var d=e.getDesc();if(/^Chanukah/.test(d)){if(/^Chanukah: 8th Day$/.test(d))chan=true;return;}out.push(e.render(loc));});
  /* v7: the Jewish day's candle; the eighth day is "זאת חנוכה"; erev Chanukah in the daytime is "ערב חנוכה" */
  var n=candleOfDay(c);
  if(chan&&!c.eve)out.unshift(T('v3_zot',null,lg));
  else if(n)out.unshift(T('v3_chan_nr',{o:ORD[rtl(lg)?'he':'en'][n-1]},lg));
  else if(!c.eve&&candlesOn(c.di)===1)out.unshift(T('v3_erev_chan',null,lg));
  if(c.edi&&c.edi.omer)try{out.push(c.edi.omer.render(loc));}catch(e){}
  return out.filter(function(x,i){return x&&out.indexOf(x)===i;});
}
/* Tefillah notes, with the shul's customs on Yom HaAtzmaut and Yom Yerushalayim (Hallel with a bracha, no Tachanun). */
function chipsFor(c){
  /* After sunset the next prayer is that evening's Arvit, which belongs to the coming day: Friday night has Shabbat's Amida (no ותן טל ומטר), Motzei Shabbat a weekday Amida (with it). Only the Amida's additions apply at night; Hallel, Tachanun and fast-day notes are daytime. */
  if(c.night&&c.edi)return A.seasonal(c.edi,(c.P.dow+1)%7).filter(function(k){return /^s_(mashiv|tal|umatar|bracha|yaaleh|nissim)$/.test(k);});
  var out=A.seasonal(c.di,c.P.dow).slice(),ds=descs(c.di),nat=ds.some(function(d){return /^Yom HaAtzma|^Yom Yerushalayim$/.test(d);});
  var tomD=A.dayInfo(A.isoAdd(c.P.iso,1),c.shul||A.state.shul),eveNat=descs(tomD).some(function(d){return /^Yom HaAtzma|^Yom Yerushalayim$/.test(d);});
  if(nat){out=out.filter(function(k){return !/^s_tach|^s_notach|^s_hallel/.test(k);});out.push('s_notach','v3_hallel_bracha');}
  else if(eveNat&&out.indexOf('s_tach')>=0)out[out.indexOf('s_tach')]='s_tach_s';
  if(ds.some(function(d){return /^(Tzom Gedaliah|Asara B'Tevet|Ta'anit Esther|Tzom Tammuz)$/.test(d);}))out.push('v3_aneinu','v3_selichot','v3_avinu');
  if(ds.indexOf("Tish'a B'Av")>=0)out.push('v3_aneinu');
  return out;
}
/* Torah readings (Eretz Yisrael), from @hebcal/leyning */
var BOOKS={Genesis:['בראשית'],Exodus:['שמות'],Leviticus:['ויקרא'],Numbers:['במדבר'],Deuteronomy:['דברים'],Joshua:['יהושע'],Judges:['שופטים'],'I Samuel':['שמואל א׳'],'II Samuel':['שמואל ב׳'],'I Kings':['מלכים א׳'],'II Kings':['מלכים ב׳'],
  Isaiah:['ישעיהו'],Jeremiah:['ירמיהו'],Ezekiel:['יחזקאל'],Hosea:['הושע'],Joel:['יואל'],Amos:['עמוס'],Obadiah:['עובדיה'],Jonah:['יונה'],Micah:['מיכה'],Nahum:['נחום'],Habakkuk:['חבקוק'],Zephaniah:['צפניה'],Haggai:['חגי'],Zechariah:['זכריה'],Malachi:['מלאכי'],
  Esther:['אסתר'],Ruth:['רות'],Lamentations:['איכה'],'Song of Songs':['שיר השירים'],Ecclesiastes:['קהלת']};
function lyOn(iso){var L=LY();if(!L)return [];try{var r=L.getLeyningOnDate(new L.HDate(A.civil(iso)),true,true);return (Array.isArray(r)?r:[r]).filter(Boolean);}catch(e){return [];}}
function refHe(summary){
  return String(summary||'').split('; ').map(function(part){
    var m=part.match(/^([A-Za-z ]+?) (\d.*)$/);if(!m)return part;var bk=BOOKS[m[1]]?BOOKS[m[1]][0]:m[1];
    return bk+' '+m[2].split(', ').map(function(r){
      var q=r.match(/^(\d+):(\d+)(?:-(?:(\d+):)?(\d+))?$/);if(!q)return r;var c1=+q[1],v1=+q[2],c2=q[3]?+q[3]:c1,v2=q[4]?+q[4]:null;
      return gem(c1)+', '+gem(v1)+(v2==null?'':(c2!==c1?'–'+gem(c2)+', '+gem(v2):'–'+gem(v2)));
    }).join('; ');
  }).join('; ');
}
function readingInfo(iso,lg){
  var list=lyOn(iso);if(!list.length)return null;var r=list[0],he=rtl(lg);
  return {name:he?nik(r.name&&r.name.he):(r.name&&r.name.en),ref:he?refHe(r.summary):r.summary,all:list};
}
function haftShort(iso,lg){
  var list=lyOn(iso),h=null;list.forEach(function(r){if(!h&&r.haft)h=r.haft;});if(!h)return '';
  var hs=Array.isArray(h)?h:[h],k=hs[0].k;return rtl(lg)?(BOOKS[k]?BOOKS[k][0]:k):k;
}
function fastTimes(S,iso){
  var H=Hc(),di=A.dayInfo(iso,S.shul),out={};if(!H||!di)return out;
  [A.isoAdd(iso,-1),iso].forEach(function(d){try{H.HebrewCalendar.calendar({start:A.civil(d),end:A.civil(d),location:di.loc,il:true,candlelighting:true}).forEach(function(e){var x=e.getDesc();if(x==='Fast begins'&&e.eventTime)out.begin=e.eventTime;if(x==='Fast ends'&&e.eventTime)out.end=e.eventTime;});}catch(e){}});
  return out;
}
function omerText(n,lg){
  if(!n)return '';var w=Math.floor(n/7),d=n%7;
  if(rtl(lg)){var s=(n===1?'יום אחד':n+' יום');if(w)s+=', שהם '+(w===1?'שבוע אחד':w+' שבועות')+(d?(d===1?' ויום אחד':' ו־'+d+' ימים'):'');return s;}
  return 'Day '+n+(w?': '+w+' week'+(w>1?'s':'')+(d?' and '+d+' day'+(d>1?'s':''):''):'');
}
/* Halacha Yomit and today's daf, from Sefaria's daily learning calendar; kept for offline use. The TV shows the portion's first se'if (v4.5). */
var HAL_KEY='shul-v3-halacha',HAL_BUSY=false;
function halRead(){try{return JSON.parse(localStorage.getItem(HAL_KEY)||'null');}catch(e){return null;}}
function halToday(){var h=halRead(),iso=A.jp().iso;return h&&h.date===iso?h:null;}
function strip(s){return String(s||'').replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').replace(/&[a-z]+;/g,' ').replace(/\s+/g,' ').trim();}
function flat(x){return Array.isArray(x)?x.reduce(function(a,y){return a.concat(flat(y));},[]):[x];}
function halFetch(cb){
  var iso=A.jp().iso,cur=halRead();if(HAL_BUSY||(cur&&cur.date===iso&&cur.text&&cur.text.length)||navigator.onLine===false)return;
  HAL_BUSY=true;var a=iso.split('-');
  fetch('https://www.sefaria.org/api/calendars?timezone=Asia/Jerusalem&diaspora=0&year='+a[0]+'&month='+(+a[1])+'&day='+(+a[2]),{cache:'no-cache'}).then(function(r){return r.json();}).then(function(j){
    var items=(j&&j.calendar_items)||[],pick=function(n){return items.filter(function(x){return x.title&&x.title.en===n;})[0];},hy=pick('Halakhah Yomit'),dy=pick('Daf Yomi');
    var rec={date:iso,daf:dy?{he:dy.displayValue.he,en:dy.displayValue.en}:null,ref:hy?hy.ref:'',url:hy?hy.url:'',he:hy?hy.displayValue.he:'',en:hy?hy.displayValue.en:'',text:[]};
    if(!hy||!/^[\w,.\-:' ]+$/.test(hy.url||''))return rec;
    return fetch('https://www.sefaria.org/api/v3/texts/'+encodeURIComponent(hy.url)+'?version=hebrew&return_format=text_only').then(function(r){return r.json();}).then(function(t){
      var v=(t&&t.versions||[])[0];rec.text=flat(v?v.text:[]).map(strip).filter(Boolean).slice(0,20);return rec;
    }).catch(function(){return rec;});
  }).then(function(rec){if(rec&&(rec.ref||rec.daf)){try{localStorage.setItem(HAL_KEY,JSON.stringify(rec));}catch(e){}if(cb)cb();}}).catch(function(){}).then(function(){HAL_BUSY=false;});
}
function dafLabel(d,lg){d=String(d);var i=d.lastIndexOf(' ');if(i<1)return d;var m=d.slice(0,i),p=d.slice(i+1);return rtl(lg)?'מסכת '+m+', דף '+p:m+', daf '+p;}
function dafToday(lg){var h=halToday();return h&&h.daf?(rtl(lg)?h.daf.he:h.daf.en):'';}
function isDaf(e){return /דף|daf/i.test((e.nameHe||'')+' '+(e.nameEn||''));}

/* ---------- people: yahrzeits, memorial wall, birthdays ---------- */
function relDay(from,iso,lg){
  var n=daysBetween(from,iso),dw=A.isoDow(iso);
  if(n<=0)return T('v3_d_today',null,lg);if(n===1)return T(dw===5?'v3_d_tom_fri':'v3_d_tom',null,lg);if(dw===6)return T('v3_d_shabbat',null,lg);
  return T('v3_d_on',{d:WD[rtl(lg)?'he':'en'][dw]},lg);
}
function hShort(hd,lg){if(!hd)return '';try{if(!rtl(lg))return hd.render('en').replace(/,? \d{4}$/,'');var p=hd.renderGematriya(true).split(' ');return p[0]+' ב'+p.slice(1,-1).join(' ');}catch(e){return '';}}
function origHd(x){var H=Hc();if(!H||!x.hday||!x.hmonth)return null;var mv=String(x.hmonth),m=mv==='12L'?12:+mv,leap=(mv==='12L'||mv==='13');try{return new H.HDate(+x.hday,m,+x.hyear||(leap?5784:5785));}catch(e){return null;}}
function memModel(S,c){
  var H=Hc(),items=A.memorialFor(S,c.P.iso);if(!H||!c.edi)return {featured:[],rest:[]};
  var today=c.edi.hd,hy=today.getFullYear(),tAbs=today.abs(),list=items.map(function(m){
    var o=origHd(m),y=null,isToday=false,month=false,first=false;
    if(o){try{y=H.HebrewCalendar.getYahrzeit(hy,o);}catch(e){}
      if(y){isToday=y.abs()===tAbs;month=y.getMonth()===today.getMonth();}
      if(+m.hyear){try{var a1=H.HebrewCalendar.getYahrzeit(o.getFullYear()+1,o);first=tAbs>=o.abs()&&a1&&tAbs<a1.abs();}catch(e){}}}
    return {m:m,o:o,today:isToday,month:month,first:first};
  });
  var name=function(x){return A.memName(x.m,'he');};
  list.sort(function(a,b){return (b.first-a.first)||(b.month-a.month)||name(a).localeCompare(name(b),'he');});
  return {featured:list.filter(function(x){return x.today;}),rest:list.filter(function(x){return !x.today;})};
}

/* ---------- website ---------- */
function urgent(S,iso,lg){var u=A.urgentText(S,iso,lg);return u?'<div class="urg" role="alert"><b aria-hidden="true">!</b><span>'+E(u)+'</span></div>':'';}
function home(){
  var S=A.state,c=ctx(S),th=themeNow(S,c);D.theme=th;
  if(D.ni>=noticeList(S,c.P.iso,c.P.dow).length)D.ni=0;
  return '<div class="v3" data-theme="'+E(th)+'">'+urgent(S,c.P.iso)+
    '<header class="hd" id="hd">'+hdInner(S,c,th)+'</header>'+
    '<main class="wall" id="wall">'+blkToday(S,c)+blkShabbat(S,c)+blkNotices(S,c)+blkComm(S,c)+blkGive(S)+'</main>'+
    '<p class="sbf"><a class="lnk" href="'+E(A.base+'admin/')+'#manage">'+E(A.role?T('v3_manage'):T('v3_board'))+'</a></p>'+
    '<p class="rc-note rc-m">'+A.rcNote()+'</p>'+dock(S)+'</div>'+(D.dr?drawer(S,D.dr):'');
}
function emblemFor(th,c,small){
  if(!th)return '';if(th==='chanukah'){var n=candleOfDay(c)||8;return ART.chanukiah(n,T('g_chanukah'));}return ART.emblem(th);
}
function hdInner(S,c,th){
  var lg=A.lang;
  var tools='<div class="hd-tools"><h1 class="hd-name">'+E(A.pick(S.shul,'name'))+'</h1><span class="hd-tr">'+
    '<span class="seg" role="group" aria-label="Language / שפה"><button type="button" data-act="lang" data-lang="he" aria-pressed="'+(lg==='he')+'" lang="he">עברית</button><button type="button" data-act="lang" data-lang="en" aria-pressed="'+(lg==='en')+'" lang="en">English</button></span></span></div>';
  return '<i class="hd-stars" aria-hidden="true"></i><img class="hd-wall" src="'+E(A.base)+'v3/img/wall.webp" width="1024" height="738" alt="'+E(T('v3_wall_alt'))+'">'+tools+'<div class="hd-text" id="hd-text">'+hdText(S,c,th)+'</div>';
}
function hdText(S,c,th){
  var lg=A.lang,nx=A.nextTefillah(S,c.now),wk=A.weekInfo(c.eIso,S.shul),pt=ptLabel(A.parshaText(wk)),hl=holLine(c,lg),chips=chipsFor(c),emb=emblemFor(th,c);
  var nxH=nx?'<p class="nx-k">'+E(T('v3_next'))+'</p><div class="nx-r"><b class="nx-t">'+E(nx.time)+'</b><span class="nx-n"><b>'+E(A.pick(nx.e,'name'))+'</b><small>'+E(nx.tomorrow?T('tomorrow'):inLong(nx.mins))+'</small></span></div>':'<p class="nx-k">'+E(T('none_today'))+'</p>';
  return '<p class="hd-when"><b>'+E(dayLine(c,lg))+'</b><span>'+E(A.gregLong(c.P.iso))+'</span>'+(pt?'<span>'+E(pt)+'</span>':'')+'</p>'+
    (hl.length?'<p class="hd-hol">'+(emb?'<span class="hd-emb" aria-hidden="true">'+emb+'</span>':'')+hl.map(function(h){return '<span>'+E(h)+'</span>';}).join('')+'</p>':'')+
    '<div class="nx" id="v3-next" aria-live="polite">'+nxH+'</div>'+
    (chips.length?'<p class="chips">'+chips.map(function(k){return '<span>'+E(T(k))+'</span>';}).join('')+'</p>':'');
}
function rowList(list,cls){return '<ol class="rows'+(cls?' '+cls:'')+'">'+list.map(function(x){return '<li class="'+(x.cls||'')+'"><span class="nm">'+E(x.name)+(x.sub?'<small>'+E(x.sub)+'</small>':'')+'</span><b class="tm">'+E(x.time||'—')+'</b></li>';}).join('')+'</ol>';}
function todayModel(S,c){
  var now=c.P.hh*60+c.P.mm,iso=c.P.iso,all=A.dayTimes(S,iso,true).filter(function(x){return x.time;}),tomorrow=false;
  var last=all.length?A.minsOf(all[all.length-1].time):0;
  if(c.eve&&now>last+20){iso=A.isoAdd(iso,1);all=A.dayTimes(S,iso,true).filter(function(x){return x.time;});tomorrow=true;}
  var nx=A.nextTefillah(S,c.now),daf=dafToday();
  var map=function(x){var past=!tomorrow&&A.minsOf(x.time)<now,isN=nx&&nx.e===x.e&&nx.time===x.time,tch=x.e.group==='shiur'?A.pick(x.e,'teacher'):'',note=A.pick(x.e,'note');
    var sub=[x.e.group==='shiur'&&isDaf(x.e)&&daf&&!tomorrow?T('v3_daf_today',{d:daf}):'',tch,note].filter(Boolean).join(', ');
    return {name:A.pick(x.e,'name'),time:x.time,sub:sub,cls:(past?'past':'')+(isN?' next':'')};};
  var tef=all.filter(function(x){return x.e.group!=='shiur';}).map(map),cr=chanRow(S,iso,A.lang);
  if(cr){cr.cls='cdl'+(!tomorrow&&A.minsOf(cr.time)<now?' past':'');tef.push(cr);tef.sort(function(a,b){return A.minsOf(a.time)-A.minsOf(b.time);});}
  return {iso:iso,tomorrow:tomorrow,tef:tef,shi:all.filter(function(x){return x.e.group==='shiur';}).map(map)};
}
/* Tonight's Chanukah lighting as a row for the Today lists (website and TV): the time in gold, which candle, and on Friday / Motzei Shabbat when.
   Shown only when an admin turns it on (shul.chanukahShow); otherwise the website and TV look as they did before v4.3. */
var CH_ORD={he:['','נר ראשון','נר שני','נר שלישי','נר רביעי','נר חמישי','נר שישי','נר שביעי','נר שמיני'],en:['','1st candle','2nd candle','3rd candle','4th candle','5th candle','6th candle','7th candle','8th candle']};  /* the same words as the header's "Chanukah, 3rd candle" */
function chanRow(S,iso,lg){
  if(!S.shul||!S.shul.chanukahShow)return null;  /* an option: off until the shul decides which time to show */
  var ch=A.chanukahTonight&&A.chanukahTonight(S,iso);if(!ch)return null;var L=lg==='en'?'en':'he';
  return {name:T('v43_chan',null,lg),sub:[CH_ORD[L][ch.n],ch.when==='friday'?T('v43_chan_fri',null,lg):ch.when==='motzash'?T('v43_chan_motz',null,lg):''].filter(Boolean).join(', '),time:A.hm(ch.time),when:ch.when};
}
function blkToday(S,c){
  var m=todayModel(S,c),dw=A.isoDow(m.iso);
  return '<section class="blk b-today" id="b-today" aria-labelledby="h-today"><div class="bh"><h2 id="h-today">'+E(T(m.tomorrow?'v3_tomorrow_t':'v3_today'))+'</h2><span class="bh-s">'+E(WD[rtl()?'he':'en'][dw])+' '+E(A.fmtShort(m.iso))+'</span></div>'+
    (m.tef.length?rowList(m.tef):'<p class="empty">'+E(T('none_today'))+'</p>')+(m.shi.length?'<h3>'+E(T('v3_shiurim'))+'</h3>'+rowList(m.shi):'')+
    '<button type="button" class="lnk end" data-v3="open" data-d="week">'+E(T('v3_full'))+'</button></section>';
}
function blkShabbat(S,c){
  var wk=A.weekInfo(c.eIso,S.shul),pt=A.parshaText(wk),fri=[],sat=[],hf=haftShort(wk.sat),spec=holsOf(A.dayInfo(wk.sat,S.shul)).filter(function(e){return e.getFlags()&Hc().flags.SPECIAL_SHABBAT;}).map(function(e){return e.render(A.locale());});
  if(wk.candles)fri.push({name:T('candles'),time:A.hm(wk.candles),cls:'cdl'});
  A.shabbatList(S,wk).forEach(function(x){(x.dw===5?fri:sat).push({name:A.pick(x.e,'name'),time:x.time,sub:A.pick(x.e,'note')});});
  if(wk.havdalah)sat.push({name:T('havdalah'),time:A.hm(wk.havdalah),cls:'cdl'});
  var sp=A.sponsorsFor(S,c.P.iso),hasK=sp.some(function(s){return s.type==='kiddush';});
  var spH=sp.map(function(s){var by=A.pick(s,'by'),fr=A.pick(s,'for');return '<li><small>'+E(T('sp_'+(s.type||'general')))+'</small><span>'+(by?E(T('sp_by'))+' '+E(by):'')+(fr?(by?', ':'')+E(fr):'')+'</span></li>';}).join('');
  return '<section class="blk b-shab" aria-labelledby="h-shab"><div class="bh"><h2 id="h-shab">'+E(pt?T('v3_shabbat_of',{p:pt}):T('shabbat'))+'</h2><span class="bh-r"><span class="bh-s">'+E(A.fmtShort(wk.fri))+'–'+E(A.fmtShort(wk.sat))+'</span>'+
    '<button type="button" class="pr-t" data-act="print" aria-label="'+E(T('pr_btn'))+'">'+IC.print+'<span>'+E(T('v4_print'))+'</span></button></span></div>'+
    ((hf||spec.length)?'<p class="sub">'+E([spec.join(', '),hf?T('v3_haft',{h:hf}):''].filter(Boolean).join('. '))+'</p>':'')+
    (fri.length?'<h3>'+E(T('v3_erev'))+'</h3>'+rowList(fri,'tight'):'')+(sat.length?'<h3>'+E(T('v3_shabbat_day'))+'</h3>'+rowList(sat,'tight'):'')+
    (spH?'<ul class="spons">'+spH+'</ul>':'')+(!hasK&&A.kiddushPlanned(S,wk.sat)?'<div class="end b-foot"><p class="kcta"><span>'+E(T('no_sponsor_kiddush'))+'</span> <button type="button" class="lnk" data-v3="open" data-d="give" data-arg="kiddush">'+E(T('v3_kiddush_cta'))+'</button></p></div>':'')+'</section>';
}
function noticeList(S,iso,dow){return S.notices.filter(function(n){return A.noticeOn(n,iso,dow,'web')&&noticeHas(n);}).sort(function(a,b){var o={timed:0,ongoing:1,standard:2};return ((o[a.kind]||0)-(o[b.kind]||0))||((a.start||'')<(b.start||'')?-1:1);});}
function whenOf(n){return n.kind==='ongoing'&&n.days&&n.days.length?T('every',{d:A.daysLabel(n.days)}):(n.end?T('until',{d:A.fmtShort(n.end)}):'');}
function noticeHtml(n,lazy){
  var ia=A.imgAttr(n.image),title=A.pick(n,'title'),body=A.pick(n,'body'),when=whenOf(n);
  return '<article class="ntc'+(ia?' has-img':'')+'">'+(ia?'<figure><button type="button" class="fly" data-v3="fly" aria-label="'+E(T('v43_fly_open'))+'"><span class="fly-i"><img '+ia+' alt="'+E(title||T('f_image'))+'"'+(lazy?' loading="lazy"':'')+'><span class="fly-k" aria-hidden="true">'+IC.zoom+'</span></span></button></figure>':'')+
    ((title||body||when)?'<div class="ntc-b">'+(when?'<span class="tag">'+E(when)+'</span>':'')+(title?'<h3>'+E(title)+'</h3>':'')+(body?'<p>'+E(body)+'</p>':'')+'</div>':'')+'</article>';
}
function blkNotices(S,c){
  var list=noticeList(S,c.P.iso,c.P.dow),n=list.length,i=Math.min(D.ni,Math.max(0,n-1));
  var pager=n>1?'<div class="pager"><button type="button" class="pg" data-v3="np" data-n="-1" aria-label="'+E(T('v3_prev'))+'">'+IC.fwd+'</button><span>'+E(T('v3_of',{a:i+1,b:n}))+'</span><button type="button" class="pg" data-v3="np" data-n="1" aria-label="'+E(T('v3_nextn'))+'">'+IC.back+'</button></div>':'';
  return '<section class="blk b-notices" id="b-notices" aria-labelledby="h-not"><div class="bh"><h2 id="h-not">'+E(T('v3_notices'))+'</h2>'+pager+'</div>'+
    '<div class="ntc-view" id="ntc-view">'+(n?noticeHtml(list[i]):'<p class="empty">'+E(T('no_notices'))+'</p>')+'</div>'+
    (n?'<button type="button" class="lnk end" data-v3="open" data-d="notices">'+E(T('v3_all_notices'))+'</button>':'')+'</section>';
}
function commData(S,c,lg){
  var iso=c.P.iso,tp=function(o,b){return A.pick(o,b,lg);};
  return [
    ['mazal',A.mazalFor(S,iso).map(function(m){return E(tp(m,'text'));})],
    ['simcha',A.simchasFor(S,iso,14).map(function(x){var det=tp(x,'details');return E(tp(x,'title'))+' <small>'+E(A.fmtShort(x.date))+(det?', '+E(det):'')+'</small>';})],
    ['birthday',A.birthdaysFor(S,c.eIso,7).map(function(x){return '<bdi>'+E(x.b.name)+'</bdi> <small>'+E(hShort(x.hd,lg))+'</small>';})],
    ['yahrzeit',A.yahrzeitsFor(S,c.eIso).map(function(x){var rel=tp(x.y,'rel');return E(tp(x.y,'name'))+' <small>'+E(hShort(x.hd,lg))+(rel?', '+E(rel):'')+'</small>';})],
    ['refuah',A.refuahFor(S,iso).map(function(r){return '<bdi>'+E(r.name)+'</bdi>';})]  /* names are typed in one language only: kept whole inside the other */
  ];
}
/* The direction of a line of names, from its first letter (dir=auto can't see inside the <bdi> that keeps each name whole); no letters at all: the page's own direction */
function dirOf(h){var t=String(h||'').replace(/<[^>]*>|&[^;\s]*;/g,''),m=/[A-Za-z\u0590-\u05FF]/.exec(t);return m?(/[\u0590-\u05FF]/.test(m[0])?'rtl':'ltr'):(rtl()?'rtl':'ltr');}
function blkComm(S,c){
  /* v4.4 (owner): only groups with something in them are shown, so empty ones never push the rest out of view; one link by the title opens the send form, which asks what to send */
  var groups=commData(S,c).filter(function(g){return g[1].length;});
  return '<section class="blk b-comm" aria-labelledby="h-comm"><div class="bh"><h2 id="h-comm">'+E(T('v3_comm'))+'</h2><button type="button" class="lnk sm cm-send" data-v3="send">'+E(T('v43_send_comm'))+'</button></div><div class="comm">'+
    (groups.length?groups.map(function(g){var k=g[0],items=g[1];
      return '<div class="cg"><div class="cg-h"><h3>'+E(T('v3_c_'+k))+'</h3></div>'+(k==='refuah'?'<p dir="'+dirOf(items[0])+'">'+items.join(', ')+'</p>':'<ul>'+items.map(function(h){return '<li dir="auto">'+h+'</li>';}).join('')+'</ul>')+'</div>';
    }).join(''):'<p class="empty">'+E(T('v43_comm_empty'))+'</p>')+'</div></section>';
}
function blkGive(S){
  var d=S.donate,pb=A.safeUrl(d.payboxLink),bit=A.safeUrl(d.bitLink),go=pb||bit,num=d.payboxPhone||d.bitPhone||'',tz=A.safeUrl(d.tzLink),bank=A.pick(d,'bank');
  var body=(!go&&!num&&!bank&&!tz)?'<p class="empty">'+E(T('no_donate'))+'</p>':
    '<p class="lead">'+E(A.pick(d,'lead')||T('donate_lead'))+'</p>'+(go?'<a class="btn-sun" href="'+E(go)+'" target="_blank" rel="noopener">'+E(T(pb?'pay_paybox':'pay_bit'))+'</a>':'')+
    (num?'<p class="gv-n"><span>'+E(T(d.payboxPhone?'paybox':'bit'))+'</span>'+cp(num)+'</p>':'')+
    (tz?'<a class="tz" href="'+E(tz)+'" target="_blank" rel="noopener"><b>'+E(A.pick(d,'tzTitle')||T('donate'))+'</b>'+(A.pick(d,'tzText')?'<span>'+E(A.pick(d,'tzText'))+'</span>':'')+'<span class="tz-u" dir="ltr">'+E(tz.replace(/^https?:\/\//,''))+'</span></a>':'');
  return '<section class="blk b-give" id="b-give" aria-labelledby="h-give"><div class="bh"><h2 id="h-give">'+E(T('v3_give'))+'</h2></div>'+body+
    '<button type="button" class="lnk end" data-v3="open" data-d="give">'+E(T('v3_more_give'))+'</button></section>';
}
function dock(S){
  var has=A.docsFor(S).length>0,items=[['week','v3_full'],['simchas','v3_simchas_all']].concat(has?[['docs','v3_docs']]:[]).concat([['contact','v3_contact']]);
  return '<nav class="dock" aria-label="'+E(T('v3_full'))+'"><div class="dock-in">'+items.map(function(x){return '<button type="button" data-v3="open" data-d="'+x[0]+'"'+(D.dr===x[0]?' aria-current="true"':'')+'>'+IC[x[0]]+'<span>'+E(T(x[1]))+'</span></button>';}).join('')+
    '<button type="button" class="dock-give" data-v3="go" data-to="b-give">'+IC.give+'<span>'+E(T('v3_give'))+'</span></button></div>'+
    '<div class="dock-x"><button type="button" class="lnk" data-v3="open" data-d="contact">'+E(A.pick(S.shul,'address'))+'</button><span class="rc-note">'+A.rcNote()+'</span></div></nav>';
}

/* ---------- drawers: one level deep ---------- */
var DR={week:['v3_full',dWeek],simchas:['v3_simchas_all',dSimchas],docs:['v3_docs',dDocs],contact:['v3_contact',dContact],notices:['v3_notices',dNotices],give:['donate',dGive],send:['v3_send_title',dSend]};
function drawer(S,k){
  var d=DR[k];if(!d)return '';
  return '<div class="dr-scrim" data-v3="close"></div><aside class="dr" id="dr" role="dialog" aria-modal="true" aria-labelledby="dr-t" tabindex="-1"><header class="dr-h"><h2 id="dr-t">'+E(T(d[0]))+'</h2><span class="dr-ha">'+(k==='week'?'<button type="button" class="dr-pr" data-act="print">'+IC.print+'<span>'+E(T('v4_print'))+'</span></button>':'')+'<button type="button" class="dr-x" data-v3="close" aria-label="'+E(T('v3_close'))+'">'+IC.x+'</button></span></header><div class="dr-b" id="dr-b">'+d[1](S)+'</div></aside>';
}
function sched(list,dayFn){return '<ol class="rows">'+list.map(function(x){var rule=A.ruleText(x.e),note=A.pick(x.e,'note'),tch=A.pick(x.e,'teacher');var sub=[dayFn(x),rule,tch,note].filter(Boolean).join(', ');return '<li><span class="nm">'+E(A.pick(x.e,'name'))+(sub?'<small>'+E(sub)+'</small>':'')+'</span><b class="tm">'+E(x.time||'—')+'</b></li>';}).join('')+'</ol>';}
function dWeek(S){
  var P=A.jp(),wk=A.weekInfo(P.iso,S.shul),wd=A.weekdayList(S,P),sh=A.shabbatList(S,wk),si=A.shiurList(S);
  return '<h3>'+E(T('weekday'))+'</h3>'+(wd.length?sched(wd,function(x){return A.daysLabel(x.e.days);}):'<p class="empty">—</p>')+
    '<h3>'+E(T('shabbat'))+' '+E(A.parshaText(wk))+'</h3>'+(wk.candles?'<ol class="rows"><li class="cdl"><span class="nm">'+E(T('candles'))+'<small>'+E(T('erev_shabbat'))+' '+E(A.fmtShort(wk.fri))+'</small></span><b class="tm">'+A.hm(wk.candles)+'</b></li></ol>':'')+
    (sh.length?sched(sh,function(x){return T(x.dw===5?'erev_shabbat':'shabbat_day');}):'')+(wk.havdalah?'<ol class="rows"><li class="cdl"><span class="nm">'+E(T('havdalah'))+'</span><b class="tm">'+A.hm(wk.havdalah)+'</b></li></ol>':'')+
    '<h3>'+E(T('shiurim'))+'</h3>'+(si.length?sched(si,function(x){return A.daysLabel(x.e.days);}):'<p class="empty">'+E(T('no_shiurim'))+'</p>')+'<p class="fine">'+E(T('times_note'))+'</p>';
}
function dSimchas(S){
  var iso=A.jp().iso,list=A.simchasFor(S,iso),loc=A.lang==='he'?'he-IL':'en-GB',mf=new Intl.DateTimeFormat(loc,{month:'short',timeZone:'UTC'}),wf=new Intl.DateTimeFormat(loc,{weekday:'long',timeZone:'UTC'});
  var utc=function(i){var a=i.split('-').map(Number);return new Date(Date.UTC(a[0],a[1]-1,a[2],12));},mz=A.mazalFor(S,iso);
  return (list.length?'<ol class="cal">'+list.map(function(x){var di=A.dayInfo(x.date,S.shul),det=A.pick(x,'details');return '<li><time datetime="'+E(x.date)+'"><b>'+(+x.date.slice(8,10))+'</b><span>'+E(mf.format(utc(x.date)))+'</span></time><div><b>'+E(A.pick(x,'title'))+'</b><small>'+E(wf.format(utc(x.date)))+(di?', '+E(hebLong(di.hd)):'')+'</small>'+(det?'<span>'+E(det)+'</span>':'')+'</div></li>';}).join('')+'</ol>':'<p class="empty">'+E(T('no_simchas'))+'</p>')+
    '<p><button type="button" class="lnk" data-v3="send" data-type="simcha">'+E(T('v3_send_simcha'))+'</button></p>'+
    (mz.length?'<h3>'+E(T('v3_c_mazal'))+'</h3><ul class="plain">'+mz.map(function(m){return '<li dir="auto">'+E(A.pick(m,'text'))+'</li>';}).join('')+'</ul>':'');
}
function dDocs(S){
  var list=A.docsFor(S);if(!list.length)return '<p class="empty">—</p>';
  return '<p class="fine top">'+E(T('docs_lead'))+'</p>'+list.map(function(d){
    var has={he:!!String(d.bodyHe||'').trim(),en:!!String(d.bodyEn||'').trim()},cur=A.ui.docLang[d.id]||(has[A.lang]?A.lang:(has.he?'he':'en')),link=A.docLink(d.link);
    var tabs=(has.he&&has.en)?'<span class="seg sm" role="group" aria-label="'+E(T('doc_lang'))+'"><button type="button" data-act="doclang" data-id="'+E(d.id)+'" data-lang="he" aria-pressed="'+(cur==='he')+'">עברית</button><button type="button" data-act="doclang" data-id="'+E(d.id)+'" data-lang="en" aria-pressed="'+(cur==='en')+'">English</button></span>':'';
    return '<details class="doc" id="doc-'+E(d.id)+'"'+(A.ui.docOpen[d.id]?' open':'')+'><summary><b>'+E(A.pick(d,'title'))+'</b>'+(d.date?'<span>'+E(A.fmtDate(d.date))+'</span>':'')+'</summary><div class="doc-b"><div class="doc-tools">'+tabs+(link?'<a class="lnk" href="'+E(link)+'" target="_blank" rel="noopener">'+E(T('doc_original'))+'</a>':'')+'</div>'+
      (has.he?'<article class="doc-text" lang="he" dir="rtl" data-doclang="he"'+(cur!=='he'?' hidden':'')+'>'+A.docHtml(d.bodyHe)+'</article>':'')+(has.en?'<article class="doc-text" lang="en" dir="ltr" data-doclang="en"'+(cur!=='en'?' hidden':'')+'>'+A.docHtml(d.bodyEn)+'</article>':'')+'</div></details>';
  }).join('');
}
function dContact(S){
  var s=S.shul,addr=A.pick(s,'address'),q=encodeURIComponent(s.addressHe||addr||''),wa=A.safeUrl(s.whatsapp),fb=A.safeUrl(s.facebook),tw=A.safeUrl(s.twitter);
  var people=[['rabbi',A.pick(s,'rabbi')],['gabbai',A.pick(s,'gabbai')],['nusach',A.pick(s,'nusach')]].filter(function(p){return p[1];});
  return '<p class="addr">'+E(addr)+'</p>'+(A.pick(s,'directions')?'<p class="fine top">'+E(A.pick(s,'directions'))+'</p>':'')+
    '<div class="btns"><a class="btn-ink" target="_blank" rel="noopener" href="https://waze.com/ul?ll='+(+s.lat)+','+(+s.lng)+'&amp;navigate=yes">'+E(T('waze'))+'</a><a class="btn-line" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&amp;query='+q+'">'+E(T('gmaps'))+'</a></div>'+
    (A.pick(s,'about')?'<h3>'+E(T('about'))+'</h3><p class="pre">'+E(A.pick(s,'about'))+'</p>':'')+
    ((people.length||s.phone||s.email||wa||fb||tw)?'<ul class="kv">'+people.map(function(p){return '<li><small>'+E(T(p[0]))+'</small><span>'+E(p[1])+'</span></li>';}).join('')+(s.phone?'<li><small>'+E(T('phone'))+'</small>'+cp(s.phone)+'</li>':'')+(s.email?'<li><small>'+E(T('email'))+'</small>'+cp(s.email)+'</li>':'')+((wa||fb||tw)?'<li class="soc">'+[[wa,'whatsapp'],[fb,'facebook'],[tw,'twitter']].filter(function(x){return x[0];}).map(function(x){return '<a class="btn-line" href="'+E(x[0])+'" target="_blank" rel="noopener">'+E(T(x[1]))+'</a>';}).join('')+'</li>':'')+'</ul>':'')+
    '<div class="dr-links"><a class="lnk" href="'+E(A.base+'admin/')+'#manage">'+E(A.role?T('v3_manage'):T('v3_board'))+'</a></div>';
}
function dNotices(S){var P=A.jp(),list=noticeList(S,P.iso,P.dow);return list.length?'<div class="ntc-list">'+list.map(function(n){return noticeHtml(n,true);}).join('')+'</div>':'<p class="empty">'+E(T('no_notices'))+'</p>';}
function dGive(S){
  var d=S.donate,blocks='',add=function(label,link,num,btn){var q=link?A.qrSvg(link):'';blocks+='<div class="gblk">'+(q?'<div class="qr" aria-hidden="true">'+q+'</div>':'')+'<div><h3>'+E(label)+'</h3>'+(num?cp(num):'')+(link?'<a class="btn-sun" href="'+E(link)+'" target="_blank" rel="noopener">'+E(btn)+'</a>':'')+'</div></div>';};
  var pb=A.safeUrl(d.payboxLink),bit=A.safeUrl(d.bitLink),ot=A.safeUrl(d.otherLink),bank=A.pick(d,'bank'),tz=A.safeUrl(d.tzLink),gab=A.pick(S.shul,'gabbai');
  if(pb||d.payboxPhone)add(T('paybox'),pb,d.payboxPhone,T('pay_paybox'));
  if(bit||d.bitPhone)add(T('bit'),bit,d.bitPhone,T('pay_bit'));
  if(ot)add(A.pick(d,'otherLabel')||T('donate'),ot,'',A.pick(d,'otherLabel')||T('donate'));
  if(bank)blocks+='<div class="gblk bank"><div><h3>'+E(T('bank'))+'</h3><p class="pre">'+E(bank)+'</p></div></div>';
  if(tz)blocks+='<div class="gblk small"><div class="qr" aria-hidden="true">'+A.qrSvg(tz)+'</div><div><h3>'+E(A.pick(d,'tzTitle')||T('donate'))+'</h3>'+(A.pick(d,'tzText')?'<p>'+E(A.pick(d,'tzText'))+'</p>':'')+'<a class="lnk" href="'+E(tz)+'" target="_blank" rel="noopener" dir="ltr">'+E(tz.replace(/^https?:\/\//,''))+'</a></div></div>';
  var how='<p class="note">'+E(T('v3_kiddush_how',{g:gab?(rtl()?' ':' ')+'('+gab+')':''}))+(S.shul.phone?' '+cp(S.shul.phone):'')+'</p>';
  return (D.drArg==='kiddush'?how:'')+'<p class="fine top pre">'+E(A.pick(d,'lead')||T('donate_lead'))+'</p>'+(blocks||'<p class="empty">'+E(T('no_donate'))+'</p>')+(A.pick(d,'note')?'<p class="fine">'+E(A.pick(d,'note'))+'</p>':'')+(D.drArg==='kiddush'?'':how);
}
/* the "send one in" form */
var SEND_TYPES=['mazal','simcha','birthday','yahrzeit','refuah','shiur'];   /* v5: members can send in a shiur */
function hmonthOpts(sel){return '<option value="">—</option>'+A.HMONTHS.map(function(m){return '<option value="'+m[0]+'"'+(String(sel)===m[0]?' selected':'')+'>'+E(rtl()?m[1]:m[2])+'</option>';}).join('');}
function dayOpts(sel){var o='<option value="">—</option>';for(var i=1;i<=30;i++)o+='<option value="'+i+'"'+(String(sel)===String(i)?' selected':'')+'>'+(rtl()?gem(i):i)+'</option>';return o;}
function fld(id,label,input,req){return '<label class="f" for="'+id+'"><span>'+E(label)+(req?' <em aria-hidden="true">*</em>':'')+'</span>'+input+'</label>';}
function inp(id,type,val,ph,extra){return '<input id="'+id+'" name="'+id+'" type="'+type+'" value="'+E(val||'')+'"'+(ph?' placeholder="'+E(ph)+'"':'')+(extra||'')+'>';}
function hdateFields(kind,v){
  return '<fieldset class="hdate"><legend>'+E(T('f3_hdate_'+kind))+' <em aria-hidden="true">*</em></legend><div class="row3">'+
    '<label class="f" for="s-hday"><span>'+E(T('f3_hday'))+'</span><select id="s-hday" name="s-hday" required>'+dayOpts(v.hday)+'</select></label>'+
    '<label class="f" for="s-hmonth"><span>'+E(T('f3_hmonth'))+'</span><select id="s-hmonth" name="s-hmonth" required>'+hmonthOpts(v.hmonth)+'</select></label>'+
    (kind==='yahrzeit'?'<label class="f" for="s-hyear"><span>'+E(T('f3_hyear'))+'</span>'+inp('s-hyear','text',v.hyear,T('f3_hyear_ph'),' maxlength="6" inputmode="text"')+'</label>':'')+'</div>'+
    '<details class="greg"'+(D.send.greg?' open':'')+'><summary>'+E(T('f3_greg_q'))+'</summary><div class="row2"><label class="f" for="s-greg"><span>'+E(T('f3_greg'))+'</span>'+inp('s-greg','date',v.greg,'',' max="'+A.jp().iso+'"')+'</label><label class="chk"><input type="checkbox" id="s-after"'+(v.after?' checked':'')+'> '+E(T('f3_after'))+'</label></div><p class="fine" id="s-greg-res" aria-live="polite"></p></details></fieldset>';
}
/* After a mazal tov, simcha, birthday, refuah or yahrzeit is sent: one gentle line for the occasion and the payment buttons, each going straight to PayBox or Bit. Easy to skip. */
/* v5 (owner, 1 Dec): a member suggests a shiur: the topic, who gives it, every week (on which days) or once (on a date), the time, and where */
function shiurFields(v,today){var once=v['sfreq-once']===true,dn=T('f3_sh_dnames');if(!Array.isArray(dn))dn=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  return fld('s-title',T('f3_sh_title'),inp('s-title','text',v.title,T('f3_sh_title_ph'),' maxlength="160" required'),1)+fld('s-who',T('f3_sh_who'),inp('s-who','text',v.who,T('f3_sh_who_ph'),' maxlength="120" required'),1)+
    '<fieldset class="f sfreq"><legend>'+E(T('f3_sh_when'))+' <em aria-hidden="true">*</em></legend><div class="dchk"><label class="chk"><input type="radio" name="s-freq" id="s-sfreq-weekly" data-v3="sfreq"'+(once?'':' checked')+'> '+E(T('f3_sh_weekly'))+'</label><label class="chk"><input type="radio" name="s-freq" id="s-sfreq-once" data-v3="sfreq"'+(once?' checked':'')+'> '+E(T('f3_sh_once'))+'</label></div></fieldset>'+
    (once?fld('s-date',T('f3_sh_date'),inp('s-date','date',v.date,'',' min="'+today+'" required'),1):
      '<fieldset class="f" id="s-days" tabindex="-1"><legend>'+E(T('f3_sh_days'))+' <em aria-hidden="true">*</em></legend><div class="dchk">'+[0,1,2,3,4,5,6].map(function(i){return '<label class="chk"><input type="checkbox" id="s-day'+i+'"'+(v['day'+i]===true?' checked':'')+'> '+E(dn[i])+'</label>';}).join('')+'</div></fieldset>')+
    fld('s-time',T('f3_sh_time'),inp('s-time','time',v.time,'',' required'),1)+fld('s-details',T('f3_sh_where'),inp('s-details','text',v.details,T('f3_sh_where_ph'),' maxlength="200"'));}
function sentGive(S,ty,who){
  if(ty==='shiur')return '';   /* no donation line after suggesting a shiur */
  var d=S.donate||{},pb=A.safeUrl(d.payboxLink),bit=A.safeUrl(d.bitLink);if(!pb&&!bit)return '';
  var line=ty==='refuah'?T('v4_give_refuah'):ty==='yahrzeit'?(who?T('v4_give_yz_n',{n:who}):T('v4_give_yz')):T('v4_give_simcha');
  return '<div class="sent-give"><p>'+E(line)+'</p><div class="btns">'+(pb?'<a class="btn-sun" href="'+E(pb)+'" target="_blank" rel="noopener">'+E(T('pay_paybox'))+'</a>':'')+(bit?'<a class="btn-sun" href="'+E(bit)+'" target="_blank" rel="noopener">'+E(T('pay_bit'))+'</a>':'')+'</div></div>';
}
function dSend(){
  var s=D.send,ty=s.type,v=s.v,today=A.jp().iso;
  if(s.done)return '<div class="sent"><div class="ok" aria-hidden="true">✓</div><h3>'+E(T('f3_done_t'))+'</h3><p>'+E(T('f3_done'))+(s.doneMail?' '+E(T('f3_done_mail')):'')+'</p>'+sentGive(A.state,ty,s.doneWho)+'<button type="button" class="btn-line" data-v3="send-again">'+E(T('f3_another'))+'</button></div>';
  var chooser='<fieldset class="types"><legend>'+E(T('v3_what'))+'</legend><div class="tchips">'+SEND_TYPES.map(function(k){return '<button type="button" data-v3="stype" data-type="'+k+'" aria-pressed="'+(k===ty)+'">'+E(T('typ_'+k))+'</button>';}).join('')+'</div></fieldset>';
  if(SEND_TYPES.indexOf(ty)<0)return '<form class="send" id="send" novalidate>'+chooser+'</form>';   /* v4.4: choosing what to send is the first, required step */
  var f='';
  if(ty==='mazal')f=fld('s-text',T('f3_text'),'<textarea id="s-text" name="s-text" rows="4" maxlength="600" required placeholder="'+E(T('f3_text_ph'))+'">'+E(v.text||'')+'</textarea>',1)+
    '<div class="row2">'+fld('s-start',T('f3_from'),inp('s-start','date',v.start||today,'',' min="'+today+'"'))+fld('s-end',T('f3_until'),inp('s-end','date',v.end||A.isoAdd(today,14),'',' min="'+today+'"'))+'</div>';
  else if(ty==='simcha')f=fld('s-title',T('f3_title'),inp('s-title','text',v.title,T('f3_title_ph'),' maxlength="160" required'),1)+fld('s-date',T('f3_date'),inp('s-date','date',v.date,'',' min="'+today+'" required'),1)+fld('s-details',T('f3_details'),inp('s-details','text',v.details,'',' maxlength="200"'));
  else if(ty==='yahrzeit')f=fld('s-who',T('f3_who_yahrzeit'),inp('s-who','text',v.who,T('f3_who_yahrzeit_ph'),' maxlength="120" required'),1)+hdateFields('yahrzeit',v)+fld('s-rel',T('f3_rel'),inp('s-rel','text',v.rel,T('f3_rel_ph'),' maxlength="80"'));
  else if(ty==='refuah')f=fld('s-who',T('f3_who_refuah'),inp('s-who','text',v.who,T('f3_who_refuah_ph'),' maxlength="120" required'),1)+fld('s-until',T('f3_until_opt'),inp('s-until','date',v.until,'',' min="'+today+'"'));
  else if(ty==='birthday')f=fld('s-who',T('f3_who_birthday'),inp('s-who','text',v.who,T('f3_who_birthday_ph'),' maxlength="120" required'),1)+hdateFields('birthday',v);
  else if(ty==='shiur')f=shiurFields(v,today);
  return '<form class="send" id="send" novalidate>'+chooser+f+
    '<div class="row2">'+fld('s-name',T('f3_name'),inp('s-name','text',v.name,'',' maxlength="80" autocomplete="name" required'),1)+fld('s-phone',T('f3_phone'),inp('s-phone','tel',v.phone,'',' maxlength="30" autocomplete="tel" dir="ltr"'))+'</div>'+
    '<div class="f-mail">'+fld('s-email',T('f3_email'),inp('s-email','email',v.email,'',' maxlength="120" autocomplete="email" inputmode="email" dir="ltr" aria-describedby="s-email-h"'))+'<p class="fine" id="s-email-h">'+E(T('f3_email_hint'))+'</p>'+(ty==='yahrzeit'?'<label class="chk"><input type="checkbox" id="s-remind"'+(v.remind?' checked':'')+'> '+E(T('f3_remind'))+'</label>':'')+'</div>'+
    '<label class="hp" aria-hidden="true">Website <input id="s-web" name="website" tabindex="-1" autocomplete="off"></label>'+
    '<p class="note">'+E(T(ty==='yahrzeit'?'f3_privacy_yz':'f3_privacy'))+'</p><p class="fine rc">'+A.rcNote()+'</p>'+(s.err?'<p class="err" role="alert">'+E(T(s.err))+'</p>':'')+
    '<button type="submit" class="btn-sun wide"'+(s.busy?' disabled':'')+'>'+E(T(s.busy?'f3_sending':'f3_submit'))+'</button></form>';
}
function sendVals(){var f=document.getElementById('send');if(!f)return;var v=D.send.v;[].forEach.call(f.querySelectorAll('input,textarea,select'),function(el){if(!el.id||el.id==='s-web')return;var k=el.id.slice(2);v[k]=(el.type==='checkbox'||el.type==='radio')?el.checked:el.value;});}
function hyearNum(s){s=String(s||'').trim();if(!s)return '';var n;if(/^\d+$/.test(s))n=+s;else{try{n=Hc().gematriyaStrToNum(s.replace(/[״"׳']/g,''));}catch(e){n=0;}}if(n&&n<1000)n+=5000;return n>=5000&&n<6000?String(n):'';}
function gregToH(){
  var g=document.getElementById('s-greg'),af=document.getElementById('s-after'),out=document.getElementById('s-greg-res'),H=Hc();if(!g||!g.value||!H)return;
  try{var hd=new H.HDate(A.civil(g.value));if(af&&af.checked)hd=hd.next();var m=hd.getMonth(),leap=H.HDate.isLeapYear(hd.getFullYear()),mv=m===12?(leap?'12L':'12'):String(m);
    var sd=document.getElementById('s-hday'),sm=document.getElementById('s-hmonth'),sy=document.getElementById('s-hyear');if(sd)sd.value=String(hd.getDate());if(sm)sm.value=mv;if(sy)sy.value=String(hd.getFullYear());
    if(out)out.textContent=T('f3_greg_res',{d:hebLong(hd)});sendVals();}catch(e){}
}
var SIGS_KEY='shul-v3-sigs';
/* What this device has sent in the last 30 days, kept only as short fingerprints (never the text or names), to catch the same item sent twice */
function sigOf(k){var salt='';try{salt=localStorage.getItem('shul-v3-salt')||'';if(!salt){salt=Math.random().toString(36).slice(2,12);localStorage.setItem('shul-v3-salt',salt);}}catch(e){}   /* a random salt per device, so the same item gives different fingerprints on different devices */
  k=salt+'|'+k;var h=5381,h2=52711;for(var i=0;i<k.length;i++){var c=k.charCodeAt(i);h=((h*33)^c)>>>0;h2=((h2*31)+c)>>>0;}return h.toString(36)+h2.toString(36);}
function sentSigs(){var a=[];try{a=JSON.parse(localStorage.getItem(SIGS_KEY)||'[]');}catch(e){}var old=Date.now()-30*864e5;return Array.isArray(a)?a.filter(function(x){return Array.isArray(x)&&typeof x[0]==='string'&&+x[1]>old;}):[];}
function doSend(){
  var s=D.send;sendVals();var v=s.v,ty=s.type,web=document.getElementById('s-web');s.err='';
  if(SEND_TYPES.indexOf(ty)<0)return;   /* nothing chosen yet: there is nothing to send */
  var shOnce=ty==='shiur'&&v['sfreq-once']===true,shDays=[0,1,2,3,4,5,6].filter(function(i){return v['day'+i]===true;});
  var need={mazal:['text'],simcha:['title','date'],yahrzeit:['who','hday','hmonth'],refuah:['who'],birthday:['who','hday','hmonth'],shiur:['title','who','time'].concat(shOnce?['date']:[])}[ty].concat(['name']);  /* the phone is optional (29 Nov); a number that is given must look like one */
  var miss=need.filter(function(k){return !String(v[k]||'').trim();});if(ty==='shiur'&&!shOnce&&!shDays.length)miss.splice(Math.min(2,miss.length),0,'days');   /* a weekly shiur needs at least one day */
  [].forEach.call(document.querySelectorAll('#send [aria-invalid]'),function(el){el.removeAttribute('aria-invalid');});
  miss.forEach(function(k){var el=document.getElementById('s-'+k);if(el)el.setAttribute('aria-invalid','true');});
  s.miss=miss;if(miss.length){s.err='f3_req';return refreshSend(miss[0]);}
  var ph=String(v.phone||'').trim();
  if(ph&&(!/^[0-9+() -]{9,30}$/.test(ph)||ph.replace(/\D/g,'').length<9)){s.err='f3_phone_bad';s.miss=['phone'];return refreshSend('phone');}
  var em=String(v.email||'').trim().toLowerCase();   /* the same test the database applies */
  if(em&&(em.length>120||!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(em))){s.err='f3_email_bad';s.miss=['email'];return refreshSend('email');}
  var remind=ty==='yahrzeit'&&v.remind===true;if(remind&&!em){s.err='f3_remind_mail';s.miss=['email'];return refreshSend('email');}   /* v5: the yearly reminder needs an email */
  /* v4.5 (owner, 30 Nov): no one-minute wait between two different items (the database's own 20-second limit is enough, and sending waits it out);
     and the form checks everything the database checks, so a send is never refused for something the sender typed */
  if(String(v.name||'').trim().length<2){s.err='f3_name_short';s.miss=['name'];return refreshSend('name');}
  var badD=({mazal:['start','end'],simcha:['date'],refuah:['until'],shiur:shOnce?['date']:[]}[ty]||[]).filter(function(k){var x=String(v[k]||'').trim();return x&&!/^20[2-9][0-9]-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/.test(x);});
  if(badD.length){s.err='f3_date_bad';s.miss=badD;return refreshSend(badD[0]);}
  if(web&&web.value){s.done=true;return refreshSend();}
  if(navigator.onLine===false){s.err='f3_offline';return refreshSend();}
  var cut=function(x,n){return String(x||'').trim().slice(0,n);},data={};
  if(ty==='mazal'){data.text=cut(v.text,600);data.start=cut(v.start,10);data.end=cut(v.end,10);}
  else if(ty==='simcha'){data.title=cut(v.title,160);data.date=cut(v.date,10);data.details=cut(v.details,200);}
  else if(ty==='refuah'){data.who=cut(v.who,120);data.until=cut(v.until,10);}
  else if(ty==='shiur'){data.title=cut(v.title,160);data.who=cut(v.who,120);data.time=cut(v.time,5);data.details=cut(v.details,200);if(shOnce)data.date=cut(v.date,10);else data.days=shDays.join(',');}
  else{data.who=cut(v.who,120);data.hday=cut(v.hday,2);data.hmonth=cut(v.hmonth,3);if(ty==='yahrzeit'){data.hyear=hyearNum(v.hyear);data.rel=cut(v.rel,80);}}
  Object.keys(data).forEach(function(k){if(data[k]==='')delete data[k];});
  /* v4.5 (owner): no duplicates. The same item sent again from this device, or one already on the website, is caught here (the admins also see a flag) */
  var key=A.subKey(ty,data),sig=sigOf(key),sigs=sentSigs();
  if(sigs.some(function(x){return x[0]===sig;})){s.err='f3_dup_sent';return refreshSend();}
  if(A.liveKeys(A.state,ty).indexOf(key)>=0){s.err='f3_dup_live';return refreshSend();}
  if(!A.canSubmit){s.err='f3_fail';return refreshSend();}
  s.busy=true;refreshSend();
  A.submit(ty,data,cut(v.name,80),cut(v.phone,30),em,remind).then(function(){try{localStorage.setItem(SIGS_KEY,JSON.stringify(sigs.concat([[sig,Date.now()]]).slice(-30)));}catch(e){}s.busy=false;s.done=true;s.doneMail=!!em;s.doneWho=ty==='yahrzeit'?cut(v.who,120):'';s.v={};refreshSend();},function(e){s.busy=false;s.err=e&&e.code==='permission-denied'?'f3_refused':'f3_fail';if(A.logError)A.logError('send',e&&e.code);refreshSend();});
}
function refreshSend(focusK){var b=document.getElementById('dr-b');if(!b||D.dr!=='send')return;b.innerHTML=dSend();if(D.send.err)(D.send.miss||[]).forEach(function(k){var x=document.getElementById('s-'+k);if(x)x.setAttribute('aria-invalid','true');});else D.send.miss=[];var el=focusK?document.getElementById('s-'+focusK):b.querySelector('.err,.sent h3');if(el){if(!el.hasAttribute('tabindex')&&!/INPUT|SELECT|TEXTAREA/.test(el.tagName))el.setAttribute('tabindex','-1');try{el.focus();}catch(e){}}}
function openDr(k,arg){if(!DR[k])return false;D.dr=k;D.drArg=arg||'';D.focusDr=true;A.render();return true;}
function closeDr(){if(!D.dr)return;var k=D.dr;sendVals();D.dr='';A.render();var b=document.querySelector('[data-v3="open"][data-d="'+k+'"]');if(b)try{b.focus({preventScroll:true});}catch(e){}}

/* ---------- TV board (drawn at 1920 x 1080 and scaled to the screen) ---------- */
function TLs(S,k,v){var m=S.display.lang;if(m==='both')return E(T(k,v,'he'))+'<span class="en">'+E(T(k,v,'en'))+'</span>';return E(T(k,v,m==='en'?'en':'he'));}
function TPs(S,o,b){var m=S.display.lang;if(m==='both'){var h=A.pick(o,b,'he'),e=o[b+'En'];return E(h)+(e&&e!==h?'<span class="en">'+E(e)+'</span>':'');}return E(A.pick(o,b,m==='en'?'en':'he'));}
function tvLg(S){return S.display.lang==='en'?'en':'he';}
function display(){
  clearTimeout(D.slideT);clearInterval(D.scT);
  var S=A.screenState(),lg=tvLg(S);
  if(!A.clockOk())return '<div class="tv3 bad"><div class="tv3-c" id="tv3-c"><div class="bad-in"><h1>'+TLs(S,'clock_bad')+'</h1><p>'+TLs(S,'clock_bad2')+'</p></div></div></div>';
  var c=ctx(S),still=!!A.ui.stillFlag,th=themeNow(S,c),ts=A.TSCALE[S.display.textSize]||1;D.theme=th;
  var ug=urgentTv(S,c.P.iso);
  return '<div class="tv3'+(still?' still':'')+'" id="tv3" data-theme="'+E(th)+'"><div class="tv3-c'+(ug?' has-urg':'')+'" id="tv3-c" style="--ts:'+ts+'">'+ug+
    '<header class="th" id="th">'+tHead(S,c,th)+'</header><section class="ta" id="ta">'+tColA(S,c,still)+'</section>'+
    '<main class="ts" id="ts" aria-live="polite"></main><aside class="tc" id="tc">'+tColC(S,c,still)+'</aside><footer class="tf" id="tf">'+tFoot(S,still,c)+'</footer></div></div>'+
    '<button class="tv-fs" data-act="fs">'+E(T('fullscreen',null,lg))+'</button>';
}
function urgentTv(S,iso){var m=S.display.lang,u=A.urgentText(S,iso,m==='en'?'en':'he');if(!u)return '';if(m==='both'&&S.urgent.textEn&&S.urgent.textEn!==u)u+='  /  '+S.urgent.textEn;return '<div class="t-urg" role="alert">'+E(u)+'</div>';}
/* Where the sun (or moon) sits on the thin line under the header: morning on the right in Hebrew. */
function sunPos(c){
  var z=c.di&&c.di.zm;if(!z||!z.netz||!z.shkia)return null;var t=c.now.getTime(),n=z.netz.getTime(),s=z.shkia.getTime(),f,day=false;
  var mid=new Date(c.now);mid.setHours(0,0,0,0);var m0=mid.getTime(),m1=m0+864e5;
  if(t<n)f=.17*(t-m0)/Math.max(1,n-m0);else if(t<=s){f=.17+.53*(t-n)/Math.max(1,s-n);day=true;}else f=.70+.30*(t-s)/Math.max(1,m1-s);
  return {f:Math.max(0,Math.min(1,f)),day:day};
}
function tHead(S,c,th){
  var lg=tvLg(S),wk=A.weekInfo(c.eIso,S.shul),pt=ptLabel(A.parshaText(wk,lg),lg),hl=holLine(c,lg),sp=sunPos(c),emb=emblemFor(th,c),r=rtl(lg);
  var mark=sp?'<i class="'+(sp.day?'sun':'moon')+'" style="'+(r?'right':'left')+':'+(sp.f*100).toFixed(1)+'%"></i>':'';
  return '<div class="th-a"><b>'+TPs(S,S.shul,'name')+'</b><span>'+TLs(S,'v3_kind')+'</span></div>'+
    '<div class="th-b"><b>'+E(dayLine(c,lg))+'</b><span>'+E(A.gregLong(c.P.iso,lg))+'</span></div>'+
    '<div class="th-c">'+(emb?'<span class="th-emb" aria-hidden="true">'+emb+'</span>':'')+'<span class="th-cc"><b>'+E(pt)+'</b>'+(hl.length?'<span>'+E(hl.slice(0,2).join(', '))+'</span>':'')+'</span></div>'+
    '<div class="th-line" aria-hidden="true">'+mark+'</div>';
}
/* Column A: the clock, the next tefillah, today's times and shiurim (with tonight's Chanukah lighting), the day's prayer notes, and (weekdays) the donation card.
   On Shabbat (from candle lighting): the clock and the Shabbat times, once (Friday night: Erev Shabbat and Shabbat; Shabbat day: Shabbat), no codes. */
function tColA(S,c,still){
  var lg=tvLg(S),now=c.P.hh*60+c.P.mm,nx=still?null:A.nextTefillah(S,c.now),shab=still&&(c.P.dow===5||c.P.dow===6),wk=shab?A.weekInfo(c.eIso,S.shul):null,daf=dafToday(lg);
  var list=shab?[]:A.dayTimes(S,c.P.iso,false),shi=A.dayTimes(S,shab?wk.sat:c.P.iso,true).filter(function(x){return x.e.group==='shiur';}),fri=[],sat=[];
  if(shab){if(c.P.dow===5){if(wk.candles)fri.push({cdl:1,name:TLs(S,'candles'),time:A.hm(wk.candles)});}
    A.shabbatList(S,wk).forEach(function(x){if(x.dw===5){if(c.P.dow===5)fri.push({e:x.e,time:x.time});}else sat.push({e:x.e,time:x.time});});
    if(wk.havdalah)sat.push({cdl:1,name:TLs(S,'havdalah'),time:A.hm(wk.havdalah)});}
  var cr=shab?null:chanRow(S,c.P.iso,lg);
  if(cr){list=list.concat([{cdl:1,name:E(cr.name),sub:E(cr.sub),time:cr.time,past:A.minsOf(cr.time)<now}]).sort(function(a,b){return A.minsOf(a.time)-A.minsOf(b.time);});}
  var row=function(x){if(x.cdl)return '<li class="cdl'+(x.past?' past':'')+'"><span>'+x.name+(x.sub?'<small>'+x.sub+'</small>':'')+'</span><b>'+E(x.time)+'</b></li>';
    var past=!still&&A.minsOf(x.time)<now,isN=nx&&nx.e===x.e&&nx.time===x.time,tch=x.e.group==='shiur'?TPs(S,x.e,'teacher'):'',dd=x.e.group==='shiur'&&isDaf(x.e)&&daf?'<em class="daf">'+E(dafLabel(daf,lg))+'</em>':'';   /* v6 (owner, 2 Dec): the masechta and daf, clearly, Shabbat too */
    var sub=tch;return '<li class="'+(past?'past ':'')+(isN?'next':'')+'"><span>'+TPs(S,x.e,'name')+dd+(sub?'<small>'+sub+'</small>':'')+'</span><b>'+E(x.time||'—')+'</b></li>';};
  var chips=chipsFor(c),give=still?'':giveCard(S);
  return '<div class="ta-in" id="ta-in"><div class="clock" id="t3-clock">'+pad(c.P.hh)+':'+pad(c.P.mm)+'</div>'+
    (nx?'<div class="nxc"><small>'+TLs(S,'v3_next')+'</small><div class="nxc-r"><span>'+TPs(S,nx.e,'name')+'</span><b>'+E(nx.time)+'</b></div><em>'+E(nx.tomorrow?T('tomorrow',null,lg):inLong(nx.mins,lg))+'</em></div>':'')+
    (list.length?'<h3>'+TLs(S,'today')+'</h3><ol class="tr">'+list.map(row).join('')+'</ol>':'')+
    (fri.length?'<h3>'+TLs(S,'v3_erev')+'</h3><ol class="tr">'+fri.map(row).join('')+'</ol>':'')+
    (sat.length?'<h3>'+TLs(S,'v3_shabbat_day')+'</h3><ol class="tr">'+sat.map(row).join('')+'</ol>':'')+
    (shi.length?'<h3>'+TLs(S,'shiurim')+'</h3><ol class="tr">'+shi.map(row).join('')+'</ol>':'')+
    (chips.length?'<p class="tchips">'+chips.map(function(k){return '<span'+(/hallel_bracha|notach|nissim|hallel2/.test(k)?' class="hi"':'')+'>'+E(T(k,null,lg))+'</span>';}).join('')+'</p>':'')+
    give+'</div>';
}
/* The shul's donation card with its PayBox code: weekdays, at the foot of column A under the times. */
function giveCard(S){
  var d=S.donate,go=A.safeUrl(d.payboxLink)||A.safeUrl(d.bitLink),num=d.payboxPhone||d.bitPhone||'';
  if(!S.display.showDonate||!(go||num))return '';
  return '<div class="tgive"><div class="tg-a">'+(go?'<div class="qr">'+A.qrSvg(go)+'</div>':'')+'<div><b>'+TLs(S,'v3_give')+'</b>'+(go?'<small>'+TLs(S,'v3_give_scan')+'</small>':'')+(num?'<bdi dir="ltr" class="num">'+E(num)+'</bdi>':'')+'</div></div></div>';
}
/* Column C: this week in the community, and (weekdays) the tzedakah box card with its smaller code. The donation code sits in column A, so the two codes are never side by side. */
function tColC(S,c,still){
  var lg=S.display.lang==='both'?'he':tvLg(S),d=S.donate,tz=!still&&S.display.showDonate?A.safeUrl(d.tzLink):'',give='';
  if(tz)give='<div class="ttz"><div><b>'+TPs(S,d,'tzTitle')+'</b>'+(A.pick(d,'tzText',lg)?'<small>'+TPs(S,d,'tzText')+'</small>':'')+'</div><div class="qr">'+A.qrSvg(tz)+'</div></div>';
  var groups=commData(S,c,lg).filter(function(g){return g[0]!=='yahrzeit'&&g[1].length;});
  var comm='<div class="tcomm"><h2>'+TLs(S,'v3_comm')+'</h2><div class="tscv" id="tscv"><div>'+(groups.length?groups.map(function(g){return '<div class="tcg"><h3>'+TLs(S,'v3_c_'+g[0])+'</h3>'+(g[0]==='refuah'?'<p>'+g[1].join(', ')+'</p>':g[1].map(function(h){return '<p dir="auto" class="ci">'+h+'</p>';}).join(''))+'</div>';}).join(''):'<p class="muted">'+TLs(S,'v3_c_none')+'</p>')+'</div></div></div>';
  return comm+give;
}
function tFoot(S,still,c){
  /* v4.4: the coming Shabbat by the effective date (after sunset counts as the next day), as in the header and the website, so on Motzei Shabbat the footer moves on at once instead of at midnight */
  var lg=tvLg(S),wk=A.weekInfo(c&&c.eIso||A.jp().iso,S.shul),url=A.siteUrl(S),q='',pn=String(A.parshaText(wk,lg)||'').replace(/^(פרשת|Parashat|Parshat)\s+/,'');   /* short form, as on the board: "שבת וישב" */
  if(still)return '<div class="tf-a"><span>'+E(A.pick(S.shul,'address',lg))+'</span><span class="t-net" id="tv-net"'+(navigator.onLine===false?'':' hidden')+'>'+TLs(S,'offline_tv')+'</span></div>';  /* Shabbat: nothing to scan, and the times are in column A */
  if(S.display.showQr&&url){q=A.qrSvg(url.replace(/\/?$/,'/').replace(/v3\/$/,''));}
  var d=S.donate||{},go=S.display.showDonate?(A.safeUrl(d.payboxLink)||A.safeUrl(d.bitLink)):'';
  return '<div class="tf-a">'+(q?'<div class="qr">'+q+'</div><span>'+TLs(S,'scan_site')+'</span>':'<span>'+E(A.pick(S.shul,'address',lg))+'</span>')+'<span class="t-net" id="tv-net"'+(navigator.onLine===false?'':' hidden')+'>'+TLs(S,'offline_tv')+'</span></div>'+
    (go?'<div class="tf-tz"><div class="qr">'+A.qrSvg(go)+'</div><span>'+TLs(S,'v3_give')+'</span></div>':'')+
    '<div class="tf-b">'+(pn?'<span class="tf-sh">'+E(T('shabbat',null,lg))+' '+E(pn)+'</span>':'')+(wk.candles?'<span>'+TLs(S,'candles')+' '+E(A.DOW[lg==='he'?'he':'en'][5])+' '+E(A.fmtShort(wk.fri))+' <b>'+A.hm(wk.candles)+'</b></span>':'')+(wk.havdalah?'<span>'+TLs(S,'havdalah')+' <b>'+A.hm(wk.havdalah)+'</b></span>':'')+'</div>';
}
/* ---- centre slides ---- */
function top(S,title,sub,pg){return '<div class="s-top"><div><h2>'+title+'</h2>'+(sub?'<p class="sub">'+sub+'</p>':'')+'</div>'+(pg?'<span class="pgn">'+pg+'</span>':'')+'</div>';}
function pageOf(S,i,n){return n>1?TLs(S,'v3_of',{a:i+1,b:n}):'';}
/* The centre slides. On Shabbat (still): only the notices and flyers ticked "Show on Shabbat", the sponsors and the yahrzeits, each for the slow Shabbat time and with no animation; a Shabbat Shalom page when there are none. Nothing on Shabbat carries a code to scan. */
function tSlides(S,c,still){
  var P=c.P,iso=P.iso,lg=tvLg(S),out=[],dsp=S.display,secs=still?Math.min(3600,Math.max(20,+dsp.stillSecs||60)):Math.min(600,Math.max(5,+dsp.slideSecs||12));  /* capped: a huge value would overflow the timer and flip slides nonstop */
  if(!still&&dsp.slHol!==false)holidaySlides(S,c).forEach(function(x){out.push(x);});
  var notices=S.notices.filter(function(n){return A.noticeOn(n,iso,P.dow,'screen')&&noticeHas(n)&&(!still||n.shabbat);}),txt=notices.filter(function(n){return !n.image;});
  notices.forEach(function(n,i){
    var ia=A.imgAttr(n.image),title=TPs(S,n,'title'),body=TPs(S,n,'body'),s=still?secs:Math.min(600,Math.max(5,+n.secs||secs));
    if(ia&&!title&&!body)out.push({cls:'img',html:'<img '+ia+' alt="">',secs:s,img:n.image});
    else if(ia)out.push({cls:'split',html:'<img '+ia+' alt=""><div class="fc">'+(title?'<h2>'+title+'</h2>':'')+(body?'<div class="body">'+body+'</div>':'')+'</div>',secs:s,img:n.image});
    else{var k=txt.indexOf(n),nxt=txt.slice(k+1,k+3);
      out.push({cls:'txt',html:'<div class="fc s-ntc"><div class="s-top"><p class="kick">'+TLs(S,'v3_notices')+'</p><span class="pgn">'+pageOf(S,k,txt.length)+'</span></div>'+(title?'<h2>'+title+'</h2>':'')+(body?'<div class="body">'+body+'</div>':'')+
        (nxt.length?'<div class="s-next"><p class="kick">'+TLs(S,'v3_next_up')+'</p><div>'+nxt.map(function(x){var tt=TPs(S,x,'title');if(!tt){var bd=A.pick(x,'body',lg);tt=E(bd.length>60?bd.slice(0,58)+'…':bd);}return '<span>'+tt+'</span>';}).join('')+'</div></div>':'')+'</div>',secs:s});}
  });
  if(dsp.slYz!==false){var yz=A.yahrzeitsFor(S,c.eIso),per=6,pages=Math.ceil(yz.length/per);
    for(var p=0;p<pages;p++)out.push({cls:'yz',secs:secs,html:'<div class="fc s-yz">'+top(S,TLs(S,'v3_yz_title'),TLs(S,'v3_nishmat'),pageOf(S,p,pages))+'<div class="yz-g">'+yz.slice(p*per,p*per+per).map(function(x){
      var n=daysBetween(c.eIso,x.iso),rel=TPs(S,x.y,'rel'),yr=+x.y.hyear?(lg==='he'?' '+gem(+x.y.hyear%1000):' '+x.y.hyear):'';
      return '<div class="yzc'+(n<=0?' today':'')+'"><div class="yzc-h"><span class="tag">'+E(relDay(c.eIso,x.iso,lg))+'</span>'+IC.candle+'</div><b>'+TPs(S,x.y,'name')+'</b>'+(rel?'<span class="rel">'+rel+'</span>':'')+'<span class="yzd">'+E(hShort(x.hd,lg)+yr)+'</span></div>';}).join('')+'</div></div>'});}
  if(!still&&dsp.slMem!==false){var mm=memModel(S,c),per2=12,pages2=Math.max(mm.rest.length?Math.ceil(mm.rest.length/per2):0,mm.featured.length?1:0);
    for(var q=0;q<pages2;q++)out.push({cls:'mem',secs:Math.max(secs,15),html:'<div class="fc s-mem">'+top(S,TLs(S,'v3_mem_title'),TLs(S,'v3_nishmat'),pageOf(S,q,pages2))+
      (q===0&&mm.featured.length?mm.featured.slice(0,2).map(function(x){var by=A.pick(x.m,'by',lg),line=A.pick(x.m,'line',lg);return '<div class="mem-f">'+IC.candle+'<div><small>'+TLs(S,'v3_mem_today')+'</small><b>'+E(A.memName(x.m,lg))+'</b><span>'+E(x.o?hShort(x.o,lg)+(+x.m.hyear?' '+(lg==='he'?gem(+x.m.hyear%1000):x.m.hyear):''):'')+(line?', '+E(line):'')+'</span></div>'+(by?'<em>'+E(T('v3_mem_by',{b:by},lg))+'</em>':'')+'</div>';}).join(''):'')+
      '<div class="mem-g">'+mm.rest.slice(q*per2,q*per2+per2).map(function(x){return '<div class="plate'+(x.first?' first':'')+'"><b>'+E(A.memName(x.m,lg))+'</b><span><span>'+E(x.o?hShort(x.o,lg)+(+x.m.hyear?' '+(lg==='he'?gem(+x.m.hyear%1000):x.m.hyear):''):'')+'</span>'+(x.first?'<i class="t1">'+E(T('v3_mem_first',null,lg))+'</i>':(x.month?'<i class="t2">'+E(T('v3_mem_month',null,lg))+'</i>':''))+'</span></div>';}).join('')+'</div></div>'});}
  var sp=A.sponsorsFor(S,iso);
  if(dsp.slSp!==false&&sp.length)out.push({cls:'sp',secs:secs,html:'<div class="fc s-sp">'+top(S,TLs(S,'v3_sp_title'),TLs(S,'v3_sp_thanks'))+'<div class="sp-l'+(sp.length===1?' one':'')+'">'+sp.map(function(s){var by=TPs(S,s,'by'),fr=TPs(S,s,'for');return '<div class="spc"><span class="k">'+TLs(S,'sp_'+(s.type||'general'))+'</span><div><b>'+(by||'—')+'</b>'+(fr?'<span>'+fr+'</span>':'')+'</div></div>';}).join('')+'</div><p class="cta">'+TLs(S,'v3_sp_cta')+'</p></div>'});
  var h=halToday()||halRead();
  /* v4.5 (owner, 30 Nov): one se'if a day, the first of the day's portion, every time the slide comes round; the code opens the whole day's halacha */
  if(!still&&dsp.slHal!==false&&h&&h.ref){var tx=h.text||[],i=0,start=+(String(h.ref).match(/:(\d+)/)||[0,0])[1],url='https://www.sefaria.org/'+encodeURI(h.url||'')+'?lang=he';
    out.push({cls:'hal',secs:Math.max(secs,20),html:'<div class="fc s-hal">'+top(S,TLs(S,'v3_hal_title'),E(lg==='he'?h.he:h.en),tx.length>1&&start?E(T('v3_hal_seif',{s:lg==='he'?gem(start+i):start+i},lg)):'')+
      '<div class="hal-b"><div class="hal-t" lang="he" dir="rtl">'+(tx.length?'<p>'+E(tx[i])+'</p>':'')+'<small>'+TLs(S,'v3_hal_src')+'</small></div><div class="hal-q"><div class="qr">'+A.qrSvg(url)+'</div><b>'+TLs(S,'v3_hal_full')+'</b><small>'+TLs(S,'v3_hal_scan')+'</small></div></div></div>'});}
  if(!out.length)out.push(still?{cls:'still',secs:secs,html:stillBoard(S,c)}:{cls:'welcome',secs:secs,html:'<div class="fc s-wel"><h2>'+TLs(S,'v3_welcome')+'</h2></div>'});
  return out;
}
/* ---- holiday, fast, national-day and Omer screens ---- */
function tile(k,v,cls){return '<div class="tile'+(cls?' '+cls:'')+'"><small>'+k+'</small><b>'+v+'</b></div>';}
function readTile(S,c,lg,forIso){
  var iso=forIso||((!c.eve&&c.P.hh<12)?c.P.iso:(c.eve?c.eIso:A.isoAdd(c.P.iso,1))),r=readingInfo(iso,lg);if(!r)return '';
  return '<div class="tile wide"><small>'+TLs(S,iso===c.P.iso?'v3_read_today':'v3_read_tmr')+'</small><b>'+E(r.name)+'</b><span>'+E(r.ref)+'</span></div>';
}
function timeTiles(S,c,lg){
  var out='',di=c.di;
  if(di&&di.candles&&c.now<di.candles)out+=tile(TLs(S,'v3_candles'),A.hm(di.candles));
  if(di&&di.havdalah&&c.now<new Date(di.havdalah.getTime()+3600000))out+=tile(TLs(S,di.chag?'v3_chag_end':'v3_shab_end'),A.hm(di.havdalah));
  return out;
}
function holidaySlides(S,c){
  var lg=tvLg(S),out=[],th=themeOfDi(c.edi),secs=Math.min(600,Math.max(8,+S.display.slideSecs||12)),up=false,nd=null;
  if(!th&&!c.eve){nd=A.dayInfo(A.isoAdd(c.P.iso,1),S.shul);var t2=themeOfDi(nd);if(t2&&t2!=='rc'){th=t2;up=true;}}
  var di=up?nd:c.edi,name=function(re){var e=evOf(di,re);return e?e.render(A.locale(lg)):'';};
  if(th==='chanukah'){
    var n=candlesTonight(c),z=c.di&&c.di.zm,cw=up?null:chanRow(S,c.P.iso,lg);
    out.push({cls:'hol chan',secs:secs,html:'<div class="fc s-hol"><h2 class="greet">'+TLs(S,'g_chanukah')+'</h2><p class="lead">'+(n?TLs(S,n===1?'v3_tonight_1':'v3_tonight_n',{n:n}):TLs(S,'v3_zot'))+'</p>'+
      '<div class="art">'+ART.chanukiah(n||8,T('g_chanukah'))+'</div><div class="tiles">'+(c.P.dow===5&&c.di.candles?tile(TLs(S,'v3_candles'),A.hm(c.di.candles)):((cw&&cw.when==='weekday'?tile(TLs(S,'v43_chan'),cw.time,'gold'):'')+(z?tile(TLs(S,'v3_sunset'),A.hm(z.shkia)):'')))+readTile(S,c,lg)+'</div></div>'});
  }else if(th==='fast'){
    var fIso=up?A.isoAdd(c.P.iso,1):c.eIso,ft=fastTimes(S,fIso),fn=name(/^(Tzom|Asara|Ta'anit Esther|Tish'a)/),list=lyOn(fIso),r0=list[0],isTb=/Tish'a/.test(fn)||evOf(di,/^Tish'a B'Av$/);
    var rd=r0?(lg==='he'?(isTb?refHe(r0.summary):'ויחל'):(isTb?r0.summary:'Vayechal')):'',asara=!!evOf(di,/^Asara B'Tevet$/);
    out.push({cls:'hol fast',secs:secs,html:'<div class="fc s-hol"><h2 class="greet">'+(up?E(T('v3_fast_tmr',{n:fn},lg)):E(fn))+'</h2>'+
      '<div class="tiles big">'+(ft.begin?tile(TLs(S,'v3_fast_start'),A.hm(ft.begin)):'')+(ft.end?tile(TLs(S,'v3_fast_end'),A.hm(ft.end),'dark'):'')+'</div>'+
      '<dl class="facts">'+(rd?'<div><dt>'+TLs(S,'v3_reading')+'</dt><dd>'+E(isTb?rd:T('v3_reading_both',{r:rd},lg))+'</dd></div>':'')+(!isTb?'<div><dt>'+TLs(S,'v3_in_tefilla')+'</dt><dd>'+TLs(S,'v3_fast_adds')+'</dd></div>':'')+
      (asara?'<div><dt>'+TLs(S,'v3_kaddish_klali')+'</dt><dd>'+TLs(S,'v3_kaddish_klali_d')+'</dd></div>':'')+'</dl></div>'});
  }else if(th==='atzmaut'||th==='yerushalayim'){
    var hy=di&&di.hd?di.hd.getFullYear():0,num=th==='atzmaut'?hy-5708:hy-5727,om=di&&di.omer?di.omer.omer:0;
    out.push({cls:'hol nat '+th,secs:secs,html:'<div class="fc s-hol"><div class="art sm">'+ART.emblem(th)+'</div><h2 class="greet">'+TLs(S,'g_'+th)+'</h2><p class="lead">'+TLs(S,th==='atzmaut'?'v3_atz_n':'v3_yy_n',{n:num})+'</p>'+
      '<div class="tiles">'+tile(TLs(S,'v3_in_shacharit'),TLs(S,'v3_hallel_bracha'))+(om?tile(TLs(S,'v3_omer_tonight'),E(omerText(c.eve?om:om+1,lg))):'')+'</div></div>'});
  }else if(th==='shoah'||th==='zikaron'){
    var nm=name(/^(Yom HaShoah|Yom HaZikaron|Swords of Iron)/),zk=!!evOf(di,/^Yom HaZikaron$/);
    var sirens=th==='shoah'?tile(TLs(S,'v3_siren_day'),'10:00'):(zk?tile(TLs(S,'v3_siren_eve'),'20:00')+tile(TLs(S,'v3_siren_day'),'11:00'):'');
    out.push({cls:'hol memday',secs:secs,html:'<div class="fc s-hol"><div class="art sm">'+ART.emblem(th)+'</div><h2 class="greet">'+E(nm)+'</h2><p class="lead">'+TLs(S,'v3_yehi')+'</p>'+(sirens?'<div class="tiles">'+sirens+'</div>':'')+'</div>'});
  }else if(th){
    var g=th==='sukkot'&&di&&di.chol?'g_moadim':(th==='pesach'&&di&&di.chol?'g_moadim':'g_'+th),rule=THEME_RULES.filter(function(r){return r[1]===th;})[0],own=holsOf(di).filter(function(e){return rule&&rule[0].test(e.getDesc());})[0]||holsOf(di).filter(function(e){return !/^Chanukah/.test(e.getDesc());})[0],hn=own?own.render(A.locale(lg)):'';
    out.push({cls:'hol gen',secs:secs,html:'<div class="fc s-hol"><div class="art">'+ART.emblem(th)+'</div><h2 class="greet">'+TLs(S,g)+'</h2>'+(hn?'<p class="lead">'+E(hn)+'</p>':'')+
      '<div class="tiles">'+timeTiles(S,c,lg)+(th!=='tubishvat'&&th!=='lag'?readTile(S,c,lg):'')+'</div></div>'});
  }
  var om2=c.edi&&c.edi.omer&&c.eve&&c.di&&c.di.zm.tzeit&&c.now>=c.di.zm.tzeit?c.edi.omer.omer:0;
  if(om2&&th!=='atzmaut'&&th!=='yerushalayim')out.push({cls:'hol omer',secs:secs,html:'<div class="fc s-hol"><p class="kick">'+TLs(S,'v3_omer_t')+'</p><h2 class="greet omn">'+om2+'</h2><p class="lead">'+TLs(S,'v3_omer_tonight')+': '+E(omerText(om2,lg))+'</p></div>'});
  return out;
}
/* Shabbat and Yom Tov greeting, shown in the centre when nothing is ticked for Shabbat. The times are in column A. */
function stillBoard(S,c){
  var lg=tvLg(S),wk=A.weekInfo(c.eIso,S.shul),th=themeOfDi(c.edi),chag=c.edi&&c.edi.chag,emb=th&&th!=='fast'?emblemFor(th,c):'',hl=holLine(c,lg);
  var title=chag?hl[0]||'':A.parshaText(wk,lg),sub=chag?hl.slice(1,3):hl.slice(0,2);
  return '<div class="fc s-still">'+(emb?'<div class="art sm">'+emb+'</div>':'')+'<p class="kick">'+TLs(S,chag?'v3_chag_sameach':'v3_shabbat_shalom')+'</p><h2>'+E(title)+'</h2>'+(sub.length?'<p class="ss-sub">'+E(sub.join(', '))+'</p>':'')+'</div>';
}
/* ---- fitting and scaling ---- */
/* In an admin's preview the screen sits under the preview bar, so the header (the day, the parasha) stays in view. */
function scaleTv(){var c=document.getElementById('tv3-c');if(!c)return;var o=document.getElementById('tv3'),pb=document.querySelector('.pv-bar'),top=pb?pb.offsetHeight:0;
  if(pb&&!pb._ro&&window.ResizeObserver){pb._ro=new ResizeObserver(function(){scaleTv();});pb._ro.observe(pb);}   /* the bar's height settles once its font loads */
  if(o)o.style.top=top?top+'px':'';var k=Math.min(window.innerWidth/1920,(window.innerHeight-top)/1080);c.style.transform='translate(-50%,-50%) scale('+k.toFixed(4)+')';}
function fitBox(el,prop,min){
  if(!el)return;var boxes=[el].concat([].slice.call(el.querySelectorAll('.fc,.cards>div,.spc')));   /* v5.1: each sponsor card too, so a long message shrinks the slide instead of spilling */
  var over=function(){for(var i=0;i<boxes.length;i++){if(boxes[i].scrollHeight>boxes[i].clientHeight+2||boxes[i].scrollWidth>boxes[i].clientWidth+2)return true;}return false;};
  var f=1;el.style.setProperty(prop,'1');while(f>min&&over()){f-=.03;el.style.setProperty(prop,f.toFixed(2));}
}
function fitA(){
  var box=document.getElementById('ta'),tv=document.getElementById('tv3');if(!box)return;
  var over=function(){return box.scrollHeight>box.clientHeight+1||box.scrollWidth>box.clientWidth+1;};
  var run=function(){var f=1;box.style.setProperty('--fa','1');while(f>.55&&over()){f-=.03;box.style.setProperty('--fa',f.toFixed(2));}};
  if(tv)tv.classList.remove('tz-out');run();
  /* Still too much for the column at the smallest size (very long names, the largest text, an urgent banner): the donation code moves to the middle of the footer, on its own with its label. */
  if(over()&&tv&&box.querySelector('.tgive')&&document.querySelector('#tf .tf-tz')){tv.classList.add('tz-out');run();}
}
/* v4.5 (owner, 30 Nov): a community list too long for column C scrolls up in a loop: after the last item a gap, then the list again from the top
   (a second, hidden copy follows the first), pausing a moment each time it starts over. It never runs backwards. A list that fits stays still; so does a screen set to reduce motion. */
function startScroll(){
  clearInterval(D.scT);var v=document.getElementById('tscv');if(!v)return;var st=D.sc,old=v.querySelector('.tsc-dup');
  var one=v.firstElementChild;if(old)old.remove();one.style.height='';v.classList.remove('loop');v.scrollTop=0;
  if(v.scrollHeight-v.clientHeight<3||reduce()){st.pos=0;st.hold=90;return;}
  /* each copy gets a whole-pixel height, so the second starts exactly one loop below the first and the wrap can't shift the text by a fraction */
  v.classList.add('loop');one.style.height=Math.ceil(parseFloat(getComputedStyle(one).height)||0)+'px';var dup=one.cloneNode(true);dup.className='tsc-dup';dup.setAttribute('aria-hidden','true');v.appendChild(dup);
  var per=dup.offsetTop-one.offsetTop;if(per<2){dup.remove();v.classList.remove('loop');return;}
  st.pos=st.pos%per;v.scrollTop=st.pos;
  /* while a full-width flyer hides the column, the list waits where it is */
  D.scT=setInterval(function(){if(!v.isConnected){clearInterval(D.scT);return;}if(!v.clientHeight)return;if(st.hold>0)st.hold--;else{st.pos++;if(st.pos>=per){st.pos-=per;st.hold=90;}}v.scrollTop=st.pos;},40);
}
function fitFlyer(S,im){
  var tv=document.getElementById('tv3'),stage=document.getElementById('ts');if(!tv||!stage)return;
  tv.classList.remove('wide');var w=im.naturalWidth,h=im.naturalHeight;if(!w||!h||S.display.flyerFull===false)return;
  var a=Math.min(stage.clientWidth/w,stage.clientHeight/h);tv.classList.add('wide');var b=Math.min(stage.clientWidth/w,stage.clientHeight/h);if(b<a*1.15)tv.classList.remove('wide');
}
function startSlides(S){
  clearTimeout(D.slideT);var tv=document.getElementById('tv3'),stage=document.getElementById('ts');if(!stage)return;
  if(tv)tv.classList.remove('wide');var c=ctx(S);
  var still=!!A.ui.stillFlag,list=tSlides(S,c,still);if(D.slide>=list.length)D.slide=0;var s=list[D.slide];
  stage.innerHTML='<div class="sl '+s.cls+'">'+s.html+'</div>'+(list.length>1?'<div class="dots" aria-hidden="true">'+list.map(function(_,i){return '<i class="'+(i===D.slide?'on':'')+'"></i>';}).join('')+'</div>':'');
  var el=stage.querySelector('.sl');
  if(s.cls==='img')A.imgUrl(s.img).then(function(url){if(!url||!stage.contains(el)||still)return;var im=A.preload(url);if(im.complete&&im.naturalWidth)fitFlyer(S,im);else im.addEventListener('load',function(){if(stage.contains(el))fitFlyer(S,im);},{once:true});});
  else fitBox(el,'--fit',.4);
  list.forEach(function(x){if(x.img)A.imgUrl(x.img).then(function(u){if(u)A.preload(u);});});
  D.slideT=setTimeout(function(){D.slide=(D.slide+1)%Math.max(1,list.length);if(location.hash==='#display')startSlides(A.screenState());},s.secs*1000);
}

/* ---------- hooks the engine calls ---------- */
var SKIN={
  loading:function(api){A=api;A.addStrings(STR);return '<div class="v3-loading" aria-busy="true"></div>';},
  home:function(api){A=api;A.addStrings(STR);halFetch(function(){if(location.hash!=='#display'){var b=document.getElementById('b-today');if(b){var S=A.state;b.outerHTML=blkToday(S,ctx(S));}}});return home();},
  display:function(api){A=api;A.addStrings(STR);halFetch(function(){if(location.hash==='#display'){var S=A.screenState(),a=document.getElementById('ta');if(a){a.innerHTML=tColA(S,ctx(S),!!A.ui.stillFlag);fitA();}}});return display();},
  after:function(r){
    document.documentElement.classList.toggle('dr-open',r==='home'&&!!D.dr);
    if(r==='home'){
      if(D.dr&&D.focusDr){D.focusDr=false;var dr=document.getElementById('dr');if(dr){requestAnimationFrame(function(){dr.classList.add('in');});try{dr.focus({preventScroll:true});}catch(e){}}}
      else if(D.dr){var d2=document.getElementById('dr');if(d2)d2.classList.add('in','still');}
      swipe();if(D.dr==='send')gregToH();
    }else if(r==='display'){var S=A.screenState();scaleTv();fitA();startScroll();startSlides(S);}
  },
  tick:function(r,P,S,still){
    if(P.mm===D.lastMin)return;D.lastMin=P.mm;var c=ctx(S);
    if(r==='home'){
      if(themeNow(S,c)!==D.theme){A.render();return;}
      var hx=document.getElementById('hd-text');if(hx)hx.innerHTML=hdText(S,c,D.theme);
      var bt=document.getElementById('b-today');if(bt)bt.outerHTML=blkToday(S,c);
      if(P.mm===0)halFetch();
    }else if(r==='display'){
      if(themeNow(S,c)!==D.theme){A.render();return;}
      var th=document.getElementById('th');if(th)th.innerHTML=tHead(S,c,D.theme);
      var a=document.getElementById('ta');if(a){a.innerHTML=tColA(S,c,!!still);fitA();}
      if(still)return;
      var cc=document.getElementById('tc');if(cc){cc.innerHTML=tColC(S,c,false);startScroll();}
      var f=document.getElementById('tf');if(f)f.innerHTML=tFoot(S,false,c);
      if(P.mm%30===0)halFetch();
    }
  },
  resize:function(r){if(r==='display'){scaleTv();}},
  fit:function(r){if(r==='display'){scaleTv();fitA();var el=document.querySelector('#ts .sl');if(el&&!el.classList.contains('img'))fitBox(el,'--fit',.4);startScroll();}},
  jump:function(h){var map={docs:'docs',minutes:'docs',simchas:'simchas',contact:'contact',donate:'give',notices:'notices',times:'week',schedule:'week',send:'send'};if(map[h]){history.replaceState(null,'',location.pathname+location.search);return openDr(map[h]);}return false;}
};
/* notices: swipe on phones */
function swipe(){
  var v=document.getElementById('ntc-view');if(!v||v._sw)return;v._sw=1;var x0=null,y0=null;
  v.addEventListener('pointerdown',function(e){if(e.pointerType==='mouse')return;x0=e.clientX;y0=e.clientY;},{passive:true});
  v.addEventListener('pointerup',function(e){if(x0==null)return;var dx=e.clientX-x0,dy=e.clientY-y0;x0=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)page((dx<0)===rtl()?-1:1);},{passive:true});
}
function page(n){var S=A.state,c=ctx(S),list=noticeList(S,c.P.iso,c.P.dow);if(list.length<2)return;D.ni=(D.ni+n+list.length)%list.length;var b=document.getElementById('b-notices');if(b){b.outerHTML=blkNotices(S,c);swipe();}}
document.addEventListener('click',function(e){
  var b=e.target.closest('[data-v3]');if(!b||!A)return;var act=b.getAttribute('data-v3');
  if(act==='open'){e.preventDefault();openDr(b.getAttribute('data-d'),b.getAttribute('data-arg'));return;}
  if(act==='close'){e.preventDefault();closeDr();return;}
  if(act==='np'){page(+b.getAttribute('data-n'));return;}
  if(act==='fly'){var im=b.querySelector('img');if(im)openFly(im);return;}
  if(act==='fly-x'){closeFly();return;}
  if(act==='go'){var t=document.getElementById(b.getAttribute('data-to'));if(t){t.scrollIntoView({behavior:reduce()?'auto':'smooth',block:'start'});var h=t.querySelector('h2');if(h){h.setAttribute('tabindex','-1');try{h.focus({preventScroll:true});}catch(x){}}}return;}
  if(act==='send'){e.preventDefault();var ty=b.getAttribute('data-type');sendVals();D.send.type=SEND_TYPES.indexOf(ty)>=0?ty:'';D.send.done=false;D.send.err='';if(D.dr==='send'){refreshSend();}else openDr('send');return;}
  if(act==='sfreq'){sendVals();D.send.v['sfreq-once']=b.id==='s-sfreq-once';refreshSend();var r=document.getElementById(b.id);if(r)try{r.focus();}catch(x){}return;}
  if(act==='stype'){sendVals();D.send.type=b.getAttribute('data-type');D.send.err='';refreshSend();var p=document.querySelector('[data-v3="stype"][aria-pressed="true"]');if(p)try{p.focus();}catch(x){}return;}
  if(act==='send-again'){D.send.done=false;D.send.err='';refreshSend('text');return;}
});
document.addEventListener('submit',function(e){if(e.target&&e.target.id==='send'){e.preventDefault();doSend();}});
document.addEventListener('change',function(e){var id=e.target&&e.target.id;if(id==='s-greg'||id==='s-after')gregToH();});
document.addEventListener('toggle',function(e){if(e.target&&e.target.classList&&e.target.classList.contains('greg'))D.send.greg=e.target.open;},true);
/* A flyer, whole, over the page: one tap anywhere, the close button or Escape closes it; focus returns to the flyer. */
function openFly(im){
  closeFly();D.flyFrom=document.activeElement;
  var o=document.createElement('div');o.className='lb';o.id='lb';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',im.alt||T('f_image'));o.setAttribute('data-v3','fly-x');
  var big=document.createElement('img');big.src=im.currentSrc||im.src;big.alt=im.alt||'';var fid=im.getAttribute('data-fid');if(fid)big.setAttribute('data-fid',fid);o.appendChild(big);   /* a flyer still downloading fills in when it arrives */
  o.insertAdjacentHTML('beforeend','<button type="button" class="lb-x" data-v3="fly-x" aria-label="'+E(T('v3_close'))+'">'+IC.x+'</button>');
  document.body.appendChild(o);document.documentElement.classList.add('lb-on');try{o.querySelector('.lb-x').focus();}catch(x){}
}
function closeFly(){var o=document.getElementById('lb');if(!o)return;o.remove();document.documentElement.classList.remove('lb-on');var f=D.flyFrom;D.flyFrom=null;if(f&&f.isConnected)try{f.focus();}catch(x){}}
document.addEventListener('keydown',function(e){
  if(document.getElementById('lb')){if(e.key==='Escape'){e.preventDefault();closeFly();}else if(e.key==='Tab'){e.preventDefault();}return;}
  if(!A||!D.dr)return;
  if(e.key==='Escape'){closeDr();return;}
  if(e.key==='Tab'){var dr=document.getElementById('dr');if(!dr)return;var f=[].slice.call(dr.querySelectorAll('button,a[href],summary,input,select,textarea,[tabindex]:not([tabindex="-1"])')).filter(function(x){return x.offsetParent!==null&&!x.disabled;});if(!f.length)return;var a=f[0],z=f[f.length-1];if(e.shiftKey&&(document.activeElement===a||document.activeElement===dr)){e.preventDefault();z.focus();}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();}}
});
window.SHUL_SKIN=SKIN;
/* test hook: lets the automated checks render any date's theme and screens */
window.SHUL_V3={ctx:function(S,d){return ctx(S,d);},themeNow:themeNow,holLine:holLine,readingInfo:readingInfo,refHe:refHe,omerText:omerText,memModel:memModel};
})();
