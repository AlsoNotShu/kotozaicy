/* ============================================================
   Котозайцы — форма «Прислать своего котозайца»
   Заявка уходит через GitHub Issues (префилл title/body),
   фото готовится в браузере (сжатие + буфер обмена для Ctrl+V).
   ============================================================ */
(() => {
  'use strict';

  const REPO = 'AlsoNotShu/kotozaicy';
  const MAX_SIDE = 1600;
  const MAX_FILE_MB = 20;
  const MIN_SIDE = 200;

  const form = document.getElementById('submitForm');
  if (!form) return;

  const $ = (sel) => document.querySelector(sel);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const fileInput = $('#submitFile');
  const dropzone = $('#dropzone');
  const dropEmpty = $('#dropEmpty');
  const dropFilled = $('#dropFilled');
  const dropPreview = $('#dropPreview');
  const dropName = $('#dropName');
  const dropMeta = $('#dropMeta');
  const titleInput = $('#submitTitle');
  const descInput = $('#submitDesc');
  const moodInput = $('#submitMood');
  const mood2Input = $('#submitMood2');
  const authorInput = $('#submitAuthor');
  const consentInput = $('#submitConsent');
  const titleCount = $('#titleCount');
  const descCount = $('#descCount');
  const errPhoto = $('#errPhoto');
  const errText = $('#errText');
  const errMisc = $('#errMisc');
  const submitBtn = $('#submitBtn');
  const done = $('#submitDone');
  const doneTitle = $('#submitDoneTitle');
  const doneHint = $('#submitDoneHint');
  const ghLink = $('#submitGhLink');
  const copyAgainBtn = $('#submitCopyAgain');
  const downloadLink = $('#submitDownload');
  const copyStatus = $('#submitCopyStatus');
  const passport = $('#passport');
  const passportImg = $('#passportImg');
  const passportEmpty = $('#passportEmpty');
  const passportTitle = $('#passportTitle');
  const passportDesc = $('#passportDesc');
  const passportTags = $('#passportTags');

  const state = { photo: null, busy: false, urls: [] };

  /* ---------- Утилиты ---------- */

  const fmtSize = (bytes) => {
    if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} КБ`;
    return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} МБ`;
  };

  function translit(str) {
    const map = { а:'a', б:'b', в:'v', г:'g', д:'d', е:'e', ё:'e', ж:'zh', з:'z', и:'i', й:'y', к:'k', л:'l', м:'m', н:'n', о:'o', п:'p', р:'r', с:'s', т:'t', у:'u', ф:'f', х:'h', ц:'c', ч:'ch', ш:'sh', щ:'sch', ъ:'', ы:'y', ь:'', э:'e', ю:'yu', я:'ya' };
    return String(str).toLowerCase().split('').map((ch) => (ch in map ? map[ch] : ch)).join('')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'kotozay';
  }

  function canvasToBlob(canvas, type, quality) {
    return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
  }

  function loadImage(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('image load failed'));
      img.src = url;
    });
  }

  function showErr(el, msg) {
    if (!el) return;
    el.textContent = msg || '';
    el.hidden = !msg;
  }

  /* ---------- Фото ---------- */

  function resetPhoto() {
    state.urls.forEach((u) => URL.revokeObjectURL(u));
    state.urls = [];
    state.photo = null;
    fileInput.value = '';
    dropFilled.hidden = true;
    dropEmpty.hidden = false;
    dropzone.classList.remove('is-filled', 'is-drag');
    dropPreview.removeAttribute('src');
    passportImg.hidden = true;
    passportImg.removeAttribute('src');
    passportEmpty.hidden = false;
    passport.classList.remove('has-photo');
    updatePassport();
  }

  async function acceptFile(file) {
    if (!file) return;
    showErr(errPhoto, '');
    const typeOk = ['image/jpeg', 'image/png', 'image/webp'].includes(file.type)
      || /\.(jpe?g|png|webp)$/i.test(file.name || '');
    if (!typeOk) {
      showErr(errPhoto, 'Нужен JPG, PNG или WebP — другие форматы не подойдут. Выбери картинку с расширением .jpg, .png или .webp.');
      return;
    }
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      showErr(errPhoto, `Файл слишком большой (${fmtSize(file.size)}). Нужен файл до ${MAX_FILE_MB} МБ — сожми фото или сделай скриншот.`);
      return;
    }

    dropzone.classList.add('is-busy');
    const srcUrl = URL.createObjectURL(file);
    let img;
    try {
      img = await loadImage(srcUrl);
      if (img.naturalWidth < MIN_SIDE || img.naturalHeight < MIN_SIDE) {
        throw new Error('small');
      }
    } catch (err) {
      URL.revokeObjectURL(srcUrl);
      dropzone.classList.remove('is-busy');
      showErr(errPhoto, err && err.message === 'small'
        ? `Фото слишком маленькое (${img ? `${img.naturalWidth}×${img.naturalHeight}` : 'меньше 200×200'}). Нужно хотя бы ${MIN_SIDE}×${MIN_SIDE} пикселей.`
        : 'Не получилось открыть эту картинку. Попробуй другой файл — JPG, PNG или WebP.');
      return;
    }
    URL.revokeObjectURL(srcUrl);

    try {
      const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
      if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, w, h);

      const [jpegBlob, pngBlob] = await Promise.all([
        canvasToBlob(canvas, 'image/jpeg', 0.86),
        canvasToBlob(canvas, 'image/png'),
      ]);
      if (!jpegBlob) throw new Error('encode');

      // подчистим прошлые ссылки
      state.urls.forEach((u) => URL.revokeObjectURL(u));
      const jpegUrl = URL.createObjectURL(jpegBlob);
      state.urls = [jpegUrl];
      state.photo = {
        originalName: file.name || 'kotozyayets.jpg',
        jpegBlob,
        pngBlob,
        jpegUrl,
        w,
        h,
      };

      dropPreview.src = jpegUrl;
      dropName.textContent = file.name || 'Фото котозайца';
      dropMeta.textContent = `${w}×${h} px · ${fmtSize(jpegBlob.size)}${scale < 1 ? ' · уменьшено для сайта' : ''}`;
      dropEmpty.hidden = true;
      dropFilled.hidden = false;
      dropzone.classList.add('is-filled');

      passportImg.src = jpegUrl;
      passportImg.hidden = false;
      passportEmpty.hidden = true;
      passport.classList.add('has-photo');
    } catch (err) {
      showErr(errPhoto, 'Не получилось обработать это фото. Попробуй другую картинку — JPG, PNG или WebP.');
    } finally {
      dropzone.classList.remove('is-busy');
      fileInput.value = '';
    }
  }

  /* ---------- Копирование фото в буфер ---------- */

  async function copyPhoto() {
    const p = state.photo;
    if (!p) return false;
    try {
      if (!navigator.clipboard || typeof window.ClipboardItem === 'undefined') return false;
      const blob = p.pngBlob || p.jpegBlob;
      const type = p.pngBlob ? 'image/png' : 'image/jpeg';
      await navigator.clipboard.write([new window.ClipboardItem({ [type]: blob })]);
      return true;
    } catch (err) {
      return false;
    }
  }

  /* ---------- Паспорт-превью ---------- */

  function currentTags() {
    const tags = [];
    [moodInput.value, mood2Input.value].forEach((t) => {
      if (t && !tags.includes(t)) tags.push(t);
    });
    return tags.length ? tags : ['Милота'];
  }

  function updatePassport() {
    const title = titleInput.value.trim();
    const desc = descInput.value.trim();
    passportTitle.textContent = title || 'Имя котозайца';
    passportDesc.textContent = desc || 'и пара слов о характере…';
    passportTitle.classList.toggle('is-placeholder', !title);
    passportDesc.classList.toggle('is-placeholder', !desc);
    passportTags.textContent = currentTags().map((t) => `#${t.toLowerCase()}`).join(' ');
  }

  function updateCounters() {
    titleCount.textContent = titleInput.value.length;
    descCount.textContent = descInput.value.length;
  }

  /* ---------- Валидация ---------- */

  function validate() {
    showErr(errPhoto, '');
    showErr(errText, '');
    showErr(errMisc, '');
    const errors = [];
    let firstFocus = null;

    const title = titleInput.value.trim().replace(/\s+/g, ' ');
    const desc = descInput.value.trim().replace(/\s+/g, ' ');
    const author = authorInput.value.trim().replace(/\s+/g, ' ').slice(0, 30);

    if (!state.photo) {
      showErr(errPhoto, 'Сначала добавь фото котозайца — нажми на облачко выше или перетащи картинку.');
      errors.push('photo');
      firstFocus = firstFocus || dropzone;
    }
    if (title.length < 2) {
      errors.push('Заполни «Имя котозайца» — хотя бы 2 символа.');
      firstFocus = firstFocus || titleInput;
    }
    if (desc.length < 10) {
      errors.push('Добавь «Подпись» — расскажи о характере хотя бы в 10 символах.');
      firstFocus = firstFocus || descInput;
    }
    if (errors.length) showErr(errText, errors.join(' '));
    if (!consentInput.checked) {
      showErr(errMisc, 'Подтверди, что это настоящий серый котозайец, и согласие на публикацию.');
      firstFocus = firstFocus || consentInput;
    }
    if (firstFocus) firstFocus.focus({ preventScroll: false });
    return { ok: errors.length === 0 && consentInput.checked, title, desc, author, tags: currentTags() };
  }

  /* ---------- Сборка заявки ---------- */

  function buildIssueUrl(data) {
    const body = [
      '### 🐰 Заявка на котозайца',
      '',
      '**Фото:** (вставь сюда картинку — Ctrl+V)',
      '',
      `**Название:** ${data.title}`,
      `**Подпись:** ${data.desc}`,
      `**Настроение:** ${data.tags.join(', ')}`,
      `**Автор:** ${data.author || 'аноним'}`,
      '',
      '<!-- kz-submission:v1 -->',
    ].join('\n');
    const title = `Котозайец: ${data.title}`;
    return `https://github.com/${REPO}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
  }

  function setCopyStatus(ok, viaButton) {
    copyStatus.classList.toggle('is-warn', !ok);
    if (ok) {
      copyStatus.textContent = viaButton
        ? 'Готово, фото снова в буфере обмена. Ставь курсор в начало текста заявки на GitHub и жми Ctrl+V (на Mac — ⌘+V).'
        : 'Фото уже скопировано в буфер обмена — в тексте заявки на GitHub просто нажми Ctrl+V (на Mac — ⌘+V).';
    } else {
      copyStatus.textContent = 'Браузер не разрешил скопировать фото автоматически. Нажми «Скачать фото» и перетащи файл в текст заявки на GitHub (или нажми «Скопировать фото ещё раз»).';
    }
  }

  function showDone({ issueUrl, opened, copied, slug }) {
    done.hidden = false;
    ghLink.href = issueUrl;
    downloadLink.href = state.photo.jpegUrl;
    downloadLink.download = `${slug}.jpg`;
    doneHint.textContent = opened
      ? 'GitHub открылся в новой вкладке. Если нет — нажми кнопку «Открыть GitHub».'
      : 'Нажми «Открыть GitHub» — откроется страница новой заявки с уже заполненным текстом.';
    setCopyStatus(copied, false);
    state.lastIssueUrl = issueUrl;
    state.lastSlug = slug;

    window.requestAnimationFrame(() => {
      done.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      try { doneTitle.focus({ preventScroll: true }); } catch { /* ignore */ }
    });
  }

  /* ---------- События формы ---------- */

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (state.busy) return;
    const res = validate();
    if (!res.ok) return;

    state.busy = true;
    submitBtn.disabled = true;
    submitBtn.classList.add('is-loading');
    const originalHtml = submitBtn.innerHTML;

    const issueUrl = buildIssueUrl(res);
    const slug = translit(res.title) || 'kotozay';
    const copied = await copyPhoto();

    let opened = false;
    try {
      const win = window.open(issueUrl, '_blank');
      if (win) {
        opened = true;
        try { win.opener = null; } catch { /* ignore */ }
      }
    } catch { opened = false; }

    showDone({ issueUrl, opened, copied, slug });

    submitBtn.disabled = false;
    submitBtn.classList.remove('is-loading');
    submitBtn.innerHTML = originalHtml;
    state.busy = false;
  });

  copyAgainBtn.addEventListener('click', async () => {
    copyAgainBtn.disabled = true;
    const ok = await copyPhoto();
    copyAgainBtn.disabled = false;
    setCopyStatus(ok, true);
  });

  // Dropzone: клик, клавиатура
  dropzone.addEventListener('click', (e) => {
    if (e.target.closest('button')) return;
    if (state.photo && e.target.closest('#dropFilled') && !e.target.closest('.dropzone-btns')) {
      // клик по превью тоже открывает выбор файла — это удобно
    }
    fileInput.click();
  });
  dropzone.addEventListener('keydown', (e) => {
    if (e.target !== dropzone) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fileInput.click();
    }
  });
  $('#dropReplace').addEventListener('click', () => fileInput.click());
  $('#dropRemove').addEventListener('click', () => { resetPhoto(); showErr(errPhoto, ''); });

  fileInput.addEventListener('change', () => {
    if (fileInput.files && fileInput.files[0]) acceptFile(fileInput.files[0]);
  });

  ['dragenter', 'dragover'].forEach((ev) => {
    dropzone.addEventListener(ev, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropzone.classList.add('is-drag');
    });
  });
  dropzone.addEventListener('dragleave', (e) => {
    if (!dropzone.contains(e.relatedTarget)) dropzone.classList.remove('is-drag');
  });
  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    e.stopPropagation();
    dropzone.classList.remove('is-drag');
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) acceptFile(file);
  });
  // чтобы промах мимо зоны не открывал файл в браузере
  window.addEventListener('dragover', (e) => {
    if (e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files')) e.preventDefault();
  });
  window.addEventListener('drop', (e) => {
    if (e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files')) e.preventDefault();
  });

  // Вставка картинки из буфера (Ctrl+V) прямо в форму
  form.addEventListener('paste', (e) => {
    const items = e.clipboardData && e.clipboardData.items;
    if (!items) return;
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (it.kind === 'file' && /^image\//.test(it.type)) {
        const file = it.getAsFile();
        if (file) {
          e.preventDefault();
          acceptFile(file);
          return;
        }
      }
    }
  });

  titleInput.addEventListener('input', () => {
    updateCounters();
    updatePassport();
    showErr(errText, '');
  });
  descInput.addEventListener('input', () => {
    updateCounters();
    updatePassport();
    showErr(errText, '');
  });
  moodInput.addEventListener('change', updatePassport);
  mood2Input.addEventListener('change', updatePassport);
  consentInput.addEventListener('change', () => showErr(errMisc, ''));

  // Автор из формы не участвует в паспорте
  updateCounters();
  updatePassport();
})();
