/* ============================================================
   MEYEM DENTIKID — JS
   Header · thanh tiến trình · hiệu ứng cuộn · form đặt hàng
   ============================================================ */

/* ---------- Header + thanh tiến trình ---------- */
(function () {
  var hd = document.getElementById('hd');
  var bar = document.getElementById('progress');

  function onScroll() {
    var y = window.scrollY;
    if (hd) hd.classList.toggle('scrolled', y > 8);
    if (bar) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ---------- Hiệu ứng hiện dần khi cuộn ---------- */
(function () {
  var items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  if (!('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
    return;
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  items.forEach(function (el) { io.observe(el); });
})();

/* ---------- Ẩn thanh mua khi đang ở khu vực đặt hàng ---------- */
(function () {
  var bar = document.getElementById('buybar');
  var order = document.getElementById('order');
  if (!bar || !order || !('IntersectionObserver' in window)) return;

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      bar.style.opacity = e.isIntersecting ? '0' : '1';
      bar.style.pointerEvents = e.isIntersecting ? 'none' : 'auto';
    });
  }, { threshold: 0.25 });
  io.observe(order);
})();

/* ---------- FAQ: mở 1 câu mỗi lần ---------- */
(function () {
  var all = document.querySelectorAll('.faq details');
  all.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (!d.open) return;
      all.forEach(function (o) { if (o !== d) o.open = false; });
    });
  });
})();

/* ---------- Video: tự phát & lặp vô hạn ---------- */
(function () {
  var vids = document.querySelectorAll('video');
  if (!vids.length) return;

  vids.forEach(function (v) {
    v.muted = true;            // bắt buộc để trình duyệt cho tự phát
    v.defaultMuted = true;
    v.loop = true;
    v.playsInline = true;
    v.setAttribute('muted', '');
    v.setAttribute('loop', '');
    v.setAttribute('playsinline', '');
    var p = v.play();
    if (p && p.catch) p.catch(function () { /* chờ tương tác đầu tiên */ });
  });

  // Một số trình duyệt chặn tự phát cho đến khi người dùng chạm vào trang
  function kick() {
    vids.forEach(function (v) {
      if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    });
  }
  ['pointerdown', 'touchstart', 'scroll', 'keydown'].forEach(function (ev) {
    window.addEventListener(ev, kick, { passive: true, once: true });
  });
})();

/* ---------- Slider ảnh hero (tự chuyển 2s, có mũi tên & chấm) ---------- */
(function () {
  var root = document.getElementById('heroSlider');
  if (!root) return;

  var track = root.querySelector('.slides');
  var slides = Array.prototype.slice.call(track.querySelectorAll('img'));
  var dotsWrap = root.querySelector('.s-dots');
  var prev = root.querySelector('.s-prev');
  var next = root.querySelector('.s-next');
  var DELAY = 2000;
  var i = 0;
  var timer = null;

  if (slides.length < 2) {           // chỉ 1 ảnh → ẩn mũi tên & chấm
    root.classList.add('single');
    return;
  }

  var dots = [];
  slides.forEach(function (_, k) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'Ảnh ' + (k + 1));
    b.addEventListener('click', function () { go(k); restart(); });
    dotsWrap.appendChild(b);
    dots.push(b);
  });

  function paint() {
    dots.forEach(function (d, k) { d.classList.toggle('on', k === i); });
  }

  function go(k) {
    i = (k + slides.length) % slides.length;
    track.scrollTo({ left: track.clientWidth * i, behavior: 'smooth' });
    paint();
  }

  function start() {
    stop();
    timer = setInterval(function () { go(i + 1); }, DELAY);
  }
  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
  }
  function restart() { start(); }

  // Đồng bộ chấm khi người dùng tự vuốt
  var sync = null;
  track.addEventListener('scroll', function () {
    if (sync) clearTimeout(sync);
    sync = setTimeout(function () {
      var k = Math.round(track.scrollLeft / track.clientWidth);
      if (k !== i) { i = k; paint(); }
    }, 90);
  }, { passive: true });

  if (prev) prev.addEventListener('click', function () { go(i - 1); restart(); });
  if (next) next.addEventListener('click', function () { go(i + 1); restart(); });

  // Tạm dừng khi rê chuột / chạm vào ảnh, tự chạy lại sau đó
  root.addEventListener('pointerenter', stop);
  root.addEventListener('pointerleave', start);
  root.addEventListener('touchstart', stop, { passive: true });
  root.addEventListener('touchend', function () { setTimeout(start, 1500); }, { passive: true });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop(); else start();
  });

  paint();
  start();
})();

/* ---------- Đồng hồ ưu đãi 29 phút ---------- */
(function () {
  var boxes = {
    d: document.querySelector('[data-cd-d]'),
    h: document.querySelector('[data-cd-h]'),
    m: document.querySelector('[data-cd-m]'),
    s: document.querySelector('[data-cd-s]')
  };
  var humans = document.querySelectorAll('[data-cd]');
  var bar = document.getElementById('cdBar');
  var slots = document.querySelector('[data-slots]');
  if (!boxes.m && !humans.length) return;

  var KEY = 'dk_promo_end';
  var SPAN = 29 * 60 * 1000;
  var end = parseInt(localStorage.getItem(KEY) || '0', 10);
  var now = Date.now();

  if (!end || end <= now) {
    end = now + SPAN;
    localStorage.setItem(KEY, String(end));
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function tick() {
    var left = end - Date.now();
    if (left <= 0) {                 // hết hạn → vòng mới, không đứng ở 00:00
      end = Date.now() + SPAN;
      localStorage.setItem(KEY, String(end));
      left = SPAN;
    }
    var total = Math.floor(left / 1000);
    var d = Math.floor(total / 86400);
    var h = Math.floor((total % 86400) / 3600);
    var m = Math.floor((total % 3600) / 60);
    var s = total % 60;

    if (boxes.d) boxes.d.textContent = pad(d);
    if (boxes.h) boxes.h.textContent = pad(h);
    if (boxes.m) boxes.m.textContent = pad(m);
    if (boxes.s) boxes.s.textContent = pad(s);
    if (bar) bar.style.width = (left / SPAN) * 100 + '%';
    if (slots) slots.textContent = Math.max(1, Math.ceil(42 * left / SPAN));

    var txt = pad(m) + ':' + pad(s);
    humans.forEach(function (el) { el.textContent = txt; });
  }

  tick();
  setInterval(tick, 1000);
})();

/* ---------- Form đặt hàng ---------- */
(function () {
  var f = document.getElementById('orderForm');
  if (!f) return;

  // ===== DÁN LINK GOOGLE APPS SCRIPT (/exec) VÀO ĐÂY =====
  var SHEET_URL = 'https://script.google.com/macros/s/AKfycbyxmh05ZDXKjWgBVuA5pM8FLjaAhi-ZTPQ-aWpe8tDZo0lkHOg1R6GBJTj6ILq8_ipzQg/exec';
  // =======================================================

  f.addEventListener('submit', function (e) {
    e.preventDefault();

    var comboEl = f.querySelector('input[name="combo"]:checked');
    var data = {
      name: f.name.value.trim(),
      phone: f.phone.value.trim(),
      address: f.address.value.trim(),
      combo: comboEl ? comboEl.value : '',
      note: f.note.value.trim(),
      product: 'Meyem Dentikid',
      time: new Date().toLocaleString('vi-VN')
    };

    var btn = f.querySelector('button[type="submit"]');
    var label = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Đang gửi...';

    function done() {
      f.style.display = 'none';
      var t = document.getElementById('thanks');
      if (t) { t.hidden = false; t.style.display = 'block'; }
    }

    if (SHEET_URL) {
      fetch(SHEET_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(data)
      }).then(done).catch(function () {
        alert('Có lỗi khi gửi đơn. Vui lòng thử lại hoặc gọi hotline nhé!');
        btn.disabled = false;
        btn.textContent = label;
      });
    } else {
      console.log('ĐƠN MỚI (chưa nối Sheet):', data);
      done();
    }
  });
})();
