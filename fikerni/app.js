/* ============ فكرني — app logic ============ */
(function(){
'use strict';
var Q = new URLSearchParams(location.search);
var $ = function(s,r){ return (r||document).querySelector(s); };
var $$ = function(s,r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };

/* ---------- i18n ---------- */
var DICT = {
 ar:{ appName:'فكرني', tagline:'تذكيراتك في معادها', newReminder:'تذكير جديد', back:'رجوع',
  newTitle:'تذكير جديد', editTitle:'تعديل التذكير', addSub:'اكتب إيه اللي عايز تفكرك بيه، وامتى',
  lblWhat:'هفكرك بإيه؟', lblNote:'ملاحظة (اختياري)', lblWhen:'التاريخ والوقت', lblRepeat:'التكرار',
  rOnce:'مرة واحدة', rDaily:'يومي', rWeekly:'أسبوعي', rMonthly:'شهري', rCustom:'مخصص',
  everyPrefix:'كل', unitDay:'يوم', unitWeek:'أسبوع', unitMonth:'شهر',
  lblEnd:'يقف في تاريخ (سيبه فاضي = من غير نهاية)', save:'احفظ التذكير', saveEdit:'احفظ التعديل',
  detTitle:'تفاصيل التذكير', detSub:'الوقت والتكرار', kRepeat:'التكرار', kNext:'الجاي',
  notifyMe:'المنبه شغال', notifyOff:'المنبه مقفول', edit:'تعديل', del:'امسح التذكير',
  today:'النهاردة', tomorrow:'بكرة', emptyT:'مفيش تذكيرات لسه', emptyP:'اضغط «تذكير جديد» واكتب أول حاجة عايز تفكرك بيها.',
  nActive:function(n){return n+' تذكيرات شغالة';}, nOne:'تذكير واحد شغال', nNone:'مفيش تذكيرات شغالة',
  repOnce:'مرة واحدة', repDaily:'كل يوم', repWeekly:'كل أسبوع', repMonthly:'كل شهر',
  repCustom:function(n,u){
    var one={day:'يوم',week:'أسبوع',month:'شهر'}[u], two={day:'يومين',week:'أسبوعين',month:'شهرين'}[u], many={day:'أيام',week:'أسابيع',month:'شهور'}[u];
    if(n===1) return 'كل '+one; if(n===2) return 'كل '+two;
    if(n>=3&&n<=10) return 'كل '+n+' '+many; return 'كل '+n+' '+one;},
  until:function(d){return 'لحد '+d;}, noEnd:'من غير نهاية',
  errTitle:'اكتب الأول هفكرك بإيه', errDate:'اختار التاريخ والوقت', errPast:'الوقت ده عدّى — اختار وقت جاي',
  confirmDel:'تمسح التذكير ده؟', yes:'امسح', no:'لأ', saved:'التذكير اتحفظ', deleted:'التذكير اتمسح',
  due:'النهاردة', footLbl:'تواصل مع مصمم التطبيق',
  lblCat:'التصنيف', kCat:'التصنيف', allCats:'الكل', noCat:'بدون تصنيف',
  themeAuto:'تلقائي — بيتبع الموبايل', themeLight:'فاتح', themeDark:'غامق',
  srchPh:'دور على تذكير…', srchNone:'مفيش نتايج للبحث ده',
  lblKind:'إمتى أفكرك؟', kindTime:'بالوقت', kindPlace:'بالمكان',
  lblPlace:'المكان', pRec:'سجّل المكان الحالي', pRecBusy:'بجيب الموقع…', pPermBtn:'فعّل الموقع',
  pWarnNone:'صلاحية الموقع مقفولة — من غيرها مش هينفع أسجّل مكان.',
  pWarnFg:'الموقع مسموح وانت جوه التطبيق بس. عشان يشتغل والتطبيق مقفول اختار «دايماً» من صلاحيات الموقع.',
  pNeed:'سجّل المكان الأول', pName:'اسم المكان', pRad:'المسافة', placeDefault:'مكاني',
  pPlaceHint:'هيفكرك أول ما تدخل الدايرة دي — حتى لو التطبيق مقفول. مش بيتابع حركتك، بيقيس بس لما تقرب من المكان.',
  placeOnly:'تسجيل المكان بيشتغل من تطبيق الأندرويد',
  pQuick1:'البيت', pQuick2:'الشغل', pQuick3:'الجيم',
  byPlace:'بالمكان', kPlace:'المكان', kDist:'المسافة', meter:'م', qr:'دقايق',
  archTitle:'الأرشيف', archSub:'تذكيرات عدّت — تقدر ترجّعها', archEmpty:'مفيش حاجة في الأرشيف',
  trashTitle:'سلة الحذف', trashSub:'لسه ممكن ترجّعها', trashEmpty:'السلة فاضية',
  emptyTrash:'فضّي السلة', restore:'استرجاع', delForever:'مسح نهائي', delConfirm:'تمسحه خالص؟ مش هينفع ترجّعه.',
  restored:'رجع تاني', trashed:'راح السلة', delSure:'متأكد؟', delShort:'حذف', archive:'أرشفة', archDo:'حطها في الأرشيف',
  linksArch:'الأرشيف', linksTrash:'السلة', linksBackup:'نسخة احتياطية',
  xQ:'انت عايز تقفل البرنامج', xYes:'آه', xNo:'لأ',
  backupTitle:'نسخة احتياطية', backupSub:'صدّر أو استورد تذكيراتك',
  exp:'صدّر نسخة', imp:'استورد نسخة',
  expHint:'هيتحفظ ملف JSON فيه كل التذكيرات والتصنيفات — تقدر تحفظه في موبايلك أو تبعته لنفسك.',
  expDone:'النسخة اتحفظت', impTitle:'استيراد نسخة', impMerge:'دمج', impReplace:'استبدال', impCancel:'إلغاء',
  impBody:function(n,c){ return 'الملف فيه '+n+' تذكير و'+c+' تصنيف.'; },
  impMerged:'اتدمجت مع اللي عندك', impReplaced:'بقت هي اللي عندك', impBad:'الملف ده مش نسخة فكرني',
  rWeekdays:'أيام محددة', daysLbl:'اختار الأيام', daysNeed:'اختار يوم واحد على الأقل',
  repWeekdays:function(s){ return 'كل '+s; }, delOn:'اتمسح',
  since:'من',
  newCatTitle:'تصنيف جديد', catNamePh:'اسم التصنيف — مثال: دراسة', catAdd:'إضافة', catCancel:'إلغاء', catNew:'تصنيف جديد',
  lblPre:'تذكير مسبق', kPre:'تذكير مسبق', preOff:'مقفول', pre5:'5 دقايق', pre10:'10 دقايق', pre15:'15 دقيقة', pre30:'30 دقيقة', pre60:'ساعة', pre1440:'يوم',
  preHint:'ينبهك قبل الميعاد كمان — التذكير الأساسي بيفضل في معاده.',
  preBefore:function(m){ var l = m<60 ? m+' دقيقة' : (m===60?'ساعة':'يوم'); return 'قبلها بـ '+l; },
  lblSnd:'نغمة التنبيه', kSound:'النغمة', sndDefault:'الصوت الافتراضي', sndTry:'جرّب', sndVib:'اهتزاز', sndNoVib:'من غير اهتزاز',
  sndOnlyApp:'النغمات بتتظبط من تطبيق الأندرويد', catNeedName:'اكتب اسم التصنيف الأول',
  catIconLbl:'الأيقونة', catColorLbl:'اللون', catSave:'حفظ', catHint:'اضغط مطوّل على أي تصنيف عشان تغيّر لونه وأيقونته.', catEditTitle:'تعديل التصنيف' },
 en:{ appName:'Fikerni', tagline:'Reminders that show up on time', newReminder:'New reminder', back:'Back',
  newTitle:'New reminder', editTitle:'Edit reminder', addSub:'What should I remind you about, and when',
  lblWhat:'Remind me to…', lblNote:'Note (optional)', lblWhen:'Date and time', lblRepeat:'Repeat',
  rOnce:'Once', rDaily:'Daily', rWeekly:'Weekly', rMonthly:'Monthly', rCustom:'Custom',
  everyPrefix:'Every', unitDay:'day', unitWeek:'week', unitMonth:'month',
  lblEnd:'Stop on date (leave empty = no end)', save:'Save reminder', saveEdit:'Save changes',
  detTitle:'Reminder details', detSub:'Time and repeat', kRepeat:'Repeat', kNext:'Next',
  notifyMe:'Alarm on', notifyOff:'Alarm off', edit:'Edit', del:'Delete reminder',
  today:'Today', tomorrow:'Tomorrow', emptyT:'No reminders yet', emptyP:'Tap “New reminder” and write the first thing you want to be reminded about.',
  nActive:function(n){return n+' reminders on';}, nOne:'1 reminder on', nNone:'No reminders on',
  repOnce:'Once', repDaily:'Every day', repWeekly:'Every week', repMonthly:'Every month',
  repCustom:function(n,u){return n===1?('Every '+u):('Every '+n+' '+u+(n>1?'s':''));},
  until:function(d){return 'until '+d;}, noEnd:'no end',
  errTitle:'Write what to remind you about first', errDate:'Pick a date and time', errPast:'That time has passed — pick a future one',
  confirmDel:'Delete this reminder?', yes:'Delete', no:'Cancel', saved:'Reminder saved', deleted:'Reminder deleted',
  due:'Today', footLbl:"Talk to the app's designer",
  lblCat:'Category', kCat:'Category', allCats:'All', noCat:'No category',
  themeAuto:'Auto — follows the phone', themeLight:'Light', themeDark:'Dark',
  srchPh:'Search reminders…', srchNone:'Nothing matches that search',
  lblKind:'When should I remind you?', kindTime:'By time', kindPlace:'By place',
  lblPlace:'Place', pRec:'Save my current place', pRecBusy:'Getting your location…', pPermBtn:'Allow location',
  pWarnNone:'Location is off — without it I cannot save a place.',
  pWarnFg:'Location works only while the app is open. To get the nudge with the app closed, choose "Always" in location permissions.',
  pNeed:'Save the place first', pName:'Place name', pRad:'Distance', placeDefault:'My place',
  pPlaceHint:'It nudges you as soon as you step inside this circle — even with the app closed. It does not track you; it only measures when you come near.',
  placeOnly:'Saving a place works in the Android app',
  pQuick1:'Home', pQuick2:'Work', pQuick3:'Gym',
  byPlace:'By place', kPlace:'Place', kDist:'Distance', meter:'m', qr:'min',
  archTitle:'Archive', archSub:'Past reminders — you can bring them back', archEmpty:'Nothing archived yet',
  trashTitle:'Trash', trashSub:'Still restorable', trashEmpty:'Trash is empty',
  emptyTrash:'Empty trash', restore:'Restore', delForever:'Delete for good', delConfirm:'Delete for good? This cannot be undone.',
  restored:'Restored', trashed:'Moved to trash', delSure:'Sure?', delShort:'Delete', archive:'Archive', archDo:'Move to archive',
  linksArch:'Archive', linksTrash:'Trash', linksBackup:'Backup',
  xQ:'Do you want to close the app?', xYes:'Yes', xNo:'No',
  backupTitle:'Backup', backupSub:'Export or import your reminders',
  exp:'Export a copy', imp:'Import a copy',
  expHint:'Saves a JSON file with every reminder and category — keep it on your phone or send it to yourself.',
  expDone:'Backup saved', impTitle:'Import a backup', impMerge:'Merge', impReplace:'Replace', impCancel:'Cancel',
  impBody:function(n,c){ return 'The file has '+n+' reminders and '+c+' categories.'; },
  impMerged:'Merged with yours', impReplaced:'Replaced what you had', impBad:'That file is not a Fikerni backup',
  rWeekdays:'Pick days', daysLbl:'Pick the days', daysNeed:'Pick at least one day',
  repWeekdays:function(s){ return 'Every '+s; }, delOn:'Deleted',
  since:'from',
  newCatTitle:'New category', catNamePh:'Category name — e.g. Study', catAdd:'Add', catCancel:'Cancel', catNew:'New category',
  lblPre:'Early reminder', kPre:'Early reminder', preOff:'Off', pre5:'5 min', pre10:'10 min', pre15:'15 min', pre30:'30 min', pre60:'1 hour', pre1440:'1 day',
  preHint:'It nudges you before the time too — the main reminder stays as it is.',
  preBefore:function(m){ var l = m<60 ? m+' minutes' : (m===60?'an hour':'a day'); return l+' before'; },
  lblSnd:'Alert sound', kSound:'Sound', sndDefault:'Default sound', sndTry:'Try', sndVib:'Vibrate', sndNoVib:'No vibration',
  sndOnlyApp:'Sounds are set from the Android app', catNeedName:'Name the category first',
  catIconLbl:'Icon', catColorLbl:'Colour', catSave:'Save', catHint:'Long-press any category to change its colour and icon.', catEditTitle:'Edit category' }
};
var lang = Q.get('lang') || (function(){ try{return localStorage.getItem('fikerni.lang')}catch(e){return null} })() || 'ar';
var T = DICT[lang];

/* ---------- categories ---------- */
var ICONS={
 work:'<rect x="3.5" y="7.5" width="17" height="12" rx="2.5"/><path d="M9 7.5V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5"/><path d="M3.5 12.5h17"/>',
 money:'<rect x="3" y="6.5" width="18" height="11" rx="2.5"/><circle cx="12" cy="12" r="2.6"/>',
 bill:'<path d="M6.5 3.5h11v17l-2.2-1.5-2.3 1.5-2.3-1.5-2.2 1.5z"/><path d="M9.5 8h5"/><path d="M9.5 11.5h5"/>',
 home:'<path d="M4 11.2 12 4.5l8 6.7"/><path d="M6.2 10.2V19.5h11.6v-9.3"/>',
 health:'<path d="M12 20s-7-4.3-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.7-7 9-7 9z"/><path d="M8.2 12.2h1.9l1.1-1.9 1.7 3.4 1-1.5h1.9"/>',
 pill:'<rect x="4.6" y="8.4" width="14.8" height="7.2" rx="3.6" transform="rotate(-45 12 12)"/><path d="M9.6 9.6l4.8 4.8"/>',
 doctor:'<path d="M6 4v5a4 4 0 0 0 8 0V4"/><path d="M10 13v2.4a4.6 4.6 0 0 0 9.2 0V13"/><circle cx="19.2" cy="11.2" r="1.7"/>',
 sport:'<path d="M4 9.5v5M20 9.5v5M7 7v10M17 7v10M7 12h10"/>',
 food:'<path d="M6.5 3.5v6a2.5 2.5 0 0 0 5 0v-6"/><path d="M9 3.5V20"/><path d="M17 3.5c1.6 1.4 2.3 3 2.3 5.2 0 1.9-1 2.9-2.3 2.9V20"/>',
 coffee:'<path d="M5 8.5h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z"/><path d="M16 9.8h2a2.6 2.6 0 0 1 0 5.2h-2"/><path d="M4 21h13"/>',
 car:'<path d="M4.5 16.5h15"/><path d="M6.5 16.5v-5l1.8-3.8h7.4l1.8 3.8v5"/><circle cx="8.5" cy="17.5" r="1.4"/><circle cx="15.5" cy="17.5" r="1.4"/>',
 fuel:'<rect x="4.5" y="4" width="8" height="16" rx="1.8"/><path d="M4.5 10.5h8"/><path d="M12.5 8h3l3 3v6a2 2 0 0 1-4 0"/>',
 plane:'<path d="M12 3.6c1 0 1.6.9 1.6 2.2v3.9l6 3.5v2l-6-1.7v3.8l2.2 1.6v1.4L12 19.5l-3.8.8v-1.4l2.2-1.6v-3.8l-6 1.7v-2l6-3.5V5.8c0-1.3.6-2.2 1.6-2.2z"/>',
 travel:'<rect x="4" y="7.5" width="16" height="12" rx="2.5"/><path d="M9.5 7.5V5.6a2 2 0 0 1 2-2h1a2 2 0 0 1 2 2v1.9"/><path d="M4 13.2h16"/>',
 bag:'<path d="M6.2 8h11.6l-1 11.5H7.2z"/><path d="M9.2 8V6.4a2.8 2.8 0 0 1 5.6 0V8"/>',
 study:'<path d="M3.5 9.4 12 5.4l8.5 4-8.5 4z"/><path d="M7 11.6v4c0 1.2 2.2 2.2 5 2.2s5-1 5-2.2v-4"/><path d="M20.5 9.4v5"/>',
 book:'<path d="M5 5.2A2.2 2.2 0 0 1 7.2 3H19v16H7.2A2.2 2.2 0 0 0 5 21.2z"/><path d="M8.5 7.5h7"/>',
 pencil:'<path d="M4 20h4L20 8l-4-4L4 16z"/>',
 phone:'<rect x="7" y="3" width="10" height="18" rx="2.4"/><path d="M10.8 18.2h2.4"/>',
 call:'<path d="M5 4.6h3l1.6 4-2 1.4a11 11 0 0 0 6 6l1.4-2 4 1.6v3a1.5 1.5 0 0 1-1.6 1.5C10.4 19.5 4.5 13.6 3.5 6.1A1.5 1.5 0 0 1 5 4.6z"/>',
 message:'<path d="M4.6 5.5h14.8a1.6 1.6 0 0 1 1.6 1.6v7.6a1.6 1.6 0 0 1-1.6 1.6h-8.2L6.5 19.8v-3.5H4.6A1.6 1.6 0 0 1 3 14.7V7.1a1.6 1.6 0 0 1 1.6-1.6z"/>',
 wifi:'<path d="M4 9.6a12 12 0 0 1 16 0"/><path d="M7 13a8 8 0 0 1 10 0"/><path d="M10 16.4a4 4 0 0 1 4 0"/><path d="M12 19.4v.1"/>',
 cart:'<path d="M3.5 4.6h2.2l2.4 10.2h9.3"/><path d="M6.6 7.6h13l-1.6 5.2H8.2"/><circle cx="9.4" cy="18.6" r="1.3"/><circle cx="16.6" cy="18.6" r="1.3"/>',
 gift:'<rect x="4" y="10.5" width="16" height="9.5" rx="2"/><path d="M4 7.5h16v3H4z"/><path d="M12 7.5V20"/>',
 cake:'<path d="M4.5 20.5h15"/><path d="M5.6 20.5v-6.2a2 2 0 0 1 2-2h8.8a2 2 0 0 1 2 2v6.2"/><path d="M5.6 16.2h12.8"/><path d="M12 8.6V6.4"/><path d="M8.6 12.3V9.8"/><path d="M15.4 12.3V9.8"/>',
 meeting:'<circle cx="9" cy="8.6" r="3"/><path d="M3.6 19.6c0-3 2.4-5 5.4-5s5.4 2 5.4 5"/><circle cx="17.2" cy="9.6" r="2.2"/><path d="M15.8 14.9c2.5-.4 4.8 1.4 4.8 4.1"/>',
 star:'<path d="M12 4.2l2.4 5 5.5.7-4 3.8 1 5.4-4.9-2.7-4.9 2.7 1-5.4-4-3.8 5.5-.7z"/>',
 heart:'<path d="M12 20.2S4.6 15.4 4.6 10.5A4.2 4.2 0 0 1 12 7.7a4.2 4.2 0 0 1 7.4 2.8c0 4.9-7.4 9.7-7.4 9.7z"/>',
 important:'<circle cx="12" cy="12" r="8.6"/><path d="M12 7.6v5.2"/><path d="M12 16.3v.2"/>',
 clock:'<circle cx="12" cy="12" r="8.2"/><path d="M12 7.4V12l3 1.9"/>'
};
function iconSvg(id, cls){
  var p=ICONS[id]||ICONS.star;
  return '<svg class="'+(cls||'')+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
}
var CATS0=[
 {id:'work', ar:'شغل', en:'Work', color:'#3B82F6', ic:'work'},
 {id:'home', ar:'بيت', en:'Home', color:'#2FBF7A', ic:'home'},
 {id:'health', ar:'صحة', en:'Health', color:'#E0574F', ic:'health'},
 {id:'personal', ar:'شخصي', en:'Personal', color:'#A855F7', ic:'pencil'},
 {id:'other', ar:'تاني', en:'Other', color:'#8FA2C0', ic:'star'}
];
var PALETTE=['#3B82F6','#2FBF7A','#E0574F','#A855F7','#FFC24D','#14B8A6','#F59E0B','#EC4899','#8FA2C0'];
function loadCats(){
  try{
    var raw = (window.Fikerni && Fikerni.cats) ? Fikerni.cats() : localStorage.getItem('fikerni.cats');
    if(raw){ var a=JSON.parse(raw); if(a && a.length) return a; }
  }catch(e){}
  return CATS0.slice();
}
function saveCats(){
  var j=JSON.stringify(cats);
  try{ if(window.Fikerni && Fikerni.saveCats) Fikerni.saveCats(j); else localStorage.setItem('fikerni.cats', j); }catch(e){}
}
var cats = loadCats();
function catOf(id){ for(var i=0;i<cats.length;i++){ if(cats[i].id===id) return cats[i]; } return null; }
function catName(c){ if(!c) return T.noCat; return lang==='ar' ? (c.ar||c.en) : (c.en||c.ar); }
function catColor(id){ var c=catOf(id); return c?c.color:'#8FA2C0'; }

/* ---------- theme: auto / light / dark ---------- */
var THEME_KEY='fikerni.theme';
var ICON_MOON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 15.2A8.7 8.7 0 0 1 8.8 3.5 8.7 8.7 0 1 0 20.5 15.2z"/></svg>';
var ICON_SUN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="4.1"/><path d="M12 2.4v2.3M12 19.3v2.3M2.4 12h2.3M19.3 12h2.3M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6"/></svg>';
var ICON_AUTO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.4"/><path d="M12 3.6v16.8" /><path d="M12 3.6a8.4 8.4 0 0 1 0 16.8z" fill="currentColor" stroke="none"/></svg>';
function systemDark(){
  if (window.Fikerni && window.Fikerni.systemDark) { try { return window.Fikerni.systemDark() === '1'; } catch(e){} }
  return !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
}
function loadThemeMode(){
  var q=Q.get('theme');
  if(q==='light'||q==='dark'||q==='auto') return q;
  try{ var v=localStorage.getItem(THEME_KEY); if(v==='light'||v==='dark'||v==='auto') return v; }catch(e){}
  return 'auto';
}
var themeMode = loadThemeMode();
function paintTheme(){
  var dark = themeMode==='auto' ? systemDark() : (themeMode==='dark');
  document.documentElement.setAttribute('data-theme', dark?'dark':'light');
  var b=$('#tgl'); if(!b) return;
  b.innerHTML = themeMode==='auto' ? ICON_AUTO : (dark ? ICON_SUN : ICON_MOON);
  b.setAttribute('aria-label', themeMode);
}
function setThemeMode(m){
  themeMode=m;
  try{ localStorage.setItem(THEME_KEY, m); }catch(e){}
  paintTheme();
  toast(T[m==='auto'?'themeAuto':(m==='light'?'themeLight':'themeDark')]);
}
paintTheme();
/* the phone changed its own mode while the app is open */
try{
  if(window.matchMedia){
    var mq=matchMedia('(prefers-color-scheme: dark)');
    var onSys=function(){ if(themeMode==='auto') paintTheme(); };
    if(mq.addEventListener) mq.addEventListener('change', onSys);
    else if(mq.addListener) mq.addListener(onSys);
  }
}catch(e){}

/* ---------- locale / formatting ---------- */
function loc(){ return lang==='ar' ? 'ar-EG-u-nu-latn' : 'en-GB'; }
function fmtTime(ts){ return new Date(ts).toLocaleTimeString(loc(), {hour:'numeric', minute:'2-digit'}); }
function tParts(ts){
  var s=new Date(ts).toLocaleTimeString(loc(), {hour:'numeric', minute:'2-digit'});
  var m=s.match(/^(.*?)\s*([^\d\s:]+)\s*$/);
  if(m) return {n:m[1].trim(), a:m[2]};
  return {n:s, a:''};
}
function tSpan(ts){
  var p=tParts(ts);
  return '<bdi dir="ltr">'+p.n+(p.a?('&nbsp;'+p.a):'')+'</bdi>';
}
function fmtDay(ts){
  var d=new Date(ts), now=new Date();
  var a=startOfDay(d), b=startOfDay(now);
  var diff=Math.round((a-b)/86400000);
  if(diff===0) return T.today; if(diff===1) return T.tomorrow;
  return d.toLocaleDateString(loc(), {weekday:'long', day:'numeric', month:'long'});
}
function fmtShort(ts){ return new Date(ts).toLocaleDateString(loc(), {day:'numeric', month:'short'}); }
function fmtFull(ts){ return new Date(ts).toLocaleDateString(loc(), {weekday:'long', day:'numeric', month:'long'})+' — '+fmtTime(ts); }
function startOfDay(t){ var x=new Date(t); x.setHours(0,0,0,0); return x.getTime(); }

/* ---------- store ---------- */
var KEY='fikerni.reminders';
function nowMs(){ return Date.now(); }
function seed(){
  var n=new Date(), d1=new Date(n.getTime()); d1.setDate(d1.getDate()+1); d1.setHours(9,30,0,0);
  var d2=new Date(n.getTime()); d2.setHours(19,0,0,0); if(d2.getTime()<n.getTime()) d2.setDate(d2.getDate()+1);
  var d3=new Date(n.getTime()); d3.setDate(d3.getDate()+3); d3.setHours(13,15,0,0);
  return [
    {id:'s1', title:'أروح الدكتور', note:'عيادة المهندسين — الدور الثاني', at:d1.getTime(), rep:'once', every:1, unit:'day', end:null, on:true, cat:'health', pre:30, snd:'', sndName:'', vib:true},
    {id:'s2', title:'أدفع فاتورة الكهرباء', note:'', at:d2.getTime(), rep:'monthly', every:1, unit:'month', end:null, on:true, cat:'home', pre:60, snd:'', sndName:'', vib:true},
    {id:'s3', title:'أكلم محمد', note:'ياخد رأيه في الشغل', at:d3.getTime(), rep:'custom', every:2, unit:'week', end:null, on:true, cat:'work', pre:0, snd:'', sndName:'', vib:true}
  ];
}
function load(){
  var raw=null;
  if(window.Fikerni && window.Fikerni.load){ try{ raw=window.Fikerni.load(); }catch(e){} }
  if(!raw){ try{ raw=localStorage.getItem(KEY); }catch(e){} }
  if(!raw) return Q.get('demo')==='1' ? seed() : [];
  try{ var a=JSON.parse(raw); return Array.isArray(a)?a:[]; }catch(e){ return []; }
}
var items = load();
function store(){
  var raw=JSON.stringify(items);
  try{ localStorage.setItem(KEY, raw); }catch(e){}
  if(window.Fikerni && window.Fikerni.store){ try{ window.Fikerni.store(raw); }catch(e){} }
}

/* ---------- place reminders ---------- */
function isPlace(r){ return r && r.kind==='place'; }
function placeLabel(r){ var p=r.place||{}; return p.name || T.placeDefault; }
function radText(r){ return (r.rad||200)+' '+T.meter; }
function currentKind(){ return kind; }
function setKind(k){
  kind = k==='place' ? 'place' : 'time';
  $$('#kindchips .chip').forEach(function(c){ c.classList.toggle('on', c.dataset.kind===kind); });
  var tb=$('#timeBox'), pb=$('#placeBox');
  if(tb) tb.hidden = kind==='place';
  if(pb) pb.hidden = kind!=='place';
  if(kind==='place') checkLocPerm();
}
function checkLocPerm(){
  var w=$('#pWarn'), t=$('#pWarnT');
  if(!w) return;
  var st='none';
  try{ if(window.Fikerni && Fikerni.locStatus) st = String(Fikerni.locStatus()); else st='web'; }catch(e){ st='web'; }
  if(st==='ok' || st==='web'){ w.hidden=true; return; }
  w.hidden=false;
  t.textContent = st==='fg' ? T.pWarnFg : T.pWarnNone;
}
function renderRadii(){
  var box=$('#pRad'); if(!box) return;
  box.innerHTML = PLACE_RADII.map(function(r){
    return '<button class="chip'+(placeRad===r?' on':'')+'" type="button" data-rad="'+r+'">'+r+' '+T.meter+'</button>';
  }).join('');
}
function renderQuick(){
  var box=$('#pQuick'); if(!box) return;
  box.innerHTML = [T.pQuick1,T.pQuick2,T.pQuick3].map(function(n){
    return '<button class="chip" type="button" data-qname="'+n+'">'+n+'</button>';
  }).join('');
}
function showPlaceGot(){
  var g=$('#pGot'); if(g) g.hidden=false;
  $('#pCoord').innerHTML = '<bdi dir="ltr">'+placeLat.toFixed(5)+', '+placeLng.toFixed(5)+'</bdi> · ±'+Math.round(placeAcc)+' '+T.meter;
  renderRadii(); renderQuick();
  if(!$('#pName').value) $('#pName').value = placeName || T.placeDefault;
}
window.fikerniPlace=function(lat,lng,acc){
  placeLat=+lat; placeLng=+lng; placeAcc=+acc||0;
  var b=$('#pRec'); if(b){ b.classList.remove('busy'); var sp=b.querySelector('span'); if(sp) sp.textContent=T.pRec; }
  showPlaceGot();
};
window.fikerniPlaceError=function(msg){ 
  var b=$('#pRec'); if(b){ var sp=b.querySelector('span'); if(sp) sp.textContent=T.pRec; }
  toast(msg || T.pNeed);
};

/* ---------- days ---------- */
var DAY_FULL={ ar:['الأحد','الاتنين','التلات','الأربع','الخميس','الجمعة','السبت'],
               en:['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'] };
var DAY_SHORT={ ar:['ح','ن','ث','ر','خ','ج','س'], en:['S','M','T','W','T','F','S'] };
var DAY_ORDER=[6,0,1,2,3,4,5];
function dayName(i, short){ return (short?DAY_SHORT:DAY_FULL)[lang][i] || ''; }
function dayList(days){
  if(!days || !days.length) return '';
  return DAY_ORDER.filter(function(d){ return days.indexOf(d)>=0; })
    .map(function(d){ return dayName(d,false); }).join('، ');
}

/* ---------- buckets ---------- */
function activeItems(){ return items.filter(function(r){ return !r.del && !r.arch; }); }
function trashItems(){ return items.filter(function(r){ return !!r.del; }); }
function archItems(){ return items.filter(function(r){ return !r.del && !!r.arch; }); }
function autoArchive(){
  var now=nowMs(), changed=false;
  items.forEach(function(r){
    if(r.del || r.arch) return;
    if((!r.rep || r.rep==='once') && r.on===false && r.at < now){ r.arch=now; changed=true; }
  });
  if(changed) store();
}

/* ---------- repeat helpers ---------- */
function addStep(ts, rep, every, unit){
  var d=new Date(ts);
  if(rep==='daily') d.setDate(d.getDate()+1);
  else if(rep==='weekly') d.setDate(d.getDate()+7);
  else if(rep==='monthly') d.setMonth(d.getMonth()+1);
  else if(rep==='custom'){
    var n=Math.max(1, parseInt(every||1,10));
    if(unit==='day') d.setDate(d.getDate()+n);
    else if(unit==='week') d.setDate(d.getDate()+7*n);
    else d.setMonth(d.getMonth()+n);
  } else return null;
  return d.getTime();
}
function nextAt(r){
  var at=r.at, guard=0;
  if(!r.rep || r.rep==='once') return at;
  if(r.rep==='weekdays'){
    var days=(r.days||[]).map(Number);
    if(!days.length) return -1;
    var c=new Date(r.at), g=0;
    while(g++ < 800){
      if(r.end && c.getTime() > endOfDay(r.end)) return -1;
      if(c.getTime() > nowMs() && days.indexOf(c.getDay())>=0) return c.getTime();
      c.setDate(c.getDate()+1);
    }
    return -1;
  }
  while(at < nowMs() && guard++ < 800){
    at = addStep(at, r.rep, r.every, r.unit);
    if(at===null) return null;
    if(r.end && at > endOfDay(r.end)) return null;
  }
  return at;
}
function endOfDay(ts){ var d=new Date(ts); d.setHours(23,59,59,999); return d.getTime(); }
function repText(r){
  if(!r.rep||r.rep==='once') return T.repOnce;
  if(r.rep==='weekdays') return T.repWeekdays(dayList(r.days||[]));
  if(r.rep==='daily') return T.repDaily;
  if(r.rep==='weekly') return T.repWeekly;
  if(r.rep==='monthly') return T.repMonthly;
  var base=T.repCustom(r.every||1, r.unit||'day');
  return r.end ? base+' · '+T.until(fmtShort(r.end)) : base+' · '+T.noEnd;
}

/* ---------- views ---------- */
function show(v){
  $$('.view').forEach(function(el){ el.classList.remove('active'); });
  $('#v-'+v).classList.add('active');
  if(window.Fikerni&&Fikerni.setView){ try{ Fikerni.setView(v); }catch(e){} }
}
function toast(msg){
  var el=document.createElement('div');
  el.textContent=msg;
  el.style.cssText='position:absolute;inset-inline:24px;bottom:80px;background:var(--head);color:#fff;font-size:13px;font-weight:700;text-align:center;padding:11px 14px;border-radius:14px;box-shadow:0 10px 26px #00000033;z-index:99;opacity:0;transition:opacity .2s';
  document.getElementById('app').appendChild(el);
  requestAnimationFrame(function(){ el.style.opacity='1'; });
  setTimeout(function(){ el.style.opacity='0'; setTimeout(function(){ el.remove(); },220); }, 1800);
}

function renderFilter(){
  var bar=$('#filterbar'); if(!bar) return;
  var html='<button class="fchip'+(filterCat==='all'?' on':'')+'" data-cat="all">'+T.allCats+'</button>';
  cats.forEach(function(c){
    html+='<button class="fchip'+(filterCat===c.id?' on':'')+'" data-cat="'+c.id+'" style="--c:'+c.color+'"><span class="fic" style="color:'+c.color+'">'+iconSvg(c.ic)+'</span>'+esc(catName(c))+'</button>';
  });
  bar.innerHTML=html;
}
function renderCats(){
  var box=$('#catchips'); if(!box) return;
  var html='';
  cats.forEach(function(c){
    html+='<button class="chip cat'+(catVal===c.id?' on':'')+'" type="button" data-catp="'+c.id+'" style="--c:'+c.color+'"><span class="fic">'+iconSvg(c.ic)+'</span>'+esc(catName(c))+'</button>';
  });
  html+='<button class="chip add" type="button" id="newCat"><svg viewBox="0 0 24 24" style="width:12px;height:12px;stroke:currentColor;fill:none;stroke-width:2.6;stroke-linecap:round;vertical-align:-1px;margin-inline-end:4px"><path d="M12 5v14M5 12h14"/></svg>'+T.catNew+'</button>';
  box.innerHTML=html;
}
function render(){
  var act=activeItems();
  var live=act.filter(function(r){ return r.on; });
  var c=$('#count'), cn=$('#countN');
  var cLabel = !act.length ? T.nNone : (live.length===1 ? T.nOne : T.nActive(live.length));
  if(cn) cn.textContent = live.length;
  if(c) c.setAttribute('aria-label', cLabel);
  $('#lang').textContent = lang==='ar' ? 'EN' : 'ع';
  paintHeaderCounts();
  renderFilter();
  var box=$('#list');
  var shown = filterCat==='all' ? act : act.filter(function(r){ return (r.cat||'other')===filterCat; });
  var q=(searchQ||'').trim().toLowerCase();
  if(q) shown = shown.filter(function(r){
    return (r.title||'').toLowerCase().indexOf(q)>=0 || (r.note||'').toLowerCase().indexOf(q)>=0;
  });
  if(!shown.length){
    if(q){
      box.innerHTML='<div class="empty"><div class="big"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.4"/><path d="M15.8 15.8L20 20"/></svg></div><b>'+T.srchNone+'</b><p>'+esc(searchQ)+'</p></div>'+linksHtml()+footHtml();
    } else {
      box.innerHTML='<div class="empty"><div class="big"><svg viewBox="0 0 24 24"><path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6"/><path d="M10.2 19a2 2 0 0 0 3.6 0"/></svg></div><b>'+T.emptyT+'</b><p>'+T.emptyP+'</p></div>'+linksHtml()+footHtml();
    }
    pressDemo(box);
    return;
  }
  var places=shown.filter(isPlace);
  var rows=shown.filter(function(r){ return !isPlace(r); })
    .sort(function(a,b){ return (nextAt(a)||a.at)-(nextAt(b)||b.at); });
  var html='', lastDay=null;
  if(places.length){
    html+='<div class="day"><span>'+T.byPlace+'</span><span class="ln"></span></div>';
    places.forEach(function(r){
      html+='<div class="rem'+(r.on?'':' off')+'" data-id="'+r.id+'"><span class="bar" style="background:'+catColor(r.cat)+'"></span>'
        + '<div class="when pin"><svg viewBox="0 0 24 24"><path d="M12 21s7-5.7 7-11a7 7 0 1 0-14 0c0 5.3 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg></div>'
        + '<div class="body"><span class="t">'+esc(r.title)+'</span>'
        + (r.note?'<span class="n">'+esc(r.note)+'</span>':'')
        + '<div class="tags"><span class="cat-tag" style="color:'+catColor(r.cat)+';border-color:'+catColor(r.cat)+'55;background:'+catColor(r.cat)+'1A">'+iconSvg(catOf(r.cat)?catOf(r.cat).ic:'star','ci')+esc(catName(catOf(r.cat)))+'</span><span class="tag2">'+esc(placeLabel(r))+' · '+radText(r)+'</span></div></div>'
        + '<button class="sw'+(r.on?' on':'')+'" data-sw="'+r.id+'" type="button"></button></div>';
    });
  }
  rows.forEach(function(r){
    var at=nextAt(r)||r.at;
    var dk=startOfDay(at);
    if(dk!==lastDay){ lastDay=dk; html+='<div class="day"><span>'+fmtDay(at)+'</span><span class="ln"></span></div>'; }
    html+='<div class="rem'+(r.on?'':' off')+'" data-id="'+r.id+'"><span class="bar" style="background:'+catColor(r.cat)+'"></span>'
      + '<div class="when"><b>'+tSpan(at)+'</b><span>'+fmtShort(at)+'</span></div>'
      + '<div class="body"><span class="t">'+esc(r.title)+'</span>'
      + (r.note?'<span class="n">'+esc(r.note)+'</span>':'')
      + '<div class="tags"><span class="cat-tag" style="color:'+catColor(r.cat)+';border-color:'+catColor(r.cat)+'55;background:'+catColor(r.cat)+'1A">'+iconSvg(catOf(r.cat)?catOf(r.cat).ic:'star','ci')+esc(catName(catOf(r.cat)))+'</span><span class="tag2">'+repText(r)+'</span></div></div>'
      + '<button class="sw'+(r.on?' on':'')+'" data-sw="'+r.id+'" type="button"></button></div>';
  });
  box.innerHTML=html+linksHtml()+footHtml();
  pressDemo(box);
}
/* ---------- links row + simple lists ---------- */
function linksHtml(){ return ''; }
function paintHeaderCounts(){ /* counts live in the archive/trash screens */ }
function simpleRow(r, kind){
  var at=nextAt(r);
  if(!at || at<0) at=r.at;
  var meta = fmtDay(at)+' · '+tSpan(at)+' · '+repText(r);
  if(isPlace(r)) meta = T.byPlace+' · '+placeLabel(r)+' · '+radText(r);
  if(kind==='trash') meta = T.delOn+' '+fmtDay(r.del)+' · '+(isPlace(r)?placeLabel(r):fmtDay(r.at));
  var acts = kind==='trash'
    ? '<button type="button" data-act="restore" data-id="'+r.id+'">'+T.restore+'</button><button class="dng" type="button" data-act="purge" data-id="'+r.id+'">'+T.delForever+'</button>'
    : '<button type="button" data-act="unarch" data-id="'+r.id+'">'+T.restore+'</button><button class="dng" type="button" data-act="totrash" data-id="'+r.id+'">'+T.delShort+'</button>';
  return '<div class="srow2"><span class="cd" style="background:'+catColor(r.cat)+'"></span>'
    + '<div class="b"><span class="t">'+esc(r.title)+'</span><span class="m">'+meta+'</span></div>'
    + acts + '</div>';
}
function openTrash(){
  var list=trashItems().slice().sort(function(a,b){ return (b.del||0)-(a.del||0); });
  var box=$('#trashList');
  var html = list.length
    ? list.map(function(r){ return simpleRow(r,'trash'); }).join('')
    : '<div class="empty"><div class="big"><svg viewBox="0 0 24 24"><path d="M5 7h14M9 7V5h6v2M7 7l1 12h8l1-12"/></svg></div><b>'+T.trashEmpty+'</b></div>';
  if(list.length) html += '<button class="save danger" id="emptyT" type="button"><span>'+T.emptyTrash+'</span></button>';
  box.innerHTML=html;
  show('trash');
}
function openArch(){
  var list=archItems().slice().sort(function(a,b){ return (b.at||0)-(a.at||0); });
  var box=$('#archList');
  box.innerHTML = list.length
    ? list.map(function(r){ return simpleRow(r,'arch'); }).join('')
    : '<div class="empty"><div class="big"><svg viewBox="0 0 24 24"><path d="M4 8h16v11H4zM3 4.6h18V8H3zM9.5 12h5"/></svg></div><b>'+T.archEmpty+'</b></div>';
  show('arch');
}
function openBackup(){
  $('#bstat').textContent='';
  var bv=$('#bver');
  if(bv){
    var v='';
    if(window.Fikerni && Fikerni.appVer){ try{ v=String(Fikerni.appVer()); }catch(e){ v=''; } }
    bv.textContent = (lang==='ar' ? 'نسخة التطبيق: ' : 'App version: ') + (v || (window.Fikerni ? '—' : 'web'));
  }
  show('backup');
}

/* ---------- backup ---------- */
function doExport(){
  var data={app:'fikerni', v:1, exported:new Date().toISOString(), items:items, cats:cats};
  var json=JSON.stringify(data,null,1);
  if(window.Fikerni && Fikerni.exportData){
    try{ Fikerni.exportData(json); return; }catch(e){}
  }
  try{
    var a=document.createElement('a');
    a.href='data:application/json;charset=utf-8,'+encodeURIComponent(json);
    a.download='fikerni-backup.json';
    document.body.appendChild(a); a.click(); a.remove();
    $('#bstat').textContent=T.expDone;
  }catch(e){}
}
var pendingImp=null;
function normItem(r){
  return { id:r.id||('r'+Date.now()+Math.random().toString(36).slice(2,6)),
    title:r.title||'', note:r.note||'', at:r.at||0, rep:r.rep||'once', every:r.every||1,
    unit:r.unit||'day', days:(r.days||[]), end:(r.end||null), on:(r.on!==false),
    cat:r.cat||'other', pre:r.pre||0, snd:r.snd||'', sndName:r.sndName||'',
    vib:(r.vib!==false), del:(r.del||0), arch:(r.arch||0) };
}
window.fikerniImport=function(txt){
  try{
    var o=JSON.parse(txt);
    var its=o && o.items ? o.items : (Array.isArray(o)?o:null);
    if(!its || !its.length) throw 0;
    pendingImp={ items:its, cats:(o&&o.cats)||[] };
    $('#impBody').textContent=T.impBody(its.length, ((o&&o.cats)||[]).length);
    $('#impsheet').classList.add('show');
  }catch(e){ toast(T.impBad); }
};
function closeImport(){ $('#impsheet').classList.remove('show'); pendingImp=null; }
function applyImport(mode){
  if(!pendingImp) return;
  var src=pendingImp.items||[];
  if(mode==='replace'){
    items=src.map(normItem);
    if(pendingImp.cats && pendingImp.cats.length) cats=pendingImp.cats.slice();
  } else {
    var ids={}; items.forEach(function(r){ ids[r.id]=1; });
    src.forEach(function(r){ var n=normItem(r); if(!ids[n.id]){ items.push(n); ids[n.id]=1; } });
    (pendingImp.cats||[]).forEach(function(c){ if(!catOf(c.id)) cats.push(c); });
  }
  saveCats(); store(); render();
  toast(mode==='replace'?T.impReplaced:T.impMerged);
  closeImport();
}

/* designer footer */
function footHtml(){
  /* the designer block belongs to the Android app only */
  if(!(window.Fikerni && window.Fikerni.load)) return '';
  return '<div class="appfoot"><span class="fl">'+T.footLbl+'</span>'
    + '<a class="fba" href="https://www.facebook.com/KimoSrOurr" target="_blank" rel="noopener noreferrer">'
    + '<b>Kimo SrOur</b>'
    + '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#1877F2"/><path fill="#FFFFFF" d="M13.9 20.6v-7.2h2.4l.4-2.8h-2.8V8.8c0-.8.2-1.4 1.4-1.4h1.5V4.9c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.1H8.5v2.8h2.4v7.2z"/></svg>'
    + '</a></div>';
}
function pressDemo(box){ if(Q.get('press')==='fba'){ var f=box.querySelector('.fba'); if(f) f.classList.add('pressed'); } }
if(Q.get('scroll')==='end'){ setTimeout(function(){ var m=document.querySelector('main'); if(m) m.scrollTop=m.scrollHeight; var f=document.querySelector('form'); if(f) f.scrollTop=f.scrollHeight; var d=document.querySelector('.det'); if(d) d.scrollTop=d.scrollHeight; },150); }
function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }

/* ---------- add / edit ---------- */
var editing=null;
function openAdd(r){
  editing=r||null;
  $('#addTitle').textContent = r ? T.editTitle : T.newTitle;
  $('#form').querySelector('button[type=submit] span').textContent = r ? T.saveEdit : T.save;
  $('#f-what').value = r ? r.title : '';
  $('#f-note').value = r ? (r.note||'') : '';
  var d = r ? new Date(r.at) : nextHour();
  $('#f-date').value = isoDate(d);
  $('#f-time').value = isoTime(d);
  syncPick();
  selDays = (r && r.days) ? r.days.slice() : [];
  renderDays();
  setRep(r ? (r.rep||'once') : 'once');
  $('#c-num').value = r && r.every ? r.every : 2;
  $('#c-unit').value = r && r.unit ? r.unit : 'day';
  $('#c-end').value = r && r.end ? isoDate(new Date(r.end)) : '';
  catVal = r && r.cat ? r.cat : 'other';
  preVal = r && r.pre ? r.pre : 0;
  sndVal = r && r.snd ? r.snd : '';
  sndLabel = r && r.sndName ? r.sndName : '';
  vibVal = r ? (r.vib!==false) : true;
  setPre(preVal); setVib(vibVal); renderCats(); setSndLabel();
  kind = (r && r.kind==='place') ? 'place' : 'time';
  placeLat = (r && r.place) ? r.place.lat : null;
  placeLng = (r && r.place) ? r.place.lng : null;
  placeAcc = (r && r.place) ? (r.place.acc||0) : 0;
  placeName = (r && r.place) ? (r.place.name||'') : '';
  placeRad = (r && r.rad) ? r.rad : 200;
  $('#pName').value = placeName;
  $('#pGot').hidden = (placeLat===null || placeLat===undefined);
  renderRadii(); renderQuick();
  if(placeLat!==null && placeLat!==undefined) showPlaceGot();
  setKind(kind);
  syncPick();
  show('add');
}
function nextHour(){ var d=new Date(); d.setMinutes(0,0,0); d.setHours(d.getHours()+1); return d; }
function pad(n){ return (n<10?'0':'')+n; }
function isoDate(d){ return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()); }
function isoTime(d){ return pad(d.getHours())+':'+pad(d.getMinutes()); }
function setRep(v){
  $$('#chips .chip').forEach(function(c){ c.classList.toggle('on', c.dataset.rep===v); });
  $('#customBox').classList.toggle('show', v==='custom');
  $('#daysBox').classList.toggle('show', v==='weekdays');
}
function renderDays(){
  var box=$('#daychips'); if(!box) return;
  box.innerHTML = DAY_ORDER.map(function(d){
    return '<button class="dchip'+(selDays.indexOf(d)>=0?' on':'')+'" type="button" data-day="'+d+'" title="'+dayName(d,false)+'">'+dayName(d,true)+'</button>';
  }).join('');
}
function currentRep(){ var c=$('#chips .chip.on'); return c?c.dataset.rep:'once'; }
function setPre(v){
  preVal = parseInt(v,10)||0;
  $$('#prechips .chip').forEach(function(c){ c.classList.toggle('on', +c.dataset.pre===preVal); });
}
function setVib(v){
  vibVal = !!v;
  $$('#vibchips .chip').forEach(function(c){ c.classList.toggle('on', (c.dataset.vib==='1')===vibVal); });
}
function setSndLabel(){
  var el=$('#sndName'); if(!el) return;
  el.textContent = sndLabel || T.sndDefault;
}
window.fikerniSound=function(uri, name){
  sndVal = uri || '';
  sndLabel = name || '';
  setSndLabel();
};

/* ---------- picker labels ---------- */
function syncPick(){
  var dv=$('#f-date').value, tv=$('#f-time').value;
  var dLabel='—', tLabel='—';
  if(dv){ var dd=new Date(dv+'T12:00:00');
    dLabel=dd.toLocaleDateString(loc(),{weekday:'short', day:'numeric', month:'long'}); }
  if(tv){ var parts=tv.split(':'); var t=new Date(); t.setHours(+parts[0],+parts[1],0,0);
    tLabel=t.toLocaleTimeString(loc(),{hour:'numeric',minute:'2-digit'}); }
  $('#v-date b').textContent=dLabel;
  $('#v-time b').innerHTML=(function(){var m=tLabel.match(/^(.*?)\s*([^\d\s:]+)\s*$/);return '<bdi dir="ltr">'+(m?m[1].trim():tLabel)+(m?('&nbsp;'+m[2]):'')+'</bdi>';})();
  var ev=$('#c-end')?$('#c-end').value:'';
  var eLabel=T.noEnd;
  if(ev){ var ee=new Date(ev+'T12:00:00'); eLabel=ee.toLocaleDateString(loc(),{weekday:'short', day:'numeric', month:'long'}); }
  if($('#v-end')) $('#v-end b').textContent=eLabel;
}

/* ---------- detail ---------- */
var viewing=null;
var preVal=0, sndVal='', sndLabel='', vibVal=true, catVal='other', filterCat='all';
var searchQ='', selDays=[];
var kind='time', placeLat=null, placeLng=null, placeAcc=0, placeName='', placeRad=200;
var PLACE_RADII=[100,200,500];
function openDet(id){
  var r=items.filter(function(x){return x.id===id;})[0]; if(!r) return;
  viewing=r;
  if(isPlace(r)){
    $('#d-time').textContent=placeLabel(r);
    $('#d-time').style.fontSize='26px';
    $('#d-date').textContent=T.byPlace+' — '+radText(r);
    $('#d-title').textContent=r.title;
    $('#d-note').textContent=r.note||'';
    $('#d-note').style.display=r.note?'':'none';
    $('#d-rep').textContent=radText(r);
    $('#d-rep').parentNode.querySelector('.k').textContent=T.kDist;
    $('#d-next').parentNode.style.display='none';
    var pc=catOf(r.cat);
    $('#d-cat').innerHTML='<span class="dci" style="color:'+catColor(r.cat)+'">'+iconSvg(pc?pc.ic:'star')+'</span>'+esc(catName(pc));
    $('#kv-pre').style.display='none';
    $('#d-snd').textContent=r.sndName||T.sndDefault;
    $('#d-sw').classList.toggle('on', !!r.on);
    show('det');
    return;
  }
  $('#d-time').style.fontSize='';
  $('#d-next').parentNode.style.display='';
  $('#d-rep').parentNode.querySelector('.k').textContent=T.kRepeat;
  var at=nextAt(r)||r.at;
  $('#d-time').innerHTML=tSpan(at);
  $('#d-date').textContent=fmtDay(at)+' — '+fmtShort(at);
  $('#d-title').textContent=r.title;
  $('#d-note').textContent=r.note||'';
  $('#d-note').style.display=r.note?'':'none';
  $('#d-rep').textContent=repText(r);
  $('#d-next').innerHTML= r.on ? (fmtDay(at)+' — '+tSpan(at)) : T.notifyOff;
  var cc=catOf(r.cat);
  $('#d-cat').innerHTML='<span class="dci" style="color:'+catColor(r.cat)+'">'+iconSvg(cc?cc.ic:'star')+'</span>'+esc(catName(cc));
  var pm=r.pre||0;
  $('#kv-pre').style.display = pm>0 ? '' : 'none';
  $('#d-pre').textContent = pm>0 ? T.preBefore(pm) : '';
  $('#d-snd').textContent = r.sndName || T.sndDefault;
  $('#d-sw').classList.toggle('on', !!r.on);
  show('det');
}

/* ---------- i18n apply ---------- */
function applyLang(){
  T=DICT[lang];
  document.documentElement.lang=lang;
  document.documentElement.dir = lang==='ar' ? 'rtl' : 'ltr';
  $$('[data-i18n]').forEach(function(el){ var k=el.dataset.i18n; if(T[k]&&typeof T[k]==='string') el.textContent=T[k]; });
  $$('[data-i18n-ph]').forEach(function(el){ var k=el.dataset.i18nPh; if(T[k]) el.placeholder=T[k]; });
  renderFilter(); renderCats(); setSndLabel();
  if(window.Fikerni && Fikerni.saveLang){ try{ Fikerni.saveLang(lang); }catch(e){} }
  render();
  if(viewing && $('#v-det').classList.contains('active')) openDet(viewing.id);
}

/* ---------- events ---------- */
$('#tgl').addEventListener('click', function(){
  setThemeMode(themeMode==='auto' ? 'light' : (themeMode==='light' ? 'dark' : 'auto'));
});
$('#lang').addEventListener('click', function(){
  lang = lang==='ar' ? 'en' : 'ar';
  try{ localStorage.setItem('fikerni.lang', lang); }catch(e){}
  applyLang();
});
$('#fab').addEventListener('click', function(){ openAdd(null); });
$('#kindchips').addEventListener('click', function(e){
  var b=e.target.closest('[data-kind]'); if(b) setKind(b.dataset.kind);
});
$('#pRec').addEventListener('click', function(){
  if(window.Fikerni && Fikerni.pickPlace){
    var sp=this.querySelector('span'); if(sp) sp.textContent=T.pRecBusy;
    try{ Fikerni.pickPlace(); }catch(e){ }
  } else { toast(T.placeOnly); }
});
$('#pPermBtn').addEventListener('click', function(){
  if(window.Fikerni && Fikerni.askLocation){ try{ Fikerni.askLocation(); }catch(e){} }
});
$('#pRad').addEventListener('click', function(e){
  var b=e.target.closest('[data-rad]'); if(b){ placeRad=+b.dataset.rad; renderRadii(); }
});
$('#pQuick').addEventListener('click', function(e){
  var b=e.target.closest('[data-qname]'); if(b){ placeName=b.dataset.qname; $('#pName').value=placeName; }
});
$('#pName').addEventListener('input', function(){ placeName=this.value; });
$('#srch').addEventListener('click', function(){
  var row=$('#srow'), open=row.hidden;
  row.hidden=!open;
  if(open){ setTimeout(function(){ try{ $('#sinput').focus(); }catch(e){} },60); }
  else { $('#sinput').value=''; searchQ=''; render(); }
});
$('#sinput').addEventListener('input', function(){ searchQ=this.value; render(); });
$('#sx').addEventListener('click', function(){ $('#sinput').value=''; searchQ=''; $('#srow').hidden=true; render(); });
$('#daychips').addEventListener('click', function(e){
  var b=e.target.closest('[data-day]'); if(!b) return;
  var d=+b.dataset.day, i=selDays.indexOf(d);
  if(i>=0) selDays.splice(i,1); else selDays.push(d);
  renderDays();
});
$('#hArch').addEventListener('click', openArch);
$('#hTrash').addEventListener('click', openTrash);
if($('#hBak'))$('#hBak').addEventListener('click', openBackup);
$('#backA').addEventListener('click', function(){ show('list'); render(); });
$('#backT').addEventListener('click', function(){ show('list'); render(); });
$('#backB').addEventListener('click', function(){ show('list'); render(); });
$('#bExp').addEventListener('click', doExport);
$('#bImp').addEventListener('click', function(){
  if(window.Fikerni && Fikerni.importData){ try{ Fikerni.importData(); return; }catch(e){} }
  var inp=document.createElement('input'); inp.type='file'; inp.accept='.json,application/json';
  inp.onchange=function(){ var f=inp.files[0]; if(!f) return; var rd=new FileReader();
    rd.onload=function(){ window.fikerniImport(String(rd.result)); }; rd.readAsText(f); };
  inp.click();
});
$('#impCancel').addEventListener('click', closeImport);
$('#impMerge').addEventListener('click', function(){ applyImport('merge'); });
$('#impReplace').addEventListener('click', function(){ applyImport('replace'); });
$('#impsheet').addEventListener('click', function(e){ if(e.target.id==='impsheet') closeImport(); });
function armOrRun(btn, fn){
  if(btn.dataset.armed==='1'){ btn.dataset.armed=''; fn(); return; }
  btn.dataset.orig = btn.dataset.orig || btn.textContent;
  btn.dataset.armed='1';
  btn.textContent = T.delSure;
  setTimeout(function(){ if(btn.isConnected && btn.dataset.armed==='1'){ btn.dataset.armed=''; btn.textContent=btn.dataset.orig; } }, 3200);
}
$('#trashList').addEventListener('click', function(e){
  var empty=e.target.closest('#emptyT');
  if(empty){
    armOrRun(empty, function(){
      items=items.filter(function(x){ return !x.del; });
      store(); openTrash(); render(); toast(T.deleted);
    });
    return;
  }
  var b=e.target.closest('[data-act]'); if(!b) return;
  var id=b.dataset.id, act=b.dataset.act;
  var r=items.filter(function(x){ return x.id===id; })[0];
  if(!r) return;
  if(act==='restore'){
    r.del=0; r.arch=0; r.on=true; store(); openTrash(); render(); toast(T.restored);
  } else if(act==='purge'){
    armOrRun(b, function(){
      items=items.filter(function(x){ return x.id!==id; });
      store(); openTrash(); render();
    });
  }
});
$('#archList').addEventListener('click', function(e){
  var b=e.target.closest('[data-act]'); if(!b) return;
  var id=b.dataset.id, act=b.dataset.act;
  var r=items.filter(function(x){ return x.id===id; })[0];
  if(!r) return;
  if(act==='unarch'){
    r.arch=0; r.on=true; store(); openArch(); render(); toast(T.restored);
  } else if(act==='totrash'){
    r.del=nowMs(); store(); openArch(); render(); toast(T.trashed);
  }
});
$('#d-arch').addEventListener('click', function(){
  if(!viewing) return;
  var r=items.filter(function(x){ return x.id===viewing.id; })[0];
  if(r){ r.arch=nowMs(); r.on=false; }
  store(); show('list'); render(); toast(T.archive);
});
$('#back1').addEventListener('click', function(){ show('list'); render(); });
$('#back2').addEventListener('click', function(){ show('list'); render(); });
$$('#chips .chip').forEach(function(c){ c.addEventListener('click', function(){ setRep(c.dataset.rep); }); });
$('#prechips').addEventListener('click', function(e){ var b=e.target.closest('[data-pre]'); if(b) setPre(b.dataset.pre); });
$('#vibchips').addEventListener('click', function(e){ var b=e.target.closest('[data-vib]'); if(b) setVib(b.dataset.vib==='1'); });
var catHold=null, catHeld=false;
$('#catchips').addEventListener('pointerdown', function(e){
  var b=e.target.closest('[data-catp]'); if(!b) return;
  catHeld=false;
  catHold=setTimeout(function(){ catHeld=true; openCatSheet(b.dataset.catp); }, 550);
});
['pointerup','pointercancel','pointerleave'].forEach(function(ev){
  $('#catchips').addEventListener(ev, function(){ if(catHold){ clearTimeout(catHold); catHold=null; } });
});
$('#catchips').addEventListener('click', function(e){
  var b=e.target.closest('[data-catp]');
  if(b){ if(catHeld){ catHeld=false; return; } catVal=b.dataset.catp; renderCats(); return; }
  if(e.target.closest('#newCat')) openCatSheet(null);
});
$('#filterbar').addEventListener('click', function(e){
  var b=e.target.closest('[data-cat]');
  if(b){ filterCat=b.dataset.cat; render(); }
});
$('#pickSnd').addEventListener('click', function(){
  if(window.Fikerni && Fikerni.pickSound){ try{ Fikerni.pickSound(sndVal); }catch(e){} }
  else toast(T.sndOnlyApp);
});
$('#trySnd').addEventListener('click', function(){
  if(window.Fikerni && Fikerni.playSound){ try{ Fikerni.playSound(sndVal); }catch(e){} }
  else toast(T.sndOnlyApp);
});
$('#catCancel').addEventListener('click', closeCatSheet);
$('#catSave').addEventListener('click', addCat);
$('#catsheet').addEventListener('click', function(e){ if(e.target.id==='catsheet') closeCatSheet(); });
$('#f-date').addEventListener('change', syncPick);
$('#f-date').addEventListener('input', syncPick);
$('#f-time').addEventListener('change', syncPick);
$('#f-time').addEventListener('input', syncPick);
$('#c-end').addEventListener('change', syncPick);
$('#c-end').addEventListener('input', syncPick);
$('#list').addEventListener('click', function(e){
  var go=e.target.closest('[data-go]');
  if(go){ var g=go.dataset.go;
    if(g==='trash') openTrash(); else if(g==='arch') openArch(); else openBackup();
    return; }
  var sw=e.target.closest('[data-sw]');
  if(sw){ var id=sw.dataset.sw; var r=items.filter(function(x){return x.id===id;})[0];
    if(r){ r.on=!r.on; store(); render(); } e.stopPropagation(); return; }
  var card=e.target.closest('.rem'); if(card) openDet(card.dataset.id);
});
$('#form').addEventListener('submit', function(e){
  e.preventDefault();
  var title=$('#f-what').value.trim();
  if(!title){ toast(T.errTitle); $('#f-what').focus(); return; }
  if(kind==='place'){
    if(placeLat===null || placeLat===undefined){ toast(T.pNeed); return; }
    var nm=($('#pName').value||'').trim() || T.placeDefault;
    var prec={ id: editing?editing.id:('r'+Date.now()), kind:'place', title:title, note:$('#f-note').value.trim(),
      at:0, rep:'once', every:1, unit:'day', days:[], end:null,
      place:{lat:placeLat,lng:placeLng,acc:placeAcc,name:nm}, rad:placeRad,
      on: editing?!!editing.on:true, del: editing?(editing.del||0):0, arch: editing?(editing.arch||0):0,
      cat:catVal, pre:0, snd:sndVal, sndName:sndLabel, vib:vibVal };
    if(editing){ items=items.map(function(x){ return x.id===prec.id?prec:x; }); }
    else items.push(prec);
    store(); render(); show('list'); toast(T.saved);
    return;
  }
  var dv=$('#f-date').value, tv=$('#f-time').value;
  if(!dv||!tv){ toast(T.errDate); return; }
  var at=new Date(dv+'T'+tv).getTime();
  var rep=currentRep();
  if(rep==='weekdays' && !selDays.length){ toast(T.daysNeed); return; }
  var endVal=$('#c-end').value ? new Date($('#c-end').value+'T23:59:59').getTime() : null;
  var rec={ id: editing?editing.id:('r'+Date.now()), kind:'time', title:title, note:$('#f-note').value.trim(),
    at:at, rep:rep, every:Math.max(1,parseInt($('#c-num').value||'1',10)), unit:$('#c-unit').value,
    end: rep==='custom'?endVal:null, days: rep==='weekdays'?selDays.slice().sort():[],
    on: editing?!!editing.on:true, del: editing?(editing.del||0):0, arch: editing?(editing.arch||0):0,
    cat: catVal, pre: preVal, snd: sndVal, sndName: sndLabel, vib: vibVal };
  if(!editing && at < nowMs() && rep==='once'){ toast(T.errPast); return; }
  if(editing){ items=items.map(function(x){ return x.id===rec.id?rec:x; }); }
  else items.push(rec);
  store(); render(); show('list'); toast(T.saved);
});
$('#d-sw').addEventListener('click', function(){
  if(!viewing) return; viewing.on=!viewing.on; store(); openDet(viewing.id); render();
});
$('#d-edit').addEventListener('click', function(){ if(viewing) openAdd(viewing); });
$('#d-del').addEventListener('click', function(){
  if(!viewing) return;
  var r=items.filter(function(x){ return x.id===viewing.id; })[0];
  if(r){ r.del=nowMs(); r.on=false; }
  store(); render(); show('list'); toast(T.trashed);
});

/* ---------- category editor sheet ---------- */
var newColor=PALETTE[0], newIcon='work', catEditId=null;
function openCatSheet(id){
  var c = id ? catOf(id) : null;
  catEditId = c ? c.id : null;
  newColor = c ? c.color : PALETTE[cats.length % PALETTE.length];
  newIcon = c ? (c.ic||'star') : 'star';
  $('#catTitle').textContent = c ? T.catEditTitle : T.newCatTitle;
  $('#catname').value = c ? catName(c) : '';
  drawSwatches(); drawIcons();
  $('#catsheet').classList.add('show');
  if(!c) setTimeout(function(){ try{ $('#catname').focus(); }catch(e){} },60);
}
function closeCatSheet(){ $('#catsheet').classList.remove('show'); }
function drawSwatches(){
  var html = PALETTE.map(function(c){
    return '<button class="csw'+(c===newColor?' on':'')+'" type="button" data-c="'+c+'" style="background:'+c+'"></button>';
  }).join('');
  html += '<label class="cpick" title="'+T.catColorLbl+'"><input type="color" id="cpick" value="'+newColor+'"></label>';
  $('#swatches').innerHTML = html;
  var inp=$('#cpick');
  if(inp) inp.addEventListener('input', function(){ newColor=this.value; $$('#swatches .csw').forEach(function(b){ b.classList.toggle('on', b.dataset.c===newColor); }); });
}
function drawIcons(){
  $('#icgrid').innerHTML = Object.keys(ICONS).map(function(k){
    return '<button class="icb'+(k===newIcon?' on':'')+'" type="button" data-ic="'+k+'">'+iconSvg(k)+'</button>';
  }).join('');
}
$('#swatches').addEventListener('click', function(e){
  var b=e.target.closest('[data-c]'); if(!b) return;
  newColor=b.dataset.c; drawSwatches();
});
$('#icgrid').addEventListener('click', function(e){
  var b=e.target.closest('[data-ic]'); if(!b) return;
  newIcon=b.dataset.ic; drawIcons();
});
function addCat(){
  var name=$('#catname').value.trim();
  if(!name){ toast(T.catNeedName); $('#catname').focus(); return; }
  if(catEditId){
    var c=catOf(catEditId);
    if(c){ c.color=newColor; c.ic=newIcon; if(c.id.indexOf('c')===0){ c.ar=name; c.en=name; } }
  } else {
    var nc={ id:'c'+Date.now(), ar:name, en:name, color:newColor, ic:newIcon };
    cats.push(nc); catVal=nc.id;
  }
  saveCats(); renderCats(); render(); closeCatSheet(); toast(T.saved);
}

/* ---------- boot ---------- */
autoArchive();
applyLang();
var shot=Q.get('shot');
if(shot==='add'){ openAdd(null); if(Q.get('rep')) setRep(Q.get('rep')); if(Q.get('fill')==='1'){ $('#f-what').value='أروح الدكتور'; $('#f-note').value='عيادة المهندسين — الدور الثاني'; }
  if(Q.get('pre')) setPre(Q.get('pre'));
  if(Q.get('snd')){ sndVal='sys'; sndLabel=Q.get('snd'); setSndLabel(); }
  if(Q.get('cat')){ catVal=Q.get('cat'); renderCats(); }
  if(Q.get('nopre')==='1') setPre(0);
}
else if(shot==='det'){ openDet(items[0].id); }
else show('list');
if(Q.get('empty')==='1'){ items=[]; render(); }
if(Q.get('shot')==='cat'){ openAdd(null); setTimeout(function(){ openCatSheet(Q.get('edit')||null); },80); }
if(Q.get('trashdemo')==='1'){ items.forEach(function(r,i){ if(i===0){ r.del=nowMs()-3600000; r.on=false; } if(i===1){ r.arch=nowMs(); } }); store(); render(); }
if(Q.get('q')){ searchQ=Q.get('q'); $('#srow').hidden=false; $('#sinput').value=searchQ; render(); }
if(shot==='trash') openTrash();
if(shot==='arch') openArch();
if(shot==='backup') openBackup();
if(shot==='days'){ openAdd(null); setRep('weekdays'); selDays=[6,2]; renderDays(); }
if(shot==='place'){ openAdd(null); setKind('place'); $('#f-what').value='أروح الجيم'; placeLat=30.04442; placeLng=31.23571; placeAcc=12; placeName='الجيم'; placeRad=200; $('#pName').value='الجيم'; showPlaceGot(); }
if(Q.get('perm')){ var w=$('#pWarn'); if(w){ w.hidden=false; $('#pWarnT').textContent = Q.get('perm')==='fg' ? T.pWarnFg : T.pWarnNone; } }
if(shot==='exit'){ setTimeout(function(){ showExit(); },60); }
if(shot==='placedet'){ items=items.concat([{id:'pp1',kind:'place',title:'أروح الجيم',note:'التمرين الساعة 7',at:0,rep:'once',every:1,unit:'day',days:[],end:null,place:{lat:30.04442,lng:31.23571,acc:12,name:'الجيم'},rad:200,on:true,del:0,arch:0,cat:'health',pre:0,snd:'',sndName:'',vib:true}]); store(); render(); if(Q.get('list')==='1'){ show('list'); render(); } else { openDet('pp1'); } }

/* native can ask the page to re-render after a config change */
window.fikerniRefresh=function(){ items=load(); render(); };
window.fikerniSetDark=function(){ if(themeMode==='auto') paintTheme(); };
window.fikerniGoList=function(){ show('list'); render(); };

/* ---------- exit confirm (main screen only) ---------- */
var xdOpen=false;
function showExit(){ var d=$('#xd'); if(!d) return; d.classList.add('show'); xdOpen=true; }
function hideExit(){ var d=$('#xd'); if(!d) return; d.classList.remove('show'); xdOpen=false; }
window.fikerniAskExit=function(){ if(xdOpen){ hideExit(); return; } showExit(); };
$('#xNo').addEventListener('click', hideExit);
$('#xd').addEventListener('click', function(e){ if(e.target===$('#xd')) hideExit(); });
$('#xYes').addEventListener('click', function(){
  if(window.Fikerni && Fikerni.exitApp){ try{ Fikerni.exitApp(); return; }catch(e){} }
  hideExit();
});
window.fikerniOpen=function(id){ openDet(id); };
})();
