// Builds every page: wraps src/pages/<slug>.html with the shared head, nav and footer.
// Run:  node build.mjs
// Each page file starts with a meta comment:
// <!-- title: Page title | desc: Meta description | nav: parents -->
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const IMG = 'https://myhomecall.com/wp-content';
const APP = 'https://onelink.to/pdfqjc';
const IDME = 'https://app.myhomecall.com/';

const arrow = (s = 16) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
const caret = `<svg class="caret" viewBox="0 0 10 10" aria-hidden="true"><path d="M1 3l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;
const ic = {
  school: '<path d="M3 9l9-5 9 5-9 5z"/><path d="M7 11v5c3 2 7 2 10 0v-5"/>',
  child: '<circle cx="12" cy="6" r="3"/><path d="M8 21v-6l-2-3 6-2 6 2-2 3v6"/>',
  kiosk: '<rect x="6" y="2" width="12" height="15" rx="2"/><path d="M12 17v5M8 22h8"/>',
  locker: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M12 3v18M9 11v2M15 11v2"/>',
  family: '<circle cx="8" cy="7" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M2 21c0-4 3-7 6-7s6 3 6 7M13 21c0-3 2-5 4-5s4 2 4 5"/>',
  biz: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2M3 13h18"/>',
};
const svg = k => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic[k]}</svg>`;

const MENU = [
  { key: 'home-away', label: 'Always a Way Home', href: 'always-a-way-home.html' },
  { key: 'parents', label: 'Parents', items: [
    { href: 'schools.html', t: 'Phone Free Schools', d: 'Reassurance when phones are away at school', i: 'school' },
    { href: 'primary-schools.html', t: 'Before Their First Phone', d: 'For children aged 8–11 without a phone', i: 'child' },
  ] },
  { key: 'schools', label: 'Schools', items: [
    { href: 'phone-free-school-solution.html', t: 'Phone Free School Solution', d: 'A secure kiosk that does one job', i: 'kiosk' },
    { href: 'mobile-phones-primary-schools.html', t: 'Primary Schools', d: 'An Identify Me button for your website', i: 'child' },
    { href: 'phone-lockers-for-schools.html', t: 'Phone Lockers for Schools', d: '£0 to the school, 15% back every year', i: 'locker' },
  ] },
  { key: 'university', label: 'University', href: 'student-safety-university.html' },
  { key: 'travel', label: 'Travel', href: 'travel.html' },
  { key: 'plans', label: 'Plans & Pricing', items: [
    { href: 'plans-family-packs.html', t: 'Plans & Family Packs', d: 'Free to start, from £5.95 a year', i: 'family' },
    { href: 'business-partnerships.html', t: 'Business & Partnerships', d: 'A safety benefit for your people', i: 'biz' },
  ] },
];

const header = (active, file) => {
  const desk = MENU.map(m => m.items
    ? `<li class="has-drop"><button type="button" aria-expanded="false" aria-haspopup="true"${m.key === active ? ' class="active"' : ''}>${m.label}${caret}</button>
        <div class="drop">${m.items.map(it => `<a href="${it.href}"${it.href === file ? ' class="active" aria-current="page"' : ''}><span class="di">${svg(it.i)}</span><span><b>${it.t}</b><span>${it.d}</span></span></a>`).join('')}</div></li>`
    : `<li><a href="${m.href}"${m.key === active ? ' class="active" aria-current="page"' : ''}>${m.label}</a></li>`).join('\n      ');
  const mob = MENU.map(m => m.items
    ? `<details${m.key === active ? ' open' : ''}><summary>${m.label}</summary>${m.items.map(it => `<a href="${it.href}">${it.t}</a>`).join('')}</details>`
    : `<a href="${m.href}">${m.label}</a>`).join('');
  return `
<header class="nav" id="nav">
  <div class="bar">
    <a class="logo" href="index.html" aria-label="My Home Call home"><img src="${IMG}/uploads/2026/02/fulllogo_transparent_nobuffer-2.svg" alt="My Home Call"></a>
    <nav aria-label="Main"><ul class="menu">
      ${desk}
    </ul></nav>
    <div class="actions">
      <a class="dl" href="${APP}">Download free</a>
      <a class="idme" href="${IDME}"><img src="${IMG}/themes/myhomecall/images/myhomecall-logo-mobile.png" alt=""><span class="t"><b>Identify Me</b></span>${arrow(18)}</a>
      <button class="burger" id="burger" aria-label="Open menu" aria-expanded="false" aria-controls="mnav"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
    </div>
  </div>
</header>
<nav class="mnav" id="mnav" aria-label="Mobile">${mob}<a href="how-it-works.html">How it works</a><a href="contact.html">Contact</a>
  <div class="mcta"><a class="dl-m" href="${APP}">Download free</a><a href="${IDME}" style="background:var(--yellow);color:var(--ink)">Identify Me</a></div>
</nav>`;
};

const footer = () => `
<footer>
  <div class="wrap">
    <div class="foot">
      <div>
        <img class="logo" src="${IMG}/uploads/2026/02/fulllogo_transparent_nobuffer-2.svg" alt="My Home Call">
        <p>Your backup when your phone lets you down.</p>
        <div class="social">
          <a href="https://www.linkedin.com/" aria-label="LinkedIn"><img src="${IMG}/uploads/2026/02/linkedin.svg" alt=""></a>
          <a href="https://www.facebook.com/" aria-label="Facebook"><img src="${IMG}/uploads/2026/02/facebook.svg" alt=""></a>
          <a href="https://wa.me/447486875288" aria-label="WhatsApp"><img src="${IMG}/uploads/2026/02/whatsapp-1.svg" alt=""></a>
          <a href="https://www.instagram.com/" aria-label="Instagram"><img src="${IMG}/uploads/2026/02/instagram.svg" alt=""></a>
          <a href="https://www.tiktok.com/" aria-label="TikTok"><img src="${IMG}/uploads/2026/02/tiktok.svg" alt=""></a>
        </div>
        <img class="badge-ce" src="${IMG}/uploads/2026/08/cyber-essentials-badge-footer-white-300x159.png" alt="Cyber Essentials certified">
      </div>
      <div><h6>Explore</h6><ul><li><a href="about-us.html">About us</a></li><li><a href="how-it-works.html">How it works</a></li><li><a href="we-support-live-events.html">Live events</a></li><li><a href="https://myhomecall.com/blog/">Blog</a></li><li><a href="https://alwaysawayhome.substack.com/">Ideas &amp; Stories</a></li></ul></div>
      <div><h6>Get in touch</h6><ul><li><a href="contact.html">Contact us</a></li><li><a href="tel:03339998788">0333 999 8788</a></li><li><a href="https://wa.me/447486875288">WhatsApp us</a></li></ul>
        <div class="stores" style="justify-content:flex-start;margin-top:22px"><a href="${APP}"><img src="${IMG}/themes/myhomecall/images/app-store.png" alt="Download on the App Store" style="height:38px"></a><a href="${APP}"><img src="${IMG}/themes/myhomecall/images/google-play.png" alt="Get it on Google Play" style="height:38px"></a></div></div>
      <div><h6>Legal</h6><ul><li><a href="https://myhomecall.com/privacy-policy/">Privacy Policy</a></li><li><a href="https://myhomecall.com/terms-of-use/">Terms of Use</a></li><li><a href="https://myhomecall.com/end-user-licence-agreement/">End User Licence Agreement</a></li><li><a href="https://myhomecall.com/fair-usage-policy/">Fair Usage Policy</a></li><li><a href="https://myhomecall.com/acceptable-use-policy/">Acceptable Use Policy</a></li></ul></div>
    </div>
    <div class="legal"><span>My Home Call Ltd · Company Registration 15993816 · VAT No. 520954791</span><span>© 2026 My Home Call. All rights reserved.</span></div>
  </div>
</footer>`;

const page = (meta, body, file) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${meta.title}</title>
<meta name="description" content="${meta.desc}">
<link rel="icon" href="${IMG}/themes/myhomecall/images/myhomecall-logo-mobile.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Google+Sans+Flex:wght@400..800&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/site.css">
</head>
<body id="top">
${header(meta.nav, file)}
<main class="glass">
${body.trim()}
</main>
${footer()}
<script src="assets/site.js"></script>
</body>
</html>
`;

// Line icons, used in pages as {{icon:name}} (22px) or {{icon:name:12}} (custom size)
const ICONS = {
  photoOff: '<path d="M21 12.5V6a3 3 0 0 0-3-3H6a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h6.5"/><path d="M3 16l4.5-4.5a2 2 0 0 1 2.8 0L14 15M15 8h.01M16.5 16.5l5 5M21.5 16.5l-5 5"/>',
  sliders: '<path d="M3 7h8M17 7h4M3 17h4M13 17h8"/><circle cx="14" cy="7" r="3"/><circle cx="10" cy="17" r="3"/>',
  database: '<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  mobileOff: '<path d="M7 7v12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-2M9.5 3H15a2 2 0 0 1 2 2v7M3.5 3.5l17 17"/>',
  thumb: '<path d="M7 11v10H4a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1h3l4-8a3 3 0 0 1 3 3v4h5a2 2 0 0 1 2 2.3l-1.2 7a2 2 0 0 1-2 1.7H7"/>',
  book: '<path d="M12 6.5c-2-1.5-5-2-9-2v14c4 0 7 .5 9 2 2-1.5 5-2 9-2v-14c-4 0-7 .5-9 2zM12 6.5v14"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/>',
  rocket: '<path d="M12 15l-3-3c1-5 4.5-9 12-9 0 7.5-4 11-9 12z"/><path d="M9 12H4.5c.5-3 2-4.5 5.5-4.5M12 15v4.5c3-.5 4.5-2 4.5-5.5M5 16c-1.5 1.2-2 5-2 5s3.8-.5 5-2"/>',
  mobileCheck: '<path d="M17 11V5a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4M10.5 6h2M14.5 18l2.5 2.5 4.5-5"/>',
  family: '<circle cx="7" cy="6" r="2.8"/><circle cx="17" cy="6" r="2.8"/><circle cx="12" cy="13.5" r="2"/><path d="M2.5 18v-2A4.5 4.5 0 0 1 7 11.5M21.5 18v-2a4.5 4.5 0 0 0-4.5-4.5M8 21a4 4 0 0 1 8 0"/>',
  beach: '<path d="M3 12a9 9 0 0 1 18 0zM12 12v9M6 21h12M12 3c-2.5 2-4 5-4 9M12 3c2.5 2 4 5 4 9"/>',
  road: '<path d="M8 3L3 21M16 3l5 18M12 4v3M12 11v3M12 18v3"/>',
  building: '<path d="M3 21h18M5 21V10l5-2M10 21V4l9 3v14M14 11h1M14 15h1"/>',
  hiker: '<circle cx="12" cy="4.5" r="2"/><path d="M11.5 9.5L10 15l3.5 2.5.5 4M10 15l-2.5 6.5M11.5 9.5l3 3.5H18M18 10.5v11"/>',
  suitcase: '<rect x="4" y="7" width="16" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M8.5 11v5M15.5 11v5"/>',
  message: '<path d="M4 4h16v12H9l-5 4.5z"/><path d="M8 8.5h8M8 12h5"/>',
  globeOff: '<path d="M20.9 10.5A9 9 0 1 0 12 21M3.6 9h11.5M3.6 15H12M12 3c-5 5-5 13 0 18M12 3c1.7 1.7 2.8 3.7 3.4 6M16 16l5 5M21 16l-5 5"/>',
  contacts: '<rect x="5" y="3" width="15" height="18" rx="2"/><circle cx="12.5" cy="9.5" r="2.5"/><path d="M8.5 17a4 4 0 0 1 8 0M2.5 8h3M2.5 12h3M2.5 16h3"/>',
  hash: '<path d="M5 9h15M4 15h15M10.5 4l-3 16M16.5 4l-3 16"/>',
  micOff: '<path d="M9 9v3a3 3 0 0 0 4.5 2.6M15 11V6a3 3 0 0 0-5.7-1.3M5.5 11.5a6.5 6.5 0 0 0 10.5 5M18.5 11.5c0 .8-.1 1.5-.4 2.2M12 18v3.5M3.5 3.5l17 17"/>',
  history: '<path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.5M3.5 3.5v5h5M12 7.5V12l3 2"/>',
  face: '<path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3M9 9.5h.01M15 9.5h.01M8.5 14.5a4.5 4.5 0 0 0 7 0"/>',
  shield: '<path d="M12 2.5l8 3.5v6c0 5-3.5 8.5-8 9.5-4.5-1-8-4.5-8-9.5V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  school: '<path d="M12 7V3h4v2.5h-4"/><path d="M7 21V10l5-3 5 3v11"/><path d="M7 13H3v8h18v-8h-4"/><path d="M10.5 21v-4h3v4M12 12h.01"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12.5h18M12 11.5v2"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M9 15.5l2 2 4-4"/>',
  phone: '<path d="M21 16.5v3a2 2 0 0 1-2.2 2A18 18 0 0 1 2.5 5.2 2 2 0 0 1 4.5 3h3A1.5 1.5 0 0 1 9 4.3c.1 1 .35 1.9.65 2.8a1.5 1.5 0 0 1-.35 1.6L8 10a14 14 0 0 0 6 6l1.3-1.3a1.5 1.5 0 0 1 1.6-.35c.9.3 1.8.55 2.8.65a1.5 1.5 0 0 1 1.3 1.5z"/>',
  chat: '<path d="M21 11.5a8.5 8.5 0 0 1-12.5 7.5L3 21l2-5.5A8.5 8.5 0 1 1 21 11.5z"/><path d="M8.5 11.5h.01M12.5 11.5h.01M16.5 11.5h.01"/>',
  battery: '<rect x="2" y="7" width="17" height="10" rx="2"/><path d="M22 11v2M6 11v2"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20.5 20.5L16 16"/>',
  card: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6.5 15h3"/>',
  plane: '<path d="M21.5 2.5l-11 11M21.5 2.5l-7 19-4-8-8-4z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  bolt: '<path d="M13 2.5l-8.5 11H11l-1 8 8.5-11H12z"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/>',
  mail: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M3 7l9 6.5L21 7"/>',
  timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 1.5M9.5 2.5h5"/>',
  scales: '<path d="M12 3v18M8 21h8M5 6.5h14"/><path d="M5 6.5L2 14a3.2 3.2 0 0 0 6 0zM19 6.5L16 14a3.2 3.2 0 0 0 6 0z"/>',
  bulb: '<path d="M9.5 18.5h5M10 21.5h4"/><path d="M12 2.5a6.5 6.5 0 0 0-4 11.6c.8.7 1.5 1.5 1.5 2.9h5c0-1.4.7-2.2 1.5-2.9a6.5 6.5 0 0 0-4-11.6z"/>',
  lock: '<rect x="4.5" y="11" width="15" height="10" rx="2"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11M12 15v2"/>',
  refresh: '<path d="M20.5 11a8.5 8.5 0 0 0-15-4.5L3 9M3 4v5h5M3.5 13a8.5 8.5 0 0 0 15 4.5L21 15M21 20v-5h-5"/>',
  pin: '<path d="M12 21.5s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9.5" r="2.5"/>',
  ruler: '<path d="M4 3v17h17z"/><path d="M8 12.5V16h3.5z"/>',
  graduate: '<path d="M12 4L1.5 9.5 12 15l10.5-5.5z"/><path d="M6 12v5c0 1.5 3 3 6 3s6-1.5 6-3v-5M22.5 9.5V15"/>',
  heart: '<path d="M12 20.5S3 15 3 8.8a4.8 4.8 0 0 1 9-2.3 4.8 4.8 0 0 1 9 2.3c0 6.2-9 11.7-9 11.7z"/>',
};
const icon = (name, size = 22) => {
  if (!ICONS[name]) throw new Error("Unknown icon: " + name);
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
};

// "Three steps" block with animated illustrations (Tritally-style). Used via {{steps:home}} / {{steps:how}}
const STEP_COPY = {
  home: [
    ['Set up your backup', 'Download My Home Call, register your face and add a trusted contact. Your first contact is free.'],
    ['Borrow a smartphone', 'When you need it, visit myhomecall.com on a borrowed smartphone and tap <b>Identify me</b>. Enter your name and scan your face.'],
    ['Connect with someone you trust', 'Call your saved contact or send a message with your what3words location.'],
  ],
  uni: [
    ['Set it up together before they go', 'Download the app, register their face and add a trusted contact.'],
    ['Out in the world, any phone will do', 'They visit myhomecall.com on a borrowed phone and tap <b>Identify me</b>.'],
    ['Whoever they reach knows where they are', 'Every message carries their what3words location.'],
  ],
  how: [
    ['Set up your profile', 'Download My Home Call, register your face and add the trusted contacts you want to be able to reach.'],
    ['Identify yourself from any device', 'On a borrowed smartphone, visit myhomecall.com and tap <b>Identify me</b>. Enter your name and scan your face.'],
    ['Reach your contacts securely', 'Call or send a pre-written message to your trusted contact, with your what3words location.'],
  ],
};
const ico = d => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

// Face-scan dot grid for step 1: face-outline dots light up as the scan line passes
const faceDots = () => {
  let out = "";
  for (let j = 0; j < 10; j++) for (let i = 0; i < 9; i++) {
    const x = 4 + i * 7, y = 5 + j * 7;
    const e = ((x - 32) / 22) ** 2 + ((y - 37) / 29) ** 2;
    const face = Math.abs(e - 1) < 0.27 || (y === 33 && (x === 25 || x === 39)) || (y === 47 && x >= 25 && x <= 39);
    out += `<circle cx="${x}" cy="${y}" r="1.7"${face ? ` class="f" style="--d:${(0.25 + (y / 74) * 2).toFixed(2)}s"` : ""}/>`;
  }
  return out;
};
const dotFace = () => `<div class="dotface"><svg viewBox="0 0 64 74">${faceDots()}</svg><i class="scan"></i></div>`;

const STAGE_IMG = { uni: `<img src="${IMG}/uploads/2026/09/add-emergency.png" alt="My Home Call message screen and a parent's notification showing a what3words location">` };
const stepsBlock = key => {
  const c = STEP_COPY[key];
  const tick = ico('<path d="M5 12l5 5 9-10"/>');
  const phoneI = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1z"/></svg>';
  const routes = ['M62 60 C 112 60, 124 24, 170 24', 'M62 67 C 112 67, 124 72, 170 72', 'M62 74 C 126 74, 132 120, 170 120'];
  const people = [['M', 'Mum', 'y'], ['D', 'Dad', 't'], ['G', 'Gran', 'b']];
  const art = [
    `<div class="s3-art art-enrol" aria-hidden="true">
        <div class="ph"><div class="ph-scr"><div class="st st-face">${dotFace()}</div></div></div>
        <div class="al-list">
          <div class="al"><span class="al-av f">${icon('face')}</span><span class="al-txt"><b>Face registered</b><small>Ready on any phone</small></span><span class="al-ok">${tick}</span></div>
          <div class="al"><span class="al-av">M</span><span class="al-txt"><b>Mum</b><small>Trusted contact</small></span><span class="al-ok">${tick}</span></div>
        </div>
      </div>`,
    `<div class="s3-art art-handover" aria-hidden="true">
        <div class="hv"><div class="ph mine"><div class="ph-scr"><span class="batt"><i></i></span><small>0%</small></div></div><span class="hv-lab m">Your phone</span></div>
        <span class="hv-go">${ico('<path d="M5 12h14M13 6l6 6-6 6"/>')}</span>
        <div class="hv"><div class="ph friend"><div class="ph-scr">
          <div class="hv-id"><div class="hv-url">${icon('lock')}myhomecall.com</div><em>MY HOME CALL</em><strong>Who are you?</strong><div class="hv-name"><span>John Doe</span></div><div class="hv-btn">Identify me</div></div>
          <div class="st st-face">${dotFace()}<span class="matched">${tick}Matched</span></div>
        </div></div><span class="hv-lab">Any smartphone</span></div>
      </div>`,
    `<div class="s3-art art-reach" aria-hidden="true">
        <div class="reach">
          <svg class="route" viewBox="0 0 240 150">${routes.map(d => `<path d="${d}"/>`).join('')}</svg>
          <div class="ph xs"><div class="ph-scr"></div></div>
          ${routes.map((d, i) => `<span class="bubble b${i + 1}" style="offset-path:path('${d}')">${ico('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>')}</span>`).join('')}
          ${people.map(([l, n, col], i) => `<div class="rc w${i + 1}"><span class="av ${col}"><i class="ring"></i>${l}<i class="ok">${i === 0 ? phoneI : tick}</i></span><small>${n}</small></div>`).join('')}
          <div class="loc">${ico('<path d="M12 21s-7-6.5-7-12a7 7 0 0114 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>')}<span><b class="w3">///</b>filled.count.soap</span></div>
        </div>
      </div>`,
  ];
  return `<ol class="s3 vsteps" data-stagger>
    ${c.map(([h, p], i) => `<li class="s3-card${i === 0 ? " on" : ""}">
      <div class="s3-num"><span class="tile">${i + 1}<svg viewBox="0 0 62 62" aria-hidden="true"><rect x="2" y="2" width="58" height="58" rx="19" pathLength="100"/></svg></span></div>
      <h3>${h}</h3>
      <p>${p}</p>
      <span class="vbar" aria-hidden="true"><i></i></span>
    </li>`).join("\n    ")}
    ${STAGE_IMG[key] ? `<li class="s3-stage pic">${STAGE_IMG[key]}</li>` : `<li class="s3-stage" aria-hidden="true">
      ${art.map((a, i) => `<div class="s3-card ghost${i === 0 ? " on" : ""}">${a}</div>`).join("\n      ")}
    </li>`}
  </ol>`;
};

// Expand tiny shortcodes used inside page files
const expand = s => s
  .replace(/\{\{steps:(\w+)\}\}/g, (_, k) => stepsBlock(k))
  .replace(/\{\{icon:(\w+)(?::(\d+))?\}\}/g, (_, n, s) => icon(n, s))
  .replace(/\{\{IMG\}\}/g, IMG)
  .replace(/\{\{APP\}\}/g, APP)
  .replace(/\{\{IDME\}\}/g, IDME)
  .replace(/\{\{arrow\}\}/g, `<span class="chip">${arrow()}</span>`);

const dir = join(root, 'src', 'pages');
for (const f of readdirSync(dir).filter(f => f.endsWith('.html'))) {
  const raw = readFileSync(join(dir, f), 'utf8');
  const m = raw.match(/^<!--\s*(.+?)\s*-->/);
  const meta = { title: 'My Home Call', desc: '', nav: '' };
  if (m) m[1].split('|').forEach(p => { const [k, ...v] = p.split(':'); meta[k.trim()] = v.join(':').trim(); });
  const body = expand(m ? raw.slice(m[0].length) : raw);
  writeFileSync(join(root, f), page(meta, body, f));
  console.log('built', f);
}
