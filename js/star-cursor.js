/**
 * star-cursor.js — 首页五角星跟随光标（基于 blob-cursor 的弹性跟随机制）
 * 系统光标替换为手绘黄色五角星：带弹性滞后地跟随指针，悬停可点元素时轻微放大。
 * 触屏 / prefers-reduced-motion 下不启用；离开首页自动销毁。
 */
(function (global) {
  'use strict';

  var STAR = '素材/cursor-star/star-cursor.png';
  var el = null;
  var tx = 0, ty = 0;   // 指针目标位置
  var x = 0, y = 0;     // 星星当前位置
  var vx = 0, vy = 0;   // 速度
  var raf = 0;
  var visible = false;
  var hovering = false;
  var enabled = false;
  var listeners = [];

  function supported() {
    if (!global.matchMedia) return true;
    return !global.matchMedia('(prefers-reduced-motion: reduce)').matches &&
           !global.matchMedia('(hover: none)').matches;
  }

  function on(target, type, fn, opts) {
    if (!target) return;
    target.addEventListener(type, fn, opts);
    listeners.push([target, type, fn, opts]);
  }

  function offAll() {
    listeners.forEach(function (item) {
      try { item[0].removeEventListener(item[1], item[2], item[3]); } catch (err) { /* ignore */ }
    });
    listeners = [];
  }

  function tick() {
    raf = 0;
    if (!enabled || !el) return;
    // 弹簧阻尼：跟手但有柔和的果冻尾随
    var stiffness = 0.24;
    var damping = 0.72;
    vx = (vx + (tx - x) * stiffness) * damping;
    vy = (vy + (ty - y) * stiffness) * damping;
    x += vx;
    y += vy;
    var tilt = Math.max(-12, Math.min(12, vx * 0.7));
    var scale = hovering ? 1.22 : 1;
    el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-50%) scale(' + scale + ') rotate(' + tilt + 'deg)';
    raf = global.requestAnimationFrame(tick);
  }

  function handleMove(e) {
    if (e.pointerType === 'touch') return;
    tx = e.clientX;
    ty = e.clientY;
    if (!visible) { x = tx; y = ty; } // 首次直接定位，避免从屏幕角落飞入
    if (!visible) { visible = true; el.style.opacity = '1'; }
  }

  function handleOver(e) {
    var t = e.target;
    hovering = !!(t && t.closest && t.closest('a, button, [role="button"], input, select, textarea'));
  }

  function mount() {
    if (el || !supported()) return;
    enabled = true;
    el = document.createElement('div');
    el.className = 'star-cursor';
    el.setAttribute('aria-hidden', 'true');
    el.style.backgroundImage = 'url("' + STAR + '")';
    document.body.appendChild(el);
    document.documentElement.classList.add('star-cursor-on');

    on(global, 'pointermove', handleMove, { passive: true });
    on(document, 'pointerover', handleOver, { passive: true });
    on(document, 'mouseleave', function () { if (el) el.style.opacity = '0'; });
    on(document, 'mouseenter', function () { if (el && visible) el.style.opacity = '1'; });
    on(global, 'blur', function () { if (el) el.style.opacity = '0'; });

    raf = global.requestAnimationFrame(tick);
  }

  function destroy() {
    enabled = false;
    if (raf) { global.cancelAnimationFrame(raf); raf = 0; }
    offAll();
    if (el && el.parentNode) el.parentNode.removeChild(el);
    el = null;
    document.documentElement.classList.remove('star-cursor-on');
    visible = false;
    hovering = false;
    vx = vy = 0;
  }

  global.StarCursor = { mount: mount, destroy: destroy };
})(window);
