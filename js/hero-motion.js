/**
 * 首页小熊抬头动画 · frame-scrub 运行时（透明版）
 * 指针越靠上 → 时间轴进度越大 → 小熊头抬得越高。
 * 画面用透明 WebP 序列帧绘制到 canvas，小熊直接浮在页面上，无底色块。
 * 素材：素材/motion-head/final/{timeline.json, frames-webp/0000.webp..., poster-alpha.png}
 * 降级：canvas 帧加载失败时切回原 MP4（配套 CSS 遮罩淡化底色）。
 */
(function (global) {
  'use strict';

  var stage = null;
  var canvas = null;
  var ctx = null;
  var video = null;
  var poster = null;
  var objectUrl = null;
  var fallbackUsed = false;
  var fallbackTimer = 0;

  var TIMELINE = '素材/motion-head/final/timeline.json';
  var FRAME_DIR = '素材/motion-head/final/frames-webp/';
  var FALLBACK_VIDEO = '素材/motion-head/final/motion-baked-desktop.mp4';
  var FALLBACK_POSTER = '素材/motion-head/final/poster.png';

  var frameCount = 124;
  var position = 0;
  var target = 0;
  var velocity = 0;
  var lastFrame = -1;
  var lastTime = 0;
  var raf = 0;
  var ready = false;
  var dragActive = false;
  var listeners = [];
  var images = [];
  var imagesLoaded = 0;
  var frameLoading = false;

  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v, lo, hi) { return Math.min(hi, Math.max(lo, v)); };

  function on(el, type, fn, opts) {
    if (!el) return;
    el.addEventListener(type, fn, opts);
    listeners.push([el, type, fn, opts]);
  }

  function offAll() {
    listeners.forEach(function (item) {
      try { item[0].removeEventListener(item[1], item[2], item[3]); } catch (err) { /* ignore */ }
    });
    listeners = [];
  }

  function resizeCanvas() {
    if (!canvas || !stage) return;
    var rect = stage.getBoundingClientRect();
    var dpr = Math.min(global.devicePixelRatio || 1, 2);
    var size = Math.max(1, Math.round(Math.min(rect.width, rect.height) * dpr));
    if (canvas.width !== size || canvas.height !== size) {
      canvas.width = size;
      canvas.height = size;
      lastFrame = -1;
    }
  }

  /** 并行预加载透明帧；任一失败即降级到视频方案 */
  function loadFrames() {
    frameLoading = true;
    var failed = false;
    var onDone = function (index, img) {
      if (failed) return;
      images[index] = img;
      imagesLoaded += 1;
      if (index === 0 && ctx) { lastFrame = -1; render(Math.round(position)); }
      if (imagesLoaded === frameCount) {
        frameLoading = false;
        markReady();
      }
    };
    var onFail = function () {
      if (failed) return;
      failed = true;
      frameLoading = false;
      useFallback();
    };
    for (var i = 0; i < frameCount; i++) {
      (function (index) {
        var img = new Image();
        img.decoding = 'async';
        img.onload = function () { onDone(index, img); };
        img.onerror = onFail;
        img.src = FRAME_DIR + ('0000' + index).slice(-4) + '.webp';
        images[index] = null;
      })(i);
    }
    // 若 6 秒还没加载完，也降级（避免长时间空白）
    fallbackTimer = setTimeout(function () {
      if (!ready && !fallbackUsed) useFallback();
    }, 6000);
  }

  function useFallback() {
    if (fallbackUsed || !stage) return;
    fallbackUsed = true;
    clearTimeout(fallbackTimer);
    images = [];
    stage.classList.add('is-fallback');
    if (canvas) canvas.style.display = 'none';
    if (video) video.style.display = 'block';
    if (poster) poster.src = FALLBACK_POSTER;
    if (!window.fetch || location.protocol === 'file:') {
      if (video) { video.src = FALLBACK_VIDEO; video.load(); }
      return;
    }
    fetch(FALLBACK_VIDEO)
      .then(function (r) { if (!r.ok) throw new Error('fetch'); return r.blob(); })
      .then(function (blob) {
        if (!video) return;
        if (objectUrl) URL.revokeObjectURL(objectUrl);
        objectUrl = URL.createObjectURL(blob);
        video.src = objectUrl;
        video.load();
      })
      .catch(function () { if (video) video.src = FALLBACK_VIDEO; });
  }

  function renderVideoFrame(frame) {
    if (!video || frame === lastFrame) return;
    lastFrame = frame;
    try { video.currentTime = frame * (1 / 24); } catch (err) { /* 加载中忽略 */ }
  }

  function renderCanvasFrame(frame) {
    if (!ctx || frame === lastFrame) return;
    var img = images[frame];
    if (!img || !img.complete || !img.naturalWidth) return;
    lastFrame = frame;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  }

  function render(frame) {
    if (!ready || frame === lastFrame) return;
    if (fallbackUsed) renderVideoFrame(frame);
    else renderCanvasFrame(frame);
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
    if (!ready || !stage) return;
    var dt = lastTime ? Math.min((now - lastTime) / 1000, 1 / 30) : 1 / 60;
    lastTime = now;

    if (reducedMotion) {
      position = target;
      velocity = 0;
    } else {
      var result = smoothDamp(position, target, velocity, 0.12, (frameCount - 1) * 2, dt);
      position = result[0];
      velocity = result[1];
    }
    render(Math.round(clamp(position, 0, frameCount - 1)));

    if (Math.abs(target - position) > 0.002 || Math.abs(velocity) > 0.002) schedule();
  }

  function schedule() {
    if (!raf && ready && !document.hidden) raf = requestAnimationFrame(loop);
  }

  function setProgress(progress) {
    target = clamp(progress, 0, 1) * (frameCount - 1);
    schedule();
  }

  /** 鼠标：相对整个视口，越靠上进度越大 */
  function viewportProgress(clientY) {
    return clamp(1 - clientY / Math.max(1, window.innerHeight), 0, 1);
  }

  /** 触屏：相对动画区域，越靠上进度越大 */
  function stageProgress(clientY) {
    if (!stage) return 0;
    var rect = stage.getBoundingClientRect();
    if (!rect.height) return 0;
    return clamp(1 - (clientY - rect.top) / rect.height, 0, 1);
  }

  function initControls() {
    on(window, 'pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      setProgress(viewportProgress(e.clientY));
    });

    on(stage, 'pointerdown', function (e) {
      if (e.pointerType !== 'touch') return;
      dragActive = true;
      if (stage.setPointerCapture) {
        try { stage.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      }
      setProgress(stageProgress(e.clientY));
    });

    on(stage, 'pointermove', function (e) {
      if (e.pointerType === 'touch' && dragActive) setProgress(stageProgress(e.clientY));
    });

    on(stage, 'pointerup', function () { dragActive = false; });
    on(stage, 'pointercancel', function () { dragActive = false; });

    on(window, 'keydown', function (e) {
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
      e.preventDefault();
      var step = frameCount > 1 ? 6 / (frameCount - 1) : 0;
      var current = target / (frameCount - 1 || 1);
      setProgress(current + (e.key === 'ArrowUp' ? step : -step));
    });

    on(window, 'resize', resizeCanvas);
    on(document, 'visibilitychange', function () {
      if (document.hidden && raf) { cancelAnimationFrame(raf); raf = 0; }
      if (!document.hidden) { lastTime = 0; schedule(); }
    });
  }

  function applyTimeline(data) {
    if (!data) return;
    frameCount = data.frameCount || frameCount;
    if (data.initialState && data.states) {
      var initial = data.states.filter(function (s) { return s.id === data.initialState; })[0];
      if (initial && typeof initial.frame === 'number') position = target = initial.frame;
    }
  }

  function markReady() {
    if (ready || !stage) return;
    ready = true;
    stage.classList.add('is-ready');
    if (video) video.pause();
    resizeCanvas();
    lastFrame = -1;
    render(Math.round(position));
  }

  function boot() {
    if (!stage) return;

    if (reducedMotion) {
      stage.classList.add('is-static');
      return;
    }

    fetch(TIMELINE)
      .then(function (r) { if (!r.ok) throw new Error('timeline'); return r.json(); })
      .then(function (data) { if (stage) applyTimeline(data); })
      .catch(function () { /* 使用默认 124 帧 */ });

    if (canvas) {
      ctx = canvas.getContext('2d');
      resizeCanvas();
      loadFrames();
    } else {
      useFallback();
    }
    initControls();
  }

  function destroy() {
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    clearTimeout(fallbackTimer);
    offAll();
    if (video) {
      video.pause();
      video.removeAttribute('src');
      try { video.load(); } catch (err) { /* ignore */ }
    }
    if (objectUrl) { URL.revokeObjectURL(objectUrl); objectUrl = null; }
    images = [];
    imagesLoaded = 0;
    frameLoading = false;
    canvas = null;
    ctx = null;
    video = null;
    poster = null;
    stage = null;
    ready = false;
    fallbackUsed = false;
    dragActive = false;
    position = target = velocity = 0;
    lastFrame = -1;
    lastTime = 0;
  }

  global.HeroMotion = {
    mount: function () {
      if (stage) destroy();
      stage = document.getElementById('heroMotionStage');
      canvas = document.getElementById('heroMotionCanvas');
      video = document.getElementById('heroMotionVideo');
      poster = document.getElementById('heroMotionPoster');
      if (!stage || !canvas || !video || !poster) return;
      boot();
    },
    destroy: destroy
  };
})(window);
