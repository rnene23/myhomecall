/* My Home Call – shared site behaviour */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- navigation ---------- */
  const nav = $('#nav');
  const burger = $('#burger'), mnav = $('#mnav');
  if (burger) burger.addEventListener('click', () => {
    const open = mnav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });
  $$('#mnav a').forEach(a => a.addEventListener('click', () => mnav.classList.remove('open')));

  // dropdowns: hover on desktop, click/keyboard everywhere
  $$('.menu > li.has-drop').forEach(li => {
    const btn = $('button', li);
    let t;
    const open = () => { clearTimeout(t); $$('.menu > li.open').forEach(o => o !== li && o.classList.remove('open')); li.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); };
    const close = () => { t = setTimeout(() => { li.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }, 140); };
    li.addEventListener('mouseenter', open);
    li.addEventListener('mouseleave', close);
    btn.addEventListener('click', () => li.classList.contains('open') ? (li.classList.remove('open'), btn.setAttribute('aria-expanded', 'false')) : open());
    li.addEventListener('focusout', e => { if (!li.contains(e.relatedTarget)) close(); });
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { $$('.menu > li.open').forEach(o => o.classList.remove('open')); mnav && mnav.classList.remove('open'); } });

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    el.classList.add('in');
    $$('.cbar .track i', el).forEach(i => i.style.width = i.dataset.w);
    if (el.matches('.cbar')) { const i = $('.track i', el); if (i) i.style.width = i.dataset.w; }
    io.unobserve(el);
  }), { threshold: .15, rootMargin: '0px 0px -60px 0px' });
  $$('.reveal, .steps3, .cbar').forEach(el => io.observe(el));

  // auto-stagger children of [data-stagger]
  $$('[data-stagger]').forEach(g => [...g.children].forEach((c, i) => { c.classList.add('reveal'); c.style.transitionDelay = (i * 0.09) + 's'; io.observe(c); }));

  /* ---------- scroll-fill headline ---------- */
  const fills = $$('.fill-text');
  const fillWords = fills.map(fill => {
    const walk = (node, g) => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(t => {
          if (!t.trim()) { frag.append(t); return; }
          const s = document.createElement('span'); s.className = 'w' + (g ? ' g' : ''); s.textContent = t; frag.append(s);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n, g || n.classList.contains('g'));
    });
    walk(fill, false);
    return $$('.w', fill);
  });

  const stage = $('#stage');
  const paras = $$('[data-parallax]');
  let ticking = false;
  const onScroll = () => {
    const vh = innerHeight;
    if (nav) nav.classList.toggle('scrolled', scrollY > 40);
    if (!reduce) {
      if (stage) {
        const r = stage.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (vh - r.top) / (vh * .75)));
        stage.style.transform = `rotateX(${18 - 18 * p}deg) scale(${.94 + .06 * p}) translateY(${30 - 30 * p}px)`;
        stage.style.opacity = .4 + .6 * p;
      }
      paras.forEach(el => {
        const pr = el.getBoundingClientRect();
        el.style.transform = `scale(1.15) translateY(${(pr.top + pr.height / 2 - vh / 2) * -0.06}px)`;
      });
    }
    fills.forEach((fill, k) => {
      const fr = fill.getBoundingClientRect(), words = fillWords[k];
      const fp = Math.min(1, Math.max(0, (vh * .85 - fr.top) / (fr.height + vh * .35)));
      const lit = Math.round(fp * words.length);
      words.forEach((w, i) => w.classList.toggle('lit', i < lit));
    });
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------- count-up numbers ---------- */
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, end = parseFloat(el.dataset.count), pre = el.dataset.pre || '', suf = el.dataset.suf || '', dec = (el.dataset.count.split('.')[1] || '').length;
    cio.unobserve(el);
    if (reduce) { el.textContent = pre + end.toFixed(dec) + suf; return; }
    const t0 = performance.now(), D = 1400;
    const tick = t => { const p = Math.min(1, (t - t0) / D), v = end * (1 - Math.pow(1 - p, 3)); el.textContent = pre + v.toFixed(dec) + suf; if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => cio.observe(el));

  /* ---------- contact forms (demo only) ---------- */
  /* ---------- enquiry forms: sent to the team's inbox by Web3Forms ---------- */
  $$('form[data-w3f]').forEach(f => {
    const b = $('button[type=submit]', f), label = b.firstChild, orig = label.textContent;
    const note = document.createElement('p'); note.className = 'form-note'; note.setAttribute('role', 'status'); f.append(note);
    f.addEventListener('submit', async e => {
      e.preventDefault();
      if (!f.reportValidity()) return;
      if (f.botcheck.checked) return;
      const d = new FormData(f);
      d.set('name', (d.get('first_name') + ' ' + d.get('last_name')).trim());
      d.set('subject', 'New enquiry from myhomecall.com: ' + (d.get('enquiry') || 'General enquiry') + ' (' + d.get('page') + ')');
      d.delete('botcheck');
      b.disabled = true; label.textContent = 'Sending\u2026 '; note.textContent = ''; note.className = 'form-note';
      try {
        const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { Accept: 'application/json' }, body: d });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || !j.success) throw new Error(j.message || r.status);
        f.reset(); label.textContent = 'Message sent ';
        note.textContent = "Thanks, your message has been sent. We'll be in touch soon."; note.classList.add('ok');
        setTimeout(() => { label.textContent = orig; b.disabled = false; }, 6000);
      } catch (err) {
        label.textContent = orig; b.disabled = false;
        note.innerHTML = 'Sorry, your message didn\u2019t send. Please try again, or call us on <a href="tel:03339998788">0333 999 8788</a>.';
        note.classList.add('err');
      }
    });
  });

  /* ---------- homepage hero: message bubbles drifting upward ---------- */
  const heroEl = $(".hero");
  if (heroEl) {
    /* odd positions (1st, 3rd, 5th...) are the ones phones show */
    const MSGS = [
      ["Come and pick me up"], ["Calling Uncle\u2026"], ["Stay where you are", "r"], ["dots"],
      ["<b>///</b> index.home.raft"], ["<b>///</b> filled.count.soap"], ["dots"], ["Calling Dad\u2026"],
      ["\u2713 Delivered", "r"], ["Message from Sam"], ["dots", "r"], ["On my way"],
      ["I lost my phone, but I\u2019m fine"], ["dots", "r"], ["I\u2019ll be there in a few minutes"], ["Calling Sister\u2026"],
      ["Where are you?"], ["Calling Brother\u2026"], ["Calling Friends\u2026"],
      ["I\u2019m safe, flat battery", "r"], ["Calling Mum\u2026"],
    ];
    const RISE = 34; /* one shared speed, evenly staggered, so bubbles never overlap */
    const box = document.createElement("div");
    box.className = "hbubs"; box.setAttribute("aria-hidden", "true");
    MSGS.forEach(([txt, side], i) => {
      const b = document.createElement("span");
      b.className = "hbub" + (side ? " " + side : "") + (txt === "dots" ? " typing" : "");
      b.innerHTML = txt === "dots" ? "<i></i><i></i><i></i>" : txt;
      b.style.setProperty("--x", 3 + ((i * 37) % 86));
      b.style.animationDuration = RISE + "s";
      b.style.animationDelay = (-i * RISE / MSGS.length).toFixed(2) + "s";
      if (reduce) b.style.bottom = (18 + ((i * 53) % 62)) + "%";
      box.appendChild(b);
    });
    heroEl.prepend(box);
  }

  /* ---------- three steps relay: cards play one after another ---------- */
  $$('.s3').forEach(list => {
    const cards = [...list.querySelectorAll(':scope > .s3-card')], D = 5000;
    const ghosts = [...list.querySelectorAll('.s3-stage > .s3-card')];
    const show = k => [cards, ghosts].forEach(set => set.forEach((c, j) => c.classList.toggle('on', j === k)));
    cards.forEach((c, k) => new MutationObserver(() => {
      const g = ghosts[k];
      if (g) ['play', 'done'].forEach(x => g.classList.toggle(x, c.classList.contains(x)));
      if (c.classList.contains('play')) show(k);
    }).observe(c, { attributes: true, attributeFilter: ['class'] }));
    if (reduce) { cards.concat(ghosts).forEach(c => c.classList.add('done')); cards.forEach((c, k) => c.addEventListener('mouseenter', () => show(k))); return; }
    list.classList.add('relay');
    let cur = 0, timer, running = false;
    const play = k => {
      clearTimeout(timer);
      cards.forEach((c, j) => { c.classList.remove('play'); c.classList.toggle('done', j < k); });
      void list.offsetWidth; // restart CSS animations
      cur = k;
      cards[k].classList.add('play');
      timer = setTimeout(() => {
        cards[k].classList.remove('play');
        cards[k].classList.add('done');
        timer = setTimeout(() => play((k + 1) % cards.length), k === cards.length - 1 ? 1400 : 250);
      }, D);
    };
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !running) { running = true; play(cur); }
      else if (!e.isIntersecting && running) { running = false; clearTimeout(timer); }
    }, { threshold: .35 }).observe(list);
    cards.forEach((c, k) => c.addEventListener('mouseenter', () => {
      if (running && !(k === cur && c.classList.contains('play'))) play(k);
    }));
  });

  /* ---------- homepage phone demo: five-screen identify flow ---------- */
  const demo = $("#demoSteps"), ph = $(".phone.pd");
  if (demo && ph) {
    const ps = $$(".ps", ph), lis = $$("li", demo), bar = $("#demoBar"), typed = $("#typed");
    const NAME = "Alex Taylor", DUR = [4200, 3600, 2600, 4800, 3600, 3800, 3600], STEP = [0, 1, 2, 2, 2, 3, 3], TOT = DUR.reduce((x, y) => x + y);
    const q = sel => ph.querySelector(sel);
    const tap = el => { el.classList.remove("tapped"); void el.offsetWidth; el.classList.add("tapped"); };
    let cur = 0, start = 0, timers = [];
    const at = (ms, fn) => timers.push(setTimeout(fn, ms));
    const show = i => {
      timers.forEach(clearTimeout); timers = [];
      cur = i; start = performance.now();
      const scr = ps[i];
      scr.classList.remove("done");
      scr.querySelectorAll(".tapped,.sel,.tick,.up").forEach(e => e.classList.remove("tapped", "sel", "tick", "up"));
      ps.forEach((s, k) => { s.classList.toggle("on", k === i); s.classList.toggle("out", k === (i + ps.length - 1) % ps.length); });
      lis.forEach((l, k) => l.classList.toggle("on", k === STEP[i]));
      if (i === 0) {
        typed.textContent = "";
        NAME.split("").forEach((_, c) => at(500 + c * 130, () => { typed.textContent = NAME.slice(0, c + 1); }));
        at(3300, () => tap(q("[data-t=next]")));
      }
      if (i === 1) at(2500, () => scr.classList.add("done"));
      if (i === 2) at(1700, () => tap(q("[data-t=msg]")));
      if (i === 3) {
        at(80, () => q(".sheet").classList.add("up"));
        at(1300, () => { const j = q("[data-t=johnny]"); tap(j); j.classList.add("sel"); });
        at(2400, () => { const o = q("[data-t=opt]"); tap(o); o.classList.add("tick"); });
        at(3800, () => tap(q("[data-t=send]")));
      }
      if (i === 4) at(2500, () => tap(q("[data-t=call]")));
      if (i === 5) {
        at(80, () => scr.querySelector(".sheet").classList.add("up"));
        at(1200, () => { const j = scr.querySelector("[data-c=Johnny]"); tap(j); j.classList.add("sel"); });
        at(2600, () => tap(scr.querySelector("[data-t=callj]")));
      }
      at(DUR[i], () => show((i + 1) % ps.length));
    };
    if (reduce) { typed.textContent = NAME; bar.style.height = "20%"; }
    else {
      show(0);
      /* ring around the active step number, filling while that step plays */
      const SD = lis.map((_, k) => DUR.reduce((s, d, i) => s + (STEP[i] === k ? d : 0), 0));
      const rings = lis.map(l => {
        l.querySelector(".n").insertAdjacentHTML("beforeend", '<svg class="nring" viewBox="0 0 38 38" aria-hidden="true"><circle class="tr" cx="19" cy="19" r="17"/><circle class="pg" cx="19" cy="19" r="17" pathLength="100"/></svg>');
        return l.querySelector(".nring .pg");
      });
      const loop = now => {
        const done = DUR.slice(0, cur).reduce((x, y) => x + y, 0);
        const t = done + Math.min(DUR[cur], now - start);
        bar.style.height = (t / TOT * 100) + "%";
        let acc = 0;
        rings.forEach((r, k) => { const f = Math.max(0, Math.min(1, (t - acc) / SD[k])); acc += SD[k]; r.style.strokeDashoffset = STEP[cur] === k ? 100 - f * 100 : 100; });
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }
  }
})();

/* ---------- who it's for: photo and words change together ---------- */
(() => {
  const box = document.querySelector('.wf');
  if (!box) return;
  const lays = [...box.querySelectorAll('.wf-lay')], tabs = [...box.querySelectorAll('.wf-tabs button')];
  const pics = box.querySelector('.wf-pics'), [prev, next] = box.querySelectorAll('.wf-nav button'), n = tabs.length;
  let at = 0, x0 = null;
  const show = k => {
    at = (k + n) % n;
    lays.forEach(l => [...l.children].forEach((c, i) => {
      c.classList.toggle('on', i === at);
      c.setAttribute('aria-hidden', i === at ? 'false' : 'true');
    }));
    tabs.forEach((t, i) => { t.classList.toggle('on', i === at); t.setAttribute('aria-pressed', i === at); });
  };
  /* once someone chooses a slide, it stops moving by itself */
  const pick = k => { box.classList.remove('wf-auto'); show(k); };
  tabs.forEach((t, i) => t.addEventListener('click', () => pick(i)));
  prev.addEventListener('click', () => pick(at - 1));
  next.addEventListener('click', () => pick(at + 1));
  pics.addEventListener('pointerdown', e => { x0 = e.clientX; });
  addEventListener('pointerup', e => {
    if (x0 === null) return;
    const dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) pick(at + (dx < 0 ? 1 : -1));
  });
  addEventListener('pointercancel', () => { x0 = null; });
  box.addEventListener('animationend', e => { if (e.animationName === 'wfbar') show(at + 1); });
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches && 'IntersectionObserver' in window) {
    box.classList.add('wf-auto', 'wf-off');
    new IntersectionObserver(es => es.forEach(e => box.classList.toggle('wf-off', !e.isIntersecting)), { threshold: .3 }).observe(box);
  }
  show(0);
})();

/* Always a Way Home: numbered steps fill one after another, like the homepage steps */
(() => {
  const list = document.querySelector('.ins');
  if (!list) return;
  const steps = [...list.children], D = 5000;
  if (matchMedia('(prefers-reduced-motion:reduce)').matches || !('IntersectionObserver' in window)) { steps.forEach(s => s.classList.add('done')); return; }
  let cur = 0, timer, running = false;
  const play = k => {
    clearTimeout(timer);
    steps.forEach((s, i) => { s.classList.remove('play'); s.classList.toggle('done', i < k); s.classList.toggle('on', i === k); });
    void list.offsetWidth; // restart the fill
    cur = k;
    steps[k].classList.add('play');
    timer = setTimeout(() => {
      steps[k].classList.replace('play', 'done');
      timer = setTimeout(() => play((k + 1) % steps.length), k === steps.length - 1 ? 1400 : 250);
    }, D);
  };
  list.classList.add('relay');
  steps[0].classList.add('on');
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !running) { running = true; play(cur); }
    else if (!e.isIntersecting && running) { running = false; clearTimeout(timer); }
  }, { threshold: .25 }).observe(list);
  steps.forEach((s, k) => s.addEventListener('mouseenter', () => { if (running && !(k === cur && s.classList.contains('play'))) play(k); }));
})();

/* ---------- chat assistant (set answers from the FAQs, no AI service yet) ---------- */
(() => {
  const logo = "https://myhomecall.com/wp-content/themes/myhomecall/images/myhomecall-logo-mobile.png";
  const ava = `<span class="cb-ava"><img src="${logo}" alt=""><i class="cb-dot"></i></span>`;
  const KB = [
    [/free|cost|price|pay|plan|£|cheap/i, 'Every child in the UK gets a free account with one trusted contact. Paid plans start at £5.95 a year if you want more contacts. <a href="plans-family-packs.html">See plans &amp; pricing</a>.'],
    [/how.*work|what is|explain|about/i, 'Your child borrows any smartphone (or uses a school kiosk), goes to myhomecall.com, enters their name and a quick face scan confirms it\'s them. They can then call or message their trusted contact, with their what3words location. <a href="how-it-works.html">How it works</a>'],
    [/face|scan|photo|data|privacy|safe|gdpr|stor/i, 'The facial image is never stored. It\'s turned into an encrypted code and the original is deleted. No message history is saved. We\'re compliant with UK GDPR.'],
    [/phone|app|download|need/i, 'No. Your child doesn\'t need their own phone or the app. Only the parent downloads My Home Call to set up the account.'],
    [/school|kiosk|locker/i, 'In phone free schools, pupils use a My Home Call kiosk to message home. <a href="phone-free-school-solution.html">See the school solution</a>.'],
    [/contact|person|human|call|number|talk|help/i, 'You can reach the team on <a href="tel:03339998788">0333 999 8788</a>, on WhatsApp, or through the <a href="contact.html">contact form</a>.'],
    [/\b(hi|hello|hey)\b/i, 'Hi! Ask me anything about My Home Call.']
  ];
  const CHIPS = ["Is it really free?", "How does it work?", "Does my child need a phone?", "Talk to a person"];
  const root = document.createElement("div");
  root.innerHTML = `
    <button class="cb-launch" type="button" aria-label="Open chat" aria-expanded="false">${ava}<span class="l">Ask us anything</span></button>
    <section class="cb-panel" role="dialog" aria-label="My Home Call assistant">
      <div class="cb-head">${ava}<span><b>My Home Call assistant</b><small><i></i>Usually replies instantly</small></span><button class="cb-x" type="button" aria-label="Close chat"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
      <div class="cb-log" aria-live="polite"></div>
      <div class="cb-chips">${CHIPS.map(c => `<button type="button">${c}</button>`).join("")}</div>
      <form class="cb-form"><input type="text" placeholder="Type your question…" aria-label="Your question"><button type="submit" aria-label="Send"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form>
      <div class="cb-foot">Automated assistant · for anything urgent, call us</div>
    </section>`;
  document.body.append(root);
  const $c = s => root.querySelector(s), log = $c(".cb-log"), launch = $c(".cb-launch"), input = $c(".cb-form input");
  const add = (t, who) => { const m = document.createElement("div"); m.className = "cb-m " + who; m.innerHTML = t; log.append(m); log.scrollTop = log.scrollHeight; return m; };
  const reply = q => {
    add(q.replace(/[<&]/g, c => c === "<" ? "&lt;" : "&amp;"), "me"); $c(".cb-chips").style.display = "none";
    const t = add('<span class="cb-typing"><i></i><i></i><i></i></span>', "bot"); t.style.padding = "0";
    const hit = KB.find(([re]) => re.test(q));
    setTimeout(() => { t.style.padding = ""; t.innerHTML = hit ? hit[1] : 'Good question. I\'m not sure about that one yet. The team can help on <a href="tel:03339998788">0333 999 8788</a> or via the <a href="contact.html">contact form</a>.'; log.scrollTop = log.scrollHeight; }, 900);
  };
  let started = false;
  const open = v => {
    document.body.classList.toggle("cb-open", v); launch.setAttribute("aria-expanded", v);
    if (v && !started) { started = true; add("Hi! I'm the My Home Call assistant. Ask me about plans, how it works or keeping your child connected.", "bot"); }
    if (v) setTimeout(() => input.focus({ preventScroll: true }), 300); else launch.focus({ preventScroll: true });
  };
  launch.onclick = () => open(true);
  $c(".cb-x").onclick = () => open(false);
  $c(".cb-chips").onclick = e => { const b = e.target.closest("button"); if (b) reply(b.textContent); };
  $c(".cb-form").onsubmit = e => { e.preventDefault(); if (input.value.trim()) { reply(input.value.trim()); input.value = ""; } };
  addEventListener("keydown", e => { if (e.key === "Escape" && document.body.classList.contains("cb-open")) open(false); });
})();
