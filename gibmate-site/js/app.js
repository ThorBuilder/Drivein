{
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const trade = id => TRADES.find(t => t.id === id);
  const src = n => `img/${n}.${n.startsWith('art-') ? 'svg' : 'webp'}`;
  const img = (n, extra = '') => `<img src="${src(n)}" alt="${esc(PHOTO_ALT[n] || '')}" ${extra}>`;
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem('gibmate-' + k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem('gibmate-' + k, JSON.stringify(v)); } catch { /* private browsing */ } }
  };
  // The picture that stands for a trade, wherever one appears inside a sentence.
  const DEFAULT = { painting: 'painter', plumbing: 'wrench', 'wall-repairs': 'roller', cleaning: 'sofa' };
  const face = id => DEFAULT[id] || 'art-' + id;
  const swap = (el, name, alt) => { const to = src(name); if (el.getAttribute('src') === to) return; el.src = to; if (alt !== undefined) el.alt = alt; el.parentElement.classList.toggle('art', name.startsWith('art-')); };
  let saved = store.get('saved', []).filter(id => LISTINGS.some(l => l.id === id));

  let toastTimer;
  const toast = msg => { $('toast').textContent = msg; $('toast').classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('on'), 2600); };
  const copy = async (text, field) => {
    try { await navigator.clipboard.writeText(text); toast('Copied'); }
    catch { if (field) { field.focus(); field.select(); } toast('Copying is blocked here. Select the text and copy it.'); }
  };

  // ---------- search ----------
  // Scores each trade on how many of the typed words it recognises.
  const norm = s => s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9& ]/g, ' ').trim();
  const STOP = new Set('a an the my in on of to and is it i need want get for with some please someone who can'.split(' '));
  const findTrade = q => {
    const exact = PROBLEMS.find(p => norm(p[0]) === norm(q));
    if (exact) return exact[1];
    const words = norm(q).split(/\s+/).filter(w => w.length > 1 && !STOP.has(w));
    let best = null, top = 0;
    for (const t of TRADES) {
      const bag = t.words.split(' ');
      const score = words.reduce((n, w) => n + (bag.includes(w) ? 2 : w.length > 3 && bag.some(b => b.length > 3 && (b.startsWith(w) || w.startsWith(b))) ? 1 : 0), 0);
      if (score > top) { top = score; best = t.id; }
    }
    return best;
  };
  const suggest = q => {
    const n = norm(q);
    if (!n) return PROBLEMS.slice(0, 4).map(([text, t]) => ({ text, note: trade(t).name, go: 'find-' + t }));
    const out = LISTINGS.filter(l => norm(l.name).includes(n)).map(l => ({ text: l.name, note: 'Listing', go: l.id }));
    TRADES.filter(t => norm(t.name).startsWith(n) || t.who.startsWith(n)).forEach(t => out.push({ text: t.name, note: 'Trade', go: 'find-' + t.id }));
    PROBLEMS.filter(p => norm(p[0]).split(' ').some(w => w.startsWith(n)) || norm(p[0]).includes(n)).forEach(([text, t]) => out.push({ text, note: trade(t).name, go: 'find-' + t }));
    const guess = !out.length && findTrade(q);
    if (guess) out.push({ text: trade(guess).name, note: 'Best match', go: 'find-' + guess });
    return out.slice(0, 5);
  };
  // The headline picture follows what you type.
  $('q').addEventListener('input', () => { const t = findTrade($('q').value); swap($('hero-pic'), t ? face(t) : 'hand', t ? '' : 'A hand gripping a wrench'); });
  let missed = '';
  document.querySelectorAll('.search').forEach(form => {
    const input = form.querySelector('input'), list = form.querySelector('ul');
    let items = [], at = -1;
    const close = () => { list.hidden = true; at = -1; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); };
    const draw = () => {
      list.innerHTML = items.map((s, i) => `<li role="option" id="${list.id}-${i}" aria-selected="${i === at}">${esc(s.text)}<span>${esc(s.note)}</span></li>`).join('');
      list.hidden = !items.length;
      input.setAttribute('aria-expanded', String(!!items.length));
      if (at >= 0) input.setAttribute('aria-activedescendant', `${list.id}-${at}`); else input.removeAttribute('aria-activedescendant');
    };
    const go = hash => { close(); input.value = ''; input.blur(); location.hash = hash; };
    const open = () => { items = suggest(input.value); at = -1; draw(); };
    input.addEventListener('input', open);
    input.addEventListener('focus', open);
    input.addEventListener('blur', () => setTimeout(close, 120));
    input.addEventListener('keydown', e => {
      if (e.key === 'Escape') close();
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && items.length) {
        e.preventDefault(); at = (at + (e.key === 'ArrowDown' ? 1 : -1) + items.length + (at < 0 && e.key === 'ArrowUp' ? 1 : 0)) % items.length; draw();
      }
    });
    list.addEventListener('mousedown', e => { const li = e.target.closest('li'); if (li) { e.preventDefault(); go(items[[...list.children].indexOf(li)].go); } });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const q = input.value.trim();
      if (at >= 0) return go(items[at].go);
      if (!q) return go('find');
      const hit = LISTINGS.find(l => norm(l.name) === norm(q)), t = findTrade(q);
      if (hit) return go(hit.id);
      if (t) return go('find-' + t);
      if (items.length) return go(items[0].go);
      missed = q; close(); input.value = '';
      if (location.hash === '#find') { state.trade = ''; results(); } else location.hash = 'find';
    });
  });

  // ---------- cards ----------
  const RANK = { premium: 0, pro: 1, basic: 2 }, FREE = ['This week', 'Next week', 'This month'];
  const sponsored = l => l.plan !== 'basic';
  const saveBtn = l => `<button class="save" type="button" data-save="${l.id}" aria-pressed="${saved.includes(l.id)}" aria-label="${saved.includes(l.id) ? 'Remove' : 'Save'} ${esc(l.name)}">${saved.includes(l.id) ? 'Saved' : 'Save'}</button>`;
  const card = l => `<article class="card"><div class="shot">${img(l.img, 'loading="lazy"')}</div>${sponsored(l) ? '<span class="tag">Sponsored</span>' : ''}
    <h3><a href="#${l.id}">${esc(l.name)}</a></h3><p>${esc(l.line)}</p><p class="free">Free ${esc(l.free.toLowerCase())}</p>${saveBtn(l)}</article>`;

  // Listings on the same plan take turns: the order shifts by one every hour.
  const rotate = list => { const k = list.length ? Math.floor(Date.now() / 36e5) % list.length : 0; return [...list.slice(k), ...list.slice(0, k)]; };
  // Homepage adverts: three Premium listings at a time. An unsold place advertises itself.
  const drawFeatured = () => {
    const ads = rotate(LISTINGS.filter(l => l.plan === 'premium')).slice(0, 3);
    $('feat-note').hidden = !ads.some(l => l.sample);
    $('feat').innerHTML = ads.map(card).join('') + (ads.length < 3 ? '<a class="vacant" href="#advertise"><b>Your business here</b>Get featured on the homepage</a>' : '');
  };
  const state = { trade: '' };
  const results = () => {
    const area = $('f-area').value, sort = $('f-sort').value, t = trade(state.trade);
    let list = LISTINGS.filter(l => (!t || l.trades.includes(t.id)) && (!area || l.areas.includes(area)) && (!$('f-week').checked || l.free === 'This week'));
    if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    else {
      list = Object.keys(RANK).flatMap(p => rotate(list.filter(l => l.plan === p)));
      if (sort === 'free') list.sort((a, b) => FREE.indexOf(a.free) - FREE.indexOf(b.free));
    }
    $('find-h').textContent = t ? `Find ${t.who}` : 'Find a mate';
    swap($('find-pic'), t ? face(t.id) : 'mate');
    $('tabs').innerHTML = [['find', 'All trades', !t], ...TRADES.map(x => ['find-' + x.id, x.name, t === x])].map(([h, n, on]) => `<a href="#${h}"${on ? ' aria-current="true"' : ''}>${n}</a>`).join('');
    // Bring the chosen trade into view on phones, without moving the page.
    const on = $('tabs').querySelector('[aria-current]');
    $('tabs').scrollLeft = on.offsetLeft - $('tabs').offsetLeft - 20;
    const n = `${list.length} ${list.length === 1 ? 'listing' : 'listings'}`;
    $('results-n').textContent = missed ? `We couldn’t match “${missed}” to a trade. Here’s everyone.` : n;
    missed = '';
    const filtered = area || $('f-week').checked;
    $('results').innerHTML = list.map(card).join('') || (filtered
      ? `<div class="empty"><h2>Nobody fits those filters</h2><p>Try all of Gibraltar, or include people who are free later.</p><button class="btn navy" type="button" id="clear">Clear filters</button></div>`
      : `<div class="empty"><h2>No ${esc(t.who)} yet</h2><p>This one’s open for the first listing. If you know a good ${esc(t.one)}, send them our way.</p><div class="row"><button class="btn navy" type="button" id="invite">Copy an invitation</button><a class="btn line" href="#business">List your business</a></div></div>`);
  };
  ['f-area', 'f-sort', 'f-week'].forEach(id => $(id).addEventListener('change', results));
  $('results').addEventListener('click', e => {
    if (e.target.id === 'clear') { $('f-area').value = ''; $('f-week').checked = false; results(); }
    if (e.target.id === 'invite') copy(`Hi! There’s a new directory for local services in Gibraltar called GibMate, and it needs a good ${trade(state.trade).one}. Thought of you.`);
  });
  const drawSaved = () => {
    $('saved-n').textContent = saved.length; $('saved-n').classList.toggle('on', !!saved.length);
    $('saved').innerHTML = saved.map(id => card(LISTINGS.find(l => l.id === id))).join('') || `<div class="empty"><h2>Nobody saved yet</h2><p>Tap Save on any listing to keep it here while you compare.</p><a class="btn navy" href="#find">Find a mate</a></div>`;
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-save]'); if (!b) return;
    const id = b.dataset.save, l = LISTINGS.find(x => x.id === id), on = !saved.includes(id);
    saved = on ? [...saved, id] : saved.filter(x => x !== id);
    store.set('saved', saved);
    document.querySelectorAll(`[data-save="${id}"]`).forEach(x => { x.setAttribute('aria-pressed', on); x.textContent = on ? 'Saved' : 'Save'; x.setAttribute('aria-label', `${on ? 'Remove' : 'Save'} ${l.name}`); });
    const inList = b.closest('#saved'); drawSaved();
    if (inList) $('main').focus({ preventScroll: true });
    toast(on ? `${l.name} saved to your shortlist` : `${l.name} removed`);
  });

  // ---------- message builder ----------
  const jobs = TRADES.flatMap(t => t.jobs.map(j => [j, t.id]));
  const options = list => list.map(x => `<option>${esc(x)}</option>`).join('');
  $('m-job').innerHTML = TRADES.map(t => `<optgroup label="${t.name}">${options(t.jobs)}</optgroup>`).join('');
  $('m-area').innerHTML = options(AREAS);
  $('f-area').insertAdjacentHTML('beforeend', options(AREAS));
  $('m-job').value = 'a leaking tap fixed'; $('m-area').value = 'South District';
  const draft = store.get('draft', null);
  if (draft) ['m-job', 'm-area', 'm-when'].forEach((id, i) => { if ([...$(id).options].some(o => o.value === draft[i])) $(id).value = draft[i]; });
  let wrote = !!draft;
  const jobTrade = () => jobs.find(j => j[0] === $('m-job').value)[1];
  const message = () => `Hi! I need ${$('m-job').value} in ${$('m-area').value}, ${$('m-when').value}. Could you give me an idea of the price?`;
  const drawMessage = () => {
    const t = trade(jobTrade());
    swap($('m-pic'), face(t.id));
    $('m-go').href = '#find-' + t.id; $('m-go').textContent = 'See ' + t.who;
  };
  ['m-job', 'm-area', 'm-when'].forEach(id => $(id).addEventListener('change', () => { wrote = true; store.set('draft', ['m-job', 'm-area', 'm-when'].map(x => $(x).value)); drawMessage(); }));
  $('m-copy').addEventListener('click', () => copy(message()));

  // ---------- one listing ----------
  const showListing = l => {
    const t = trade(l.trades[0]);
    $('listing').innerHTML = `<a class="back" href="#find-${t.id}">All ${esc(t.who)}</a>
      <h1 class="name">${esc(l.name)}</h1><div class="prof"><div class="gallery">
        <div class="shots" id="shots" tabindex="0" role="group" aria-label="Project photos">${l.photos.map(p => img(p)).join('')}</div>
        <div class="thumbs"${l.photos.length < 2 ? ' hidden' : ''}>${l.photos.map((p, i) => `<button type="button" data-shot="${i}" aria-current="${i === 0}" aria-label="Photo ${i + 1} of ${l.photos.length}"><img src="${src(p)}" alt=""></button>`).join('')}</div></div>
        <aside class="side">${sponsored(l) ? '<span class="tag">Sponsored</span>' : ''}
        <p class="lead">${esc(l.line)}</p>
        <dl><div><dt>Next free</dt><dd>${esc(l.free)}</dd></div><div><dt>Covers</dt><dd>${l.areas.map(esc).join(', ')}</dd></div><div><dt>Speaks</dt><dd>${esc(l.langs)}</dd></div></dl>
        <div class="row"><button class="btn navy" type="button" data-contact="call">Call</button><button class="btn" type="button" data-contact="whatsapp">WhatsApp</button></div>${saveBtn(l)}
        ${l.sample ? `<p class="fine">Sample listing with ${l.img.startsWith('art-') ? 'illustrations' : 'AI-generated photographs'}.</p>` : ''}
        <button class="report" type="button" data-contact="report">Report a problem</button></aside>
        <div class="details"><section><h2>About</h2><p>${esc(l.about)}</p></section>
        <section><h2>What they do</h2><ul>${l.does.map(d => `<li>${esc(d)}</li>`).join('')}</ul></section>
        <section><h2>Reviews</h2><p>No reviews yet. They’ll come from customers, and no plan can change them.</p></section>
      </div></div>`;
    const shots = $('shots'), thumbs = [...$('listing').querySelectorAll('[data-shot]')];
    const now = () => Math.round(shots.scrollLeft / (shots.clientWidth + 10));
    const to = i => shots.scrollTo({ left: Math.max(0, Math.min(i, thumbs.length - 1)) * (shots.clientWidth + 10), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
    thumbs.forEach((b, i) => b.addEventListener('click', () => to(i)));
    shots.addEventListener('scroll', () => thumbs.forEach((b, i) => b.setAttribute('aria-current', i === now())), { passive: true });
    shots.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); to(now() + (e.key === 'ArrowRight' ? 1 : -1)); } });
    $('listing').querySelectorAll('[data-contact]').forEach(b => b.addEventListener('click', () => contact(l, b.dataset.contact)));
  };
  let sendVia = '';
  const contact = (l, how) => {
    const report = how === 'report', call = how === 'call';
    $('c-h').textContent = report ? 'What’s wrong with this listing?' : call ? `Call ${l.name}` : `Message ${l.name}`;
    const number = call ? l.phone : report ? CONFIG.whatsapp : l.whatsapp;
    $('c-note').textContent = report ? (number || CONFIG.email ? 'Tell us what needs correcting.' : 'Reports aren’t switched on yet. You can write and copy yours below.')
      : number ? (call ? `Ring +${number}. Here’s what to say.` : 'Check your message, then open WhatsApp.')
      : call ? 'This is a sample listing, so there’s no number to ring. On a real one, this button starts the call.' : 'This is a sample listing, so there’s nobody to send it to. On a real one, this message opens in WhatsApp.';
    $('c-text').value = report ? `${l.name}: ` : wrote && l.trades.includes(jobTrade()) ? message() : `Hi ${l.name}! I found you on GibMate. I need ${trade(l.trades[0]).jobs[0]}. Are you free ${l.free.toLowerCase()}, and could you give me an idea of the price?`;
    sendVia = call && number ? `tel:+${number}` : number ? `https://wa.me/${number}?text=` : report && CONFIG.email ? `mailto:${CONFIG.email}?subject=Listing%20report&body=` : '';
    $('c-send').hidden = !sendVia;
    $('c-send').textContent = call ? 'Start the call' : sendVia.startsWith('mailto') ? 'Email GibMate' : 'Open WhatsApp';
    $('c-deal').hidden = report;
    setSend(); $('contact').showModal();
  };
  const setSend = () => { if (sendVia) $('c-send').href = sendVia.startsWith('tel') ? sendVia : sendVia + encodeURIComponent($('c-text').value); };
  $('c-text').addEventListener('input', setSend);
  $('c-copy').addEventListener('click', () => copy($('c-text').value, $('c-text')).then(() => $('contact').close()));
  $('contact').addEventListener('click', e => { if (e.target === $('contact')) $('contact').close(); });

  // ---------- business ----------
  $('fee').addEventListener('input', () => { const v = '£' + Number($('fee').value).toLocaleString('en-GB'); $('fee-a').textContent = $('fee-b').textContent = v; });
  $('j-trade').innerHTML = TRADES.map(t => `<option value="${t.id}">${t.name}</option>`).join('');
  $('j-areas').innerHTML = AREAS.map((a, i) => `<label for="j-a${i}"><input type="checkbox" id="j-a${i}" value="${a}">${a}</label>`).join('');
  let photo = '';
  const areas = () => [...$('j-areas').querySelectorAll(':checked')].map(c => c.value);
  const preview = () => {
    const t = trade($('j-trade').value), a = areas(), other = t.id === 'other';
    $('j-line-l').textContent = other ? 'What’s your service?' : 'What you do, in a few words';
    $('j-line').placeholder = other ? 'Tell us what you do' : 'Interiors and small wall repairs';
    $('preview').innerHTML = `<img src="${photo || src(face(t.id))}" alt=""><h3>${esc($('j-name').value.trim() || 'Your business')}</h3>
      <p>${esc($('j-line').value.trim() || (other ? 'Your service' : t.name))}</p><p class="free">Free ${esc($('j-free').value.toLowerCase())}</p>
      <p>${a.length === AREAS.length ? 'Covers all of Gibraltar' : a.length ? 'Covers ' + a.map(esc).join(', ') : 'Your areas go here'}</p><div class="mini"><span>Call</span><span>WhatsApp</span></div>`;
  };
  $('join').addEventListener('input', e => { if (e.target.id !== 'j-text') { $('j-done').hidden = true; preview(); } });
  $('j-photo').addEventListener('change', () => {
    const f = $('j-photo').files[0];
    if (photo) URL.revokeObjectURL(photo);
    photo = f && f.type.startsWith('image/') ? URL.createObjectURL(f) : '';
    preview();
  });
  $('join').addEventListener('submit', e => {
    e.preventDefault();
    const bad = !$('j-name').value.trim() ? ['j-name', 'Add your business name.'] : $('j-trade').value === 'other' && !$('j-line').value.trim() ? ['j-line', 'Tell us what your service is.'] : $('j-phone').value.replace(/\D/g, '').length < 8 ? ['j-phone', 'Add a phone number customers can reach, with at least 8 digits.'] : null;
    ['j-name', 'j-line', 'j-phone'].forEach(id => $(id).setAttribute('aria-invalid', String(!!bad && bad[0] === id)));
    $('j-err').textContent = bad ? bad[1] : '';
    if (bad) return $(bad[0]).focus();
    $('j-text').value = [`Business: ${$('j-name').value.trim()}`, `Trade: ${$('j-trade').selectedOptions[0].text}`, `What we do: ${$('j-line').value.trim() || 'to follow'}`, `Areas: ${areas().join(', ') || 'to follow'}`,
      `Next available: ${$('j-free').value}`, `Phone: ${$('j-phone').value.trim()}`, `Plan: ${$('j-plan').selectedOptions[0].text}`].join('\n');
    $('j-how').textContent = CONFIG.email ? `Send it to ${CONFIG.email} and attach your photos to the email. Nothing goes live, and there’s nothing to pay, until you’ve approved it.` : 'Online applications aren’t switched on yet, so nothing has been sent. Copy your details to keep them.';
    $('j-mail').hidden = !CONFIG.email;
    if (CONFIG.email) $('j-mail').href = `mailto:${CONFIG.email}?subject=${encodeURIComponent('New listing: ' + $('j-name').value.trim())}&body=${encodeURIComponent($('j-text').value)}`;
    $('j-done').hidden = false; $('j-done').focus();
  });
  $('j-copy').addEventListener('click', () => copy($('j-text').value, $('j-text')));
  document.querySelectorAll('[data-plan]').forEach(b => b.addEventListener('click', () => { $('j-plan').value = b.dataset.plan; $('your-listing').scrollIntoView(); $('j-name').focus({ preventScroll: true }); }));

  // ---------- fixed lists ----------
  const BIG = { painting: 'big', plumbing: 'long', cleaning: 'long' };
  $('mosaic').innerHTML = TRADES.map(t => `<a href="#find-${t.id}" class="${BIG[t.id] || ''}${DEFAULT[t.id] ? '' : ' art'}"><img src="${src({ cleaning: 'room', plumbing: 'tap' }[t.id] || face(t.id))}" alt="" loading="lazy"><span>${t.name}</span></a>`).join('');
  const COLOURS = [['Terracotta', '#d6704a'], ['Olive', '#8d9a63'], ['Harbour blue', '#28547a'], ['Lemon', '#f0c95a'], ['Limestone', '#e6dfd2']];
  $('swatches').innerHTML = COLOURS.map(([n, c], i) => `<button type="button" aria-pressed="${!i}" data-c="${c}"><i style="background:${c}"></i>${n}</button>`).join('');
  $('coat').style.backgroundColor = COLOURS[0][1];
  $('swatches').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $('coat').style.backgroundColor = b.dataset.c;
    $('swatches').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
  });
  $('checklist').innerHTML = [['Get the price in writing', 'Ask what’s included, and whether materials are extra.'], ['Ask about insurance', 'If something breaks, you want to know who covers it.'], ['Ask if they’re licensed to trade', 'A business should be able to show you its Gibraltar licence. For electrical or gas work, ask about qualifications too.'],
    ['See similar work', 'Photos are good. A past customer you can speak to is better.'], ['Agree dates and payment', 'Settle the start, the finish and when each payment is due.'], ['Keep the messages', 'A written record helps if anyone remembers it differently.']]
    .map(([a, b], i) => `<label for="ck${i}"><input type="checkbox" id="ck${i}"><span><b>${a}</b>${b}</span></label>`).join('');

  $('legal-who').textContent = 'We are GibMate, a local advertising directory in Gibraltar.'
    + (CONFIG.legalName ? ` GibMate is a trading name of ${CONFIG.legalName}.` : '')
    + (CONFIG.address ? ` Write to us at ${CONFIG.address}.` : '')
    + (CONFIG.email ? ` For anything about this policy or your information, email ${CONFIG.email}.` : ' Our contact details will be added here before the site opens.');

  // ---------- pages ----------
  const SECTION = { message: 'home', plans: 'business', joining: 'business', advertise: 'business', featured: 'home', services: 'home', colour: 'home', 'your-listing': 'business', 'before-you-hire': 'how-it-works',
    'what-we-do': 'policy', 'customer-terms': 'policy', 'business-terms': 'policy', responsibility: 'policy', privacy: 'policy', 'policy-contact': 'policy' };
  const TITLE = { home: 'GibMate', shortlist: 'Your shortlist', business: 'List your business', 'how-it-works': 'How it works', policy: 'Our policy' };
  let first = true;
  const route = () => {
    const h = location.hash.slice(1);
    if (h === 'main') return $('main').focus();
    let view = SECTION[h] || h, title;
    const l = LISTINGS.find(x => x.id === h), t = h.startsWith('find-') && trade(h.slice(5));
    if (l) { view = 'listing'; title = l.name; }
    else if (h === 'find' || t) { view = 'find'; title = t ? `${t.name} in Gibraltar` : 'Find a mate'; state.trade = t ? t.id : ''; }
    else if (!TITLE[view]) view = 'home';
    document.querySelectorAll('.view').forEach(v => { v.hidden = v.dataset.view !== view; });
    if (l) showListing(l);
    if (view === 'home') { drawFeatured(); swap($('hero-pic'), 'hand', 'A hand gripping a wrench'); }
    if (view === 'find') results();
    if (view === 'shortlist') drawSaved();
    document.title = view === 'home' ? 'GibMate' : `${title || TITLE[view]} | GibMate`;
    document.querySelectorAll('.top nav a').forEach(a => { if (a.hash === '#' + view) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    $('nav').classList.remove('open'); $('menu').setAttribute('aria-expanded', 'false');
    if ($('contact').open) $('contact').close();
    if (SECTION[h]) $(h).scrollIntoView(); else if (!first) scrollTo(0, 0);
    if (!first) $('main').focus({ preventScroll: true });
    first = false;
  };
  $('menu').addEventListener('click', () => $('menu').setAttribute('aria-expanded', String($('nav').classList.toggle('open'))));
  // Links to the page you are already on should still take you to the top of it.
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && a.hash === location.hash && a.hash !== '#main') { e.preventDefault(); route(); } });
  addEventListener('hashchange', route);
  drawSaved(); drawMessage(); preview(); route();
}
