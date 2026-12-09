/**
 * 指针驱动的 frame-scrub 运行时。
 * 素材与参数：素材/motion/build/timeline.json、build/motion-budget.json
 * 控制器语义参照 oil-motion/assets/interactive-motion.ts 的 createFrameAnimator。
 */
(function () {
  'use strict';

  var stage = document.getElementById('motionStage');
  var video = document.getElementById('motionVideo');
  var poster = document.getElementById('motionPoster');
  var statusEl = document.getElementById('demoStatus');
  var progressFill = document.getElementById('motionProgressFill');

  var TIMELINE = '素材/motion/final/timeline.json';
  var SOURCES = {
    desktop: '素材/motion/final/motion-baked-desktop.mp4',
    mobile: '素材/motion/final/motion-baked-mobile.mp4'
  };

  var timeline = null;
  var frameCount = 0;
  var fps = 24;
  var frameDuration = 1 / 24;
  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 控制器状态
  var position = 0;
  var target = 0;
  var velocity = 0;
  var lastFrame = -1;
  var lastTime = 0;
  var raf = 0;
  var ready = false;
  var pointerActive = false;
  var dragActive = false;

  var clamp = function (v, lo, hi) { return Math.min(hi, Math.max(lo, v)); };

  function setStatus(text) { if (statusEl) statusEl.textContent = text; }

  function chooseSource() {
    return window.innerWidth <= 720 ? SOURCES.mobile : SOURCES.desktop;
  }

  /**
   * 通过 blob URL 加载视频：普通 HTTP 地址在不支持 Range 请求的静态服务器上
   * 会被浏览器标记为不可 seek（seekable = [0,0]），导致 currentTime 赋值无效、
   * 画面永远停在第一帧。blob 是本地完整数据，seek 始终可用。
   */
  function loadVideoSource() {
    var url = chooseSource();
    if (!window.fetch || location.protocol === 'file:') {
      video.src = url;
      return;
    }
    setStatus('正在加载动画…');
    fetch(url)
      .then(function (r) { if (!r.ok) throw new Error('fetch'); return r.blob(); })
      .then(function (blob) {
        if (video.src && video.src.indexOf('blob:') === 0) URL.revokeObjectURL(video.src);
        video.src = URL.createObjectURL(blob);
      })
      .catch(function () { video.src = url; });
  }

  function canSeek(v) {
    try {
      return v.seekable.length > 0 && v.seekable.end(v.seekable.length - 1) > 0.1;
    } catch (err) { return false; }
  }

  function render(frame) {
    if (!ready || frame === lastFrame) return;
    lastFrame = frame;
    var time = frame * frameDuration;
    // 只提交最新整数帧，避免堆积 seek
    try { video.currentTime = time; } catch (err) { /* 加载中忽略 */ }
    if (progressFill) {
      progressFill.style.width = (frameCount > 1 ? (frame / (frameCount - 1)) * 100 : 0) + '%';
    }
  }

  function smoothDamp(current, goal, vel, smoothTime, maxSpeed, dt) {
    var safe = Math.max(0.0001, smoothTime);
    var omega = 2 / safe;
    var x = omega * dt;
    var decay = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
    var originalTarget = goal;
    var maxChange = maxSpeed * safe;
    var change = clamp(current - goal, -maxChange, maxChange);
    var limitedTarget = current - change;
    var temp = (vel + omega * change) * dt;
    var nextVelocity = (vel - omega * temp) * decay;
    var nextPosition = limitedTarget + (change + temp) * decay;
    if ((originalTarget - current > 0) === (nextPosition > originalTarget)) {
      nextPosition = originalTarget;
      nextVelocity = 0;
    }
    return [nextPosition, nextVelocity];
  }

  function loop(now) {
    raf = 0;
    if (!ready) return;
    var dt = lastTime ? Math.min((now - lastTime) / 1000, 1 / 30) : 1 / 60;
    lastTime = now;

    if (reducedMotion) {
      position = target;
      velocity = 0;
    } else {
      var result = smoothDamp(position, target, velocity, 0.11, frameCount * 2, dt);
      position = result[0];
      velocity = result[1];
    }
    render(Math.round(clamp(position, 0, frameCount - 1)));

    if (Math.abs(target - position) > 0.002 || Math.abs(velocity) > 0.002) {
      raf = requestAnimationFrame(loop);
    }
  }

  function schedule() {
    if (!raf && ready) raf = requestAnimationFrame(loop);
  }

  function setProgress(progress) {
    target = clamp(progress, 0, 1) * (frameCount - 1);
    schedule();
  }

  function pointerProgress(clientX) {
    var rect = stage.getBoundingClientRect();
    if (rect.width <= 0) return 0;
    return clamp((clientX - rect.left) / rect.width, 0, 1);
  }

  function initControls() {
    stage.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch' && !dragActive) return;
      pointerActive = true;
      setProgress(pointerProgress(e.clientX));
    });

    stage.addEventListener('pointerdown', function (e) {
      dragActive = true;
      if (stage.setPointerCapture) {
        try { stage.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      }
      setProgress(pointerProgress(e.clientX));
    });

    stage.addEventListener('pointerup', function () { dragActive = false; });
    stage.addEventListener('pointercancel', function () { dragActive = false; });
    stage.addEventListener('pointerleave', function () {
      pointerActive = false;
      // 指针离开保持当前画面，不自动回弹
    });

    window.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      var step = frameCount > 1 ? 6 / (frameCount - 1) : 0;
      setProgress(target / (frameCount - 1 || 1) + (e.key === 'ArrowRight' ? step : -step));
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden && raf) { cancelAnimationFrame(raf); raf = 0; }
      if (!document.hidden) { lastTime = 0; schedule(); }
    });
  }

  function applyTimeline(data) {
    timeline = data;
    fps = data.fps || 24;
    frameDuration = data.frameDuration || (1 / fps);
    frameCount = data.frameCount || 124;
    if (timeline.initialState) {
      var initial = (timeline.states || []).filter(function (s) { return s.id === timeline.initialState; })[0];
      if (initial && typeof initial.frame === 'number') {
        position = target = initial.frame;
      }
    }
  }

  function markReady() {
    if (ready) return;
    ready = true;
    stage.classList.add('is-ready');
    setStatus('指针左右移动控制转身；触屏可拖动；键盘 ← → 也能控制。');
    render(Math.round(position));
  }

  function fail(message) {
    stage.classList.add('has-error');
    setStatus(message);
  }

  function boot() {
    if (!video || !stage) return;

    if (reducedMotion) {
      stage.classList.add('is-ready');
      video.removeAttribute('src');
      setStatus('已按系统“减少动态效果”设置显示静态画面。');
      return;
    }

    fetch(TIMELINE)
      .then(function (r) { if (!r.ok) throw new Error('timeline'); return r.json(); })
      .then(applyTimeline)
      .catch(function () { applyTimeline({ fps: 24, frameDuration: 1 / 24, frameCount: 124 }); });

    video.preload = 'auto';
    video.muted = true;
    video.playsInline = true;

    var settled = false;
    var onLoaded = function () {
      if (settled) return;
      // 若视频不可 seek，等待 blob 源切换完成后再判定就绪
      if (!canSeek(video)) return;
      settled = true;
      if (!frameCount) applyTimeline({ fps: 24, frameDuration: 1 / 24, frameCount: 124 });
      video.pause();
      markReady();
    };

    video.addEventListener('loadedmetadata', onLoaded);
    video.addEventListener('loadeddata', onLoaded);
    video.addEventListener('error', function () {
      fail('动画资源加载失败，已显示静态画面。');
    });

    // 兜底：某些浏览器 seek 前后不触发 loadeddata
    setTimeout(function () {
      if (video.readyState >= 1) onLoaded();
    }, 2500);

    // 通过 blob 加载：兼容不支持 Range 的静态服务器
    loadVideoSource();

    initControls();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
