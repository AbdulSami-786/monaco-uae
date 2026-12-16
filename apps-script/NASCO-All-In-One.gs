// ═══════════ NASCO website: ALL-IN-ONE Apps Script (generated: do not edit by hand) ═══════════
// Paste this ENTIRE file into the Apps Script editor of your Google Sheet (replace everything there), then:
//   1. choose function  setup           → Run → Allow     (fills the sheet with all tabs + admin login)
//   2. choose function  authorizeDrive  → Run → Allow     (lets the admin panel upload images)
//   3. Deploy → Manage deployments → pencil icon → Version: New version → Deploy
// ════════════════════════════════════════════════════════════════════════════════════════════════

/**
 * Backend for the NASCO website. Lives inside your Google Sheet (container-bound script).
 *
 *  GET  ?action=data      → public site content (all tabs below, NEVER the "users" tab)
 *  POST type=contact      → contact form → "Messages" tab
 *  POST type=newsletter   → newsletter sign-up → "Subscribers" tab
 *  POST type=login        → checks username/password against the "users" tab
 *  POST type=adminData    → (login required) all tabs + Messages + Subscribers, for the admin panel
 *  POST type=save         → (login required) overwrites one content tab from the admin panel
 *  POST type=upload       → (login required) saves an image/PDF into the Drive folder "NASCO Website Files"
 *                           and returns its public link (used by the Upload buttons in the admin panel)
 *
 * "users" tab: row 1 = username | password ; one user per row, typed by hand (plain text).
 * Keep the spreadsheet PRIVATE (do not share it by link): the script runs as you and only
 * ever returns the public content tabs.
 *
 * Setup: Extensions → Apps Script → paste this file → Deploy → New deployment → Web app →
 * Execute as: Me · Who has access: Anyone → Deploy → copy the URL into src/config.js.
 * After editing this file, use Deploy → Manage deployments → Edit → New version.
 */

const NOTIFY_EMAIL = ''; // optional: address that gets an email for every new contact message

const CONTENT_TABS = ['settings', 'nav', 'content', 'services', 'sectors', 'process', 'why', 'glance',
  'values', 'certs', 'factory', 'projects', 'consultants', 'clients', 'customers', 'faq', 'privacy', 'blog'];
const LOG_TABS = ['Messages', 'Subscribers'];
const MAX_FAILS = 5;       // wrong passwords allowed…
const LOCK_SECONDS = 600;  // …before that username is locked for 10 minutes

function doGet(e) {
  if (e && e.parameter && e.parameter.action === 'data') {
    return json_({ ok: true, tabs: readTabs_(CONTENT_TABS, false) });
  }
  return json_({ ok: false, error: 'unknown action' });
}

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'bad request' }); }

  try {
    switch (d.type) {
      case 'contact': {
        const sh = sheet_('Messages', ['Date', 'Name', 'Email', 'Phone', 'Company', 'Message', 'Page']);
        sh.appendRow([new Date(), plain_(d.name), plain_(d.email), plain_(d.phone), plain_(d.company), plain_(d.message), plain_(d.page)]);
        if (NOTIFY_EMAIL) {
          MailApp.sendEmail(NOTIFY_EMAIL, 'New website enquiry from ' + plain_(d.name),
            plain_(d.message) + '\n\n' + plain_(d.name) + '\n' + plain_(d.email) + '\n' + plain_(d.phone));
        }
        return json_({ ok: true });
      }
      case 'newsletter':
        sheet_('Subscribers', ['Date', 'Email']).appendRow([new Date(), plain_(d.email)]);
        return json_({ ok: true });

      case 'login': {
        const st = auth_(d);
        return json_(st === 'ok' ? { ok: true } : { ok: false, error: st });
      }
      case 'adminData': {
        const st = auth_(d);
        if (st !== 'ok') return json_({ ok: false, error: st });
        return json_({ ok: true, tabs: Object.assign(readTabs_(CONTENT_TABS, true), readTabs_(LOG_TABS, true, true)) });
      }
      case 'save': {
        const st = auth_(d);
        if (st !== 'ok') return json_({ ok: false, error: st });
        return json_(saveTab_(d));
      }
      case 'upload': {
        const st = auth_(d);
        if (st !== 'ok') return json_({ ok: false, error: st });
        return json_(uploadFile_(d));
      }
    }
    return json_({ ok: false, error: 'unknown type' });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  }
}

/* ───────────── helpers ───────────── */

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function sheet_(name, header) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); if (header) sh.appendRow(header); }
  return sh;
}

// Keep visitor text from being interpreted as a spreadsheet formula
function plain_(v) {
  v = String(v == null ? '' : v).slice(0, 4000);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

// Reads tabs into { name: [rowObjects] } (public) or { name: {columns, rows} } (admin).
// keepCase: keep header names as typed (for Messages/Subscribers); otherwise lower-case them.
function readTabs_(names, withColumns, keepCase) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const out = {};
  names.forEach(function (name) {
    const sh = ss.getSheetByName(name);
    if (!sh || sh.getLastRow() < 1 || sh.getLastColumn() < 1) return;
    const values = sh.getDataRange().getDisplayValues();
    const columns = values[0].map(function (h) { h = String(h).trim(); return keepCase ? h : h.toLowerCase(); });
    const rows = values.slice(1)
      .filter(function (r) { return r.some(function (c) { return String(c).trim() !== ''; }); })
      .map(function (r) {
        const o = {};
        columns.forEach(function (c, i) { if (c) o[c] = String(r[i] == null ? '' : r[i]).trim(); });
        return o;
      });
    out[name] = withColumns ? { columns: columns.filter(String), rows: rows } : rows;
  });
  return out;
}

// 'ok' | 'bad' | 'locked'. Plain-text passwords in the "users" tab, as requested.
function auth_(d) {
  const user = String(d.username || '').trim().toLowerCase();
  const pass = String(d.password || '').trim();
  if (!user || !pass) return 'bad';

  const cache = CacheService.getScriptCache();
  const key = 'fail_' + user.replace(/[^a-z0-9]/g, '').slice(0, 40);
  const fails = Number(cache.get(key) || 0);
  if (fails >= MAX_FAILS) return 'locked';

  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('users');
  if (sh && sh.getLastRow() > 1) {
    const v = sh.getDataRange().getDisplayValues();
    const head = v[0].map(function (h) { return String(h).trim().toLowerCase(); });
    const ui = head.indexOf('username'), pi = head.indexOf('password');
    if (ui >= 0 && pi >= 0) {
      for (let i = 1; i < v.length; i++) {
        if (String(v[i][ui]).trim().toLowerCase() === user && String(v[i][pi]).trim() === pass) {
          cache.remove(key);
          return 'ok';
        }
      }
    }
  }
  cache.put(key, String(fails + 1), LOCK_SECONDS);
  return 'bad';
}

/**
 * Run this ONCE from the editor (pick "authorizeDrive" → Run) so Google asks you to allow Drive access.
 * It is needed for the Upload buttons in the admin panel. Then deploy a new version of the web app.
 */
function authorizeDrive() {
  DriveApp.getRootFolder();
  Logger.log('Drive access granted.');
}

function uploadFile_(d) {
  const mime = String(d.mime || '');
  if (!/^(image\/(png|jpe?g|webp|gif|svg\+xml)|application\/pdf)$/.test(mime)) return { ok: false, error: 'file type not allowed' };
  const bytes = Utilities.base64Decode(String(d.data || ''));
  if (!bytes.length) return { ok: false, error: 'empty file' };
  if (bytes.length > 8 * 1024 * 1024) return { ok: false, error: 'file too large (max 8 MB)' };

  const name = String(d.filename || 'file').replace(/[^\w.\- ]+/g, '_').slice(0, 80);
  const folders = DriveApp.getFoldersByName('NASCO Website Files');
  const folder = folders.hasNext() ? folders.next() : DriveApp.createFolder('NASCO Website Files');
  const file = folder.createFile(Utilities.newBlob(bytes, mime, Date.now() + '-' + name));
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  const id = file.getId();
  let url;
  if (mime === 'application/pdf') url = 'https://drive.google.com/file/d/' + id + '/view';
  else if (mime === 'image/svg+xml') url = 'https://drive.google.com/uc?export=view&id=' + id;
  else url = 'https://drive.google.com/thumbnail?id=' + id + '&sz=w2000';
  return { ok: true, url: url, id: id };
}

function saveTab_(d) {
  const tab = String(d.tab || '');
  if (CONTENT_TABS.indexOf(tab) < 0) return { ok: false, error: 'tab not allowed' };
  const columns = (d.columns || []).map(function (c) { return String(c).trim().toLowerCase(); }).filter(String).slice(0, 40);
  const rows = (d.rows || []).slice(0, 3000);
  if (!columns.length) return { ok: false, error: 'no columns' };

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sh = sheet_(tab);
    sh.clearContents();
    const data = [columns].concat(rows.map(function (r) {
      return columns.map(function (_, i) { return String(r[i] == null ? '' : r[i]).slice(0, 5000); });
    }));
    const range = sh.getRange(1, 1, data.length, columns.length);
    range.setNumberFormat('@'); // store as plain text so "+971…" or "=…" stay text
    range.setValues(data);
    sh.getRange(1, 1, 1, columns.length).setFontWeight('bold');
    sh.setFrozenRows(1);
  } finally {
    lock.releaseLock();
  }
  return { ok: true, rows: rows.length };
}


/**
 * SETUP BUTTON for the NASCO website sheet.  (generated file: do not edit by hand)
 *
 * How to use
 *   1. Apps Script editor → "+" next to Files → Script → name it "Setup" → paste this whole file.
 *   2. Pick the function  setup  in the toolbar drop-down → press  Run  (allow access when asked).
 *      Or reload your Google Sheet and use the new menu:  NASCO Website → Setup sheet.
 *
 * What it does (safe to run again; it never overwrites a tab that already has data)
 *   - creates every content tab with the sample content (English + Arabic)
 *   - creates "users" with one admin user and a random password (shown in a pop-up and in the tab)
 *   - creates the empty "Messages" and "Subscribers" tabs
 */

function onOpen() {
  SpreadsheetApp.getUi().createMenu('NASCO Website').addItem('Setup sheet', 'setup').addToUi();
}

function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var created = [], kept = [];

  Object.keys(SEED_DATA).forEach(function (tab) {
    var t = SEED_DATA[tab];
    var sh = ss.getSheetByName(tab);
    if (sh && sh.getLastRow() > 1) { kept.push(tab); return; } // already has content: leave it alone
    if (!sh) sh = ss.insertSheet(tab);
    sh.clearContents();
    var all = [t.columns].concat(t.rows);
    var range = sh.getRange(1, 1, all.length, t.columns.length);
    range.setNumberFormat('@'); // plain text, so values like "+971..." stay text
    range.setValues(all);
    sh.getRange(1, 1, 1, t.columns.length).setFontWeight('bold');
    sh.setFrozenRows(1);
    created.push(tab);
  });

  ['Messages:Date,Name,Email,Phone,Company,Message,Page', 'Subscribers:Date,Email'].forEach(function (spec) {
    var parts = spec.split(':'), name = parts[0], head = parts[1].split(',');
    if (!ss.getSheetByName(name)) {
      var s = ss.insertSheet(name);
      s.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold');
      s.setFrozenRows(1);
    }
  });

  var note = '';
  var users = ss.getSheetByName('users');
  if (!users || users.getLastRow() < 2) {
    var password = randomPassword_(10);
    if (!users) users = ss.insertSheet('users');
    users.clearContents();
    var urange = users.getRange(1, 1, 2, 2);
    urange.setNumberFormat('@');
    urange.setValues([['username', 'password'], ['admin', password]]);
    users.getRange(1, 1, 1, 2).setFontWeight('bold');
    users.setFrozenRows(1);
    note = '\n\nAdmin login:\n   username: admin\n   password: ' + password + '\n(also in the "users" tab: change it there any time)';
  }

  // remove the empty default sheet
  var def = ss.getSheetByName('Sheet1') || ss.getSheetByName('Sheet 1');
  if (def && def.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(def);

  var msg = 'Created ' + created.length + ' tab(s).' + (kept.length ? ' Left ' + kept.length + ' existing tab(s) untouched.' : '') + note;
  Logger.log(msg);
  try { SpreadsheetApp.getUi().alert('NASCO setup done', msg, SpreadsheetApp.getUi().ButtonSet.OK); } catch (e) { /* no UI when run from the editor */ }
}

function randomPassword_(n) {
  var chars = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789', out = '';
  for (var i = 0; i < n; i++) out += chars.charAt(Math.floor(Math.random() * chars.length));
  return out;
}

var SEED_DATA = {"settings":{"columns":["key","value_en","value_ar"],"rows":[["site_name","NASCO Aluminium Factory","مصنع ناسكو للألمنيوم"],["short_name","NASCO","ناسكو"],["logo","",""],["phone1","+971 00 000 0000","+971 00 000 0000"],["phone2","+971 00 000 0001","+971 00 000 0001"],["email","info@example.com","info@example.com"],["address","Your street, Your city, United Arab Emirates","شارعك، مدينتك، الإمارات العربية المتحدة"],["whatsapp","971000000000","971000000000"],["facebook","https://www.facebook.com/",""],["linkedin","https://www.linkedin.com/",""],["instagram","https://www.instagram.com/",""],["brochure_url","",""],["prequalification_url","",""],["hero_image","",""],["map_embed","",""],["stat_years","10+","+10"],["stat_done","100+","+100"],["stat_ongoing","10","10"],["stat_employees","100+","+100"]]},"nav":{"columns":["path","label_en","label_ar"],"rows":[["/","Home","الرئيسية"],["/about/","About Us","من نحن"],["/services/","Services","خدماتنا"],["/projects/","Projects","مشاريعنا"],["/consultants/","Consultants & Clients","الاستشاريون والعملاء"],["/contact/","Contact","اتصل بنا"]]},"content":{"columns":["key","en","ar"],"rows":[["btn.learn_more","Learn More","اعرف المزيد"],["btn.discuss","Discuss Your Project","ناقش مشروعك"],["btn.view_projects","View Projects","عرض المشاريع"],["btn.brochure","Download Brochure","تحميل الكتيّب"],["btn.profile","Download Company Profile","تحميل ملف الشركة"],["btn.contact_now","Contact Us Now!","اتصل بنا الآن!"],["btn.contact_team","Contact Our Team","تواصل مع فريقنا"],["btn.contact_experts","Contact Our Experts","تواصل مع خبرائنا"],["btn.view_details","View Details","عرض التفاصيل"],["btn.click_more","Click to know more","اضغط لمعرفة المزيد"],["btn.prev","Previous","السابق"],["btn.next","Next","التالي"],["btn.back_projects","← Back to projects","العودة إلى المشاريع ←"],["btn.back_blog","← Back to blog","العودة إلى المدونة ←"],["btn.read_more","Read more","اقرأ المزيد"],["lang.switch","العربية","English"],["loading","Loading…","جارٍ التحميل…"],["notfound.title","Page not found","الصفحة غير موجودة"],["notfound.text","The page you are looking for does not exist.","الصفحة التي تبحث عنها غير موجودة."],["notfound.btn","Back to home","العودة إلى الرئيسية"],["footer.about","A specialized façade contractor covering design, engineering, fabrication and installation of glazing and architectural metal systems.","مقاول واجهات متخصص يغطي التصميم والهندسة والتصنيع وتركيب أنظمة الزجاج والمعادن المعمارية."],["footer.pages","Pages","الصفحات"],["footer.useful","Useful links","روابط مفيدة"],["footer.contact","Contact","تواصل معنا"],["footer.blog","Our Blog","مدونتنا"],["footer.privacy","Privacy Policy","سياسة الخصوصية"],["footer.faq","FAQ","الأسئلة الشائعة"],["footer.connect","Get connected with us on social networks:","تواصل معنا عبر شبكات التواصل الاجتماعي:"],["footer.rights","All Rights Reserved","جميع الحقوق محفوظة"],["cta.title","Ready To Discuss Your Project?","هل أنت مستعد لمناقشة مشروعك؟"],["cta.text","Contact us now and let's get started on your next project!","تواصل معنا الآن ولنبدأ مشروعك القادم!"],["customers.title","Why Customers Choose Us?","لماذا يختارنا العملاء؟"],["customers.text","Clients rely on us as a single-source partner for the whole façade process: design, engineering, fabrication and installation, for better quality and lower risk.","يعتمد العملاء علينا كشريك واحد لكامل عملية الواجهات: التصميم والهندسة والتصنيع والتركيب، لجودة أعلى ومخاطر أقل."],["home.hero.eyebrow","Aluminium Factory","مصنع الألمنيوم"],["home.hero.title","Specialized Façade Contractor for Curtain Wall, Glazing & Architectural Metal Systems","مقاول واجهات متخصص في أنظمة الواجهات الزجاجية والزجاج والمعادن المعمارية"],["home.hero.text","We design, engineer, fabricate and install curtain wall, glazing and architectural metal systems for commercial, residential, hospitality and healthcare developments.","نصمّم ونهندس ونصنّع ونركّب أنظمة الواجهات الزجاجية والزجاج والمعادن المعمارية للمشاريع التجارية والسكنية والفندقية والصحية."],["home.stats.title","Your Reliable Partner","شريكك الموثوق"],["stat.years","Years of experience","سنوات الخبرة"],["stat.done","Projects completed","مشاريع منجزة"],["stat.ongoing","Ongoing projects","مشاريع قيد التنفيذ"],["stat.employees","Skilled employees","موظف ماهر"],["home.featured.title","Featured Projects","مشاريع مميزة"],["home.featured.text","End-to-end façade contracting: design coordination, engineering, fabrication, installation and completion.","مقاولات واجهات متكاملة: تنسيق التصميم والهندسة والتصنيع والتركيب والتسليم."],["home.innovate.title","Ready to innovate!","مستعدون للابتكار!"],["home.innovate.text","We offer full services from concept development to project completion for glass, aluminium, steel and other product systems for urban developments.","نقدّم خدمات متكاملة من تطوير الفكرة حتى تسليم المشروع لأنظمة الزجاج والألمنيوم والحديد وغيرها للمشاريع العمرانية."],["home.why.title","Why Developers, Consultants and Main Contractors Work With Us","لماذا يعمل معنا المطورون والاستشاريون والمقاولون الرئيسيون"],["home.why.tagline","Excellence in craftsmanship, delivered on programme.","التميّز في الحرفية، والالتزام بالجدول الزمني."],["home.e2e.title","End-to-End Façade Delivery","تنفيذ الواجهات من البداية إلى النهاية"],["home.e2e.text","One accountable team covering design coordination, shop drawings, fabrication, delivery and installation.","فريق واحد مسؤول يغطي تنسيق التصميم والمخططات التنفيذية والتصنيع والتوريد والتركيب."],["about.hero.title","About NASCO","عن ناسكو"],["about.hero.sub","Specialized Façade Contractor for Curtain Wall, Glazing & Architectural Metal Systems","مقاول واجهات متخصص في أنظمة الواجهات الزجاجية والزجاج والمعادن المعمارية"],["about.hero.text","A specialized façade contractor covering design, engineering, fabrication and installation of curtain wall, glazing and architectural metal systems for commercial, hospitality, residential, healthcare and mixed-use developments.","مقاول واجهات متخصص يغطي التصميم والهندسة والتصنيع وتركيب أنظمة الواجهات الزجاجية والزجاج والمعادن المعمارية للمشاريع التجارية والفندقية والسكنية والصحية ومتعددة الاستخدامات."],["about.sectors_btn","Know more about our Sectors","تعرّف على قطاعاتنا"],["about.glance.title","At a Glance","نظرة سريعة"],["about.values.title","Our Core Values","قيمنا الأساسية"],["about.values.text","We aim to strengthen our position in specialized façade, aluminium and architectural metal works through quality-driven solutions and long-term client trust.","نسعى إلى تعزيز مكانتنا في أعمال الواجهات المتخصصة والألمنيوم والمعادن المعمارية من خلال حلول تركز على الجودة وثقة العملاء على المدى الطويل."],["about.vision.title","Vision","الرؤية"],["about.vision.text","To deliver high-quality façade solutions through honesty, reliability, responsive communication and disciplined execution, and to build partnerships that last beyond completion.","تقديم حلول واجهات عالية الجودة بالأمانة والموثوقية وسرعة التواصل والتنفيذ المنضبط، وبناء شراكات تدوم بعد التسليم."],["about.mission.title","Mission","الرسالة"],["about.mission.text","Quality, Safety & Compliance","الجودة والسلامة والامتثال"],["about.iso.title","Company ISO Certificates","شهادات الأيزو للشركة"],["about.iso.text","We operate to internationally recognised management standards covering quality assurance, safe operations and disciplined execution across engineering, fabrication and installation.","نعمل وفق معايير إدارية معترف بها دولياً تشمل ضمان الجودة والتشغيل الآمن والتنفيذ المنضبط في الهندسة والتصنيع والتركيب."],["about.factory.title","Company HQ & Manufacturing Area","المقر الرئيسي ومنطقة التصنيع"],["about.factory.line","Our Production Line","خط الإنتاج لدينا"],["about.factory.text","A dedicated quality-assurance lab where materials are tested, verified and certified before installation, reflecting our commitment to excellence.","مختبر مخصص لضمان الجودة تُختبر فيه المواد وتُعتمد قبل التركيب، تعبيراً عن التزامنا بالتميّز."],["about.services.title","Our Services","خدماتنا"],["about.custom.title","Custom Project Requirements?","لديك متطلبات خاصة بمشروعك؟"],["about.custom.text","Our engineering team specialises in bespoke façade solutions. Contact us to discuss your specifications and timeline.","يتخصص فريقنا الهندسي في حلول الواجهات المصمّمة حسب الطلب. تواصل معنا لمناقشة مواصفاتك وجدولك الزمني."],["services.hero.title","Our Services","خدماتنا"],["services.hero.text","A comprehensive suite of façade and glazing solutions covering the whole architectural envelope.","مجموعة متكاملة من حلول الواجهات والزجاج تغطي كامل غلاف المبنى."],["services.cta.title","Ready To Discuss Your Project?","هل أنت مستعد لمناقشة مشروعك؟"],["services.cta.text","Our team is ready to support you at tender, technical review or execution stage.","فريقنا جاهز لدعمك في مرحلة المناقصة أو المراجعة الفنية أو التنفيذ."],["services.sectors.eyebrow","Sectors","القطاعات"],["services.sectors.title","Specialized Façade Sectors","قطاعات الواجهات المتخصصة"],["services.sectors.text","End-to-end façade contracting in glass, aluminium and steel, from concept to completion.","مقاولات واجهات متكاملة بالزجاج والألمنيوم والحديد، من الفكرة حتى التسليم."],["services.sectors.btn","Know More About Our Projects","تعرّف على مشاريعنا"],["services.process.title","How We Work?","كيف نعمل؟"],["projects.hero.title","Engineering & Architecture Excellence.","التميّز في الهندسة والعمارة."],["projects.hero.text","Selected façade projects across commercial, hospitality, residential, healthcare and mixed-use developments.","مشاريع واجهات مختارة في القطاعات التجارية والفندقية والسكنية والصحية ومتعددة الاستخدامات."],["projects.hero.btn","Explore Our Projects","استكشف مشاريعنا"],["projects.tag1","Residential & Office Towers","أبراج سكنية ومكتبية"],["projects.tag2","Design, Fabrication & Installation","التصميم والتصنيع والتركيب"],["projects.tag3","Mixed-Use Projects","مشاريع متعددة الاستخدامات"],["projects.eyebrow","Our Portfolio","أعمالنا"],["projects.title","Featured Work","أعمال مميزة"],["projects.text","Discover the high-performance façade projects we have built for our clients.","اكتشف مشاريع الواجهات عالية الأداء التي نفّذناها لعملائنا."],["label.client","Client","العميل"],["label.status","Project Status","حالة المشروع"],["label.scope","Scope of Work","نطاق العمل"],["label.location","Location","الموقع"],["label.aluminium","Aluminium","الألمنيوم"],["label.glass","Glass","الزجاج"],["consultants.title","Consultants / Designers We Have Worked With","الاستشاريون / المصممون الذين عملنا معهم"],["consultants.partners","Success Partners","شركاء النجاح"],["clients.title","Our Clients","عملاؤنا"],["clients.text","The trust and relationships we have built with our clients have helped us deliver projects across the region.","ساعدتنا الثقة والعلاقات التي بنيناها مع عملائنا على تنفيذ مشاريع في مختلف أنحاء المنطقة."],["contact.title","Contact Our Team","تواصل مع فريقنا"],["contact.text","Reach out to discuss a project, request a quotation or arrange a meeting.","تواصل معنا لمناقشة مشروع أو طلب عرض سعر أو ترتيب اجتماع."],["form.name","Full name","الاسم الكامل"],["form.email","Email","البريد الإلكتروني"],["form.phone","Phone","رقم الهاتف"],["form.company","Company","الشركة"],["form.message","Message","الرسالة"],["form.send","Send message","إرسال الرسالة"],["form.sending","Sending…","جارٍ الإرسال…"],["form.sent","Thank you! Your message has been sent. We will get back to you shortly.","شكراً لك! تم إرسال رسالتك وسنعاود التواصل معك قريباً."],["form.error","Sorry, something went wrong. Please try again or contact us by phone.","عذراً، حدث خطأ ما. يرجى المحاولة مرة أخرى أو التواصل معنا هاتفياً."],["form.required","Please fill in your name, email and message.","يرجى إدخال الاسم والبريد الإلكتروني والرسالة."],["contact.address","Address","العنوان"],["contact.phone","Phone","الهاتف"],["contact.email","Email","البريد الإلكتروني"],["contact.whatsapp","Chat on WhatsApp","تواصل عبر واتساب"],["contact.map","Find our main office location on the map above.","اعثر على موقع مكتبنا الرئيسي على الخريطة أعلاه."],["blog.eyebrow","Latest Insights","أحدث المقالات"],["blog.title","Our Blog","مدونتنا"],["blog.text","Stay updated with our latest projects, industry insights and company news.","ابقَ على اطلاع بأحدث مشاريعنا ومقالاتنا الصناعية وأخبار الشركة."],["blog.empty","No posts yet. Please check back soon.","لا توجد مقالات بعد. يرجى العودة قريباً."],["blog.subscribe.title","Subscribe to Our Newsletter","اشترك في نشرتنا البريدية"],["blog.subscribe.placeholder","Your email address","بريدك الإلكتروني"],["blog.subscribe.btn","Subscribe","اشترك"],["blog.subscribe.ok","Thank you for subscribing!","شكراً لاشتراكك!"],["faq.eyebrow","F.A.Q","الأسئلة الشائعة"],["faq.title","Frequently Asked Questions","الأسئلة المتكررة"],["faq.text","Answers about façade contracting, architectural systems, our engineering approach and project process.","إجابات حول مقاولات الواجهات والأنظمة المعمارية ونهجنا الهندسي وآلية العمل في المشاريع."],["privacy.title","Privacy Policy","سياسة الخصوصية"],["privacy.updated","Last Updated: January 2026","آخر تحديث: يناير 2026"],["privacy.intro","This policy explains how we handle information collected through this website.","توضح هذه السياسة كيفية تعاملنا مع المعلومات التي يتم جمعها عبر هذا الموقع."]]},"services":{"columns":["id","title_en","title_ar","desc_en","desc_ar","image","hidden"],"rows":[["unitized","Unitized Curtain Wall Glazing System","نظام الواجهات الزجاجية الجاهزة (Unitized)","Prefabricated cladding with large glass panels assembled in the factory into units, for rapid and precise installation on tall buildings.","كسوة مسبقة التصنيع بألواح زجاجية كبيرة تُجمَّع في المصنع على شكل وحدات لتركيب سريع ودقيق في المباني العالية.","",""],["stick","Conventional Stick Curtain Wall Glazing System","نظام الواجهات الزجاجية التقليدي (Stick)","Frames and glass assembled piece by piece on site, offering flexibility for complex façades.","هياكل وزجاج تُجمَّع قطعة قطعة في الموقع، مما يمنح مرونة للواجهات المعقدة.","",""],["glass-canopy","Glass Canopy","مظلات زجاجية","Overhead glazed structures that give shelter and a modern look while letting daylight through at entrances and walkways.","هياكل زجاجية علوية توفر الحماية ومظهراً عصرياً مع السماح بدخول ضوء النهار عند المداخل والممرات.","",""],["skylights","Roof Skylights Glazing System","نظام زجاج الأسقف والإضاءة العلوية","Structural roof glazing for weatherproof overhead daylighting with durability and thermal performance.","زجاج إنشائي للأسقف يوفر إضاءة طبيعية علوية مقاومة للعوامل الجوية مع متانة وأداء حراري.","",""],["al-pergola","Aluminium Pergola","برجولات ألمنيوم","Lightweight, low-maintenance outdoor features with corrosion-resistant shading.","عناصر خارجية خفيفة الوزن قليلة الصيانة توفر تظليلاً مقاوماً للتآكل.","",""],["glass-railing","Glass Railing","درابزين زجاجي","Transparent safety barriers for balconies, staircases and terraces.","حواجز أمان شفافة للشرفات والسلالم والتراسات.","",""],["metal-railing","Metal Railing","درابزين معدني","Classic, robust safety barriers for interior and exterior use.","حواجز أمان كلاسيكية متينة للاستخدام الداخلي والخارجي.","",""],["metal-canopy","Metal Canopy","مظلات معدنية","Durable overhead shelter for entrances and exterior areas.","مظلات علوية متينة للمداخل والمناطق الخارجية.","",""],["windows","Thermal & Non-Thermal Windows","نوافذ حرارية وغير حرارية","Thermal-break windows for energy efficiency and standard windows for controlled indoor areas.","نوافذ بكسر حراري لكفاءة الطاقة ونوافذ عادية للمساحات الداخلية.","",""],["doors","Thermal & Non-Thermal Doors","أبواب حرارية وغير حرارية","Thermal doors for insulation and standard doors for interior spaces.","أبواب حرارية للعزل وأبواب عادية للمساحات الداخلية.","",""],["entrance","Entrance Façade Glazing System","نظام زجاج واجهات المداخل","Large glazed entrance systems that create a welcoming first impression.","أنظمة مداخل زجاجية واسعة تصنع انطباعاً أولاً مرحباً.","",""],["decorative-panel","Architectural Aluminium Decorative Metal Panel","ألواح ألمنيوم معمارية زخرفية","Cladding and decorative aluminium panels for interiors and exteriors.","كسوات وألواح ألمنيوم زخرفية للاستخدام الداخلي والخارجي.","",""],["steel-pergola","Steel Pergola","برجولات حديد","Robust outdoor steel structures that shade gardens, patios and walkways.","هياكل حديدية خارجية قوية لتظليل الحدائق والباحات والممرات.","",""],["spider","Point Fixed Spider Glazing System","نظام الزجاج المثبّت بالنقاط (سبايدر)","A minimalist system with spider fittings that secure glass for all-glass façades and canopies.","نظام بسيط بوصلات سبايدر تثبّت الزجاج للواجهات والمظلات الزجاجية بالكامل.","",""],["louvers","Architectural Aluminium Metal Louvers","شرائح ألمنيوم معمارية (لوفر)","Sun-shading elements that control light and heat.","عناصر تظليل تتحكم في الضوء والحرارة.","",""]]},"sectors":{"columns":["title_en","title_ar","desc_en","desc_ar"],"rows":[["Residential & Office Towers","أبراج سكنية ومكتبية","Large-scale façades for commercial hubs that maximise daylight and kerb appeal, with durability and energy efficiency.","واجهات واسعة النطاق للمراكز التجارية تعظّم الإضاءة الطبيعية والمظهر الجمالي مع المتانة وكفاءة الطاقة."],["Mixed-Use & Commercial Developments","مشاريع تجارية ومتعددة الاستخدامات","Weather-resistant, attractive glazing for multi-unit residential and commercial complexes: cost-effective with long-term performance.","زجاج جذاب ومقاوم للعوامل الجوية للمجمعات السكنية والتجارية، اقتصادي وبأداء طويل الأمد."],["Hospitality & Hotels","الضيافة والفنادق","Signature entrances, curtain walls and balcony railings that create a luxury atmosphere.","مداخل مميزة وواجهات زجاجية ودرابزين شرفات تصنع أجواء فاخرة."],["Healthcare Facilities","المنشآت الصحية","Systems that meet requirements for hygiene, noise reduction and thermal performance, supporting patient well-being.","أنظمة تلبي متطلبات النظافة وعزل الضوضاء والأداء الحراري بما يدعم راحة المرضى."],["Industrial / Specialized Buildings","المباني الصناعية والمتخصصة","Large-span glazing and metal structures for stadiums and complexes, engineered for significant environmental and structural loads.","زجاج ومنشآت معدنية بفتحات واسعة للملاعب والمجمعات، مصمّمة لتحمّل الأحمال البيئية والإنشائية الكبيرة."]]},"process":{"columns":["title_en","title_ar","desc_en","desc_ar"],"rows":[["Tender Review & Scope Definition","مراجعة المناقصة وتحديد النطاق","We review drawings, specifications, interfaces, exclusions and commercial assumptions.","نراجع المخططات والمواصفات ونقاط الالتقاء والاستثناءات والافتراضات التجارية."],["System Engineering & Technical Coordination","هندسة الأنظمة والتنسيق الفني","We optimise system selection, prepare shop drawings and coordinate structural and architectural interfaces.","نختار النظام الأمثل ونعدّ المخططات التنفيذية وننسّق التقاطعات الإنشائية والمعمارية."],["Material Procurement & Factory Planning","توريد المواد وتخطيط المصنع","We align approved systems, long-lead materials, production sequencing and quality checkpoints.","نوائم بين الأنظمة المعتمدة والمواد طويلة التوريد وتسلسل الإنتاج ونقاط فحص الجودة."],["Fabrication & Quality Control","التصنيع ومراقبة الجودة","Controlled fabrication with documented inspections and tolerance management.","تصنيع مضبوط مع فحوصات موثقة وإدارة للتفاوتات."],["Site Installation & Interface Management","التركيب في الموقع وإدارة التقاطعات","Sequenced delivery, installation supervision, snag resolution and handover support.","توريد متسلسل وإشراف على التركيب ومعالجة الملاحظات ودعم التسليم."]]},"why":{"columns":["title_en","title_ar","desc_en","desc_ar"],"rows":[["Reliable and Committed to Programme","موثوقون وملتزمون بالجدول الزمني","Careful deadline planning and coordination on every project.","تخطيط دقيق للمواعيد وتنسيق في كل مشروع."],["Strong Technical Capability","قدرة فنية قوية","Standard and custom façade work: curtain wall, glazing, aluminium and architectural metal.","أعمال واجهات قياسية وخاصة: واجهات زجاجية وزجاج وألمنيوم ومعادن معمارية."],["Responsive During Tender and Execution","سرعة استجابة أثناء المناقصة والتنفيذ","Quick answers on technical queries, alternatives, value engineering, submittals and consultant comments.","ردود سريعة على الاستفسارات الفنية والبدائل والهندسة القيمية والمستندات وملاحظات الاستشاري."],["Quality-Focused Fabrication and Installation","تصنيع وتركيب يركّزان على الجودة","Quality checks from engineering review through factory fabrication to site supervision.","فحوصات جودة من المراجعة الهندسية مروراً بالتصنيع وحتى الإشراف في الموقع."],["Trusted Through Repeat Business","ثقة تتجدد بتكرار التعامل","Much of our work comes from clients who return to us.","جزء كبير من أعمالنا يأتي من عملاء يعودون إلينا."],["Experience Across Major Development Sectors","خبرة في أبرز قطاعات التطوير","Experience across commercial, residential, hospitality, healthcare and mixed-use projects.","خبرة في المشاريع التجارية والسكنية والفندقية والصحية ومتعددة الاستخدامات."]]},"glance":{"columns":["text_en","text_ar"],"rows":[["Years of façade contracting experience across many building types","سنوات من الخبرة في مقاولات الواجهات لمختلف أنواع المباني"],["Strong technical capability: façade design coordination, engineering, shop drawings, system detailing and buildability support","قدرة فنية قوية: تنسيق تصميم الواجهات والهندسة والمخططات التنفيذية وتفاصيل الأنظمة ودعم قابلية التنفيذ"],["Integrated delivery model: design development, engineering, fabrication, quality control and site installation","نموذج تنفيذ متكامل: تطوير التصميم والهندسة والتصنيع ومراقبة الجودة والتركيب في الموقع"],["Specialized scope: curtain wall, glazing, windows and doors, skylights, canopies, internal glass systems and architectural metal works","نطاق متخصص: واجهات زجاجية وزجاج ونوافذ وأبواب وإضاءة علوية ومظلات وأنظمة زجاج داخلية وأعمال معدنية معمارية"],["Reliable and committed to programme and milestones","موثوقية والتزام بالجدول الزمني والمراحل"],["Quality-focused delivery with responsive communication from award through handover","تنفيذ يركّز على الجودة مع تواصل سريع من الترسية حتى التسليم"],["Sector experience across commercial, hospitality, residential, healthcare and mixed-use","خبرة قطاعية في المشاريع التجارية والفندقية والسكنية والصحية ومتعددة الاستخدامات"]]},"values":{"columns":["title_en","title_ar","desc_en","desc_ar"],"rows":[["Quality in Execution","الجودة في التنفيذ","We deliver to specification, every time.","نلتزم بالمواصفات في كل مرة."],["Integrity & Accountability","النزاهة والمساءلة","We do what we say and own our results.","نفعل ما نقول ونتحمل مسؤولية نتائجنا."],["Client Partnership","شراكة العملاء","We work as an extension of your project team.","نعمل كامتداد لفريق مشروعك."]]},"certs":{"columns":["title_en","title_ar","image"],"rows":[["ISO Certificate 1","شهادة أيزو 1",""],["ISO Certificate 2","شهادة أيزو 2",""],["ISO Certificate 3","شهادة أيزو 3",""]]},"factory":{"columns":["title_en","title_ar","image"],"rows":[["Factory photo 1","صورة المصنع 1",""],["Factory photo 2","صورة المصنع 2",""],["Factory photo 3","صورة المصنع 3",""],["Factory photo 4","صورة المصنع 4",""],["Factory photo 5","صورة المصنع 5",""],["Factory photo 6","صورة المصنع 6",""],["Factory photo 7","صورة المصنع 7",""],["Factory photo 8","صورة المصنع 8",""],["Factory photo 9","صورة المصنع 9",""],["Factory photo 10","صورة المصنع 10",""]]},"projects":{"columns":["id","title_en","title_ar","client_en","client_ar","status_en","status_ar","scope_en","scope_ar","location_en","location_ar","location_url","aluminium","glass","desc_en","desc_ar","image","hidden"],"rows":[["business-park","Sample Project: Business Park","مشروع تجريبي: مجمع أعمال","Client name","اسم العميل","Handover","تم التسليم","Curtain wall, aluminium doors and windows, skylight, handrail","واجهات زجاجية، أبواب ونوافذ ألمنيوم، إضاءة علوية، درابزين","City, Country","المدينة، الدولة","","Supplier name","Supplier name","Project description goes here.","وصف المشروع هنا.","",""],["waterfront-circle","Sample Project: Waterfront Circle","مشروع تجريبي: الدائرة البحرية","Client name","اسم العميل","In progress (80%)","قيد التنفيذ (80%)","Curtain wall, doors and windows, ACP cladding, louvers","واجهات زجاجية، أبواب ونوافذ، كسوة ACP، شرائح لوفر","City, Country","المدينة، الدولة","","Supplier name","Supplier name","Project description goes here.","وصف المشروع هنا.","",""],["mixed-use-hotel","Sample Project: Mixed-Use & Hotel","مشروع تجريبي: مشروع متعدد الاستخدامات وفندق","Client name","اسم العميل","In progress (80%)","قيد التنفيذ (80%)","Curtain wall, doors and windows, ACP cladding, decorative tubes","واجهات زجاجية، أبواب ونوافذ، كسوة ACP، أنابيب زخرفية","City, Country","المدينة، الدولة","","Supplier name","Supplier name","Project description goes here.","وصف المشروع هنا.","",""],["hotel-tower","Sample Project: Hotel Tower","مشروع تجريبي: برج فندقي","Client name","اسم العميل","In progress (90%)","قيد التنفيذ (90%)","Curtain wall, doors and windows, handrail, steel structure","واجهات زجاجية، أبواب ونوافذ، درابزين، هيكل حديدي","City, Country","المدينة، الدولة","","Supplier name","Supplier name","Project description goes here.","وصف المشروع هنا.","",""],["oval-tower","Sample Project: Residential Tower","مشروع تجريبي: برج سكني","Client name","اسم العميل","Completed","مكتمل","Curtain wall, doors and windows, ACP cladding, louvers","واجهات زجاجية، أبواب ونوافذ، كسوة ACP، شرائح لوفر","City, Country","المدينة، الدولة","","Supplier name","Supplier name","Project description goes here.","وصف المشروع هنا.","",""],["office-tower","Sample Project: Office Tower","مشروع تجريبي: برج مكاتب","Client name","اسم العميل","In progress (60%)","قيد التنفيذ (60%)","Curtain wall, doors and windows, ACP cladding, handrail","واجهات زجاجية، أبواب ونوافذ، كسوة ACP، درابزين","City, Country","المدينة، الدولة","","Supplier name","Supplier name","Project description goes here.","وصف المشروع هنا.","",""]]},"consultants":{"columns":["name_en","name_ar","logo"],"rows":[["Consultant 1","استشاري 1",""],["Consultant 2","استشاري 2",""],["Consultant 3","استشاري 3",""],["Consultant 4","استشاري 4",""],["Consultant 5","استشاري 5",""],["Consultant 6","استشاري 6",""],["Consultant 7","استشاري 7",""],["Consultant 8","استشاري 8",""],["Consultant 9","استشاري 9",""],["Consultant 10","استشاري 10",""],["Consultant 11","استشاري 11",""],["Consultant 12","استشاري 12",""]]},"clients":{"columns":["name_en","name_ar","logo"],"rows":[["Client 1","عميل 1",""],["Client 2","عميل 2",""],["Client 3","عميل 3",""],["Client 4","عميل 4",""],["Client 5","عميل 5",""],["Client 6","عميل 6",""],["Client 7","عميل 7",""],["Client 8","عميل 8",""],["Client 9","عميل 9",""],["Client 10","عميل 10",""],["Client 11","عميل 11",""],["Client 12","عميل 12",""]]},"customers":{"columns":["name_en","name_ar","logo"],"rows":[["Client 1","عميل 1",""],["Client 2","عميل 2",""],["Client 3","عميل 3",""],["Client 4","عميل 4",""],["Client 5","عميل 5",""],["Client 6","عميل 6",""],["Client 7","عميل 7",""],["Client 8","عميل 8",""]]},"faq":{"columns":["group_en","group_ar","q_en","q_ar","a_en","a_ar"],"rows":[["Company & Scope","الشركة ونطاق العمل","What does NASCO specialise in?","في ماذا تتخصص ناسكو؟","Façade contracting and architectural building solutions in aluminium, glass and steel.","مقاولات الواجهات والحلول المعمارية للمباني بالألمنيوم والزجاج والحديد."],["Company & Scope","الشركة ونطاق العمل","Which sectors do you serve?","ما القطاعات التي تخدمونها؟","Commercial buildings and malls, residential and industrial projects, hotels, hospitals, sports complexes and villas.","المباني التجارية والمجمعات، والمشاريع السكنية والصناعية، والفنادق، والمستشفيات، والمجمعات الرياضية، والفلل."],["Company & Scope","الشركة ونطاق العمل","Do you handle large-scale projects?","هل تنفذون مشاريع كبيرة؟","Yes, across commercial, mall, hotel, hospital and residential projects.","نعم، في المشاريع التجارية والمجمعات والفنادق والمستشفيات والمشاريع السكنية."],["Company & Scope","الشركة ونطاق العمل","Where are you located?","أين يقع مقركم؟","Please see the contact page for our address and the regions we serve.","يرجى الاطلاع على صفحة التواصل لمعرفة عنواننا والمناطق التي نخدمها."],["Company & Scope","الشركة ونطاق العمل","Why choose us?","لماذا تختارنا؟","Integrated design, fabrication and installation across sectors, delivered by one accountable team.","تصميم وتصنيع وتركيب متكامل في مختلف القطاعات يقدمه فريق واحد مسؤول."],["Products & Systems","المنتجات والأنظمة","Which façade systems do you offer?","ما أنظمة الواجهات التي تقدمونها؟","Unitized curtain wall, stick curtain wall, entrance glazing, roof skylights, point-fixed spider glazing, decorative aluminium panels and louvers.","واجهات زجاجية جاهزة وتقليدية، زجاج المداخل، الإضاءة العلوية، زجاج سبايدر، ألواح ألمنيوم زخرفية، وشرائح لوفر."],["Products & Systems","المنتجات والأنظمة","Do you supply doors and windows?","هل توفرون الأبواب والنوافذ؟","Yes, both thermal-break and standard aluminium doors and windows.","نعم، أبواب ونوافذ ألمنيوم بكسر حراري وعادية."],["Products & Systems","المنتجات والأنظمة","Do you also do steel work?","هل تنفذون أعمال الحديد أيضاً؟","Yes: pergolas, metal canopies and railings.","نعم: برجولات ومظلات معدنية ودرابزين."],["Products & Systems","المنتجات والأنظمة","Do you install skylights and canopies?","هل تركبون الإضاءة العلوية والمظلات؟","Yes, skylights and glass or metal canopies.","نعم، الإضاءة العلوية والمظلات الزجاجية والمعدنية."],["Products & Systems","المنتجات والأنظمة","Do you supply glass railings and partitions?","هل توفرون الدرابزين والقواطع الزجاجية؟","Yes, glass railings and internal glass partitions.","نعم، درابزين زجاجي وقواطع زجاجية داخلية."],["Engineering & Technical","الهندسة والجوانب الفنية","What design and engineering services do you provide?","ما خدمات التصميم والهندسة التي تقدمونها؟","Integrated services from concept through to installation.","خدمات متكاملة من الفكرة حتى التركيب."],["Engineering & Technical","الهندسة والجوانب الفنية","Can façades be customised?","هل يمكن تخصيص الواجهات؟","Yes, we develop customised solutions to your project specifications.","نعم، نطوّر حلولاً مخصصة وفق مواصفات مشروعك."],["Engineering & Technical","الهندسة والجوانب الفنية","What is a unitized curtain wall?","ما هي الواجهة الزجاجية الجاهزة (Unitized)؟","A system prefabricated in the factory and assembled into units before installation. It suits large and high-rise projects.","نظام يُصنَّع مسبقاً في المصنع ويُجمَّع على شكل وحدات قبل التركيب، ويناسب المشاريع الكبيرة والأبراج."],["Engineering & Technical","الهندسة والجوانب الفنية","Unitized vs stick: what is the difference?","ما الفرق بين النظام الجاهز والتقليدي؟","Unitized is pre-assembled into units; stick is assembled piece by piece on site. The choice depends on height, design, schedule and logistics.","الجاهز يُجمَّع مسبقاً على شكل وحدات، أما التقليدي فيُجمَّع قطعة قطعة في الموقع. ويعتمد الاختيار على الارتفاع والتصميم والجدول واللوجستيات."]]},"privacy":{"columns":["title_en","title_ar","body_en","body_ar"],"rows":[["Information We Collect","المعلومات التي نجمعها","When you use our contact forms we collect your name, email, phone number and company name. We may also collect usage data such as IP address, device and activity on the site.","عند استخدام نماذج التواصل نجمع اسمك وبريدك الإلكتروني ورقم هاتفك واسم شركتك. وقد نجمع أيضاً بيانات الاستخدام مثل عنوان IP والجهاز والنشاط على الموقع."],["How We Use Your Information","كيف نستخدم معلوماتك","To provide and improve our services, respond to your enquiries and, where you agree, send marketing materials.","لتقديم خدماتنا وتحسينها والرد على استفساراتك، وإرسال المواد التسويقية عند موافقتك."],["Cookies and Similar Technologies","ملفات تعريف الارتباط","We may use cookies to personalise and understand how the site is used. You can disable cookies in your browser settings.","قد نستخدم ملفات تعريف الارتباط لتخصيص الموقع وفهم كيفية استخدامه. يمكنك تعطيلها من إعدادات المتصفح."],["Data Security","أمن البيانات","We take appropriate measures to protect against unauthorised access, disclosure or alteration of your data.","نتخذ التدابير المناسبة للحماية من الوصول غير المصرّح به إلى بياناتك أو الكشف عنها أو تعديلها."],["Your Choices","خياراتك","You may request access to, correction of or deletion of your data, and unsubscribe from our mailing list at any time.","يمكنك طلب الاطلاع على بياناتك أو تصحيحها أو حذفها، وإلغاء الاشتراك في قائمتنا البريدية في أي وقت."],["Changes to This Privacy Policy","التغييرات على سياسة الخصوصية","Updates to this policy will be posted on this page.","ستُنشر أي تحديثات على هذه السياسة في هذه الصفحة."],["Contact Us","اتصل بنا","For questions about this policy, please contact us using the details on the contact page.","للاستفسار عن هذه السياسة يرجى التواصل معنا عبر البيانات الموجودة في صفحة التواصل."]]},"blog":{"columns":["id","title_en","title_ar","date","excerpt_en","excerpt_ar","body_en","body_ar","image","hidden"],"rows":[]}};
