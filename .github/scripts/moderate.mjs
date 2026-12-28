/* ============================================================
   Котозайцы — бот модерации заявок (GitHub Actions).

   События:
     • issues.opened  — если в заявке есть служебная пометка
       kz-submission:v1, бот создаёт метки, вешает «на модерации»
       и отвечает автору.
     • issues.labeled — хозяин галереи (у кого есть права записи)
       ставит метку «опубликовать» или «отклонено»:
         «опубликовать» → скачать фото из заявки, сжать в JPEG
            (до 1400 px), положить в assets/pins/, дописать запись
            в photos-extra.js, запушить, ответить ссылкой
            ?photo=<id>, повесить «опубликовано» и закрыть заявку;
         «отклонено» → вежливо отказать и закрыть заявку.
       Если опубликовать не вышло — бот пишет причину в заявку и
       снимает метку «опубликовать», чтобы можно было попробовать снова.

   Скрипт запускается из .github/workflows/moderate.yml.
   ============================================================ */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const TOKEN = process.env.GITHUB_TOKEN || '';
const REPO = process.env.GITHUB_REPOSITORY || '';
const EVENT_PATH = process.env.GITHUB_EVENT_PATH || '';

if (!TOKEN || !REPO || !EVENT_PATH) {
  console.error('Не заданы GITHUB_TOKEN / GITHUB_REPOSITORY / GITHUB_EVENT_PATH');
  process.exit(1);
}

const API = 'https://api.github.com';
const SITE_URL = 'https://alsonotshu.github.io/kotozaicy/';
const BASE_MAX_ID = 66;
const ALLOWED_TAGS = ['Милота', 'Пухляши', 'Парочки', 'Мемы', 'Еда', 'Праздник', 'Компания'];

const LABEL_REVIEW = 'на модерации';
const LABEL_APPROVE = 'опубликовать';
const LABEL_PUBLISHED = 'опубликовано';
const LABEL_REJECT = 'отклонено';

const LABEL_DEFS = {
  [LABEL_REVIEW]: { color: 'd4a72c', description: 'Заявка ждёт проверки хозяином галереи' },
  [LABEL_APPROVE]: { color: '2da44e', description: 'Добавьте метку — бот опубликует котозайца на сайте' },
  [LABEL_PUBLISHED]: { color: '6f42c1', description: 'Котозайец опубликован на сайте' },
  [LABEL_REJECT]: { color: 'cf222e', description: 'Отклонить заявку — бот ответит автору и закроет её' },
};

const EXTRA_FILE = 'photos-extra.js';
const PINS_DIR = path.join('assets', 'pins');
const EXTRA_HEADER = `/* ============================================================
   Котозайцы — фото, присланные посетителями и одобренные модератором
   Файл обновляется автоматически ботом (.github/workflows/moderate.yml).
   Руками лучше не трогать.
   ============================================================ */
`;

const log = (...args) => console.log(...args);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/* ---------- GitHub API ---------- */

async function api(method, route, body) {
  const res = await fetch(API + route, {
    method,
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'kotozaicy-moderator',
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) {
    let msg = text;
    try {
      const j = JSON.parse(text);
      msg = j.message || text;
    } catch { /* ignore */ }
    const err = new Error(`GitHub API ${method} ${route}: ${res.status} ${String(msg).slice(0, 300)}`);
    err.status = res.status;
    throw err;
  }
  if (!text) return null;
  try { return JSON.parse(text); } catch { return text; }
}

/* ---------- Метки ---------- */

const labelName = (l) => (typeof l === 'string' ? l : l && l.name);
const hasLabel = (issue, name) => (issue.labels || []).some((l) => labelName(l) === name);

async function ensureLabels(names) {
  const existing = new Set();
  for (let page = 1; page <= 10; page++) {
    const list = await api('GET', `/repos/${REPO}/labels?per_page=100&page=${page}`);
    if (!Array.isArray(list) || !list.length) break;
    for (const l of list) existing.add(l.name);
    if (list.length < 100) break;
  }
  for (const name of names) {
    if (existing.has(name)) continue;
    const def = LABEL_DEFS[name];
    if (!def) continue;
    try {
      await api('POST', `/repos/${REPO}/labels`, { name, color: def.color, description: def.description });
      log(`создана метка «${name}»`);
    } catch (e) {
      if (e.status !== 422) throw e;
    }
  }
}

async function addLabels(issueLike, names) {
  const num = issueLike.number;
  const have = new Set((issueLike.labels || []).map(labelName));
  const toAdd = names.filter((n) => !have.has(n));
  if (!toAdd.length) return;
  await api('POST', `/repos/${REPO}/issues/${num}/labels`, { labels: toAdd });
}

async function removeLabel(num, name) {
  try {
    await api('DELETE', `/repos/${REPO}/issues/${num}/labels/${encodeURIComponent(name)}`);
  } catch (e) {
    if (e.status !== 404) log(`не удалось снять метку «${name}»: ${e.message}`);
  }
}

async function comment(num, text) {
  await api('POST', `/repos/${REPO}/issues/${num}/comments`, { body: text });
}

/* ---------- Разбор заявки ---------- */

function isSubmission(issue) {
  const body = String(issue.body || '');
  if (body.includes('kz-submission:v1')) return true;
  return /^Котозайец\s*:/i.test(String(issue.title || '').trim());
}

function parseFields(body) {
  const get = (label) => {
    const re = new RegExp(`\\*\\*${label}:?\\*\\*:?[ \\t]*([^\\n]*)`, 'i');
    const m = String(body || '').match(re);
    return m ? m[1].trim() : '';
  };
  return {
    title: get('Название'),
    desc: get('Подпись'),
    mood: get('Настроение'),
    author: get('Автор'),
  };
}

function cleanText(value, max) {
  return String(value || '')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`~]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
    .trim();
}

function parseTags(str) {
  const parts = String(str || '').split(/[,;]+/).map((s) => s.trim()).filter(Boolean);
  const tags = [];
  for (const p of parts) {
    const found = ALLOWED_TAGS.find((t) => t.toLowerCase() === p.toLowerCase());
    if (found && !tags.includes(found)) tags.push(found);
  }
  if (!tags.length) tags.push('Милота');
  return tags.slice(0, 3);
}

/* ---------- Поиск и скачивание фото ---------- */

function extractImageUrls(body) {
  const src = String(body || '');
  const urls = [];
  const add = (raw) => {
    const clean = String(raw || '')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/[.,;]+$/g, '')
      .trim();
    if (!clean || urls.includes(clean)) return;
    try {
      const u = new URL(clean);
      if (u.protocol !== 'https:') return;
      const host = u.hostname.toLowerCase();
      const ok = host === 'github.com' || host.endsWith('.githubusercontent.com');
      if (!ok) return;
      urls.push(clean);
    } catch { /* ignore */ }
  };

  // 1) Вложения GitHub (картинка, вставленная в заявку через Ctrl+V)
  for (const m of src.matchAll(/https:\/\/github\.com\/user-attachments\/assets\/[A-Za-z0-9-]+/g)) add(m[0]);
  // 2) Markdown-картинки ![alt](url)
  for (const m of src.matchAll(/!\[[^\]]*\]\((https?:\/\/[^)\s]+)\)/g)) add(m[1]);
  // 3) HTML-картинки <img src="url">
  for (const m of src.matchAll(/<img[^>]+src=["'](https?:\/\/[^"']+)["']/gi)) add(m[1]);
  // 4) Голые ссылки на картинки
  for (const m of src.matchAll(/https?:\/\/[^\s)"'<>]+\.(?:png|jpe?g|webp|gif)(?:\?[^\s)"'<>]*)?/gi)) add(m[0]);

  return urls;
}

function looksLikeImage(buf, type) {
  if (String(type || '').toLowerCase().startsWith('image/')) return true;
  const hex = buf.subarray(0, 12).toString('hex');
  if (hex.startsWith('ffd8ff')) return true; // JPEG
  if (hex.startsWith('89504e470d0a1a0a')) return true; // PNG
  if (hex.startsWith('474946')) return true; // GIF
  if (hex.startsWith('52494646') && buf.subarray(8, 12).toString('latin1') === 'WEBP') return true;
  if (buf.subarray(4, 12).toString('latin1').includes('ftyp')) return true; // AVIF/HEIC
  return false;
}

async function downloadImage(url) {
  const attempts = [
    { Authorization: `Bearer ${TOKEN}`, 'User-Agent': 'kotozaicy-moderator', Accept: 'image/*,*/*;q=0.8' },
    { 'User-Agent': 'Mozilla/5.0 (compatible; kotozaicy-moderator)', Accept: 'image/*,*/*;q=0.8' },
  ];
  let lastErr = null;
  for (const headers of attempts) {
    let res;
    try {
      res = await fetch(url, { headers, redirect: 'follow' });
    } catch (e) {
      lastErr = new Error('ошибка сети: ' + (e && e.message ? e.message : e));
      continue;
    }
    if (!res.ok) {
      lastErr = new Error(`HTTP ${res.status}`);
      try { await res.arrayBuffer(); } catch { /* ignore */ }
      continue;
    }
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length > 30 * 1024 * 1024) throw new Error('фото больше 30 МБ');
    if (!buf.length) {
      lastErr = new Error('пустой файл');
      continue;
    }
    const type = (res.headers.get('content-type') || '').toLowerCase();
    if (!looksLikeImage(buf, type)) {
      lastErr = new Error('по ссылке не картинка (' + (type || 'неизвестный тип') + ')');
      continue;
    }
    return { buf, type };
  }
  throw lastErr || new Error('не удалось скачать фото');
}

/* ---------- ImageMagick ---------- */

function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, {
    encoding: 'utf8',
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
    ...opts,
  });
  return {
    code: r.status,
    out: (r.stdout || '').trim(),
    err: (r.stderr || '').trim(),
    error: r.error,
  };
}

let magickBin;
function getMagick() {
  if (magickBin !== undefined) return magickBin;
  for (const c of ['magick', 'convert']) {
    const r = run(c, ['-version']);
    if (r.code === 0 && /ImageMagick/i.test(r.out + r.err)) {
      magickBin = c;
      return c;
    }
  }
  magickBin = null;
  throw new Error('ImageMagick не установлен');
}

function convertToJpeg(src, dest) {
  const bin = getMagick();
  const r = run(bin, [
    src,
    '-auto-orient',
    '-resize', '1400x1400>',
    '-background', 'white',
    '-alpha', 'remove',
    '-alpha', 'off',
    '-strip',
    '-interlace', 'Plane',
    '-sampling-factor', '4:2:0',
    '-quality', '86',
    dest,
  ]);
  if (r.code !== 0) {
    const msg = (r.err || r.out || 'ошибка преобразования').split('\n').slice(-2).join(' ').slice(0, 300);
    throw new Error('ImageMagick: ' + msg);
  }
  if (!fs.existsSync(dest) || fs.statSync(dest).size < 1000) throw new Error('не удалось сохранить JPEG');
}

function getDimensions(file) {
  const bin = getMagick();
  const ident = bin === 'magick' ? 'magick' : 'identify';
  const args = bin === 'magick' ? ['identify', '-format', '%w %h', file] : ['-format', '%w %h', file];
  const r = run(ident, args);
  const m = (r.out || '').trim().match(/^(\d+)\s+(\d+)/);
  if (!m) throw new Error('не удалось узнать размер фото');
  return [Number(m[1]), Number(m[2])];
}

/* ---------- Slug, photos-extra.js, git ---------- */

const TRANSLIT = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y',
  к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f',
  х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
  і: 'i', ї: 'yi', є: 'ye', ґ: 'g', ў: 'u',
};

function translit(str) {
  return Array.from(String(str).toLowerCase()).map((ch) => (ch in TRANSLIT ? TRANSLIT[ch] : ch)).join('');
}

function slugify(text) {
  const s = translit(text)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 44)
    .replace(/-+$/g, '');
  return s || 'kotozay';
}

function uniqueSlug(base, dir) {
  let slug = base;
  let n = 2;
  const exists = (name) => fs.existsSync(path.join(dir, name + '.jpg'));
  while (exists(slug)) {
    slug = `${base.slice(0, 38)}-${n}`;
    n += 1;
  }
  return slug;
}

function readExtras(file) {
  if (!fs.existsSync(file)) return [];
  const src = fs.readFileSync(file, 'utf8');
  const m = src.match(/window\.KZ_EXTRA_PHOTOS\s*=\s*(\[[\s\S]*\])\s*;?/);
  if (!m) throw new Error('не удалось разобрать photos-extra.js');
  let arr;
  try { arr = JSON.parse(m[1]); } catch (e) { throw new Error('в photos-extra.js сломан JSON: ' + e.message); }
  if (!Array.isArray(arr)) throw new Error('в photos-extra.js не массив');
  return arr;
}

function writeExtras(file, extras) {
  const body = extras.map((p) => '  ' + JSON.stringify(p)).join(',\n');
  const text = EXTRA_HEADER + 'window.KZ_EXTRA_PHOTOS = [\n' + body + (body ? '\n' : '') + '];\n';
  fs.writeFileSync(file, text, 'utf8');
}

function git(args) {
  const r = run('git', args);
  if (r.error) throw new Error(`git ${args[0]}: ${r.error.message}`);
  if (r.code !== 0) throw new Error(`git ${args[0]}: ${(r.err || r.out || '').slice(0, 400)}`);
  return r.out;
}

function commitAndPush(files, message) {
  git(['config', 'user.name', 'kotozaicy-bot']);
  git(['config', 'user.email', '41898282+github-actions[bot]@users.noreply.github.com']);
  git(['add', '--', ...files]);
  if (!git(['status', '--porcelain'])) throw new Error('нечего коммитить — файлы не изменились');
  git(['commit', '-m', message]);
  try {
    git(['push']);
  } catch (e) {
    log('push не прошёл с первого раза, пробуем rebase: ' + e.message);
    git(['pull', '--rebase', '--autostash']);
    git(['push']);
  }
}

/* ---------- Сценарии ---------- */

async function onOpened(issue) {
  if (!isSubmission(issue)) {
    log('новая заявка без пометки kz-submission — не наша, пропускаем');
    return;
  }
  await ensureLabels(Object.keys(LABEL_DEFS));
  await addLabels(issue, [LABEL_REVIEW]);
  await comment(issue.number, [
    'Спасибо за заявку! 🐰',
    '',
    'Котозайец отправлен на модерацию. Хозяин галереи проверит фото и подпись: если всё в порядке, здесь появится ссылка на котозайца в галерее, а заявка закроется.',
    '',
    '_Если фото не вставилось в заявку — отредактируй её и вставь картинку в начало текста (Ctrl+V в поле описания)._',
  ].join('\n'));
  log(`заявка #${issue.number} взята на модерацию`);
}

async function publish(rawIssue) {
  const num = rawIssue.number;
  const issue = await api('GET', `/repos/${REPO}/issues/${num}`);
  if (hasLabel(issue, LABEL_PUBLISHED)) {
    await removeLabel(num, LABEL_APPROVE);
    log('уже опубликовано — пропускаем');
    return;
  }
  if (!isSubmission(issue)) throw new Error('это не заявка на котозайца (нет служебной пометки kz-submission:v1)');

  const fields = parseFields(issue.body || '');
  let title = cleanText(fields.title, 50);
  if (title.length < 2) title = 'Новый котозайец';
  const desc = cleanText(fields.desc, 220) || 'Серый пушистый котозайец, которого прислали в галерею.';
  const author = cleanText(fields.author, 40) || 'аноним';
  const tags = parseTags(fields.mood);

  const urls = extractImageUrls(issue.body || '');
  if (!urls.length) {
    throw new Error('в заявке нет фото. Попроси автора вставить картинку в текст заявки (Ctrl+V в поле описания) и добавь метку «опубликовать» ещё раз');
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kz-mod-'));
  let imagePath = null;
  const reasons = [];
  for (let i = 0; i < urls.length; i++) {
    try {
      const { buf, type } = await downloadImage(urls[i]);
      const src = path.join(tmpDir, `source-${i}.bin`);
      fs.writeFileSync(src, buf);
      const out = path.join(tmpDir, `out-${i}.jpg`);
      convertToJpeg(src, out);
      imagePath = out;
      log(`фото: ${urls[i]} → ${type}, ${buf.length} байт`);
      break;
    } catch (e) {
      reasons.push(e.message);
      log(`не подошло фото ${urls[i]}: ${e.message}`);
    }
  }
  if (!imagePath) throw new Error('не получилось скачать и обработать фото: ' + reasons.join('; '));

  const [w, h] = getDimensions(imagePath);

  const pinsAbs = path.resolve(PINS_DIR);
  fs.mkdirSync(pinsAbs, { recursive: true });
  const slug = uniqueSlug(slugify(title), pinsAbs);
  const destAbs = path.join(pinsAbs, slug + '.jpg');
  fs.copyFileSync(imagePath, destAbs);
  if (!fs.statSync(destAbs).size) throw new Error('получился пустой файл фото');

  const extraAbs = path.resolve(EXTRA_FILE);
  const extras = readExtras(extraAbs);
  const maxId = extras.reduce((m, p) => Math.max(m, Number(p && p.id) || 0), BASE_MAX_ID);
  const id = maxId + 1;
  const record = { id, file: slug, title, desc, tags, likes: 0, w, h };
  extras.push(record);
  writeExtras(extraAbs, extras);

  const relImg = path.posix.join('assets', 'pins', slug + '.jpg');
  commitAndPush([relImg, EXTRA_FILE], `Опубликован котозайец «${title}» (#${num})`);

  await comment(num, [
    `Готово! Котозайец «${title}» опубликован в галерее. 🐰`,
    '',
    `Посмотреть: ${SITE_URL}?photo=${id}`,
    `Автор заявки: ${author}.`,
    '',
    '_Страница обновится в течение пары минут после публикации._',
  ].join('\n'));

  try {
    const fresh = await api('GET', `/repos/${REPO}/issues/${num}`);
    await addLabels(fresh, [LABEL_PUBLISHED]);
  } catch {
    await addLabels(issue, [LABEL_PUBLISHED]);
  }
  await removeLabel(num, LABEL_REVIEW);
  await removeLabel(num, LABEL_APPROVE);
  await api('PATCH', `/repos/${REPO}/issues/${num}`, { state: 'closed', state_reason: 'completed' });
  log(`опубликовано: id=${id}, ${relImg}, ${w}x${h}`);
}

async function reject(rawIssue) {
  const num = rawIssue.number;
  const issue = await api('GET', `/repos/${REPO}/issues/${num}`);
  if (hasLabel(issue, LABEL_PUBLISHED)) {
    await removeLabel(num, LABEL_REJECT);
    log('уже опубликовано — отклонять поздно, метка «отклонено» снята');
    return;
  }
  if (!isSubmission(issue)) {
    log('не заявка на котозайца — пропускаем');
    return;
  }
  await ensureLabels([LABEL_REVIEW, LABEL_APPROVE, LABEL_REJECT]);
  if (issue.state === 'closed') {
    await removeLabel(num, LABEL_REVIEW);
    await removeLabel(num, LABEL_APPROVE);
    log('заявка уже закрыта — просто снимаем лишние метки');
    return;
  }
  await comment(num, [
    'Спасибо за заявку! 🙏',
    '',
    'К сожалению, этот котозайец не подходит для галереи. Здесь живут только серые пушистые вислоухие котозайцы — без повторов, лишнего текста и «страшилок» нейросетей. Но мы будем рады новым заявкам!',
  ].join('\n'));
  await removeLabel(num, LABEL_REVIEW);
  await removeLabel(num, LABEL_APPROVE);
  await api('PATCH', `/repos/${REPO}/issues/${num}`, { state: 'closed', state_reason: 'not_planned' });
  log(`заявка #${num} отклонена`);
}

async function handlePublishError(issue, e) {
  const msg = String(e && e.message ? e.message : e).slice(0, 600);
  log('публикация не удалась: ' + msg);
  try {
    await comment(issue.number, [
      '⚠️ Не получилось опубликовать котозайца автоматически.',
      '',
      'Причина: ' + msg,
      '',
      `Метка «${LABEL_APPROVE}» снята. Проверь заявку (её можно отредактировать) и добавь метку «${LABEL_APPROVE}» ещё раз.`,
    ].join('\n'));
  } catch (e2) {
    log('не удалось оставить комментарий: ' + (e2 && e2.message ? e2.message : e2));
  }
  try { await removeLabel(issue.number, LABEL_APPROVE); } catch { /* ignore */ }
  process.exitCode = 1;
}

/* ---------- Точка входа ---------- */

async function main() {
  const event = JSON.parse(fs.readFileSync(EVENT_PATH, 'utf8'));
  const issue = event.issue;
  if (!issue || issue.pull_request) {
    log('событие не про issue — пропускаем');
    return;
  }
  const action = event.action;
  if (action === 'opened') {
    await onOpened(issue);
    return;
  }
  if (action === 'labeled') {
    const label = event.label && event.label.name;
    if (label === LABEL_APPROVE) {
      try {
        await publish(issue);
      } catch (e) {
        await handlePublishError(issue, e);
      }
    } else if (label === LABEL_REJECT) {
      await reject(issue);
    } else {
      log(`метка «${label}» — ничего не делаем`);
    }
    return;
  }
  log(`действие «${action}» — ничего не делаем`);
}

// небольшая пауза не нужна, но sleep пригодится, если GitHub отдаёт свежие метки с задержкой
void sleep;

main().catch((e) => {
  console.error('ОШИБКА: ' + (e && e.stack ? e.stack : e));
  process.exitCode = 1;
});
