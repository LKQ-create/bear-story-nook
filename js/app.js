/* ==========================================================
   小熊故事屋 · 前端交互
   ========================================================== */

const app = document.getElementById('app');
const toastEl = document.getElementById('toast');
const favCountEl = document.getElementById('favCount');
const headerEl = document.querySelector('.site-header');
const menuToggle = document.getElementById('menuToggle');
const mainNav = document.querySelector('.main-nav');

let uidCounter = 0;
const uid = () => `art${++uidCounter}`;

/* ---------------- 工具函数 ---------------- */
function getFavorites() {
  try { return JSON.parse(localStorage.getItem('bear_story_favs') || '[]'); }
  catch (e) { return []; }
}
function saveFavorites(list) {
  try { localStorage.setItem('bear_story_favs', JSON.stringify(list)); }
  catch (e) { /* 隐私模式下忽略 */ }
  updateFavCount();
}
function updateFavCount() { favCountEl.textContent = getFavorites().length; }
function isFav(id) { return getFavorites().includes(id); }
function toggleFav(id) {
  const list = getFavorites();
  const i = list.indexOf(id);
  if (i >= 0) { list.splice(i, 1); showToast('已从收藏中移除'); }
  else { list.push(id); showToast('已加入我的收藏 ⭐'); }
  saveFavorites(list);
  const on = list.includes(id);
  document.querySelectorAll(`[data-fav="${id}"]`).forEach(btn => {
    btn.classList.toggle('on', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (btn.classList.contains('fav-text-btn')) btn.textContent = on ? '★ 已收藏' : '☆ 收藏故事';
    if (btn.classList.contains('icon-btn')) btn.textContent = on ? '★' : '☆';
  });
}
let toastTimer;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1900);
}
function esc(str) {
  return String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function findStory(id) { return STORIES.find(s => s.id === id); }

/* ---------------- SVG 插画生成 ---------------- */
function star(cx, cy, r, color = '#fff4d2', opacity = 1) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const ang = (Math.PI / 5) * i - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * .42;
    pts.push(`${cx + Math.cos(ang) * rad},${cy + Math.sin(ang) * rad}`);
  }
  return `<polygon points="${pts.join(' ')}" fill="${color}" opacity="${opacity}"/>`;
}

const SCENE_ART = {
  night: () => `
    <rect width="400" height="300" fill="#354469"/>
    <circle cx="315" cy="66" r="38" fill="#f6e7b4"/>
    <circle cx="300" cy="56" r="35" fill="#354469"/>
    ${star(90, 58, 8)}${star(155, 40, 5)}${star(230, 90, 6, '#fff4d2', .85)}
    ${star(55, 120, 5, '#fff4d2', .7)}${star(190, 145, 4, '#fff4d2', .8)}
    ${star(118, 105, 7, '#f2c879')}
    <circle cx="118" cy="105" r="22" fill="#f2c879" opacity=".13"/>
    <path d="M0 235 Q90 195 175 232 T400 218 V300 H0Z" fill="#273354"/>
    <path d="M0 265 Q110 230 220 262 T400 250 V300 H0Z" fill="#1d2742"/>
    ${star(212, 201, 7, '#f2c879')}
  `,
  forest: () => `
    <rect width="400" height="300" fill="#dcebd9"/>
    <circle cx="322" cy="62" r="34" fill="#f7d98c"/>
    <circle cx="322" cy="62" r="46" fill="#f7d98c" opacity=".16"/>
    <path d="M0 215 Q100 175 210 212 T400 195 V300 H0Z" fill="#bcd5b1"/>
    <path d="M0 250 Q120 218 240 250 T400 238 V300 H0Z" fill="#a3c39b"/>
    <g fill="#7fa77e">
      <path d="M50 205 l26 -75 26 75z"/><path d="M305 200 l30 -88 30 88z"/>
    </g>
    <rect x="72" y="200" width="8" height="26" fill="#9b7c62"/>
    <rect x="329" y="195" width="9" height="28" fill="#9b7c62"/>
    <g fill="#e9a88b">
      <path d="M100 240 q0 -22 14 -22 q14 0 14 22z"/><path d="M270 252 q0 -18 12 -18 q12 0 12 18z"/>
    </g>
    <rect x="109" y="238" width="10" height="14" rx="4" fill="#f6ead8"/>
    <rect x="277" y="250" width="9" height="12" rx="4" fill="#f6ead8"/>
    <g stroke="#9dbfd4" stroke-width="3" stroke-linecap="round" opacity=".8">
      <path d="M180 50 l-6 12"/><path d="M220 72 l-6 12"/><path d="M145 88 l-6 12"/><path d="M258 110 l-6 12"/>
    </g>
    <path d="M0 280 Q200 250 400 282" fill="none" stroke="#fff" stroke-width="3" opacity=".45"/>
  `,
  moon: (uid) => `
    <rect width="400" height="300" fill="#3c4c74"/>
    <circle cx="285" cy="100" r="64" fill="#f5e6b8"/>
    <circle cx="262" cy="78" r="10" fill="#e6d39f" opacity=".55"/>
    <circle cx="305" cy="118" r="7" fill="#e6d39f" opacity=".5"/>
    ${star(70, 55, 6)}${star(140, 90, 4, '#fff4d2', .8)}${star(195, 45, 5)}
    ${star(365, 40, 4, '#fff4d2', .7)}${star(50, 150, 5, '#fff4d2', .6)}
    <g fill="#f7f1e4" opacity=".82">
      <ellipse cx="110" cy="180" rx="58" ry="20"/>
      <ellipse cx="150" cy="169" rx="38" ry="16"/>
      <ellipse cx="330" cy="205" rx="52" ry="18"/>
    </g>
    <g transform="translate(200 190) rotate(-8)">
      <defs><clipPath id="${uid}-env"><rect x="-46" y="-28" width="92" height="58" rx="7"/></clipPath></defs>
      <rect x="-43" y="-23" width="92" height="58" rx="7" fill="#263050" opacity=".28"/>
      <rect x="-46" y="-28" width="92" height="58" rx="7" fill="#fbf5e8"/>
      <g clip-path="url(#${uid}-env)">
        <path d="M-46 30 L0 4 L46 30" fill="none" stroke="#e7d9bf" stroke-width="2" stroke-linecap="round"/>
        <path d="M-46 -28 L0 4 L46 -28 Z" fill="#f2e7d2" stroke="#ddcdae" stroke-width="1.6" stroke-linejoin="round"/>
      </g>
      <circle cx="0" cy="4" r="10" fill="#e58f79" stroke="#ce7561" stroke-width="1.4"/>
      <path d="M0 -0.8 L1.5 2.4 L5 2.9 L2.5 5.3 L3.2 8.7 L0 7 L-3.2 8.7 L-2.5 5.3 L-5 2.9 L-1.5 2.4 Z" fill="#fff3e6" opacity=".92"/>
      <g transform="translate(24 -25) rotate(6)">
        <rect width="15" height="12" rx="2" fill="#fffdf7" stroke="#d9c2a5" stroke-width="1.2"/>
        <path d="M2 9.5 l4 -6 3 3.5 3 -4 2.5 6.5z" fill="#9dbfd4"/>
        <circle cx="11.5" cy="3.5" r="1.7" fill="#f2c879"/>
      </g>
    </g>
  `,
  courage: () => `
    <rect width="400" height="300" fill="#f7e4cb"/>
    <circle cx="312" cy="70" r="34" fill="#f2c879"/>
    <circle cx="312" cy="70" r="46" fill="#f2c879" opacity=".16"/>
    ${star(64, 84, 6, '#fff8e8')}${star(108, 128, 4, '#fff8e8')}
    <path d="M0 212 Q120 170 230 208 T400 192 V300 H0Z" fill="#e6c79b"/>
    <path d="M0 252 Q140 218 260 250 T400 238 V300 H0Z" fill="#c9a97e"/>
    <path d="M108 300 Q140 258 168 226" fill="none" stroke="#fff4df" stroke-width="5" stroke-dasharray="10 12" opacity=".8"/>
    <g transform="translate(188 178) rotate(-6)">
      <circle cx="0" cy="-24" r="46" fill="#fff4d2" opacity=".28"/>
      <path d="M-42 -18 Q-47 28 -30 46 Q0 56 30 46 Q47 28 42 -18 Z" fill="#9dbfd4"/>
      <ellipse cx="0" cy="-19" rx="42" ry="14" fill="#bcd6e8"/>
      <ellipse cx="0" cy="-19" rx="31" ry="9" fill="#6f97b6"/>
      ${star(0, 14, 10, '#fff4d2')}
      ${star(-16, -48, 8, '#fff4d2')}
      ${star(8, -70, 11, '#f2c879')}
      ${star(30, -44, 6, '#fff4d2')}
      <circle cx="-30" cy="-60" r="3" fill="#f2c879" opacity=".9"/>
      <circle cx="22" cy="-84" r="2.5" fill="#fff4d2" opacity=".9"/>
    </g>
  `,
  spring: () => `
    <rect width="400" height="300" fill="#e7f0dc"/>
    <circle cx="330" cy="60" r="30" fill="#f7d98c" opacity=".85"/>
    <path d="M0 205 Q110 170 220 205 T400 190 V300 H0Z" fill="#c6dcb6"/>
    <path d="M0 250 Q130 220 260 250 T400 238 V300 H0Z" fill="#a9c99a"/>
    <g stroke="#7fa77e" stroke-width="3" stroke-linecap="round">
      <path d="M70 262 v-30"/><path d="M130 275 v-36"/><path d="M295 267 v-32"/>
    </g>
    <g fill="#e9a88b">
      <circle cx="70" cy="228" r="7"/><circle cx="130" cy="236" r="8"/><circle cx="295" cy="232" r="7"/>
    </g>
    <g fill="#f2c879"><circle cx="70" cy="228" r="3"/><circle cx="130" cy="236" r="3.5"/><circle cx="295" cy="232" r="3"/></g>
    <g fill="#9dbfd4" opacity=".9">
      <ellipse cx="205" cy="105" rx="9" ry="5" transform="rotate(-25 205 105)"/>
      <ellipse cx="222" cy="98" rx="9" ry="5" transform="rotate(25 222 98)"/>
    </g>
    <path d="M213 103 q-5 -16 -14 -20 M215 103 q6 -15 16 -18" fill="none" stroke="#7b6b5e" stroke-width="1.6"/>
    <path d="M0 282 Q200 262 400 284" fill="none" stroke="#fff" stroke-width="3" opacity=".5"/>
  `,
  bedtime: () => `
    <rect width="400" height="300" fill="#e8e1ef"/>
    <rect x="72" y="34" width="256" height="190" rx="18" fill="#3d4a70"/>
    <circle cx="265" cy="88" r="27" fill="#f6e7b4"/>
    ${star(125, 80, 6)}${star(180, 120, 4, '#fff4d2', .8)}${star(220, 70, 5)}
    <path d="M200 34 V224 M72 130 H328" stroke="#f4eee2" stroke-width="7"/>
    <rect x="64" y="26" width="272" height="206" rx="22" fill="none" stroke="#c9b9d4" stroke-width="9"/>
    <path d="M0 254 Q100 230 200 254 T400 246 V300 H0Z" fill="#cbbdd8"/>
    <rect x="120" y="240" width="180" height="36" rx="16" fill="#f7f1e4"/>
    <rect x="136" y="226" width="66" height="26" rx="12" fill="#fffaf0"/>
    <text x="252" y="205" font-family="sans-serif" font-size="20" fill="#fffaf0" font-weight="bold">z z z</text>
  `
};

function sceneSVG(sceneKey, label = '故事插画') {
  const id = uid();
  const art = (SCENE_ART[sceneKey] || SCENE_ART.night)(id);
  return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(label)}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <filter id="${id}-soft"><feGaussianBlur stdDeviation="8"/></filter>
    </defs>
    ${art}
  </svg>`;
}

function favButton(id, extraClass = '') {
  const on = isFav(id);
  return `<button class="fav-btn ${on ? 'on' : ''} ${extraClass}" data-fav="${id}" aria-label="${on ? '取消收藏' : '收藏故事'}" aria-pressed="${on}">
    <svg viewBox="0 0 24 24" fill="${on ? 'currentColor' : 'none'}" aria-hidden="true"><path d="M12 20.3s-7.6-4.6-9.3-9C1.4 7.4 3.4 4 7 4c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.6 0 5.6 3.4 4.3 7.3-1.7 4.4-9.3 9-9.3 9z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>
  </button>`;
}

/* ---------------- 路由 ---------------- */
function parseRoute() {
  const raw = (location.hash || '#/home').replace(/^#\/?/, '');
  const [path, query = ''] = raw.split('?');
  const parts = path.split('/');
  const params = {};
  query.split('&').filter(Boolean).forEach(pair => {
    const [k, v] = pair.split('=');
    params[k] = decodeURIComponent(v || '');
  });
  return { view: parts[0] || 'home', param: parts[1], params };
}

function navigate(hash) {
  if (location.hash === hash) render();
  else location.hash = hash;
}

/* ---------------- 页面渲染 ---------------- */
function renderHome() {
  return `<div class="page">
    <section class="hero hero-minimal">
      <div class="hero-glow" aria-hidden="true"></div>
      <div class="hero-motion-stage" id="heroMotionStage" aria-label="小熊随指针抬头动画">
        <canvas class="hero-motion-canvas" id="heroMotionCanvas"></canvas>
        <video class="hero-motion-video" id="heroMotionVideo" muted playsinline preload="auto" poster="素材/motion-head/final/poster-alpha.png"></video>
        <img class="hero-motion-poster" id="heroMotionPoster" src="素材/motion-head/final/poster-alpha.png" alt="戴蓝色星星围兜的小熊侧身低头看书">
        <span class="float-star s1">✦</span>
        <span class="float-star s2">✧</span>
        <span class="float-star s3">✦</span>
      </div>
      <a class="btn btn-primary hero-cta" href="#/library">开始听故事
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
      </a>
    </section>
  </div>`;
}

let libraryState = { cat: '全部', age: '全部年龄', keyword: '', list: [] };

function renderLibrary(params = {}) {
  libraryState = { cat: params.cat || '全部', age: '全部年龄', keyword: '', list: [] };
  return `<div class="page library-page">
    <div class="wrap">
      <div class="page-head">
        <span class="eyebrow">STORY BOOK</span>
        <h1 style="font-size:clamp(32px,4.5vw,52px);margin-top:14px">故事书架</h1>
        <p>今晚想听哪一个？慢慢挑，每一个都是温柔的陪伴。</p>
      </div>
      <div class="toolbar">
        <label class="search-box">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M16 16l5 5"/></svg>
          <input type="search" id="storySearch" placeholder="搜索故事名字或关键词…" autocomplete="off">
        </label>
        <div class="filter-chips" id="catChips">
          ${CATEGORIES.map(c => `<button class="chip ${c === libraryState.cat ? 'active' : ''}" data-cat="${c}">${c}</button>`).join('')}
        </div>
        <select class="age-select" id="ageSelect" aria-label="按年龄筛选">
          ${AGES.map(a => `<option value="${a}" ${a === libraryState.age ? 'selected' : ''}>${a}</option>`).join('')}
        </select>
      </div>
      <p class="result-note" id="resultNote"></p>
      <div class="story-list" id="storyList"></div>
    </div>
  </div>`;
}

function getLibraryList() {
  const { cat, age, keyword } = libraryState;
  return STORIES.filter(s => {
    const catOk = cat === '全部' || s.category === cat;
    const ageOk = age === '全部年龄' || s.age === age || (age === '3-5岁' && s.age === '3-6岁') || (age === '6-8岁' && s.age === '5-8岁');
    const kw = keyword.trim().toLowerCase();
    const kwOk = !kw || (s.title + s.desc + s.subtitle + s.category).toLowerCase().includes(kw);
    return catOk && ageOk && kwOk;
  });
}

function storyListItem(story) {
  return `<article class="story-row">
    <div class="story-row-art" data-open="${story.id}">
      ${sceneSVG(story.scene, story.title)}
      ${favButton(story.id)}
    </div>
    <div class="story-row-body">
      <h3 class="story-row-title">${esc(story.title)}</h3>
      <p class="story-row-sub">${esc(story.subtitle)}</p>
      <p class="story-row-desc">${esc(story.desc)}</p>
      <div class="story-row-actions">
        <button class="btn btn-primary" data-open="${story.id}">听这个故事 →</button>
      </div>
    </div>
  </article>`;
}

function updateLibraryList() {
  const listEl = document.getElementById('storyList');
  if (!listEl) return;
  const list = getLibraryList();
  libraryState.list = list;
  const note = document.getElementById('resultNote');
  if (note) note.textContent = list.length ? `找到 ${list.length} 个故事` : '没有找到匹配的故事';
  listEl.innerHTML = list.length
    ? list.map(storyListItem).join('')
    : `<div class="empty-state"><div class="empty-art">🔍</div><h3>没有找到匹配的故事</h3><p>换个关键词或分类试试看吧。</p><button class="btn btn-primary" id="libReset" style="margin-top:18px">清空筛选</button></div>`;
}

/* ---------------- 阅读器 ---------------- */
// autoNext: 是否为连续朗读（读完自动翻页）; pageDone: 当前页是否已读完待翻页
// gen: 朗读代次，翻页/停止时递增以作废旧 utterance 的回调; autoTimer: 自动翻页定时器
const reader = { story: null, page: 0, font: 21, speaking: false, paused: false, parts: [], idx: 0, autoNext: false, pageDone: false, gen: 0, autoTimer: null };

function renderReader(id) {
  const story = findStory(id);
  if (!story) return renderNotFound();
  stopSpeech();
  reader.story = story;
  reader.page = 0;
  const soundMuted = window.FlipSound && window.FlipSound.isMuted();
  return `<div class="page reader">
    <div class="wrap">
      <div class="reader-top">
        <a class="back-link" href="#/library">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>
          返回故事库
        </a>
        <div class="reader-top-actions">
          <button class="icon-btn ${isFav(story.id) ? 'on' : ''}" data-fav="${story.id}" title="收藏故事" aria-label="收藏故事">${isFav(story.id) ? '★' : '☆'}</button>
          <button class="icon-btn" id="fontDown" title="缩小字号" aria-label="缩小字号">A−</button>
          <button class="icon-btn" id="fontUp" title="放大字号" aria-label="放大字号">A＋</button>
        </div>
      </div>
      <div class="progress-track"><div class="progress-fill" id="progressFill"></div></div>

      <div class="book-stage">
        <button class="book-nav book-nav--prev" id="prevPage" aria-label="上一页">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>
          <span>上一页</span>
        </button>

        <div class="book" id="book" aria-label="故事书">
          <div class="book-spine" aria-hidden="true"></div>
          <div class="book-page book-page--left" id="bookLeft"></div>
          <div class="book-page book-page--right" id="bookRight"></div>
          <div class="book-flip" id="bookFlip" aria-hidden="true">
            <div class="book-flip-face book-flip-front"></div>
            <div class="book-flip-face book-flip-back"></div>
          </div>
        </div>

        <button class="book-nav book-nav--next" id="nextPage" aria-label="下一页">
          <span>下一页</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>
        </button>
      </div>

      <div class="reader-bottom">
        <button class="ctrl-btn speak" id="speakBtn" aria-label="朗读本页">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 010 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
          <span>朗读故事</span>
        </button>
        <button class="ctrl-btn sound-toggle" id="soundBtn" aria-label="切换翻页音效" aria-pressed="${soundMuted}" title="切换翻页音效">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M11 5 6 9H3v6h3l5 4V5Z"/>
            ${soundMuted
              ? '<path d="m17 9 5 6M22 9l-5 6"/>'
              : '<path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12"/>'}
          </svg>
          <span>${soundMuted ? '音效关' : '音效开'}</span>
        </button>
      </div>
      <p class="reader-tip" id="readerTip">小提示：点「朗读故事」会逐页自动往下读，读完一页自动翻到下一页；空格键可暂停 / 继续，点「上一页 / 下一页」或按 ← → 可手动翻页。</p>
      <p class="reader-tip voice-tip" id="voiceName"></p>
    </div>
  </div>`;
}

function readerTotalPages() {
  return reader.story ? reader.story.pages.length + 2 : 0; // 封面 + 故事页 + 结束页
}

function flipFaceHTML(page, side) {
  const total = readerTotalPages();
  const label = page === 0 ? '封面' : (page === total - 1 ? '完' : String(page).padStart(2, '0'));
  return `<div class="flip-face-inner ${side === 'right' ? 'is-right' : 'is-left'}">
    <span class="flip-star">✦</span>
    <b>${label}</b>
    <span class="flip-brand">小熊故事屋</span>
  </div>`;
}

let bookTurning = false;
// afterRender: 页面渲染完成后的回调（自动连读时用于开始朗读新页）
// keepAuto: 翻页时是否保留连续朗读状态（手动翻页为 false）
function turnPage(direction, afterRender, keepAuto) {
  if (!reader.story || bookTurning) return;
  const book = document.getElementById('book');
  if (!book) return;
  const total = readerTotalPages();
  const target = Math.max(0, Math.min(total - 1, reader.page + direction));
  if (target === reader.page) return;

  if (window.FlipSound) window.FlipSound.play(); // 每次成功翻页播一次音效（自动/手动通用）
  stopSpeech(keepAuto);
  const flip = document.getElementById('bookFlip');
  if (flip) {
    const front = flip.querySelector('.book-flip-front');
    const back = flip.querySelector('.book-flip-back');
    if (front) front.innerHTML = flipFaceHTML(reader.page, direction > 0 ? 'right' : 'left');
    if (back) back.innerHTML = flipFaceHTML(target, direction > 0 ? 'left' : 'right');
  }

  const compact = window.matchMedia('(max-width: 760px)').matches;
  if (compact) {
    reader.page = target;
    renderReaderPage();
    if (typeof afterRender === 'function') afterRender();
    return;
  }

  bookTurning = true;
  book.classList.add(direction > 0 ? 'is-flipping-next' : 'is-flipping-prev');
  const prev = document.getElementById('prevPage');
  const next = document.getElementById('nextPage');
  if (prev) prev.disabled = true;
  if (next) next.disabled = true;

  setTimeout(() => {
    reader.page = target;
    renderReaderPage();
  }, 340);
  setTimeout(() => {
    book.classList.remove('is-flipping-next', 'is-flipping-prev');
    bookTurning = false;
    if (reader.story && document.getElementById('book')) renderReaderPage();
    if (typeof afterRender === 'function') afterRender();
  }, 760);
}

function renderReaderPage() {
  const { story, page } = reader;
  const left = document.getElementById('bookLeft');
  const right = document.getElementById('bookRight');
  const book = document.getElementById('book');
  if (!story || !left || !right || !book) return;

  const total = readerTotalPages();
  const isCover = page === 0;
  const isEnd = page === total - 1;
  book.dataset.pageType = isCover ? 'cover' : (isEnd ? 'end' : 'story');

  if (isCover) {
    left.innerHTML = `<div class="book-cover">
      <span class="cover-tag">小熊故事屋 · 故事绘本</span>
      <div class="cover-art">${sceneSVG(story.scene, story.title)}</div>
      <h2 class="cover-title">${esc(story.title)}</h2>
      <p class="cover-sub">${esc(story.subtitle)}</p>
      <span class="cover-mark">✦</span>
    </div>`;
    right.innerHTML = `<div class="book-intro">
      <span class="book-eyebrow">OPEN THE BOOK</span>
      <h3>今晚，和小熊一起听故事</h3>
      <p class="intro-desc">${esc(story.desc)}</p>
      <button class="btn btn-primary book-open-btn" id="openBookBtn">翻开第一页 →</button>
      <p class="intro-hint">也可以点击书右侧的「下一页」</p>
    </div>`;
  } else if (isEnd) {
    left.innerHTML = `<div class="book-end-art">
      ${sceneSVG(story.scene, story.title)}
      <div class="end-art-overlay"><span>🌟</span><h3>故事讲完啦</h3><p>谢谢你和小熊一起走完这段小小的旅程。</p></div>
    </div>`;
    right.innerHTML = `<div class="book-end-text">
      <span class="book-eyebrow">THE END</span>
      <h3>把这个故事，收进今晚的梦里</h3>
      <p class="end-quote">“愿每个夜晚，都有一个温柔的故事陪你入睡。”</p>
      <div class="rate-row">
        <button data-rate="1" aria-label="一颗星">⭐</button>
        <button data-rate="2" aria-label="两颗星">⭐</button>
        <button data-rate="3" aria-label="三颗星">⭐</button>
      </div>
      <p class="rate-note" style="font-size:12px">你喜欢这个故事吗？点亮一颗小星星吧</p>
      <div class="end-actions">
        <button class="btn btn-primary" id="rereadBtn">再读一遍</button>
        <a class="btn btn-ghost" href="#/library">换一个故事</a>
      </div>
    </div>`;
    bindEndActions();
  } else {
    const idx = page - 1;
    const text = story.pages[idx];
    const sentences = splitSentences(text);
    left.innerHTML = `<div class="book-illustration">
      ${sceneSVG(story.scene, `${story.title} 第${page}页插画`)}
      <span class="book-leaf-label">${esc(story.title)} · 插画</span>
    </div>`;
    right.innerHTML = `<div class="book-story">
      <div class="book-mobile-art">${sceneSVG(story.scene, story.title)}</div>
      <h3 class="book-story-title">${esc(story.title)}</h3>
      <div class="reader-text" id="readerText">${sentences.map((s, i) => `<span class="sentence" data-s="${i}">${esc(s)}</span>`).join('')}</div>
    </div>`;
  }

  const fill = document.getElementById('progressFill');
  if (fill) fill.style.width = `${Math.min(100, ((page + 1) / total) * 100)}%`;
  const prev = document.getElementById('prevPage');
  const next = document.getElementById('nextPage');
  if (prev) prev.disabled = isCover;
  if (next) next.disabled = isEnd;
  const speak = document.getElementById('speakBtn');
  if (speak) speak.disabled = isCover || isEnd;
  document.documentElement.style.setProperty('--reader-font', reader.font + 'px');
  updateSpeakBtn();
  updateVoiceLabel();
}

function bindEndActions() {
  document.querySelectorAll('[data-rate]').forEach(btn => {
    btn.addEventListener('click', () => {
      const n = Number(btn.dataset.rate);
      document.querySelectorAll('[data-rate]').forEach((b, i) => b.classList.toggle('on', i < n));
      document.querySelector('.rate-note').textContent = '谢谢你！小熊把这份喜欢收好了 🐻';
    });
  });
  const again = document.getElementById('rereadBtn');
  if (again) again.addEventListener('click', () => { reader.page = 0; renderReaderPage(); });
}

/* ---------------- 朗读音色：自然温和的女声 ---------------- */
// 优先挑中文女声；Edge/Chrome 的在线自然音色（Xiaoxiao / Xiaoyi）最自然，排最前
const VOICE_PREF = [
  /xiaoxiao/i, /xiaoyi/i, /xiaohan/i, /xiaomeng/i, /xiaorui/i,
  /google.*(普通话|mandarin)/i,
  /yaoyao/i, /huihui/i, /tingting/i, /lili/i,
  /晓晓|晓伊|晓涵|晓梦|晓睿|瑶瑶|慧慧|婷婷|莉莉|美佳/
];
// 常见中文男声/童声，避免误选
const VOICE_MALE = /kangkang|yunxi|yunyang|yunjian|yunxia|康康|云希|云扬|云健|云夏|male|男/i;

let cachedVoice = null;

function listZhVoices() {
  if (!('speechSynthesis' in window)) return [];
  return (speechSynthesis.getVoices() || []).filter(v =>
    /^zh|cmn/i.test(v.lang) || /chinese|中文|普通话|国语/i.test(v.name)
  );
}

function pickFemaleVoice() {
  const list = listZhVoices();
  if (!list.length) return null;
  // 普通话优先于粤语/台湾国语
  const cn = list.filter(v => /zh[-_]?CN|cmn[-_]?Hans/i.test(v.lang) || /mainland|大陆|简体|simplified/i.test(v.name));
  const pool = cn.length ? cn : list;
  const females = pool.filter(v => !VOICE_MALE.test(v.name));
  const candidates = females.length ? females : pool;
  // 在线自然音色排在最前
  const ordered = [
    ...candidates.filter(v => /natural|online/i.test(v.name)),
    ...candidates
  ];
  for (const re of VOICE_PREF) {
    const hit = ordered.find(v => re.test(v.name));
    if (hit) return hit;
  }
  return ordered[0];
}

function getVoice() {
  if (!('speechSynthesis' in window)) return null;
  const list = listZhVoices();
  if (!list.length) { cachedVoice = null; return null; }
  // 音色对象每次 getVoices() 可能是新实例，按名称比对保持选中稳定
  if (cachedVoice) {
    const same = list.find(v => v.name === cachedVoice.name);
    if (same) { cachedVoice = same; return same; }
  }
  cachedVoice = pickFemaleVoice();
  return cachedVoice;
}

// 浏览器音色是异步加载的，首次 getVoices() 常为空，需监听 voiceschanged
function initVoices() {
  if (!('speechSynthesis' in window)) return;
  getVoice();
  if ('onvoiceschanged' in speechSynthesis) {
    speechSynthesis.addEventListener('voiceschanged', () => {
      cachedVoice = pickFemaleVoice();
      updateVoiceLabel();
    });
  }
}

// 在朗读按钮下方显示当前音色，方便确认已换成女声
function updateVoiceLabel() {
  const el = document.getElementById('voiceName');
  if (!el) return;
  // 优先：预生成音频（晓晓，跨设备一致）
  const hasAudio = !!(window.STORY_AUDIO && reader.story && window.STORY_AUDIO[reader.story.id]);
  if (hasAudio) {
    const d = window.STORY_AUDIO[reader.story.id];
    const rate = d.rate && d.rate !== '+0%' ? `，语速 ${d.rate.replace('%', '')}%` : '';
    el.textContent = `朗读声音：晓晓 · 温柔女声（预录合成音${rate}）`;
    return;
  }
  const v = getVoice();
  if (!v) { el.textContent = '当前设备未找到中文语音包，朗读可能不可用'; return; }
  const clean = v.name.replace(/^Microsoft\s*/i, '').replace(/\s*[-–—(（].*$/, '').trim();
  el.textContent = `朗读声音：${clean}（温柔女声 · 浏览器语音）`;
}

if (typeof window !== 'undefined') initVoices();

/* ---------------- 朗读 ---------------- */
// 分句规则需与 tools/gen-audio.py 的 SENT_RE 完全一致；
// 句末闭合引号/括号要跟在前一句后面，否则会被单独切成一句
const SENT_RE = /[^。！？]+[。！？]*[”’」』）]*/g;
function splitSentences(text) {
  return (text.match(SENT_RE) || [text]).map(s => s.trim()).filter(Boolean);
}

// 预生成音频：assets/audio/<storyId>/p<N>.mp3，时间轴在 js/audio-data.js
const narration = { el: null, marks: null, mode: 'audio' };

function pageMarks(storyId, pageIdx) {
  const d = window.STORY_AUDIO && window.STORY_AUDIO[storyId];
  const p = d && d.pages && d.pages[pageIdx];
  return Array.isArray(p) && p.length ? p : null;
}

function getAudioEl() {
  if (!narration.el) {
    narration.el = new Audio();
    narration.el.preload = 'auto';
  }
  return narration.el;
}

function highlightSentence(i) {
  document.querySelectorAll('.sentence').forEach((el, idx) => el.classList.toggle('active', idx === i));
}

// 根据播放时间找到当前句子的下标
function markIndexAt(t) {
  const m = narration.marks;
  if (!m || !m.length) return -1;
  for (let i = m.length - 1; i >= 0; i--) if (t >= m[i].s) return i;
  return 0;
}

function playPageAudio(pageIdx) {
  const marks = pageMarks(reader.story.id, pageIdx);
  if (!marks) return false;
  const el = getAudioEl();
  const gen = reader.gen;
  el.pause();
  el.src = `assets/audio/${reader.story.id}/p${pageIdx + 1}.mp3`;
  narration.marks = marks;
  // 先点亮第一句，避免 timeupdate 首次触发前没有高亮
  reader.idx = -1;
  highlightSentence(0);
  el.ontimeupdate = () => {
    if (gen !== reader.gen) return;
    const i = markIndexAt(el.currentTime);
    if (i >= 0 && i !== reader.idx) { reader.idx = i; highlightSentence(i); }
  };
  el.onended = () => {
    if (gen !== reader.gen || !reader.speaking || reader.paused) return;
    reader.pageDone = true;
    scheduleNextPage();
  };
  el.onerror = () => {
    if (gen !== reader.gen) return;
    // 音频缺失或加载失败 → 回退到浏览器语音
    fallbackToSpeech();
  };
  try { el.currentTime = 0; } catch (e) { /* 忽略 */ }
  const p = el.play();
  if (p && p.catch) p.catch(() => { if (gen === reader.gen) fallbackToSpeech(); });
  return true;
}

function fallbackToSpeech() {
  if (!('speechSynthesis' in window)) {
    reader.speaking = false; reader.autoNext = false;
    updateSpeakBtn();
    showToast('朗读音频加载失败');
    return;
  }
  narration.mode = 'speech';
  narration.marks = null;
  showToast('音频加载失败，已改用浏览器语音');
  speakFrom(0);
}

function stopVoices() {
  if (narration.el) {
    const el = narration.el;
    el.onended = null; el.ontimeupdate = null; el.onerror = null;
    el.pause();
    try { el.currentTime = 0; } catch (e) { /* 忽略 */ }
  }
  narration.marks = null;
  if ('speechSynthesis' in window) speechSynthesis.cancel();
}

function pauseVoices() {
  if (narration.mode === 'audio' && narration.el) narration.el.pause();
  else if ('speechSynthesis' in window) speechSynthesis.pause();
}

function resumeVoices() {
  if (narration.mode === 'audio' && narration.el) {
    const p = narration.el.play();
    if (p && p.catch) p.catch(() => {});
  } else if ('speechSynthesis' in window) speechSynthesis.resume();
}

// keepAuto 为真时保留连读状态（自动翻页触发），否则视为用户主动停止
function stopSpeech(keepAuto) {
  reader.gen++; // 作废旧回调，避免 cancel/ended 造成重复翻页
  if (!keepAuto) {
    reader.speaking = false;
    reader.paused = false;
    reader.autoNext = false;
    reader.pageDone = false;
  }
  reader.idx = 0;
  if (reader.autoTimer) { clearTimeout(reader.autoTimer); reader.autoTimer = null; }
  stopVoices();
  document.querySelectorAll('.sentence.active').forEach(el => el.classList.remove('active'));
  updateSpeakBtn();
}

function updateSpeakBtn() {
  const btn = document.getElementById('speakBtn');
  if (!btn) return;
  const span = btn.querySelector('span');
  if (span) span.textContent = reader.paused ? '继续朗读' : (reader.speaking ? '暂停朗读' : '朗读故事');
}

// 朗读当前故事页，并开启「读完自动翻下一页」的连续朗读
function speakPage() {
  if (!reader.story) return;
  const idx = reader.page - 1;
  if (idx < 0 || idx >= reader.story.pages.length) return;
  reader.parts = splitSentences(reader.story.pages[idx]);
  reader.idx = 0;
  reader.pageDone = false;
  reader.speaking = true;
  reader.paused = false;
  reader.autoNext = true;
  narration.mode = 'audio';
  if (!playPageAudio(idx)) {
    // 没有预生成音频（新增故事尚未生成时）→ 用浏览器语音
    if ('speechSynthesis' in window) { narration.mode = 'speech'; speakFrom(0); }
    else { reader.speaking = false; reader.autoNext = false; showToast('当前设备无法朗读'); }
  }
  updateSpeakBtn();
}

function speakFrom(i) {
  if (!reader.speaking) return;
  if (i >= reader.parts.length) {
    // 当前页读完，准备自动翻页
    reader.pageDone = true;
    scheduleNextPage();
    return;
  }
  const gen = reader.gen;
  reader.idx = i;
  highlightSentence(i);
  const u = new SpeechSynthesisUtterance(reader.parts[i]);
  const voice = getVoice();
  if (voice) { u.voice = voice; u.lang = voice.lang || 'zh-CN'; }
  else u.lang = 'zh-CN';
  // 在线自然音色本身已接近真人，语速略放慢即可；本地音色额外压低语速、微提音高让它更温和
  const natural = voice && /natural|online/i.test(voice.name);
  u.rate = natural ? 0.9 : 0.84;
  u.pitch = natural ? 1.0 : 1.08;
  u.volume = 1;
  u.onend = () => { if (gen === reader.gen && reader.speaking && !reader.paused) speakFrom(i + 1); };
  u.onerror = () => { if (gen === reader.gen) { reader.speaking = false; updateSpeakBtn(); } };
  speechSynthesis.speak(u);
}

// 读完一页后自动翻到下一页继续朗读；最后一个故事页读完后翻到结束页并停止
function scheduleNextPage() {
  if (reader.autoTimer) { clearTimeout(reader.autoTimer); reader.autoTimer = null; }
  if (!reader.autoNext || !reader.speaking || !reader.pageDone || reader.paused) return;
  reader.autoTimer = setTimeout(() => {
    reader.autoTimer = null;
    if (!reader.autoNext || !reader.speaking || !reader.pageDone || reader.paused) return;
    if (bookTurning) { scheduleNextPage(); return; } // 手动翻页动画未结束，稍后重试
    turnPage(1, afterAutoFlip, true);
  }, 650);
}

function afterAutoFlip() {
  if (!reader.autoNext || !reader.speaking) return;
  if (reader.page >= readerTotalPages() - 1) { finishSpeech(); return; }
  const wasPaused = reader.paused; // 翻页动画期间用户可能点了暂停
  speakPage();
  if (wasPaused) { pauseVoices(); reader.paused = true; updateSpeakBtn(); }
}

function finishSpeech() {
  reader.speaking = false;
  reader.paused = false;
  reader.autoNext = false;
  reader.pageDone = false;
  if (reader.autoTimer) { clearTimeout(reader.autoTimer); reader.autoTimer = null; }
  updateSpeakBtn();
}

/* ---------------- 收藏页 / 关于页 ---------------- */
function renderFavorites() {
  const list = getFavorites().map(findStory).filter(Boolean);
  return `<div class="page">
    <div class="wrap">
      <div class="page-head">
        <span class="eyebrow">MY LITTLE SHELF</span>
        <h1 style="font-size:clamp(32px,4.5vw,52px);margin-top:14px">我的收藏</h1>
        <p>把喜欢的故事留在这里，想听的时候随时回来。</p>
      </div>
      <div class="story-list" id="favGrid">
        ${list.length ? list.map(storyListItem).join('') : `<div class="empty-state"><div class="empty-art">🐻</div><h3>书架还是空的</h3><p>去故事库逛逛，点一下故事封面上的小星星就能收藏。</p><a class="btn btn-primary" href="#/library" style="margin-top:18px">去挑一个故事</a></div>`}
      </div>
    </div>
  </div>`;
}

function renderAbout() {
  return `<div class="page">
    <div class="about-hero">
      <img class="about-bear" src="assets/bear-cutout.png" alt="读书的小熊">
      <span class="eyebrow">ABOUT US</span>
      <h1 style="margin-top:14px">关于小熊故事屋</h1>
      <p>一个小小的、温柔的地方。我们希望每个孩子都能在故事里，看见自己的勇敢、好奇和善良。</p>
    </div>
    <div class="wrap">
      <section class="about-story">
        <div>
          <span class="eyebrow">OUR STORY</span>
          <h2 style="margin-top:14px">为什么是一只读书的小熊？</h2>
          <p>小熊有一双圆圆的耳朵，围着带蓝星星的围兜，最喜欢在安静的角落里读书。我们希望它像一位温柔的伙伴，陪孩子度过每天睡前的那几分钟。</p>
          <p>网站里的故事都是原创的短篇：不长，不吵，也不急着讲道理。它们只是轻轻地说——世界很大，你可以慢慢长大。</p>
          <div class="about-note">给家长：建议 3–8 岁孩子每次听 1 个故事，约 5 分钟。朗读功能可作为识字启蒙的辅助，亲子共读效果更好。</div>
        </div>
        <div class="featured-art" style="min-height:340px;border-radius:var(--radius-lg);overflow:hidden;border:1px solid var(--line)">
          ${sceneSVG('night', '小熊与星星的夜晚')}
        </div>
      </section>
      <section class="section-head" style="margin-bottom:30px"><span class="eyebrow">WHAT WE CARE</span><h2 style="margin-top:14px">我们认真对待的小事</h2></section>
      <div class="about-card-grid">
        <div class="about-mini"><div class="mini-icon">🌙</div><h3>睡前友好</h3><p>节奏舒缓，结尾安心，适合作为每晚的固定仪式。</p></div>
        <div class="about-mini"><div class="mini-icon">🎧</div><h3>朗读辅助</h3><p>逐句高亮，帮助孩子把声音和文字对应起来。</p></div>
        <div class="about-mini"><div class="mini-icon">💛</div><h3>无广告打扰</h3><p>干净的阅读环境，把注意力留给故事本身。</p></div>
      </div>

      <section class="creator-section">
        <div class="creator-card">
          <span class="eyebrow">THE MAKER</span>
          <h2 style="margin-top:14px">关于创作者</h2>
          <div class="creator-person">
            <div class="creator-avatar" aria-hidden="true">🐻</div>
            <div>
              <h3>${AUTHOR.name}</h3>
              <p class="creator-role">${AUTHOR.role}</p>
              <p class="creator-bio" data-author="bio">${AUTHOR.bio}</p>
              <div class="creator-links">${authorLinksHTML()}</div>
            </div>
          </div>
        </div>
        <p class="asset-note">素材说明：主角小熊由 AI 生成，已去除生成水印并制作透明背景抠图；故事文案与场景插画（SVG）为本项目原创。</p>
      </section>
    </div>
  </div>`;
}

function renderNotFound() {
  return `<div class="page"><div class="wrap"><div class="empty-state" style="padding-top:110px">
    <div class="empty-art">🐻</div><h3>小熊没有找到这个页面</h3><p>不如回到故事库，再挑一个好听的故事吧。</p>
    <a class="btn btn-primary" href="#/library" style="margin-top:18px">回到故事库</a>
  </div></div></div>`;
}

/* ---------------- 事件绑定 ---------------- */
function bindGlobalEvents() {
  menuToggle.addEventListener('click', () => {
    const open = mainNav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  mainNav.addEventListener('click', e => {
    if (e.target.closest('a')) { mainNav.classList.remove('open'); menuToggle.setAttribute('aria-expanded', 'false'); }
  });
  window.addEventListener('scroll', () => {
    headerEl.classList.toggle('scrolled', window.scrollY > 12);
  }, { passive: true });

  document.addEventListener('click', e => {
    if (window.FlipSound) window.FlipSound.unlock(); // 任意点击解锁音频（浏览器自动播放策略）
    const fav = e.target.closest('[data-fav]');
    if (fav) { e.stopPropagation(); toggleFav(fav.dataset.fav); return; }

    const card = e.target.closest('[data-open]');
    if (card) { navigate(`#/story/${card.dataset.open}`); return; }

    const chip = e.target.closest('[data-cat]');
    if (chip && chip.closest('#catChips')) {
      libraryState.cat = chip.dataset.cat;
      document.querySelectorAll('#catChips .chip').forEach(c => c.classList.toggle('active', c === chip));
      updateLibraryList();
      return;
    }

    if (e.target.closest('#libReset')) {
      libraryState = { cat: '全部', age: '全部年龄', keyword: '', list: [] };
      const search = document.getElementById('storySearch');
      const age = document.getElementById('ageSelect');
      if (search) search.value = '';
      if (age) age.value = '全部年龄';
      document.querySelectorAll('#catChips .chip').forEach(c => c.classList.toggle('active', c.dataset.cat === '全部'));
      updateLibraryList();
      return;
    }

    if (e.target.closest('#openBookBtn')) { turnPage(1); return; }
    if (e.target.closest('#speakBtn')) {
      if (reader.speaking && !reader.paused) { pauseVoices(); reader.paused = true; }
      else if (reader.speaking && reader.paused) {
        resumeVoices();
        reader.paused = false;
        // 若暂停恰好发生在「当前页已读完、等待翻页」阶段，恢复后继续翻页
        if (reader.pageDone) scheduleNextPage();
      }
      else speakPage();
      updateSpeakBtn();
      return;
    }
    if (e.target.closest('#soundBtn')) {
      const muted = window.FlipSound ? window.FlipSound.toggleMute() : false;
      const sb = document.getElementById('soundBtn');
      if (sb) {
        sb.setAttribute('aria-pressed', String(muted));
        const span = sb.querySelector('span');
        if (span) span.textContent = muted ? '音效关' : '音效开';
        const paths = sb.querySelectorAll('svg path');
        if (paths[1]) paths[1].setAttribute('d', muted ? 'm17 9 5 6M22 9l-5 6' : 'M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12');
      }
      return;
    }
    if (e.target.closest('#prevPage')) { turnPage(-1); return; }
    if (e.target.closest('#nextPage')) { turnPage(1); return; }
    if (e.target.closest('#fontDown')) { reader.font = Math.max(17, reader.font - 2); renderReaderPage(); return; }
    if (e.target.closest('#fontUp')) { reader.font = Math.min(29, reader.font + 2); renderReaderPage(); return; }
  });

  document.addEventListener('keydown', e => {
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
    if (!reader.story || !document.getElementById('book')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); turnPage(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); turnPage(-1); }
    if (e.key === ' ' && !document.getElementById('speakBtn').disabled) { e.preventDefault(); document.getElementById('speakBtn').click(); }
  });

  document.addEventListener('input', e => {
    if (e.target.id === 'storySearch') { libraryState.keyword = e.target.value; updateLibraryList(); }
  });
  document.addEventListener('change', e => {
    if (e.target.id === 'ageSelect') { libraryState.age = e.target.value; updateLibraryList(); }
  });
}

/* ---------------- 主渲染 ---------------- */
function render() {
  stopSpeech();
  if (window.HeroMotion) window.HeroMotion.destroy();
  const route = parseRoute();
  let html;
  if (route.view === 'home') html = renderHome();
  else if (route.view === 'library') html = renderLibrary(route.params);
  else if (route.view === 'story') html = renderReader(route.param);
  else if (route.view === 'favorites') html = renderFavorites();
  else if (route.view === 'about') html = renderAbout();
  else html = renderNotFound();

  app.innerHTML = html;
  document.querySelectorAll('.main-nav a').forEach(a => {
    a.classList.toggle('active', a.dataset.route === route.view);
  });
  menuToggle.classList.remove('open');
  mainNav.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
  document.title = ({
    home: '小熊故事屋 · 每晚一个温柔故事',
    library: '故事书架 · 小熊故事屋',
    story: findStory(route.param) ? `${findStory(route.param).title} · 小熊故事屋` : '小熊故事屋',
    favorites: '我的收藏 · 小熊故事屋',
    about: '关于我们 · 小熊故事屋'
  })[route.view] || '小熊故事屋';

  if (route.view === 'home' && window.HeroMotion) window.HeroMotion.mount();
  if (window.StarCursor) {
    if (route.view === 'home') window.StarCursor.mount();
    else window.StarCursor.destroy();
  }
  if (route.view === 'library') updateLibraryList();
  if (route.view === 'story' && reader.story) renderReaderPage();
  if (route.view === 'favorites') {
    app.querySelectorAll('[data-fav]').forEach(btn => {
      const on = isFav(btn.dataset.fav);
      btn.classList.toggle('on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  window.scrollTo({ top: 0, behavior: 'auto' });
}

/* ---------------- 启动 ---------------- */
applyAuthorInfo();
updateFavCount();
bindGlobalEvents();
window.addEventListener('hashchange', render);
if (!location.hash) location.hash = '#/home';
render();
