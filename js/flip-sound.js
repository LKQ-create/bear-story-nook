/* 小熊故事屋 · 翻页音效
 * 使用真实录音（assets/sounds/page-flip.wav，源自 freesound CC0 录音裁剪）。
 * 遵循：页面加载即预加载音源、每次翻页只播一次、音量克制、
 * 可静音（会话内保持）、被浏览器拦截时静默降级不影响翻页。
 */
(function () {
  'use strict';

  var SRC = 'assets/sounds/page-flip.wav';
  var VOLUME = 0.22;
  var pool = [];       // 音频池：支持快速连续翻页而不互相打断
  var cursor = 0;
  var muted = false;
  try { muted = sessionStorage.getItem('bearFlipMuted') === '1'; } catch (e) {}

  // 预加载：页面加载即创建 3 个实例并载入音频，不等到翻页那一刻
  function preload() {
    if (pool.length) return;
    for (var i = 0; i < 3; i++) {
      var a = new Audio();
      a.src = SRC;
      a.preload = 'auto';
      a.volume = VOLUME;
      pool.push(a);
    }
  }

  // 浏览器要求用户手势后才能出声；首次点击时静默解锁一次即可
  var unlocked = false;
  function unlock() {
    if (unlocked || muted) return;
    var a = pool[0];
    if (!a || !a.paused) return;
    unlocked = true;
    try {
      var p = a.play();
      if (p && p.then) p.then(function () { a.pause(); a.currentTime = 0; }).catch(function () { unlocked = false; });
      else { a.pause(); a.currentTime = 0; }
    } catch (e) { unlocked = false; /* 自动播放被拦截时静默降级 */ }
  }

  // 每次成功翻页调用一次；轮播实例 + 重置进度，支持快速连续翻页
  function play() {
    if (muted || !pool.length) return;
    var a = pool[cursor % pool.length];
    cursor++;
    try {
      a.pause();
      a.currentTime = 0;
      a.volume = VOLUME;
      var p = a.play();
      if (p && p.catch) p.catch(function () {});
    } catch (e) { /* 音频失败绝不影响翻页 */ }
  }

  function toggleMute() {
    muted = !muted;
    try { sessionStorage.setItem('bearFlipMuted', muted ? '1' : '0'); } catch (e) {}
    if (muted) pool.forEach(function (a) { try { a.pause(); a.currentTime = 0; } catch (e) {} });
    return muted;
  }

  preload();

  window.FlipSound = {
    play: play,
    unlock: unlock,
    toggleMute: toggleMute,
    isMuted: function () { return muted; },
    available: function () { return pool.length > 0; }
  };
})();
