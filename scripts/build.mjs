// مولد صفحات صبايا أكاديمي — من content/*.json إلى صفحات ثابتة
// التشغيل: node scripts/build.mjs
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(new URL('..', import.meta.url).pathname);
const site = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/site.json'), 'utf8'));
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/courses.json'), 'utf8'));

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const up = (n) => '../'.repeat(n);
const pad = (n) => String(n).padStart(2, '0');
// Country codes are not all two digits, so a phone is grouped by its length instead of assuming
// Egypt: a 12-digit number reads +249 912 669 619 and an 11-digit one +20 100 000 0000.
// A video card: the poster/button is all that loads up front. assets/app.js swaps in the
// youtube-nocookie iframe only when the visitor presses play, so a page with videos stays fast
// on a phone and nothing third-party loads before that press.
function videoCard(v, opts = {}) {
  const label = opts.label || 'تشغيل الفيديو';
  const poster = `https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg`;
  // The poster image carries the video's own title, so the card keeps its text under the thumbnail
  // instead of printing a second copy over it. Nothing third-party loads until the play press.
  return `<figure class="video-tile">
        <div class="video" data-video-id="${esc(v.id)}" data-video-title="${esc(v.title)}">
          <button class="video-facade" type="button" aria-label="${esc(label)}">
            <img class="video-poster" src="${poster}" alt="" width="480" height="360" loading="lazy" decoding="async">
            <span class="play">${ICONS.play}</span>
          </button>
        </div>
        <figcaption><strong>${esc(v.title)}</strong><span>${esc(v.note || opts.sub || 'فيديو من قناة صبايا')}</span></figcaption>
      </figure>`;
}

const prettyPhone = (d) =>
  d.length === 12
    ? '+' + d.slice(0, 3) + ' ' + d.slice(3, 6) + ' ' + d.slice(6, 9) + ' ' + d.slice(9)
    : d.length === 11
      ? '+' + d.slice(0, 2) + ' ' + d.slice(2, 5) + ' ' + d.slice(5, 8) + ' ' + d.slice(8)
      : '+' + d;

const NAV = [
  { key: 'home', href: '', label: 'الرئيسية' },
  { key: 'sewing', href: 'sewing/', label: 'الخياطة' },
  { key: 'lessons', href: 'lessons/', label: 'الدروس' },
  { key: 'start', href: 'start/', label: 'كيف تتعلّمين' },
  { key: 'contact', href: 'contact/', label: 'تواصل' },
];

const allCourses = data.sections.flatMap((s) => s.courses.map((c) => ({ ...c, section: s })));
const readyLessons = allCourses.flatMap((c) =>
  c.lessons.filter((l) => l.status === 'ready').map((l) => ({ ...l, course: c, section: c.section }))
);
const lessonUrl = (course, lesson) => `sewing/${course.slug}/${lesson.slug}/`;
const courseUrl = (course) => `sewing/${course.slug}/`;

function header(depth, active) {
  const u = up(depth);
  const navLinks = NAV.map(
    (n) => `<a href="${u}${n.href}"${n.key === active ? ' aria-current="page"' : ''}>${n.label}</a>`
  ).join('');
  return `<header class="site-header">
  <div class="wrap header-inner">
    <a class="brand" href="${u}" aria-label="${esc(site.name)} — الرئيسية">
      <img src="${u}assets/sabaya-mark-h52.png" srcset="${u}assets/sabaya-mark-h52.png 1x, ${u}assets/sabaya-mark-h104.png 2x, ${u}assets/sabaya-mark-h156.png 3x" alt="${esc(site.name)}" width="50" height="52">
      <span class="brand-text">${esc(site.name)}</span>
    </a>
    <nav class="nav" aria-label="التنقل الرئيسي">${navLinks}</nav>
    <div class="header-cta"><a class="btn btn-primary" href="${u}lessons/">ابدئي التعلّم</a></div>
    <details class="menu">
      <summary aria-label="القائمة"><span></span></summary>
      <div class="menu-panel">
        ${navLinks}
        <a class="btn btn-primary" href="${u}lessons/">ابدئي التعلّم</a>
      </div>
    </details>
  </div>
</header>`;
}

function footer(depth) {
  const u = up(depth);
  return `<footer class="site-footer">
  <div class="wrap">
    <div class="footer-grid">
      <div class="footer-brand">
        <img src="${u}assets/sabaya-lockup-124.png" srcset="${u}assets/sabaya-lockup-124.png 1x, ${u}assets/sabaya-lockup-248.png 2x, ${u}assets/sabaya-lockup-372.png 3x" alt="${esc(site.name)}" width="109" height="124">
        <p>منصة عربية لتعليم الخياطة للنساء: دروس مرتّبة في مسار واضح، بشرح عربي بسيط، من أي مكان في الوطن العربي.</p>
      </div>
      <div class="footer-col">
        <h4>المنصة</h4>
        <ul>
          <li><a href="${u}sewing/">قسم الخياطة</a></li>
          <li><a href="${u}lessons/">كل الدروس</a></li>
          <li><a href="${u}start/">كيف تتعلّمين</a></li>
          <li><a href="${u}register/">التسجيل</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h4>روابط</h4>
        <ul>
          <li><a href="${u}about/">من نحن</a></li>
          <li><a href="${u}contact/">تواصل</a></li>
          <li><a href="${u}register/">التسجيل على واتساب</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h4>تابعينا</h4>
        <ul>
          ${site.social && site.social.youtube ? `<li><a href="${esc(site.social.youtube)}" target="_blank" rel="noopener">قناة صبايا أكاديمي على يوتيوب</a></li>` : ''}
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© 2026 ${esc(site.name)}</span>
      <span>${esc(site.note)}</span>
    </div>
  </div>
</footer>
<script src="${u}assets/app.js" defer></script>`;
}

function shell({ depth, title, desc, active, body, jsonld = null, canonical = '', bodyClass = '' }) {
  const u = up(depth);
  const og = `${site.baseUrl}/${canonical}`;
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#662583">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${esc(og)}">
<meta property="og:image" content="${esc(og.replace(/[^/]*$/, '') + 'assets/sabaya-icon-512.png')}">
<link rel="icon" href="${u}assets/sabaya-favicon-crown-32.png" sizes="32x32">
<link rel="icon" href="${u}assets/sabaya-favicon-crown-48.png" sizes="48x48">
<link rel="icon" href="${u}assets/sabaya-favicon-crown-16.png" sizes="16x16">
<link rel="apple-touch-icon" href="${u}assets/sabaya-apple-touch-180.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${u}assets/style.css">
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>` : ''}
</head>
<body${bodyClass ? ` class="${bodyClass}"` : ''}>
${header(depth, active)}
<main>
${body}
</main>
${footer(depth)}
</body>
</html>
`;
}

function crumbs(depth, items) {
  const u = up(depth);
  const parts = items.map((it, i) =>
    it.href
      ? `<a href="${u}${it.href}">${esc(it.label)}</a>`
      : `<span>${esc(it.label)}</span>`
  );
  return `<nav class="crumbs" aria-label="مسار التصفح">${parts.join('<span class="sep">/</span>')}</nav>`;
}

function writePage(relPath, html) {
  const abs = path.join(ROOT, relPath);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, html);
  return relPath;
}

const pages = [];

/* ---------- shared components ---------- */
function lessonCount(course) {
  const ready = course.lessons.filter((l) => l.status === 'ready').length;
  return ready === course.lessons.length
    ? `${course.lessons.length} دروس`
    : `${ready} من ${course.lessons.length} دروس متاحة`;
}

function progressBlock(course) {
  const ready = course.lessons.filter((l) => l.status === 'ready');
  if (!ready.length) return '';
  return `<div class="progress" data-progress-course="${course.id}" data-lesson-ids="${ready.map((l) => l.id).join(',')}" hidden>
    <div class="progress-bar"><span></span></div>
    <span class="progress-txt small muted"></span>
  </div>`;
}

function courseCard(course, depth) {
  const u = up(depth);
  return `<a class="path-card" href="${u}${courseUrl(course)}">
      <span class="path-num">${course.order}</span>
      <div class="path-body">
        <h3>${esc(course.title)}</h3>
        <p>${esc(course.summary)}</p>
        <div class="meta">
          <span class="tag">المستوى: ${esc(course.level)}</span>
          <span class="tag tag-gold">${esc(lessonCount(course))}</span>
        </div>
        ${progressBlock(course)}
      </div>
      <span class="path-go">${course.demo ? 'ابدئي الدورة' : 'استعرضي الدورة'} ←</span>
    </a>`;
}

function lessonCard(lesson, course, depth) {
  const u = up(depth);
  return `<a class="lesson-card" href="${u}${lessonUrl(course, lesson)}">
      <span class="lesson-check" data-lesson-done="${lesson.id}" aria-hidden="true"></span>
      <span class="lesson-body">
        <strong>${esc(lesson.title)}</strong>
        <span class="small muted">${esc(course.title)} · الدرس ${lesson.order}</span>
      </span>
      <span class="lesson-go">ابدئي ←</span>
    </a>`;
}

const ICONS = {
  needle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.12 15.88M14.47 14.48 20 20M8.12 8.12 12 12"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>',
  file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M12 11v6M9.5 14.5 12 17l2.5-2.5"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
};

/* ---------- home ---------- */
function homePage() {
  const depth = 0;
  const firstLesson = readyLessons[0];
  const body = `
  <section class="hero">
    <div class="wrap hero-inner">
      <div>
        <span class="eyebrow">منصة تعليمية للخياطة</span>
        <h1>تعلّمي الخياطة خطوة بخطوة، من أول غرزة إلى قطعة كاملة</h1>
        <p class="lead">دروس الخياطة كلها في مسار واحد مرتّب: فيديو لكل درس، وخطوات مكتوبة، وباترونات وتمارين. تبدأين من الأساسيات وتصلين إلى قطعة تنفّذينها بنفسك.</p>
        <div class="btn-row">
          <a class="btn btn-primary" href="${lessonUrl(firstLesson.course, firstLesson)}">ابدئي من أول درس</a>
          <a class="btn btn-ghost" href="start/">كيف تتعلّمين؟</a>
        </div>
      </div>
      <div class="hero-art">
        <img src="assets/sabaya-mark-250.png" srcset="assets/sabaya-mark-250.png 1x, assets/sabaya-mark-500.png 2x, assets/sabaya-mark-750.png 3x" alt="${esc(site.name)}" width="240" height="250">
      </div>
    </div>
  </section>

  <section class="wrap">
    <div class="stats">
      <div class="stat"><strong>${data.sections.length}</strong><span>قسم</span></div>
      <div class="stat"><strong>${allCourses.length}</strong><span>دورات في المسار</span></div>
      <div class="stat"><strong>${readyLessons.length}</strong><span>دروس متاحة الآن</span></div>
    </div>
    <div id="continue-slot"></div>
  </section>

  <section class="block" id="courses">
    <div class="wrap">
      <div class="block-head">
        <h2>مسار التعلّم في الخياطة</h2>
        <p>ثلاث دورات بالترتيب: الأساسيات أولًا، ثم الباترون والمقاس، ثم تنفيذ قطعة كاملة. ابدئي من الدورة الأولى وكمّلي بالترتيب.</p>
      </div>
      <div class="path-list">
        ${allCourses.map((c) => courseCard(c, depth)).join('\n')}
      </div>
    </div>
  </section>

  <section class="block block-tint" id="inside">
    <div class="wrap">
      <div class="block-head">
        <h2>ماذا تجدين في كل درس؟</h2>
        <p>كل درس مبني على أربعة أجزاء، حتى تتعلمي بالعين وباليد.</p>
      </div>
      <div class="tiles tiles-2">
        <div class="tile"><span class="tile-icon">${ICONS.play}</span><div class="tile-body"><h3>فيديو الدرس</h3><p>شرح مرئي للخطوات، تشغّلينه وقت ما تحبّين وتعيدينه كما تشائين.</p></div></div>
        <div class="tile"><span class="tile-icon">${ICONS.list}</span><div class="tile-body"><h3>خطوات مكتوبة</h3><p>ملخّص مكتوب لكل خطوة، ترجعين إليه أثناء العمل دون إعادة الفيديو.</p></div></div>
        <div class="tile"><span class="tile-icon">${ICONS.file}</span><div class="tile-body"><h3>باترون وملفات</h3><p>باترون أو ورقة تمرين قابلة للتحميل والطباعة عند الحاجة إليها.</p></div></div>
        <div class="tile"><span class="tile-icon">${ICONS.check}</span><div class="tile-body"><h3>تمرين الدرس</h3><p>تطبيق عملي بعد كل درس، وملاحظة تنبّهك إلى الخطأ الشائع قبل أن تبدأي.</p></div></div>
      </div>
    </div>
  </section>

  <section class="block" id="how">
    <div class="wrap">
      <div class="block-head">
        <h2>كيف تتعلّمين؟</h2>
        <p>ثلاث خطوات، وبعدها كل درس متاح لك في أي وقت.</p>
      </div>
      <div class="steps">
        <div class="step"><h3>سجّلي بياناتك</h3><p>نموذج قصير: الاسم، ورقم التواصل، والدورة التي تبدأين بها.</p></div>
        <div class="step"><h3>تابعي الدروس بالترتيب</h3><p>كل درس يبني على الذي قبله. علّمي الدرس كمكتمل لتتابعي تقدّمك.</p></div>
        <div class="step"><h3>طبّقي وارجعي</h3><p>نفّذي تمرين الدرس، وارجعي لأي درس سابق وقت ما تحتاجينه.</p></div>
      </div>
    </div>
  </section>

  ${site.videos && site.videos.featured && site.videos.featured.length ? `
  <section class="block" id="videos">
    <div class="wrap">
      <div class="block-head">
        <h2>فيديوهات</h2>
        <p>مقاطع قصيرة من قناة صبايا على يوتيوب: مقدمة قبل الدورات، وقصة القناة.</p>
      </div>
      <div class="video-grid">
        ${site.videos.featured.map((v) => videoCard(v, { label: 'تشغيل ' + v.title })).join('\n')}
      </div>
      ${site.videos.channel ? `<div class="btn-row" style="margin-top:22px"><a class="btn btn-ghost" href="${esc(site.videos.channel)}" target="_blank" rel="noopener">شوف كل الفيديوهات على يوتيوب</a></div>` : ''}
    </div>
  </section>` : ''}

  <section class="block block-tint">
    <div class="wrap">
      <div class="block-head">
        <h2>دروس متاحة الآن</h2>
        <p>${readyLessons.length} دروس في دورة الأساسيات، من تجهيز الماكينة إلى تشطيب الحواف.</p>
      </div>
      <div class="lesson-list">
        ${readyLessons.map((l) => lessonCard(l, l.course, depth)).join('\n')}
      </div>
      <div class="btn-row" style="margin-top:22px"><a class="btn btn-ghost" href="lessons/">كل الدروس</a></div>
    </div>
  </section>

  <section class="block">
    <div class="wrap">
      <div class="cta-band">
        <div>
          <h2>جاهزة تبدئين؟</h2>
          <p>ابدئي من أول درس في المسار الآن. والتسجيل على واتساب من صفحة التسجيل.</p>
        </div>
        <div class="btn-row"><a class="btn btn-accent" href="${lessonUrl(firstLesson.course, firstLesson)}">ابدئي من أول درس</a><a class="btn btn-ghost" href="lessons/">كل الدروس</a></div>
      </div>
    </div>
  </section>`;
  const jsonld = {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: site.name,
    description: 'منصة عربية لتعليم الخياطة للنساء، بدروس مرتّبة في مسار واضح.',
    url: site.baseUrl + '/',
  };
  return writePage('index.html', shell({
    depth, active: 'home',
    title: `${site.name} — منصة تعليمية للخياطة`,
    desc: 'صبايا أكاديمي منصة عربية لتعليم الخياطة للنساء: دروس مرتّبة في مسار واحد، فيديو وخطوات مكتوبة وباترونات وتمارين، من أي مكان في الوطن العربي.',
    body, jsonld, canonical: '',
  }));
}

const PREVIEW = process.env.PREVIEW === '1';
const draftBar = (txt) => (PREVIEW ? `<div class="draftbar">معاينة: ${esc(txt)}</div>` : '');

/* ---------- section page ---------- */
function sectionPage(section) {
  const depth = 1;
  const ready = section.courses.flatMap((c) => c.lessons.filter((l) => l.status === 'ready'));
  const body = `
  <section class="page-head">
    <div class="wrap">
      ${crumbs(depth, [{ label: 'الرئيسية', href: '' }, { label: section.title }])}
      <h1>${esc(section.title)}</h1>
      <p class="lead muted">${esc(section.intro)}</p>
      <div class="chips">
        <span class="chip"><span>القسم:</span> ${esc(section.title)}</span>
        <span class="chip"><span>الدورات:</span> ${section.courses.length}</span>
        <span class="chip"><span>دروس متاحة:</span> ${ready.length}</span>
        <span class="chip"><span>الدراسة:</span> أونلاين</span>
      </div>
    </div>
  </section>
  <section class="block" style="padding-top:26px">
    <div class="wrap">
      ${draftBar('الشكل الجديد للمنصة. محتوى الدروس نموذج للمراجعة قبل النشر.')}
      <div class="card" style="margin-bottom:22px">
        <h2>عن القسم</h2>
        <p class="muted mb-0">${esc(section.longIntro)}</p>
      </div>
      <div class="block-head"><h2>مسار القسم</h2><p>الدورات مرتّبة بالترتيب الذي تُدرَّس به.</p></div>
      <div class="path-list">${section.courses.map((c) => courseCard(c, depth)).join('\n')}</div>
      <div class="pending-stack">
        <div class="pending">
          <strong>الدورات تُفتح درسًا بعد درس</strong>
          <span class="pending-note">دورة الأساسيات متاحة الآن، والدورات التالية تُضاف إلى المسار عند تجهيزها.</span>
        </div>
      </div>
    </div>
  </section>`;
  const jsonld = {
    '@context': 'https://schema.org', '@type': 'CollectionPage',
    name: `${section.title} — ${site.name}`, url: `${site.baseUrl}/${section.slug}/`,
  };
  return writePage(`${section.slug}/index.html`, shell({
    depth, active: 'sewing',
    title: `${section.title} — ${site.name}`,
    desc: section.intro,
    body, jsonld, canonical: `${section.slug}/`,
  }));
}

/* ---------- course page ---------- */
function coursePage(course) {
  const depth = 2;
  const s = course.section;
  const ready = course.lessons.filter((l) => l.status === 'ready');
  const first = ready[0];
  const body = `
  <section class="page-head">
    <div class="wrap">
      ${crumbs(depth, [{ label: 'الرئيسية', href: '' }, { label: s.title, href: `${s.slug}/` }, { label: course.title }])}
      <h1>${esc(course.title)}</h1>
      <p class="lead muted">${esc(course.summary)}</p>
      <div class="chips">
        <span class="chip"><span>المستوى:</span> ${esc(course.level)}</span>
        <span class="chip"><span>الدروس:</span> ${course.lessons.length}</span>
        <span class="chip"><span>طريقة الدراسة:</span> أونلاين</span>
        <span class="chip"><span>المدرّبة:</span> <span class="field-pending">تُعلن قريبًا</span></span>
      </div>
    </div>
  </section>
  <div class="wrap course-layout">
    <div>
      ${draftBar('صفحة الدورة. عناوين الدروس ومحتواها نموذج للمراجعة قبل النشر.')}
      ${course.video ? `<div class="card">
        <h2>فيديو الدورة</h2>
        ${videoCard(course.video, { label: 'تشغيل فيديو الدورة' })}
      </div>` : ''}
      <div class="card">
        <h2>دروس الدورة</h2>
        <ol class="lesson-ol">
          ${course.lessons.map((l) => l.status === 'ready'
            ? `<li><a href="${lessonUrl(course, l)}"><span class="lo-num">${l.order}</span><span class="lo-body"><strong>${esc(l.title)}</strong><span class="small muted">${esc(l.summary)}</span></span><span class="lo-go">افتحي الدرس ←</span></a></li>`
            : `<li class="lo-soon"><span class="lo-num">${l.order}</span><span class="lo-body"><strong>${esc(l.title)}</strong><span class="small muted">قيد الإعداد — يُفتح عند نشر الدرس.</span></span><span class="tag tag-gold">قريبًا</span></li>`).join('\n')}
        </ol>
      </div>
      <div class="card">
        <h2>ما ستتعلّمينه</h2>
        <ul class="learn-list">${course.outcomes.map((o) => `<li><span>${esc(o)}</span></li>`).join('')}</ul>
      </div>
      ${course.needs && course.needs.length ? `<div class="card"><h2>ما تحتاجينه قبل البدء</h2><ul class="learn-list">${course.needs.map((n) => `<li><span>${esc(n)}</span></li>`).join('')}</ul></div>` : ''}
      <div class="card">
        <h2>لمن هذه الدورة؟</h2>
        <p class="muted mb-0">للنساء، ولمن تبدأ من الصفر أو تريد ترتيب ما تعرفه. المتطلبات المسبقة مذكورة في وصف الدورة، والدورات مرتبة في المسار بحيث تبني كل دورة على التي قبلها.</p>
      </div>
    </div>
    <aside class="side">
      <div class="card">
        ${first ? `<a class="btn btn-accent" href="${lessonUrl(course, first)}">ابدئي الدرس الأول</a>` : `<a class="btn btn-ghost" href="../../lessons/">الدروس المتاحة الآن</a>`}
        <p class="enrol-note">${first ? 'الدروس متاحة أونلاين، وتابعينها بالترتيب.' : 'الدورة قيد الإعداد، ودروسها لم تُنشر بعد.'}</p>
        ${progressBlock(course)}
        <div class="price-line" style="margin-top:14px"><span class="muted small">السعر:</span> <strong><span class="field-pending">يُعلن قريبًا</span></strong></div>
        <a class="btn btn-ghost" href="../../register/" style="margin-top:10px">${first ? 'التسجيل في الدورة' : 'حالة التسجيل'}</a>
      </div>
      <div class="card">
        <h2 style="font-size:1.05rem">هل لديك سؤال؟</h2>
        <p class="small muted">أرسلي إلينا وسنجيبك قبل أن تبدأي.</p>
        <a class="btn btn-ghost" href="../../contact/">صفحة التواصل</a>
      </div>
    </aside>
  </div>`;
  const jsonld = {
    '@context': 'https://schema.org', '@type': 'Course',
    name: course.title, description: course.summary,
    provider: { '@type': 'EducationalOrganization', name: site.name, url: site.baseUrl + '/' },
    educationalLevel: course.level,
    inLanguage: 'ar',
    url: `${site.baseUrl}/${courseUrl(course)}`,
    hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online' },
  };
  return writePage(`${courseUrl(course)}index.html`, shell({
    depth, active: 'sewing',
    title: `${course.title} — ${s.title} — ${site.name}`,
    desc: course.summary,
    body, jsonld, canonical: courseUrl(course),
  }));
}

/* ---------- lesson page ---------- */
function lessonPage(course, lesson) {
  const depth = 3;
  const s = course.section;
  const ready = course.lessons.filter((l) => l.status === 'ready');
  const idx = ready.findIndex((l) => l.id === lesson.id);
  const prev = ready[idx - 1];
  const next = ready[idx + 1];
  const video = lesson.video
    ? `<div class="video" data-video-id="${esc(lesson.video.id)}" data-video-title="${esc(lesson.video.title || lesson.title)}">
        <button class="video-facade" type="button" aria-label="تشغيل فيديو الدرس">
          <span class="play">${ICONS.play}</span>
          <span class="video-meta"><strong>${esc(lesson.video.title || lesson.title)}</strong><span>فيديو الدرس</span></span>
        </button>
      </div>`
    : `<div class="video-empty"><span class="field-pending">لم يُضف فيديو هذا الدرس بعد</span><p class="small muted mb-0" style="margin-top:10px">الشرح المتاح الآن هو الخطوات المكتوبة أدناه.</p></div>`;

  const body = `
  <section class="page-head">
    <div class="wrap">
      ${crumbs(depth, [{ label: 'الرئيسية', href: '' }, { label: s.title, href: `${s.slug}/` }, { label: course.title, href: courseUrl(course) }, { label: lesson.title }])}
      <h1>${esc(lesson.title)}</h1>
      <p class="lead muted">${esc(lesson.summary)}</p>
      <div class="chips">
        <span class="chip"><span>الدرس:</span> ${lesson.order} من ${course.lessons.length}</span>
        <span class="chip"><span>الدورة:</span> ${esc(course.title)}</span>
        <span class="chip"><span>المستوى:</span> ${esc(course.level)}</span>
      </div>
    </div>
  </section>
  <div class="wrap course-layout">
    <div>
      ${draftBar('صفحة الدرس. نص الخطوات نموذج مكتوب للمراجعة، ويُستبدل بشرحك أنت.')}
      <div class="card">
        <h2>فيديو الدرس</h2>
        ${video}
      </div>
      <div class="card">
        <h2>خطوات الدرس</h2>
        <ol class="step-list">
          ${lesson.steps.map((st, i) => `<li><span class="sl-num">${i + 1}</span><div class="sl-body"><h3>${esc(st.title)}</h3><p class="mb-0">${esc(st.text)}</p></div></li>`).join('\n')}
        </ol>
      </div>
      <div class="card">
        <h2>الباترون والملفات</h2>
        ${lesson.pattern
          ? `<a class="file-link" href="../../../${esc(lesson.pattern.file)}" download><span class="tile-icon">${ICONS.file}</span><span><strong>${esc(lesson.pattern.label)}</strong><span class="small muted">اضغطي للتحميل والطباعة</span></span></a>`
          : `<p class="muted mb-0">${esc(lesson.patternNote || 'لا يحتاج هذا الدرس باترونًا.')}</p>`}
        ${lesson.pattern && lesson.patternNote ? `<p class="small muted" style="margin-top:12px">${esc(lesson.patternNote)}</p>` : ''}
      </div>
      <div class="card card-practice">
        <h2>تمرين الدرس</h2>
        <p class="mb-0">${esc(lesson.practice)}</p>
      </div>
      <div class="card card-tip">
        <h2>ملاحظة قبل أن تبدأي</h2>
        <p class="mb-0">${esc(lesson.tip)}</p>
      </div>
      <div class="lesson-nav">
        ${prev ? `<a class="btn btn-ghost" href="../${prev.slug}/">→ الدرس السابق: ${esc(prev.title)}</a>` : ''}
        ${next ? `<a class="btn btn-primary" href="../${next.slug}/">الدرس التالي: ${esc(next.title)} ←</a>` : `<a class="btn btn-primary" href="../">العودة إلى الدورة ←</a>`}
      </div>
    </div>
    <aside class="side">
      <div class="card">
        <h2 style="font-size:1.05rem">تقدّمك في الدورة</h2>
        ${progressBlock(course)}
        <button class="btn btn-accent" type="button" data-lesson-toggle="${lesson.id}" style="margin-top:14px">علّمي الدرس كمكتمل</button>
        <p class="enrol-note">يُحفظ التقدّم على هذا الجهاز، بلا حساب ولا كلمة سر.</p>
      </div>
      <div class="card">
        <h2 style="font-size:1.05rem">دروس الدورة</h2>
        <ul class="mini-lessons">
          ${course.lessons.map((l) => l.status === 'ready'
            ? `<li${l.id === lesson.id ? ' class="current"' : ''}><a href="${l.id === lesson.id ? './' : '../' + l.slug + '/'}"><span class="mi-num">${l.order}</span><span>${esc(l.title)}</span><span class="lesson-check" data-lesson-done="${l.id}" aria-hidden="true"></span></a></li>`
            : `<li class="soon"><span class="mi-num">${l.order}</span><span>${esc(l.title)}</span><span class="tag tag-gold">قريبًا</span></li>`).join('\n')}
        </ul>
      </div>
      <div class="card">
        <h2 style="font-size:1.05rem">سؤال في الدرس؟</h2>
        <p class="small muted">أرسلي سؤالك وسنجيبك.</p>
        <a class="btn btn-ghost" href="../../../contact/">صفحة التواصل</a>
      </div>
    </aside>
  </div>`;
  const jsonld = {
    '@context': 'https://schema.org', '@type': 'LearningResource',
    name: lesson.title, description: lesson.summary,
    learningResourceType: 'درس', inLanguage: 'ar', educationalLevel: course.level,
    url: `${site.baseUrl}/${lessonUrl(course, lesson)}`,
    isPartOf: { '@type': 'Course', name: course.title, url: `${site.baseUrl}/${courseUrl(course)}` },
    provider: { '@type': 'EducationalOrganization', name: site.name },
  };
  return writePage(`${lessonUrl(course, lesson)}index.html`, shell({
    depth, active: 'sewing',
    title: `${lesson.title} — ${course.title} — ${site.name}`,
    desc: lesson.summary,
    body, jsonld, canonical: lessonUrl(course, lesson),
  }));
}

/* ---------- lessons index ---------- */
function lessonsPage() {
  const depth = 1;
  const levels = [...new Set(allCourses.map((c) => c.level))];
  const body = `
  <section class="page-head">
    <div class="wrap">
      ${crumbs(depth, [{ label: 'الرئيسية', href: '' }, { label: 'الدروس' }])}
      <h1>كل الدروس</h1>
      <p class="lead muted">${readyLessons.length} دروس متاحة الآن في قسم الخياطة. ابحثي بالاسم أو اختاري المستوى.</p>
    </div>
  </section>
  <section class="block" style="padding-top:22px">
    <div class="wrap">
      <div class="filters">
        <label class="search-box">
          <span class="sr-only">ابحثي في الدروس</span>
          <input type="search" id="lesson-search" placeholder="ابحثي باسم الدرس…" autocomplete="off">
        </label>
        <div class="chips" id="level-filters">
          <button class="chip chip-btn is-on" type="button" data-level="">الكل</button>
          ${levels.map((lv) => `<button class="chip chip-btn" type="button" data-level="${esc(lv)}">${esc(lv)}</button>`).join('')}
        </div>
      </div>
      <div class="lesson-list" id="lesson-list">
        ${readyLessons.map((l) => `<a class="lesson-card" href="${lessonUrl(l.course, l)}" data-title="${esc(l.title)}" data-level="${esc(l.course.level)}" data-course="${esc(l.course.title)}">
          <span class="lesson-check" data-lesson-done="${l.id}" aria-hidden="true"></span>
          <span class="lesson-body"><strong>${esc(l.title)}</strong><span class="small muted">${esc(l.course.title)} · الدرس ${l.order}</span><span class="small muted">${esc(l.summary)}</span></span>
          <span class="lesson-go">ابدئي ←</span>
        </a>`).join('\n')}
      </div>
      <p class="empty-state small muted" id="lesson-empty" hidden>لا يوجد درس مطابق. جرّبي كلمة أخرى أو مستوى آخر.</p>
      <div class="pending-stack">
        <div class="pending"><strong>دروس تُضاف تباعًا</strong><span class="pending-note">دورات الباترون وتنفيذ قطعة كاملة قيد الإعداد، وتُفتح دروسها هنا عند نشرها.</span></div>
      </div>
    </div>
  </section>`;
  return writePage('lessons/index.html', shell({
    depth, active: 'lessons',
    title: `كل الدروس — ${site.name}`,
    desc: 'كل دروس الخياطة المتاحة في صبايا أكاديمي، مع بحث وفلترة بالمستوى.',
    body, canonical: 'lessons/',
  }));
}

/* ---------- start / how it works ---------- */
function startPage() {
  const depth = 1;
  const firstLesson = readyLessons[0];
  const body = `
  <section class="page-head">
    <div class="wrap">
      ${crumbs(depth, [{ label: 'الرئيسية', href: '' }, { label: 'كيف تتعلّمين' }])}
      <h1>كيف تتعلّمين في صبايا أكاديمي</h1>
      <p class="lead muted">المنصة مبنية على مسار واحد واضح: دورة بعد دورة، ودرس بعد درس، مع تطبيق بعد كل درس.</p>
    </div>
  </section>
  <div class="wrap about-grid">
    <div>
      <div class="card">
        <h2>الطريق في أربع خطوات</h2>
        <ol class="step-list">
          <li><span class="sl-num">1</span><div class="sl-body"><h3>ابدئي من أول دورة في المسار</h3><p class="mb-0">المسار مرتّب: أساسيات الخياطة أولًا، ثم الباترون، ثم تنفيذ قطعة كاملة. لا تقفزي إلى دورة قبل التي قبلها.</p></div></li>
          <li><span class="sl-num">2</span><div class="sl-body"><h3>افتحي الدرس واشتغلي معه</h3><p class="mb-0">كل درس فيه خطوات مكتوبة، وفيديو عند إضافته، وباترون أو ورقة تمرين عند الحاجة. ارجعي للخطوات أثناء العمل.</p></div></li>
          <li><span class="sl-num">3</span><div class="sl-body"><h3>طبّقي تمرين الدرس</h3><p class="mb-0">كل درس ينتهي بتمرين عملي وملاحظة تنبّهك إلى الخطأ الشائع. التطبيق هو الفرق بين المشاهدة والتعلّم.</p></div></li>
          <li><span class="sl-num">4</span><div class="sl-body"><h3>علّمي الدرس كمكتمل</h3><p class="mb-0">بعد تمرين الدرس، اضغطي «علّمي الدرس كمكتمل». التقدّم يظهر في صفحة الدورة، ويُحفظ على جهازك.</p></div></li>
        </ol>
      </div>
      <div class="card">
        <h2>أسئلة متكرّرة</h2>
        <dl class="faq">
          <dt>هل كل الدورات متاحة الآن؟</dt>
          <dd>دورة الأساسيات متاحة بأربعة دروس، وباقي دورات المسار قيد الإعداد ولم تُنشر بعد.</dd>
          <dt>هل الدروس مباشرة أم مسجّلة؟</dt>
          <dd>الدروس مكتوبة ومتاحة في أي وقت، وتُضاف إليها الفيديوهات عند تجهيزها.</dd>
          <dt>هل أحتاج ماكينة خياطة؟</dt>
          <dd>دروس الأساسيات والتطبيق تحتاج ماكينة. دروس الشرح النظري يمكن متابعتها قبل شراء ماكينة.</dd>
          <dt>هل الموقع للنساء فقط؟</dt>
          <dd>نعم، صبايا أكاديمي للنساء، والنصوص كلها موجّهة لك.</dd>
          <dt>هل التسجيل مفتوح؟</dt>
          <dd>التسجيل على واتساب، ورقمه في صفحة التسجيل. الدروس المتاحة لا تحتاج تسجيلًا لقراءتها.</dd>
          <dt>هل أحتاج حسابًا أو كلمة سر؟</dt>
          <dd>لا. التقدّم يُحفظ على الجهاز نفسه، ولا نطلب كلمة سر.</dd>
          <dt>ما المستوى المناسب لي؟</dt>
          <dd>ابدئي بدورة الأساسيات مهما كانت خبرتك؛ ستجدين فيها تفاصيل تُغفل عادة، ثم انتقلي إلى الباترون.</dd>
        </dl>
      </div>
    </div>
    <aside class="side">
      <div class="card">
        <h2 style="font-size:1.05rem">ابدئي الآن</h2>
        <p class="small muted">أول درس في المسار هو نقطة البداية: تجهيز الماكينة قبل أول غرزة.</p>
        <a class="btn btn-accent" href="${lessonUrl(firstLesson.course, firstLesson)}">افتحي أول درس</a>
        <a class="btn btn-ghost" href="register/" style="margin-top:10px">التسجيل</a>
      </div>
      <div class="card">
        <h2 style="font-size:1.05rem">ماذا تحتاجين؟</h2>
        <ul class="note-list">
          <li>ماكينة خياطة تعمل</li>
          <li>خيط وإبر ومقص</li>
          <li>قماش للتجربة</li>
          <li>مكواة للتشطيب</li>
        </ul>
      </div>
    </aside>
  </div>`;
  return writePage('start/index.html', shell({
    depth, active: 'start',
    title: `كيف تتعلّمين — ${site.name}`,
    desc: 'طريقة الدراسة في صبايا أكاديمي: مسار مرتّب، دروس مسجّلة، وخطوات وتطبيق بعد كل درس.',
    body, canonical: 'start/',
  }));
}

/* ---------- register ---------- */
function registerPage() {
  const depth = 1;
  const waDigits = (site.registration.whatsapp || '').replace(/[^\d]/g, '');
  const waPretty = waDigits ? prettyPhone(waDigits) : '';
  const waLink = waDigits ? `https://wa.me/${waDigits}` : '';
  const ready = Boolean(waDigits);
  const firstLesson = readyLessons[0];
  const closed = `
      <div class="card">
        <h2>التسجيل يفتح قريبًا</h2>
        <p class="muted">نُجهّز طريقة استقبال الطلبات، وسيظهر النموذج في هذه الصفحة عند فتح التسجيل.</p>
        <p class="muted mb-0">في هذه الأثناء، الدروس المتاحة مفتوحة، ويمكنك البدء منها الآن.</p>
        <div class="btn-row" style="margin-top:18px">
          <a class="btn btn-accent" href="${lessonUrl(firstLesson.course, firstLesson)}">ابدئي من أول درس</a>
          <a class="btn btn-ghost" href="sewing/">مسار الخياطة</a>
        </div>
      </div>`;
  const open = `
      <div class="card">
        <h2>التسجيل على واتساب</h2>
        <p class="muted">التسجيل في صبايا أكاديمي يتم عبر واتساب. أرسلي رسالة على الرقم التالي، واذكري فيها اسمك وبلدك والدورة التي تريدين البدء بها.</p>
        <p class="reg-wa-label">رقم التسجيل على واتساب</p>
        <a class="reg-wa" href="${waLink}" target="_blank" rel="noopener"><span dir="ltr">${esc(waPretty)}</span></a>
        <div class="btn-row" style="margin-top:18px">
          <a class="btn btn-accent" href="${waLink}" target="_blank" rel="noopener">أرسلي رسالة على واتساب</a>
          <a class="btn btn-ghost" href="sewing/">مسار الخياطة</a>
        </div>
        <p class="small muted" style="margin-top:16px;margin-bottom:0">الدورات أونلاين، والرد يصلك على واتساب. الأسعار تُعلن قريبًا.</p>
      </div>`;
  const body = `
  <section class="page-head">
    <div class="wrap">
      ${crumbs(depth, [{ label: 'الرئيسية', href: '' }, { label: 'التسجيل' }])}
      <h1>التسجيل</h1>
      <p class="lead muted">${ready ? 'التسجيل على واتساب: أرسلي رسالة على الرقم أدناه، والدروس المتاحة مفتوحة الآن.' : 'التسجيل يفتح قريبًا، والدروس المتاحة مفتوحة الآن.'}</p>
    </div>
  </section>
  <div class="wrap about-grid">
    ${ready ? open : closed}
    <aside class="side">
      <div class="card">
        <h2 style="font-size:1.05rem">قبل التسجيل</h2>
        <ul class="note-list">
          <li>الدورات أونلاين، من أي مكان</li>
          <li>ابدئي بدورة الأساسيات</li>
          <li>الأسعار تُعلن قريبًا</li>
        </ul>
        <a class="btn btn-ghost" href="contact/" style="margin-top:12px">صفحة التواصل</a>
      </div>
      <div class="card">
        <h2 style="font-size:1.05rem">لا تعرفين من أين تبدأين؟</h2>
        <p class="small muted">اطّلعي على المسار وترتيب الدورات أولًا.</p>
        <a class="btn btn-ghost" href="sewing/">مسار الخياطة</a>
      </div>
    </aside>
  </div>`;
  return writePage('register/index.html', shell({
    depth, active: '',
    title: `التسجيل — ${site.name}`,
    desc: 'التسجيل في دورات الخياطة في صبايا أكاديمي عبر واتساب.',
    body, canonical: 'register/',
  }));
}

/* ---------- about ---------- */
function aboutPage() {
  const depth = 1;
  const body = `
  <section class="page-head"><div class="wrap">
    ${crumbs(depth, [{ label: 'الرئيسية', href: '' }, { label: 'من نحن' }])}
    <h1>من نحن</h1>
    <p class="lead muted">منصة عربية لتعليم الخياطة، للنساء في الوطن العربي كله.</p>
  </div></section>
  <div class="wrap about-grid">
    <div class="card">
      <div class="draftbar">نص مؤقت: أرسلي النبذة التي تريدينها، وسنضعها هنا بكلماتك.</div>
      <h2>صبايا أكاديمي</h2>
      <p class="muted">صبايا أكاديمي منصة تعليمية للحرف اليدوية، تبدأ بالخياطة. الدروس مرتّبة في مسار واحد: تبدأين بالأساسيات، وتنتهين بقطعة كاملة تنفّذينها بنفسك.</p>
      <p class="muted">الدورات أونلاين، فتستطيعين التعلّم من أي مكان في الوطن العربي، وفي أي وقت. هدفنا أن تكون الحرفة في متناول كل امرأة: شرح بالعربية البسيطة، وخطوات واضحة، وباترونات وتمارين، حتى تخرجي بقطعة حقيقية لا بمشاهدة فقط.</p>
    </div>
    <aside class="side">
      <div class="card">
        <h2 style="font-size:1.05rem">يُضاف قريبًا</h2>
        <ul class="note-list">
          <li>أسماء المدرّبات ونبذة عن كل واحدة</li>
          <li>الأسعار والباقات</li>
          <li>مواعيد فتح الدورات الجديدة</li>
        </ul>
      </div>
    </aside>
  </div>`;
  return writePage('about/index.html', shell({
    depth, active: '',
    title: `من نحن — ${site.name}`,
    desc: 'صبايا أكاديمي: منصة عربية لتعليم الخياطة للنساء، بدروس مرتّبة في مسار واضح وشرح عربي بسيط.',
    body, canonical: 'about/',
  }));
}

/* ---------- contact ---------- */
function contactPage() {
  const depth = 1;
  const wa = site.contact.whatsapp || '';
  const waDigits = wa.replace(/[^\d]/g, '');
  const waPretty = waDigits ? prettyPhone(waDigits) : '';
  const email = site.contact.email || '';
  const youtube = (site.social && site.social.youtube) || '';
  const body = `
  <section class="page-head"><div class="wrap">
    ${crumbs(depth, [{ label: 'الرئيسية', href: '' }, { label: 'تواصل' }])}
    <h1>تواصل</h1>
    <p class="lead muted">أي سؤال عن الدروس أو التسجيل، أرسلي إلينا وسنجيبك.</p>
  </div></section>
  <div class="wrap about-grid">
    <div class="card">
      <h2>طرق التواصل</h2>
      <ul class="note-list">
        <li>واتساب (التسجيل): ${waDigits ? `<a href="https://wa.me/${esc(waDigits)}" target="_blank" rel="noopener"><span dir="ltr">${esc(waPretty)}</span></a>` : '<span class="field-pending">يُعلن قريبًا</span>'}</li>
        <li>البريد الإلكتروني: ${email ? `<a href="mailto:${esc(email)}">${esc(email)}</a>` : '<span class="field-pending">يُعلن قريبًا</span>'}</li>
        <li>يوتيوب: ${youtube ? `<a href="${esc(youtube)}" target="_blank" rel="noopener">قناة صبايا أكاديمي على يوتيوب</a>` : '<span class="field-pending">يُعلن قريبًا</span>'}</li>
        <li>التسجيل: من صفحة <a href="register/">التسجيل</a></li>
      </ul>
      <p class="small muted" style="margin-top:14px">${wa || email ? 'رقم واتساب هو رقم التسجيل: أرسلي عليه اسمك وبلدك والدورة التي تريدين البدء بها.' : 'تُستكمل فور إرسالك الأرقام والبريد الإلكتروني الرسمي.'}</p>
    </div>
    <aside class="side">
      <div class="card">
        <h2 style="font-size:1.05rem">قبل أن ترسلي</h2>
        <p class="small muted">اكتبي اسم الدورة التي تسألين عنها في رسالتك، حتى يصلك الجواب مباشرة.</p>
        <a class="btn btn-primary" href="sewing/">مسار الخياطة</a>
      </div>
    </aside>
  </div>`;
  return writePage('contact/index.html', shell({
    depth, active: 'contact',
    title: `تواصل — ${site.name}`,
    desc: 'تواصلي مع صبايا أكاديمي للاستفسار عن دروس الخياطة والتسجيل.',
    body, canonical: 'contact/',
  }));
}

/* ---------- build ---------- */
const built = [];
built.push(homePage());
for (const s of data.sections) {
  built.push(sectionPage(s));
  for (const c of s.courses) {
    const cc = { ...c, section: s };
    built.push(coursePage(cc));
    for (const l of c.lessons) if (l.status === 'ready') built.push(lessonPage(cc, l));
  }
}
built.push(lessonsPage(), startPage(), registerPage(), aboutPage(), contactPage());

// فهرس الدروس لبطاقة «تابعي من حيث توقفتِ» في الرئيسية
const lessonIndex = readyLessons.map((l) => ({
  id: l.id, title: l.title, course: l.course.title, url: lessonUrl(l.course, l),
}));
const homeAbs = path.join(ROOT, 'index.html');
fs.writeFileSync(
  homeAbs,
  fs.readFileSync(homeAbs, 'utf8').replace(
    '<div id="continue-slot"></div>',
    `<div id="continue-slot" data-lessons='${JSON.stringify(lessonIndex).replace(/'/g, '&#39;')}'></div>`
  )
);

// صفحة النموذج القديمة لم تعد موجودة
fs.rmSync(path.join(ROOT, 'sewing/sample'), { recursive: true, force: true });

const today = '2026-12-21';
const urls = ['', 'sewing/', 'lessons/', 'start/', 'register/', 'about/', 'contact/']
  .concat(allCourses.map((c) => courseUrl(c)))
  .concat(readyLessons.map((l) => lessonUrl(l.course, l)));
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'),
`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${site.baseUrl}/${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site.baseUrl}/sitemap.xml\n`);
fs.writeFileSync(path.join(ROOT, '_redirects'), `/concrete / 302
/concrete/ / 302
/concrete/* / 302
/sewing/sample/ /sewing/basics/ 301
/sewing/sample/* /sewing/basics/ 301
`);

console.log(`built ${built.length} pages:`);
console.log(built.join('\n'));
console.log(`ready lessons: ${readyLessons.length}`);
