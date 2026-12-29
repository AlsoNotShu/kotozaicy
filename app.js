/* ============================================================
   Котозайцы — логика галереи
   ============================================================ */
(() => {
  'use strict';

  document.documentElement.classList.add('js');

  /* ---------- Данные ---------- */

  const CAT_COLORS = {
    'Милота': 'var(--pink)',
    'Пухляши': 'var(--yellow)',
    'Парочки': 'var(--lav)',
    'Мемы': 'var(--coral)',
    'Еда': 'var(--mint)',
    'Праздник': 'var(--gold)',
    'Компания': 'var(--sky)',
  };

  // Порядок в массиве — порядок показа в галерее.
  const PHOTOS_BASE = [
    { id: 1,  file: 'ulybaka',                title: 'Улыбака',                  desc: 'Смотрит прямо в душу и улыбается во все пухлые щёчки.',                     tags: ['Милота', 'Пухляши'],   likes: 412, w: 736, h: 736 },
    { id: 53, file: 'hiryulya',               title: 'Хитрюля',                  desc: 'Щурится на солнышке и явно что-то замышляет — наверняка про морковку.',      tags: ['Мемы', 'Милота'],      likes: 388, w: 590, h: 590 },
    { id: 2,  file: 'pukhlyash',              title: 'Пухляш-неваляшка',         desc: 'Кажется, сейчас укатится — но нет, он просто крепко стоит на своих лапках.', tags: ['Пухляши', 'Милота'],   likes: 528, w: 736, h: 736 },
    { id: 56, file: 'persikovoe-blazhenstvo', title: 'Персиковое блаженство',    desc: 'Зажмурился от счастья и бережно держит спелый персик.',                     tags: ['Еда', 'Милота'],       likes: 402, w: 736, h: 736 },
    { id: 3,  file: 'schastlivy',             title: 'Счастливый зайчик',        desc: 'Тот самый вайб, когда впереди выходные и морковка.',                          tags: ['Милота'],              likes: 387, w: 736, h: 736 },
    { id: 54, file: 'v-sumke',                title: 'В сумке',                  desc: 'Устроился в холщовой сумке на двери и наблюдает за всем из укрытия.',        tags: ['Мемы', 'Милота'],      likes: 372, w: 736, h: 846 },
    { id: 4,  file: 'savvit',                 title: 'Саввит и сашими',          desc: 'Держит ломтик лосося и явно знает толк в деликатесах.',                      tags: ['Еда', 'Милота'],       likes: 267, w: 634, h: 959 },
    { id: 58, file: 'kotozayka-ulitka',       title: 'Котозайка-улитка',         desc: 'Обзавёлся уютным домиком-ракушкой и очень собой доволен.',                   tags: ['Мемы', 'Милота'],      likes: 347, w: 664, h: 570 },
    { id: 5,  file: 'skromnyaga',             title: 'Скромняга',                desc: 'Ушки на месте, взгляд потуплен: «Ну что вы, не смотрите так».',               tags: ['Милота', 'Пухляши'],   likes: 301, w: 736, h: 674 },
    { id: 59, file: 'barhatnye-glazki',       title: 'Бархатные глазки',         desc: 'Крупный план самого честного и преданного взгляда на свете.',                tags: ['Милота'],              likes: 368, w: 736, h: 736 },
    { id: 6,  file: 'podruzhki',              title: 'Две подружки с бантиками', desc: 'Нарядные, счастливые и готовые к любым приключениям вдвоём.',                tags: ['Парочки', 'Милота'],   likes: 469, w: 736, h: 736 },
    { id: 57, file: 's-rybkoy',               title: 'С рыбкой',                 desc: 'Поймал самую аппетитную рыбку и гордо несёт её домой.',                      tags: ['Еда', 'Милота'],       likes: 318, w: 720, h: 718 },
    { id: 8,  file: 'shirokaya-ulybka',       title: 'Широкая улыбка',           desc: 'Улыбка на все зубы. Ну, на все, сколько там поместилось.',                    tags: ['Милота', 'Пухляши'],   likes: 356, w: 736, h: 736 },
    { id: 55, file: 'zadumchivyy-vzglyad',    title: 'Задумчивый взгляд',        desc: 'Сидит на песочке и мечтает о чём-то своём, морковном.',                      tags: ['Милота', 'Пухляши'],   likes: 356, w: 735, h: 811 },
    { id: 9,  file: 'ogo',                    title: 'Ого!',                     desc: 'Котозайца застали за чем-то очень удивительным.',                            tags: ['Мемы', 'Милота'],      likes: 274, w: 736, h: 736 },
    { id: 64, file: 'krutoy-kotozay',         title: 'Крутой котозай',           desc: 'Очки, золотая морковка на цепи и веник — босс этого двора.',                  tags: ['Мемы', 'Милота'],      likes: 456, w: 735, h: 625 },
    { id: 10, file: 'mnogodetnaya',           title: 'Многодетная мама',         desc: 'Шесть малышей-котозайчат — и никто не потерялся.',                            tags: ['Компания', 'Милота'],  likes: 333, w: 736, h: 1104 },
    { id: 62, file: 'oy-udivlenie',           title: 'Ой!',                      desc: 'Застали врасплох: лежит на белом облачке и удивлённо округлил глазки.',      tags: ['Мемы', 'Милота'],      likes: 305, w: 736, h: 611 },
    { id: 11, file: 'rumyanets',              title: 'Румянец',                  desc: 'Щёчки розовые — значит, его только что погладили.',                           tags: ['Милота'],              likes: 298, w: 736, h: 736 },
    { id: 63, file: 'modnyy-kotozay',         title: 'Модный котозай',           desc: 'Кепка на бок, ушки на месте — готов покорять интернет.',                     tags: ['Мемы'],                likes: 311, w: 736, h: 713 },
    { id: 12, file: 'santa',                  title: 'Котозайка-Санта',          desc: 'Новогоднее настроение в красной шапке и с очень важным видом.',              tags: ['Праздник'],            likes: 318, w: 736, h: 724 },
    { id: 60, file: 'kotozay-v-doroge',       title: 'Котозай в дороге',         desc: 'Уселся поудобнее и с любопытством смотрит вдаль.',                            tags: ['Милота'],              likes: 334, w: 735, h: 815 },
    { id: 13, file: 'kupanie',                title: 'Купание в тазике',         desc: 'Сидит в тазике и делает вид, что это вовсе не тазик, а джакузи.',             tags: ['Милота'],              likes: 245, w: 736, h: 736 },
    { id: 65, file: 'seryy-angelochek',       title: 'Серый ангелочек',          desc: 'Белая подушка, бархатные ушки и глаза, в которых можно утонуть.',            tags: ['Милота', 'Пухляши'],   likes: 428, w: 636, h: 620 },
    { id: 14, file: 'za-znakomstvo',          title: 'За знакомство!',           desc: 'Два котозайца и два стакана пенного. За милоту!',                             tags: ['Мемы', 'Парочки'],     likes: 312, w: 736, h: 1104 },
    { id: 61, file: 'fialkovyy-pukhlyash',    title: 'Фиалковый пухляш',         desc: 'Нежный сиреневый зайчик щурится и греется на солнышке.',                      tags: ['Милота', 'Пухляши'],   likes: 322, w: 735, h: 469 },
    { id: 16, file: 'kobzda',                 title: 'Кобзда',                   desc: 'Обнимашки, от которых никуда не деться. Классика жанра.',                     tags: ['Парочки', 'Мемы'],     likes: 501, w: 735, h: 591 },
    { id: 66, file: 'domashniy-igrun',        title: 'Домашний игрун',           desc: 'Встречает хозяина на ковре среди любимых игрушек.',                           tags: ['Милота'],              likes: 318, w: 736, h: 736 },
    { id: 17, file: 'otdyh',                  title: 'Отдых на песочке',         desc: 'Ушки расслаблены, настроение — ноль забот.',                                  tags: ['Милота'],              likes: 272, w: 736, h: 736 },
    { id: 18, file: 'sladkie-glazki',         title: 'Сладкие глазки',           desc: 'Один взгляд — и ты уже готов отдать всю морковку.',                           tags: ['Милота'],              likes: 384, w: 736, h: 736 },
    { id: 19, file: 'zavtrak',                title: 'Завтрак чемпиона',         desc: 'Оладушки, сметана и самый голодный взгляд на свете.',                         tags: ['Еда'],                 likes: 303, w: 655, h: 655 },
    { id: 20, file: 'naryadnyy',              title: 'Нарядный котозай',         desc: 'Вышиванка, соломенная шляпа и целая горка блинов.',                           tags: ['Праздник', 'Еда'],     likes: 229, w: 736, h: 736 },
    { id: 21, file: 'dobycha',                title: 'С добычей',                desc: 'Поймал сосиску — можно и отдохнуть.',                                        tags: ['Еда', 'Мемы'],         likes: 258, w: 679, h: 679 },
    { id: 22, file: 'shestero',               title: 'Шестеро из ларца',         desc: 'Целый отряд пушистых ребят позирует на память.',                              tags: ['Компания'],            likes: 221, w: 735, h: 793 },
    { id: 23, file: 'chto-delat',             title: 'И чо с ним делать?',       desc: 'Взвесили — оказалось, что котозай весит целую тонну милоты.',                 tags: ['Мемы'],                likes: 344, w: 736, h: 736 },
    { id: 24, file: 'progulka',               title: 'Прогулка по пляжу',        desc: 'Тёплый песок, зелень и очень серьёзный котозай.',                             tags: ['Милота'],              likes: 207, w: 720, h: 720 },
    { id: 25, file: 'kto-drun-zhimite',       title: 'Кто друн жимите',          desc: 'Такой вот язык любви: прижаться лбом и не отпускать.',                        tags: ['Парочки', 'Мемы'],     likes: 366, w: 736, h: 685 },
    { id: 26, file: 'pervyy-sneg',            title: 'Первый снег',              desc: 'Стоит в сугробе и явно не понимает, почему так холодно.',                     tags: ['Милота'],              likes: 289, w: 736, h: 813 },
  ];

  // Фото, присланные посетителями и одобренные модератором (photos-extra.js).
  function loadExtraPhotos() {
    const raw = Array.isArray(window.KZ_EXTRA_PHOTOS) ? window.KZ_EXTRA_PHOTOS : [];
    const seen = new Set(PHOTOS_BASE.map((p) => p.id));
    const out = [];
    raw.forEach((p) => {
      if (!p || typeof p !== 'object') return;
      const id = Number(p.id);
      if (!Number.isFinite(id) || seen.has(id)) return;
      if (typeof p.file !== 'string' || !/^[a-z0-9-]+$/i.test(p.file)) return;
      if (typeof p.title !== 'string' || !p.title.trim()) return;
      const tags = (Array.isArray(p.tags) ? p.tags : []).filter((t) => CAT_COLORS[t]);
      if (!tags.length) tags.push('Милота');
      const w = Number(p.w) > 0 ? Math.round(Number(p.w)) : 736;
      const h = Number(p.h) > 0 ? Math.round(Number(p.h)) : 736;
      seen.add(id);
      out.push({
        id,
        file: p.file,
        title: p.title.trim(),
        desc: typeof p.desc === 'string' ? p.desc.trim() : '',
        tags,
        likes: Number.isFinite(Number(p.likes)) ? Math.max(0, Math.round(Number(p.likes))) : 0,
        w,
        h,
      });
    });
    return out;
  }

  const PHOTOS = PHOTOS_BASE.concat(loadExtraPhotos());
  const TOTAL = PHOTOS.length;
  const HEART_PATH = 'M12 20.5s-7.5-4.6-9.4-9.3C1.3 7.9 3.2 4.5 6.6 4.5c2 0 3.7 1.1 4.6 2.7l.8 1.4.8-1.4c.9-1.6 2.6-2.7 4.6-2.7 3.4 0 5.3 3.4 4 6.7-1.9 4.7-9.4 9.3-9.4 9.3Z';
  const STORAGE = {
    likes: 'kotozaicy:likes:v1',
    likesApplied: 'kotozaicy:likes:applied:v1',
    theme: 'kotozaicy:theme',
    pets: 'kotozaicy:pets',
  };

  // Общий счётчик лайков: «кладовая» на getpantry.cloud (как подключить — см. README, «Общие лайки»).
  // Пока ID пустой, сердечки работают как раньше — только в этом браузере.
  const LIKES_PANTRY_ID = '5a15f42c-56bb-4b60-8039-e903f7bbca87';
  const LIKES_API = /^[a-z0-9-]{8,64}$/i.test(LIKES_PANTRY_ID)
    ? `https://getpantry.cloud/apiv1/pantry/${encodeURIComponent(LIKES_PANTRY_ID)}/basket/likes`
    : '';
  const LIKES_TIMEOUT_MS = 10000;
  const LIKES_REFRESH_MS = 60000;
  const LIKES_MAX = 1000000;

  /* ---------- Утилиты ---------- */

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const pad2 = (n) => String(n).padStart(2, '0');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const catColor = (tag) => CAT_COLORS[tag] || 'var(--coral)';

  const store = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch { /* ignore */ } },
  };

  function plural(n, forms) {
    const abs = Math.abs(n) % 100;
    const last = abs % 10;
    if (abs > 10 && abs < 20) return forms[2];
    if (last > 1 && last < 5) return forms[1];
    if (last === 1) return forms[0];
    return forms[2];
  }

  function loadLiked() {
    try {
      const raw = JSON.parse(store.get(STORAGE.likes) || '[]');
      return new Set((Array.isArray(raw) ? raw : []).map(Number).filter((n) => PHOTOS.some((p) => p.id === n)));
    } catch { return new Set(); }
  }
  function saveLiked() { store.set(STORAGE.likes, JSON.stringify([...state.liked])); }

  // Лайки, чей «+1» уже учтён в общем счётчике (нужно, чтобы не задвоить свой лайк).
  function loadApplied() {
    try {
      const raw = JSON.parse(store.get(STORAGE.likesApplied) || '[]');
      return new Set((Array.isArray(raw) ? raw : []).map(Number).filter((n) => PHOTOS.some((p) => p.id === n)));
    } catch { return new Set(); }
  }
  function saveApplied() { store.set(STORAGE.likesApplied, JSON.stringify([...state.applied])); }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // Стайка сердечек при лайке
  const BURST_EMOJI = ['💗', '💛', '✨', '🧡', '💖', '🐾'];
  function burstFrom(el) {
    if (reduceMotion || !el) return;
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    for (let i = 0; i < 7; i++) {
      const s = document.createElement('span');
      s.className = 'burst';
      s.textContent = BURST_EMOJI[i % BURST_EMOJI.length];
      s.setAttribute('aria-hidden', 'true');
      s.style.fontSize = `${11 + Math.random() * 8}px`;
      document.body.appendChild(s);
      const a = (-90 + (Math.random() - 0.5) * 150) * (Math.PI / 180);
      const d = 34 + Math.random() * 44;
      const rot = (Math.random() - 0.5) * 70;
      const anim = s.animate([
        { transform: `translate(${cx}px, ${cy}px) translate(-50%, -50%) scale(.4) rotate(0deg)`, opacity: 1 },
        { transform: `translate(${cx + Math.cos(a) * d * 0.7}px, ${cy + Math.sin(a) * d * 0.7 - 4}px) translate(-50%, -50%) scale(1.05) rotate(${rot * 0.6}deg)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${cx + Math.cos(a) * d}px, ${cy + Math.sin(a) * d + 8}px) translate(-50%, -50%) scale(.7) rotate(${rot}deg)`, opacity: 0 },
      ], { duration: 620 + Math.random() * 280, delay: i * 24, easing: 'cubic-bezier(.16, .7, .3, 1)', fill: 'both' });
      anim.onfinish = () => s.remove();
      anim.oncancel = () => s.remove();
    }
  }

  /* ---------- Состояние ---------- */

  const state = {
    filter: 'all',
    query: '',
    liked: loadLiked(),
    applied: loadApplied(),
    confirmed: {},
    sharedOn: false,
  };
  let lbIndex = -1;
  let lastFocus = null;
  let toastTimer = 0;

  /* ---------- Галерея ---------- */

  const masonry = $('#masonry');
  const emptyState = $('#emptyState');
  const galleryCount = $('#galleryCount');
  const searchInput = $('#searchInput');
  const chips = $$('.chip[data-filter]');

  const likesOf = (p) => {
    if (!state.sharedOn) return p.likes + (state.liked.has(p.id) ? 1 : 0);
    const confirmed = state.confirmed[p.id] || 0;
    // если сердечко уже нажато, а общий счётчик ещё не знает про наш +1 (или наоборот) —
    // показываем оптимистичную цифру, пока запрос в пути
    const local = (state.liked.has(p.id) ? 1 : 0) - (state.applied.has(p.id) ? 1 : 0);
    return p.likes + Math.max(0, confirmed + local);
  };

  function matches(p) {
    if (state.filter === 'liked') {
      if (!state.liked.has(p.id)) return false;
    } else if (state.filter !== 'all' && !p.tags.includes(state.filter)) {
      return false;
    }
    const q = state.query.trim().toLowerCase();
    if (!q) return true;
    return `${p.title} ${p.desc} ${p.tags.join(' ')}`.toLowerCase().includes(q);
  }

  function cardHTML(p, i) {
    const liked = state.liked.has(p.id);
    const alt = `${p.title} — котозайец. ${p.desc}`;
    const num = pad2(PHOTOS.indexOf(p) + 1);
    const tags = p.tags
      .map((t) => `<i style="--dot:${catColor(t)}">${escapeHtml(t)}</i>`)
      .join('');
    return `
      <article class="card" data-id="${p.id}" style="--i:${Math.min(i, 12)}">
        <div class="card-media" style="aspect-ratio:${p.w} / ${p.h}">
          <img src="assets/pins/${p.file}.jpg" alt="${escapeHtml(alt)}" width="${p.w}" height="${p.h}" loading="${i < 8 ? 'eager' : 'lazy'}" decoding="async">
          <span class="card-num" aria-hidden="true">№ ${num}</span>
          <span class="card-zoom" aria-hidden="true">Открыть <svg viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
          <button class="card-open" type="button" aria-label="Открыть фото «${escapeHtml(p.title)}»" aria-haspopup="dialog"></button>
          <button class="card-like${liked ? ' is-liked' : ''}" type="button" aria-pressed="${liked}" aria-label="${liked ? 'Убрать из любимчиков' : 'Добавить в любимчики'}: ${escapeHtml(p.title)}">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}"/></svg>
            <span>${likesOf(p)}</span>
          </button>
        </div>
        <div class="card-info">
          <h3>${escapeHtml(p.title)}</h3>
          <span class="card-tags">${tags}</span>
        </div>
      </article>`;
  }

  function renderGallery() {
    const list = PHOTOS.filter(matches);
    masonry.innerHTML = list.map(cardHTML).join('');
    const isEmpty = list.length === 0;
    emptyState.hidden = !isEmpty;
    masonry.hidden = isEmpty;

    if (state.filter === 'all' && !state.query.trim()) {
      galleryCount.textContent = `Показано ${TOTAL} из ${TOTAL} котозайцев`;
    } else if (isEmpty) {
      galleryCount.textContent = `Ничего не нашлось среди ${TOTAL} котозайцев`;
    } else {
      galleryCount.textContent = `Показано ${list.length} из ${TOTAL} котозайцев`;
    }
  }

  function updateChipCounts() {
    $$('.chip-n').forEach((el) => {
      const key = el.dataset.n;
      if (key === 'all') el.textContent = TOTAL;
      else if (key === 'liked') el.textContent = state.liked.size;
      else el.textContent = PHOTOS.filter((p) => p.tags.includes(key)).length;
    });
  }

  function syncLikeUI(id, pop = false) {
    const p = PHOTOS.find((x) => x.id === id);
    if (!p) return;
    const liked = state.liked.has(id);

    const card = masonry.querySelector(`.card[data-id="${id}"]`);
    if (card) {
      const btn = $('.card-like', card);
      btn.classList.toggle('is-liked', liked);
      btn.setAttribute('aria-pressed', String(liked));
      btn.setAttribute('aria-label', `${liked ? 'Убрать из любимчиков' : 'Добавить в любимчики'}: ${p.title}`);
      $('span', btn).textContent = likesOf(p);
      if (pop && liked) {
        btn.classList.remove('pop');
        void btn.offsetWidth;
        btn.classList.add('pop');
        burstFrom(btn);
      }
    }

    if (PHOTOS[daily.index] && PHOTOS[daily.index].id === id) syncDailyLike();
    if (lbIndex >= 0 && PHOTOS[lbIndex].id === id) syncLbLike();
  }

  /* ---------- Общие лайки (getpantry.cloud) ---------- */

  let likeQueue = Promise.resolve();
  let likeQueueSize = 0;
  let sharedRefreshing = null;
  let lastSharedFetch = 0;
  const likeRevs = new Map();

  function cleanCounts(raw) {
    const out = {};
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    Object.keys(raw).forEach((key) => {
      if (!/^\d+$/.test(key)) return;
      const n = Number(raw[key]);
      if (!Number.isFinite(n) || n <= 0) return;
      out[key] = Math.min(LIKES_MAX, Math.floor(n));
    });
    return out;
  }

  async function likesFetch(method, body, retry = true) {
    const ctl = new AbortController();
    const timer = window.setTimeout(() => ctl.abort(), LIKES_TIMEOUT_MS);
    try {
      const res = await fetch(`${LIKES_API}?_=${Date.now()}`, {
        method,
        cache: 'no-store',
        signal: ctl.signal,
        headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      if (res.status === 429 && retry) {
        // у Pantry лимит 2 запроса в секунду — подождём и повторим
        await new Promise((resolve) => window.setTimeout(resolve, 1500));
        return likesFetch(method, body, false);
      }
      if (!res.ok) {
        let info = null;
        try { info = await res.json(); } catch { /* not json */ }
        const err = new Error(`likes ${res.status}`);
        err.status = res.status;
        err.info = info;
        throw err;
      }
      const text = await res.text();
      let data = null;
      try { data = text ? JSON.parse(text) : {}; } catch { data = null; }
      if (!data || typeof data !== 'object' || Array.isArray(data)) {
        // Сервис иногда отвечает текстом «Please try again later» — это не пустой счётчик, а сбой.
        const err = new Error('likes: bad response');
        err.status = res.status;
        err.info = null;
        throw err;
      }
      return data;
    } finally {
      window.clearTimeout(timer);
    }
  }

  function basketMissing(err) {
    const details = String((err && err.info && err.info.details) || '');
    return !!(err && err.status === 400 && err.info && err.info.error === 'Could not get basket'
      && /does not exist/i.test(details) && !/pantry/i.test(details));
  }

  async function likesRead() {
    try {
      return cleanCounts(await likesFetch('GET'));
    } catch (err) {
      if (basketMissing(err)) return {};
      throw err;
    }
  }

  async function likesWrite(data) {
    try {
      return cleanCounts(await likesFetch('PUT', data));
    } catch (err) {
      if (err.status !== 400) throw err;
      // корзины ещё нет — создаём её первым лайком
      try {
        return cleanCounts(await likesFetch('POST', data));
      } catch (err2) {
        // возможно, её уже создал другой посетитель — пробуем ещё раз обновить
        return cleanCounts(await likesFetch('PUT', data));
      }
    }
  }

  function syncAllLikes() {
    PHOTOS.forEach((p) => syncLikeUI(p.id));
  }

  // Все изменения уходят на сервер по очереди: так GET + PUT не перебивают друг друга.
  function queueLikeSync(id, { soft = false } = {}) {
    if (!LIKES_API) return Promise.resolve();
    likeQueueSize += 1;
    const task = likeQueue.catch(() => {}).then(() => syncOneLike(id, { soft })).finally(() => {
      likeQueueSize -= 1;
    });
    likeQueue = task;
    return task;
  }

  async function syncOneLike(id, { soft = false } = {}) {
    if (!state.sharedOn || !PHOTOS.some((p) => p.id === id)) return;
    const rev = likeRevs.get(id) || 0;
    const desired = state.liked.has(id);
    const applied = state.applied.has(id);
    if (desired === applied) return;
    try {
      const latest = await likesRead();
      const next = { ...latest };
      const target = Math.max(0, (latest[id] || 0) + (desired ? 1 : -1));
      // ноль тоже отправляем явно: Pantry не удаляет ключи, а перезаписывает значением
      next[id] = target;
      state.confirmed = await likesWrite(next);
      if (desired) state.applied.add(id); else state.applied.delete(id);
      saveApplied();
      syncAllLikes();
    } catch (err) {
      if (soft) return;
      if ((likeRevs.get(id) || 0) !== rev) return; // уже есть более новое нажатие — его разберёт своя задача
      // откатываем сердечко к состоянию, которое подтверждено общим счётчиком
      if (applied) state.liked.add(id); else state.liked.delete(id);
      saveLiked();
      syncAllLikes();
      updateChipCounts();
      if (state.filter === 'liked') renderGallery();
      toast(desired
        ? 'Не получилось поставить лайк — проверьте соединение и попробуйте ещё раз'
        : 'Не получилось убрать лайк — проверьте соединение и попробуйте ещё раз');
    }
  }

  function reconcileShared(counts) {
    // если в общем счётчике для нашего «применённого» лайка стало 0 — значит, его там нет
    let healed = false;
    [...state.applied].forEach((id) => {
      if (!(counts[id] > 0)) { state.applied.delete(id); healed = true; }
    });
    if (healed) saveApplied();
    const pending = new Set();
    PHOTOS.forEach((p) => {
      if (state.liked.has(p.id) !== state.applied.has(p.id)) pending.add(p.id);
    });
    return pending;
  }

  async function refreshSharedLikes({ initial = false, force = false } = {}) {
    if (!LIKES_API) return;
    if (sharedRefreshing) return sharedRefreshing;
    if (likeQueueSize > 0) return;
    if (!initial && !force && Date.now() - lastSharedFetch < 10000) return;
    sharedRefreshing = (async () => {
      try {
        const counts = await likesRead();
        lastSharedFetch = Date.now();
        state.confirmed = counts;
        state.sharedOn = true;
        const pending = reconcileShared(counts);
        syncAllLikes();
        pending.forEach((id) => queueLikeSync(id, { soft: true }));
      } catch (err) {
        // Сервис недоступен: если ещё не подключились — молча работаем как раньше, только в этом браузере.
      } finally {
        sharedRefreshing = null;
      }
    })();
    return sharedRefreshing;
  }

  function toggleLike(id, { fromCard = false, silent = false } = {}) {
    const liked = !state.liked.has(id);
    if (liked) state.liked.add(id); else state.liked.delete(id);
    likeRevs.set(id, (likeRevs.get(id) || 0) + 1);
    saveLiked();
    syncLikeUI(id, fromCard || liked);
    updateChipCounts();

    if (state.sharedOn) queueLikeSync(id);

    if (state.filter === 'liked' && !liked) {
      window.setTimeout(() => {
        if (state.filter === 'liked' && !state.liked.has(id)) renderGallery();
      }, 380);
    }
    if (liked && !fromCard && !silent) toast('Добавлено в любимчики 💗');
  }

  masonry.addEventListener('click', (e) => {
    const likeBtn = e.target.closest('.card-like');
    if (likeBtn) {
      const card = likeBtn.closest('.card');
      toggleLike(Number(card.dataset.id), { fromCard: true });
      return;
    }
    const card = e.target.closest('.card');
    if (card) openLightbox(Number(card.dataset.id));
  });

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      state.filter = chip.dataset.filter;
      chips.forEach((c) => {
        const active = c === chip;
        c.classList.toggle('is-active', active);
        c.setAttribute('aria-pressed', String(active));
      });
      renderGallery();
      if (chip.scrollIntoView && chip.parentElement.scrollWidth > chip.parentElement.clientWidth + 4) {
        chip.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
      }
    });
  });

  let searchTimer = 0;
  searchInput.addEventListener('input', () => {
    window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(() => {
      state.query = searchInput.value;
      renderGallery();
    }, 120);
  });

  $('#resetFilters').addEventListener('click', () => {
    state.filter = 'all';
    state.query = '';
    searchInput.value = '';
    chips.forEach((c) => {
      const active = c.dataset.filter === 'all';
      c.classList.toggle('is-active', active);
      c.setAttribute('aria-pressed', String(active));
    });
    renderGallery();
  });

  /* ---------- Котозайц дня ---------- */

  const daily = { index: 0 };
  const dailyCard = $('#dailyCard');
  const dailyImg = $('#dailyImg');
  const dailyTitle = $('#dailyTitle');
  const dailyDesc = $('#dailyDesc');
  const dailyTags = $('#dailyTags');
  const dailyLike = $('#dailyLike');
  const dailyDate = $('#dailyDate');

  function dailyForToday() {
    const now = new Date();
    const seed = now.getFullYear() * 372 + (now.getMonth() + 1) * 31 + now.getDate();
    return seed % TOTAL;
  }

  function syncDailyLike() {
    const p = PHOTOS[daily.index];
    const liked = state.liked.has(p.id);
    dailyLike.classList.toggle('is-liked', liked);
    dailyLike.setAttribute('aria-pressed', String(liked));
    dailyLike.setAttribute('aria-label', liked ? `Убрать из любимчиков: ${p.title}` : `Добавить в любимчики: ${p.title}`);
  }

  function renderDaily(index) {
    daily.index = ((index % TOTAL) + TOTAL) % TOTAL;
    const p = PHOTOS[daily.index];
    dailyImg.src = `assets/pins/${p.file}.jpg`;
    dailyImg.alt = `${p.title} — котозайец. ${p.desc}`;
    dailyImg.width = p.w;
    dailyImg.height = p.h;
    dailyTitle.textContent = p.title;
    dailyDesc.textContent = p.desc;
    dailyTags.innerHTML = p.tags
      .map((t) => `<span class="daily-tag" style="--dot:${catColor(t)}">${escapeHtml(t)}</span>`)
      .join('');
    syncDailyLike();
    dailyCard.classList.remove('is-swapping');
    void dailyCard.offsetWidth;
    dailyCard.classList.add('is-swapping');
  }

  $('#dailyOpen').addEventListener('click', () => openLightbox(PHOTOS[daily.index].id));
  dailyLike.addEventListener('click', () => {
    const id = PHOTOS[daily.index].id;
    toggleLike(id);
    dailyLike.classList.remove('pop');
    void dailyLike.offsetWidth;
    dailyLike.classList.add('pop');
    if (state.liked.has(id)) burstFrom(dailyLike);
  });
  $('#dailyShuffle').addEventListener('click', () => {
    let r = daily.index;
    while (r === daily.index) r = Math.floor(Math.random() * TOTAL);
    renderDaily(r);
  });

  /* ---------- Лайтбокс ---------- */

  const lightbox = $('#lightbox');
  const lbDialog = $('.lb-dialog', lightbox);
  const lbStage = $('.lb-stage', lightbox);
  const lbImg = $('#lbImg');
  const lbMedia = $('#lbMedia');
  const lbTitle = $('#lbTitle');
  const lbDesc = $('#lbDesc');
  const lbTags = $('#lbTags');
  const lbCounter = $('#lbCounter');
  const lbLike = $('#lbLike');
  const lbLikeText = $('#lbLikeText');
  const lbLikes = $('#lbLikes');
  const lbClose = $('.lb-close', lightbox);

  function syncLbLike() {
    if (lbIndex < 0) return;
    const p = PHOTOS[lbIndex];
    const liked = state.liked.has(p.id);
    lbLike.classList.toggle('is-liked', liked);
    lbLike.setAttribute('aria-pressed', String(liked));
    lbLikeText.textContent = liked ? 'В любимчиках' : 'В любимчики';
    lbLikes.textContent = likesOf(p);
  }

  function populateLightbox(i) {
    lbIndex = (i + TOTAL) % TOTAL;
    const p = PHOTOS[lbIndex];
    lbImg.src = `assets/pins/${p.file}.jpg`;
    lbImg.alt = `${p.title} — котозайец. ${p.desc}`;
    lbImg.width = p.w;
    lbImg.height = p.h;
    lbImg.style.animation = 'none';
    void lbImg.offsetWidth;
    lbImg.style.animation = '';
    lbMedia.style.setProperty('--lb-bg', `url("assets/pins/${p.file}.jpg")`);
    lbTitle.textContent = p.title;
    lbDesc.textContent = p.desc;
    lbTags.innerHTML = p.tags
      .map((t) => `<span class="lb-tag" style="--dot:${catColor(t)}">${escapeHtml(t)}</span>`)
      .join('');
    lbCounter.textContent = `${pad2(lbIndex + 1)} / ${pad2(TOTAL)}`;
    syncLbLike();
  }

  function openLightbox(id) {
    const index = PHOTOS.findIndex((p) => p.id === Number(id));
    if (index < 0) return;
    if (lightbox.hidden) lastFocus = document.activeElement;
    populateLightbox(index);
    if (LIKES_API) refreshSharedLikes();
    lightbox.hidden = false;
    document.body.classList.add('lb-open');
    lbDialog.style.animation = 'none';
    void lbDialog.offsetWidth;
    lbDialog.style.animation = '';
    window.requestAnimationFrame(() => lbClose.focus({ preventScroll: true }));
    // подгрузим соседние кадры, чтобы листалось мгновенно
    [lbIndex - 1, lbIndex + 1].forEach((n) => {
      const p = PHOTOS[(n + TOTAL) % TOTAL];
      const pre = new Image();
      pre.src = `assets/pins/${p.file}.jpg`;
    });
  }

  function closeLightbox() {
    if (lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.classList.remove('lb-open');
    lbIndex = -1;
    if (lastFocus && typeof lastFocus.focus === 'function' && document.contains(lastFocus)) {
      lastFocus.focus({ preventScroll: true });
    }
    lastFocus = null;
  }

  function stepLightbox(dir) {
    if (lbIndex < 0) return;
    populateLightbox(lbIndex + dir);
  }

  function openRandom() {
    if (TOTAL < 2) { openLightbox(PHOTOS[0].id); return; }
    let r = lbIndex;
    while (r === lbIndex) r = Math.floor(Math.random() * TOTAL);
    openLightbox(PHOTOS[r].id);
  }

  lightbox.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) closeLightbox();
  });

  $('#lbPrev').addEventListener('click', () => stepLightbox(-1));
  $('#lbNext').addEventListener('click', () => stepLightbox(1));
  $('#lbShuffle').addEventListener('click', openRandom);

  lbLike.addEventListener('click', () => {
    if (lbIndex < 0) return;
    const id = PHOTOS[lbIndex].id;
    toggleLike(id);
    lbLike.classList.remove('pop');
    void lbLike.offsetWidth;
    lbLike.classList.add('pop');
    if (state.liked.has(id)) burstFrom($('svg', lbLike));
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.hidden) {
      if (e.key === 'Escape') { e.preventDefault(); closeLightbox(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); stepLightbox(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); stepLightbox(1); }
      else if (e.key === 'Tab') {
        const focusable = $$('button', lightbox).filter((el) => !el.disabled && el.offsetParent !== null);
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
      return;
    }
    // «/» — быстрый фокус на поиск
    const tag = (e.target && e.target.tagName) || '';
    if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
      e.preventDefault();
      searchInput.focus();
      searchInput.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  });

  // Свайпы в лайтбоксе
  let touchStartX = null;
  let touchStartY = null;
  lbStage.addEventListener('touchstart', (e) => {
    const t = e.changedTouches[0];
    touchStartX = t.clientX;
    touchStartY = t.clientY;
  }, { passive: true });
  lbStage.addEventListener('touchend', (e) => {
    if (touchStartX === null) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartX;
    const dy = t.clientY - touchStartY;
    touchStartX = touchStartY = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      stepLightbox(dx > 0 ? -1 : 1);
    }
  }, { passive: true });

  /* ---------- Случайный котозай ---------- */

  $$('#randomTop, #randomCta').forEach((btn) => btn.addEventListener('click', openRandom));

  /* ---------- Тема ---------- */

  const themeBtn = $('#themeToggle');
  const themeMeta = $('meta[name="theme-color"]');

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    if (themeMeta) themeMeta.setAttribute('content', theme === 'dark' ? '#15101D' : '#FFF6EC');
    themeBtn.setAttribute('aria-label', theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему');
  }

  const savedTheme = store.get(STORAGE.theme);
  const systemDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(savedTheme === 'dark' || savedTheme === 'light' ? savedTheme : (systemDark ? 'dark' : 'light'));

  themeBtn.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    store.set(STORAGE.theme, next);
  });

  /* ---------- Тост ---------- */

  const toastEl = $('#toast');
  function toast(message, ms = 2600) {
    toastEl.textContent = message;
    toastEl.classList.add('is-show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove('is-show'), ms);
  }

  /* ---------- Звук «мур-прыг» ---------- */

  let audioCtx = null;
  function playPurr() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audioCtx = audioCtx || new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const t = audioCtx.currentTime;
      const master = audioCtx.createGain();
      master.gain.setValueAtTime(0.0001, t);
      master.gain.exponentialRampToValueAtTime(0.09, t + 0.06);
      master.gain.setValueAtTime(0.09, t + 0.55);
      master.gain.exponentialRampToValueAtTime(0.0001, t + 0.95);
      master.connect(audioCtx.destination);

      const osc = audioCtx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(165, t);
      osc.frequency.linearRampToValueAtTime(230, t + 0.42);
      osc.frequency.linearRampToValueAtTime(180, t + 0.95);
      osc.connect(master);

      // лёгкая «вибрация» мурчания
      const lfo = audioCtx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 26;
      const lfoGain = audioCtx.createGain();
      lfoGain.gain.value = 0.03;
      lfo.connect(lfoGain);
      lfoGain.connect(master.gain);

      osc.start(t);
      lfo.start(t);
      osc.stop(t + 1);
      lfo.stop(t + 1);
    } catch { /* звук — необязательная роскошь */ }
  }

  /* ---------- Глажка котозайцев ---------- */

  const PET_EMOJI = ['🐰', '🐱', '💛', '💗', '🥕', '✨', '🐾', '💫', '🧡'];
  const petCountEl = $('#petCount');
  const petWordEl = $('#petWord');

  function updatePetCounter() {
    const n = Number(store.get(STORAGE.pets)) || 0;
    if (petCountEl) petCountEl.textContent = n;
    if (petWordEl) petWordEl.textContent = plural(n, ['раз', 'раза', 'раз']);
  }

  function spawnParticle(x, y, emoji, i) {
    const el = document.createElement('span');
    el.className = 'particle';
    el.textContent = emoji;
    el.setAttribute('aria-hidden', 'true');
    el.style.fontSize = `${18 + Math.random() * 14}px`;
    document.body.appendChild(el);

    const angle = (-90 + (Math.random() - 0.5) * 110) * (Math.PI / 180);
    const dist = 110 + Math.random() * 160;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist;
    const rot = (Math.random() - 0.5) * 220;

    const anim = el.animate([
      { transform: `translate(${x}px, ${y}px) translate(-50%, -50%) scale(.4) rotate(0deg)`, opacity: 0 },
      { transform: `translate(${x + dx * 0.45}px, ${y + dy * 0.65}px) translate(-50%, -50%) scale(1.2) rotate(${rot * 0.4}deg)`, opacity: 1, offset: 0.35 },
      { transform: `translate(${x + dx}px, ${y + dy}px) translate(-50%, -50%) scale(.65) rotate(${rot}deg)`, opacity: 0 },
    ], { duration: 850 + Math.random() * 500, delay: i * 28, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' });

    anim.onfinish = () => el.remove();
    anim.oncancel = () => el.remove();
  }

  function pet(ev) {
    const btn = ev.currentTarget;
    const r = btn.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;

    if (!reduceMotion) {
      for (let i = 0; i < 11; i++) {
        const ox = (Math.random() - 0.5) * r.width * 0.8;
        spawnParticle(cx + ox, cy, PET_EMOJI[i % PET_EMOJI.length], i);
      }
    }
    playPurr();

    const pets = (Number(store.get(STORAGE.pets)) || 0) + 1;
    store.set(STORAGE.pets, String(pets));
    updatePetCounter();
    btn.classList.remove('is-petted');
    void btn.offsetWidth;
    btn.classList.add('is-petted');

    const messages = [
      'Мур-прыг! Котозаяц растаял от удовольствия 💛',
      'Мяу-скок! Кажется, он стал ещё круглее 🥕',
      'Пух! Ушки сами собой обмякли от счастья 🐰',
      'Мур-прыг! Котозаяц довольно жмурится ✨',
    ];
    toast(pets % 10 === 0 ? `Мур-прыг! Ты погладил котозайцев уже ${pets} ${plural(pets, ['раз', 'раза', 'раз'])} — они в восторге 💛` : messages[pets % messages.length]);
  }

  $$('#petBtn, #petBtn2').forEach((btn) => btn.addEventListener('click', pet));

  /* ---------- Параллакс коллажа ---------- */

  const heroArt = $('#heroArt');
  const finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (heroArt && finePointer && !reduceMotion) {
    heroArt.addEventListener('pointermove', (e) => {
      const r = heroArt.getBoundingClientRect();
      const px = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
      const py = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
      heroArt.style.setProperty('--px', px.toFixed(3));
      heroArt.style.setProperty('--py', py.toFixed(3));
    });
    heroArt.addEventListener('pointerleave', () => {
      heroArt.style.setProperty('--px', '0');
      heroArt.style.setProperty('--py', '0');
    });
  }

  /* ---------- Появление секций ---------- */

  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- Шапка: тень и прогресс скролла ---------- */

  const header = $('.site-header');
  const onScroll = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 10);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    header.style.setProperty('--progress', p.toFixed(4));
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- Старт ---------- */

  function updateTotals() {
    $$('[data-kz-total]').forEach((el) => { el.textContent = TOTAL; });
    const meta = $('meta[name="description"]');
    if (meta) meta.setAttribute('content', meta.getAttribute('content').replace(/\d+(?= пушистых)/, TOTAL));
  }

  if (dailyDate) {
    const label = new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
    dailyDate.textContent = label.replace(' г.', '');
  }
  updateTotals();
  renderGallery();
  updateChipCounts();
  renderDaily(dailyForToday());
  updatePetCounter();

  // Общие лайки: подтягиваем счётчики и обновляем их, пока вкладка открыта.
  if (LIKES_API) {
    refreshSharedLikes({ initial: true });
    window.setInterval(() => {
      if (document.visibilityState === 'visible') refreshSharedLikes();
    }, LIKES_REFRESH_MS);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') refreshSharedLikes();
    });
    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE.likes) {
        state.liked = loadLiked();
        syncAllLikes();
        updateChipCounts();
        if (state.filter === 'liked') renderGallery();
      } else if (e.key === STORAGE.likesApplied) {
        state.applied = loadApplied();
        syncAllLikes();
      }
    });
  }

  // Прямая ссылка на фото: ?photo=<id> (такие ссылки бот оставляет в заявках)
  try {
    const wanted = Number(new URLSearchParams(window.location.search).get('photo'));
    if (wanted && PHOTOS.some((p) => p.id === wanted)) openLightbox(wanted);
  } catch { /* ignore */ }
})();
