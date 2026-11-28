/* Edit everything personal here. */
const CONFIG = {
  name: 'Arpan Sharma', first: 'Arpan', last: 'Sharma',
  email: 'arpansharmadev@outlook.com',
  location: 'Dehradun, India',
  position: 'AI/ML developer who measures the result.',
  intro: 'I fine-tune language models, build retrieval systems and write the Python backends under them.',
  statement: 'A demo that works once proves very little.',
  bio: [
    'I like the held-out set, the p95 and the number that has to move.',
    'I am a computer science student at Graphic Era Hill University, specialising in AI and machine learning. I graduate in 2027 and I am open to relocating.'
  ],
  // outcome text comes from the resume. {{TODO: confirm your role on each project}}
  projects: [
    { title: 'TuningSea', url: 'https://github.com/Arpansharma7/TuningSea', image: 'assets/tuningsea.svg', role: 'Engineering',
      stack: 'PyTorch, PEFT, LoRA/QLoRA',
      outcome: 'A local-first fine-tuning studio. Mistral-7B pass rate went from 42% to 71% on 250 held-out examples.' },
    { title: 'Hybrid RAG', url: 'https://github.com/Arpansharma7/Rag_system', image: 'assets/rag.svg', role: 'Engineering',
      stack: 'Python, ChromaDB, cross-encoder reranking, Llama 3.3 70B',
      outcome: '90% recall@5 over 150 PDFs. Manually assessed hallucination rate fell from 28% to 6%.' },
    { title: 'AI Browser Agent', url: 'https://github.com/Arpansharma7/ai-browser-agent/', image: 'assets/agent.svg', role: 'Architecture',
      stack: 'asyncio, browser-use, httpx, Chrome DevTools Protocol',
      outcome: 'An async agent runtime for browser tasks, targeting 94%+ verified completion across 1,000 workflows.' }
  ],
  stack: {
    'Languages and data': ['Python','SQL','Java','Pandas','NumPy'],
    'Models': ['PyTorch','TensorFlow','Transformers','PEFT','scikit-learn'],
    'Retrieval': ['ChromaDB','Sentence Transformers','Reranking'],
    'Backend and tools': ['FastAPI','Django','MySQL','Supabase','Docker','AWS','Git']
  },
  repos: [
    ['TuningSea','https://github.com/Arpansharma7/TuningSea','No-code LLM fine-tuning'],
    ['Rag_system','https://github.com/Arpansharma7/Rag_system','Source-grounded document QA'],
    ['ai-browser-agent','https://github.com/Arpansharma7/ai-browser-agent/','Async browser automation']
  ],
  links: [
    ['GitHub','https://github.com/Arpansharma7'],
    ['LinkedIn','https://www.linkedin.com/in/arpan-sharma-aiml']
    // {{TODO: add ['X','https://x.com/yourhandle'] if you want it}}
  ]
};

(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const root = document.documentElement;

  /* render */
  $$('[data-bind]').forEach(e => e.textContent = CONFIG[e.dataset.bind]);
  $$('[data-href="email"]').forEach(e => e.href = 'mailto:' + CONFIG.email);
  $('.index').innerHTML = CONFIG.projects.map((p, i) => `
    <li class="row" data-image="${p.image}">
      <span class="num">0${i + 1}</span>
      <div><h3>${p.url ? `<a href="${p.url}">${p.title}</a>` : p.title}</h3>
        <p class="meta">${p.role}<br>${p.stack}</p></div>
      <div class="what"><p class="outcome">${p.outcome.replace(/(\d+)%/g, '<b class="n" data-to="$1">$1</b>%')}</p>
        ${p.url ? `<a class="go u" href="${p.url}" aria-label="Read the source of ${p.title}">Read the source</a>` : ''}
        <img class="thumb" src="${p.image}" alt="Diagram of the ${p.title} pipeline" width="640" height="440" loading="lazy"></div>
    </li>`).join('');
  $('.bio').innerHTML = CONFIG.bio.map(t => `<p>${t}</p>`).join('');
  $('.stack').innerHTML = Object.entries(CONFIG.stack).map(([k, v]) =>
    `<div><dt>${k}</dt><dd>${v.map(x => `<span><i>${x}</i></span>`).join(' ')}</dd></div>`).join('');
  $('.repos').innerHTML = CONFIG.repos.map(([n, u, d]) => `<li><a class="u" href="${u}">${n}</a><span>${d}</span></li>`).join('');
  $('.links').innerHTML = CONFIG.links.map(([n, u]) => `<li><a class="u" href="${u}">${n}</a></li>`).join('');

  /* copy the email without opening a mail app */
  const copy = document.createElement('button');
  copy.type = 'button'; copy.className = 'copy'; copy.textContent = 'Copy email';
  copy.setAttribute('aria-live', 'polite');
  $('.mail').after(copy);
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(CONFIG.email); copy.textContent = 'Copied'; }
    catch { copy.textContent = 'Could not copy'; }
    setTimeout(() => copy.textContent = 'Copy email', 2000);
  });

  window.__booted = true;
  if (!window.gsap || !window.ScrollTrigger) { root.classList.remove('js'); return; }
  gsap.registerPlugin(ScrollTrigger);

  /* one ticker drives Lenis and the hero */
  let lenis;
  if (!reduced && window.Lenis) {
    lenis = new Lenis({ lerp: .09, anchors: false });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href'), t = $(id);
      if (!t) return;
      e.preventDefault(); lenis.scrollTo(id === '#top' ? 0 : t);
      t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); history.pushState(null, '', id);
    }));
  }
  if (reduced) { root.classList.remove('js'); return; }

  /* masked word reveal that keeps links and reading order intact */
  const split = el => {
    el.setAttribute('aria-label', el.textContent);
    el.innerHTML = el.textContent.split(' ').map(w => `<span class="w" aria-hidden="true"><span>${w}</span></span>`).join(' ');
    return $$('.w>span', el);
  };

  /* preloader -> hero */
  const loader = $('.loader'), count = $('.loader-count'), n = { v: 0 };
  lenis && lenis.stop();
  const heroReady = Promise.race([
    (window.initHero ? initHero($('.hero'), CONFIG.first) : Promise.reject()).catch(() => null),
    new Promise(r => setTimeout(r, 3000, null))
  ]);
  gsap.set('.position, .intro', { opacity: 0, y: 30 });
  gsap.from('.loader-name', { yPercent: 110, duration: .9, ease: 'expo.out' });
  const counting = gsap.to(n, { v: 90, duration: 1.2, ease: 'power2.inOut', onUpdate: () => count.textContent = Math.round(n.v) + '%' });
  Promise.all([heroReady, new Promise(r => counting.eventCallback('onComplete', r))]).then(([hero]) => {
    gsap.timeline()
      .to(n, { v: 100, duration: .25, onUpdate: () => count.textContent = Math.round(n.v) + '%' })
      .to('.loader-name', { yPercent: -110, duration: .5, ease: 'power3.in' })
      .to(loader, { clipPath: 'inset(0 0 100% 0)', duration: .9, ease: 'expo.inOut' })
      .add(() => hero && hero.enter(), '-=.65')
      .to('.position, .intro', { opacity: 1, y: 0, duration: 1, stagger: .12, ease: 'power3.out' }, '-=.4')
      .add(() => { loader.remove(); lenis && lenis.start(); ScrollTrigger.refresh(); });
  });

  /* scroll */
  gsap.to('.position, .intro', { yPercent: -60, ease: 'none', immediateRender: false, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  $$('.split').forEach(el => gsap.from(split(el), { yPercent: 115, duration: 1.1, ease: 'expo.out', stagger: .05, scrollTrigger: { trigger: el, start: 'top 88%' } }));
  /* horizontal moment: the statement travels sideways while pinned, leaning with scroll speed */
  const line = $('#h-about');
  $('.statement').classList.add('run');
  /* one line: it starts at the right edge and travels left until it has fully passed */
  const travel = () => innerWidth + line.scrollWidth;
  const lean = gsap.quickTo(line, 'skewX', { duration: .5, ease: 'power3' });
  gsap.fromTo(line, { x: () => innerWidth }, { x: () => -line.scrollWidth, ease: 'none',
    scrollTrigger: { trigger: '.statement', start: 'top top', end: () => '+=' + travel() * .42, scrub: .5, pin: true, invalidateOnRefresh: true,
      onUpdate: s => {
        lean(gsap.utils.clamp(-12, 12, s.getVelocity() / -220));
      } } });
  ScrollTrigger.addEventListener('scrollEnd', () => lean(0));
  $$('.row').forEach(r => gsap.from(r.children, { y: 40, opacity: 0, duration: 1, ease: 'power3.out', stagger: .08, scrollTrigger: { trigger: r, start: 'top 90%' } }));
  /* header steps aside on the way down so it never sits on content */
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => $('.bar').classList.toggle('away', s.direction > 0 && s.scroll() > 120) });
  /* keep the nav and cursor ink-coloured while the red contact section is under them */
  ScrollTrigger.create({ trigger: '.contact', start: 'top 80px', end: 'bottom 80px',
    onToggle: s => root.classList.toggle('over-red', s.isActive) });

  /* contact heading: letters rise in, then dodge the pointer */
  const head = $('#h-contact');
  head.setAttribute('aria-label', head.textContent);
  head.innerHTML = head.textContent.split(' ').map(w => `<span class="w" aria-hidden="true">${[...w].map(c => `<span><b>${c}</b></span>`).join('')}</span>`).join(' ');
  gsap.from($$('span>span', head), { yPercent: 120, duration: 1, ease: 'expo.out', stagger: .02, scrollTrigger: { trigger: head, start: 'top 85%' } });
  if (fine) {
    const letters = $$('b', head).map(b => ({ b, y: gsap.quickTo(b, 'y', { duration: .5 }), r: gsap.quickTo(b, 'rotation', { duration: .5 }) }));
    const rest = () => letters.forEach(l => { l.y(0); l.r(0); });
    head.addEventListener('pointermove', e => letters.forEach(l => {
      const r = l.b.parentNode.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2;
      const f = Math.max(0, 1 - Math.hypot(dx, dy) / 180);
      l.y(-f * 36); l.r(dx > 0 ? -f * 14 : f * 14);
    }));
    head.addEventListener('pointerleave', rest);
  }
  /* bio: words light up as you read down */
  const bio = $('.bio p');
  bio.innerHTML = bio.textContent.split(' ').map(w => `<span class="lw">${w}</span>`).join(' ');
  gsap.fromTo($$('.lw', bio), { opacity: .15 }, { opacity: 1, stagger: .1, ease: 'none',
    scrollTrigger: { trigger: bio, start: 'top 85%', end: 'bottom 50%', scrub: true } });

  /* stack and repos: the rule draws across, then the items rise */
  $$('.stack>div').forEach(d => {
    gsap.timeline({ scrollTrigger: { trigger: d, start: 'top 88%' } })
      .fromTo(d, { '--line': 0 }, { '--line': 1, duration: 1, ease: 'expo.inOut' })
      .from($$('i', d), { y: 50, rotation: 8, opacity: 0, duration: .8, ease: 'back.out(1.7)', stagger: .07 }, .3);
  });
  gsap.from('.repos li', { x: -60, opacity: 0, duration: .9, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: '.repos', start: 'top 85%' } });

  /* work: the measured percentages count up */
  $$('.outcome .n').forEach(b => {
    const v = { n: 0 };
    b.textContent = 0;
    gsap.to(v, { n: +b.dataset.to, duration: 1.6, ease: 'power2.out', onUpdate: () => b.textContent = Math.round(v.n),
      scrollTrigger: { trigger: b, start: 'top 85%' } });
  });

  ScrollTrigger.sort(); ScrollTrigger.refresh();

  if (!fine) return;

  /* cursor, magnetism, preview */
  addEventListener('pointermove', () => root.classList.add('has-cursor'), { once: true });
  const q = (el, p, d) => gsap.quickTo(el, p, { duration: d, ease: 'power3' });
  const dot = $('.cursor-dot'), ring = $('.cursor-ring'), peek = $('.peek'), tilt = $('.peek-tilt'), img = $('img', peek);
  const dx = q(dot,'x',.08), dy = q(dot,'y',.08), rx = q(ring,'x',.45), ry = q(ring,'y',.45);
  const px = q(peek,'x',.7), py = q(peek,'y',.7), tx = q(tilt,'rotationY',.6), ty = q(tilt,'rotationX',.6);
  let lastX = 0;
  addEventListener('pointermove', e => {
    const { clientX: x, clientY: y } = e;
    dx(x); dy(y); rx(x); ry(y);
    const w = peek.offsetWidth, h = w * 440 / 640;
    px(Math.min(x + 28, innerWidth - w - 16)); py(Math.min(Math.max(y - h / 2, 16), innerHeight - h - 16));
    tx(gsap.utils.clamp(-14, 14, (x - lastX) * .8)); ty((y / innerHeight - .5) * -14); lastX = x;
    ring.classList.toggle('on', !!e.target.closest('a, button'));
  }, { passive: true });
  const show = r => {
    if (img.getAttribute('src') !== r.dataset.image) { img.src = r.dataset.image; peek.classList.remove('wipe'); void peek.offsetWidth; peek.classList.add('wipe'); }
    gsap.to(peek, { opacity: 1, duration: .3 });
  };
  const hide = () => gsap.to(peek, { opacity: 0, duration: .3 });
  $$('.row').forEach(r => {
    r.addEventListener('pointerenter', () => show(r));
    r.addEventListener('pointerleave', hide);
    r.addEventListener('focusin', () => { const b = r.getBoundingClientRect(); gsap.set(peek, { x: innerWidth * .6, y: Math.max(16, b.top - 40) }); show(r); });
    r.addEventListener('focusout', hide);
  });
  addEventListener('scroll', () => { const r = $('.row:hover'); r ? show(r) : hide(); ring.classList.toggle('on', !!$('a:hover, button:hover')); }, { passive: true });
  $$('.magnetic').forEach(b => {
    const x = q(b,'x',.5), y = q(b,'y',.5);
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .25); y((e.clientY - r.top - r.height / 2) * .4); });
    b.addEventListener('pointerleave', () => { x(0); y(0); });
  });
})();
