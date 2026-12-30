/* MBS World — small enhancements. The site works without this file;
   it only adds click-to-play, filters, the mobile menu and the form. */
{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* Mobile menu */
  const btn = $('#menuBtn'), nav = $('#nav');
  if (btn && nav) {
    btn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open);
    });
  }

  /* Click-to-play: the YouTube/TikTok player only loads when someone presses play */
  document.addEventListener('click', e => {
    const b = e.target.closest('button.vid[data-src]');
    if (!b) return;
    const f = document.createElement('iframe');
    f.src = b.dataset.src;
    f.title = b.getAttribute('aria-label') || 'Video player';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    b.replaceChildren(f);
    b.removeAttribute('data-src');
  });

  /* Topic filters on the Videos page */
  const chips = $('#chips');
  if (chips) {
    const cards = $$('#vgrid .card');
    const empty = $('#vempty');
    const apply = cat => {
      let n = 0;
      cards.forEach(c => { const show = cat === 'All' || c.dataset.cat === cat; c.hidden = !show; if (show) n++; });
      $$('.chip', chips).forEach(ch => ch.setAttribute('aria-pressed', ch.dataset.c === cat));
      if (empty) empty.hidden = n > 0;
    };
    chips.addEventListener('click', e => {
      const ch = e.target.closest('.chip'); if (!ch) return;
      e.preventDefault(); apply(ch.dataset.c);
      history.replaceState(null, '', ch.dataset.c === 'All' ? location.pathname : '#' + ch.dataset.slug);
    });
    const fromHash = $$('.chip', chips).find(ch => '#' + ch.dataset.slug === location.hash);
    if (fromHash) apply(fromHash.dataset.c);
  }

  /* Menu bar gets its frosted panel once the page is scrolled */
  const top = $('.top');
  const onScroll = () => top?.classList.toggle('stuck', scrollY > 24);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Featured banners */
  const hero = $('.hero2');
  if (hero) {
    const slides = $$('.hs', hero), dots = $$('.hd button', hero);
    let i = 0, timer;
    const show = n => {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => { s.classList.toggle('on', k === i); s.toggleAttribute('inert', k !== i); });
      dots.forEach((d, k) => d.setAttribute('aria-current', k === i));
    };
    const stop = () => clearInterval(timer);
    const auto = () => { stop(); if (slides.length > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setInterval(() => show(i + 1), 8000); };
    dots.forEach((d, k) => d.addEventListener('click', () => { show(k); auto(); }));
    $('.ha.p', hero)?.addEventListener('click', () => { show(i - 1); auto(); });
    $('.ha.n', hero)?.addEventListener('click', () => { show(i + 1); auto(); });
    hero.addEventListener('mouseenter', stop); hero.addEventListener('mouseleave', auto);
    hero.addEventListener('focusin', stop); hero.addEventListener('focusout', auto);
    let x0 = null;
    hero.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) { show(i + (dx < 0 ? 1 : -1)); auto(); } }, { passive: true });
    auto();
  }

  /* Sideways rails with arrow buttons */
  $$('.railwrap').forEach(w => {
    const rail = $('.rail', w);
    const go = d => rail.scrollBy({ left: d * rail.clientWidth * .8, behavior: 'smooth' });
    $('.rbtn.p', w)?.addEventListener('click', () => go(-1));
    $('.rbtn.n', w)?.addEventListener('click', () => go(1));
    rail.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); });
    const sync = () => {
      const p = $('.rbtn.p', w), n = $('.rbtn.n', w);
      if (p) p.hidden = rail.scrollLeft < 8;
      if (n) n.hidden = rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 8;
    };
    rail.addEventListener('scroll', sync, { passive: true }); addEventListener('resize', sync); sync();
  });

  /* Schedule: mark the programme on air now (Sri Lanka time) */
  const sched = $('.sched');
  if (sched) {
    const mark = () => {
      const t = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Colombo', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date());
      const items = $$('li', sched);
      let cur = null;
      items.forEach(li => { li.classList.remove('now'); if (li.dataset.t <= t) cur = li; });
      cur = cur || items[items.length - 1];
      if (cur) { cur.classList.add('now'); sched.scrollTop = Math.max(0, cur.offsetTop - sched.offsetTop - 10); }
    };
    mark(); setInterval(mark, 60000);
  }

  /* "Feature my business" form → WhatsApp or email (no server needed) */
  const form = $('#pitch');
  if (form) {
    const wa = form.dataset.wa, mail = form.dataset.email, phones = form.dataset.phones;
    const ok = $('#fOk');
    form.addEventListener('submit', e => {
      e.preventDefault();
      const v = id => ($('#' + id)?.value || '').trim();
      ok.hidden = false;
      if (!v('fName') || !v('fPhone') || !v('fBiz') || !v('fStory')) { ok.textContent = 'Please fill in every field.'; return; }
      const msg = `Feature request for MBS World\nName: ${v('fName')}\nPhone: ${v('fPhone')}\nBusiness: ${v('fBiz')}\nType: ${v('fType')}\nStory: ${v('fStory')}`;
      let url = '';
      if (wa) url = `https://wa.me/${wa}?text=${encodeURIComponent(msg)}`;
      else if (mail) url = `mailto:${mail}?subject=${encodeURIComponent('Feature my business')}&body=${encodeURIComponent(msg)}`;
      if (url) { window.open(url, '_blank', 'noopener'); ok.textContent = 'Your message is ready. Press send in WhatsApp or your email app to reach us.'; }
      else ok.textContent = phones ? `Thank you! Please call us on ${phones} to share your story.` : 'Please contact us through our social pages.';
    });
  }
}
