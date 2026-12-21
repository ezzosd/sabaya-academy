/* صبايا أكاديمي — سلوك المنصة: التقدّم، فلترة الدروس، نموذج التسجيل، فيديو الدرس */
(function () {
  'use strict';

  var KEY = 'sabaya-progress';

  function read() {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; }
  }
  function save(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
  }
  function isDone(id) { return read().indexOf(id) !== -1; }
  function setDone(id, on) {
    var list = read();
    var i = list.indexOf(id);
    if (on && i === -1) list.push(id);
    if (!on && i !== -1) list.splice(i, 1);
    save(list);
    paint();
  }

  function paint() {
    var done = read();

    document.querySelectorAll('[data-lesson-done]').forEach(function (el) {
      el.classList.toggle('is-done', done.indexOf(el.getAttribute('data-lesson-done')) !== -1);
    });

    document.querySelectorAll('[data-progress-course]').forEach(function (box) {
      var ids = (box.getAttribute('data-lesson-ids') || '').split(',').filter(Boolean);
      if (!ids.length) return;
      var n = ids.filter(function (id) { return done.indexOf(id) !== -1; }).length;
      var pct = Math.round((n / ids.length) * 100);
      box.hidden = false;
      var bar = box.querySelector('.progress-bar span');
      var txt = box.querySelector('.progress-txt');
      if (bar) bar.style.width = pct + '%';
      if (txt) {
        txt.textContent = n === 0
          ? 'لم تبدئي الدورة بعد'
          : n === 1
            ? 'أكملت درسًا واحدًا من ' + ids.length
            : 'أكملت ' + n + ' من ' + ids.length + ' دروس';
      }
    });

    document.querySelectorAll('[data-lesson-toggle]').forEach(function (btn) {
      var on = done.indexOf(btn.getAttribute('data-lesson-toggle')) !== -1;
      btn.textContent = on ? 'الدرس مكتمل — إلغاء العلامة' : 'علّمي الدرس كمكتمل';
      btn.classList.toggle('btn-ghost', on);
      btn.classList.toggle('btn-accent', !on);
    });

    var slot = document.getElementById('continue-slot');
    if (slot) {
      var lessons = [];
      try { lessons = JSON.parse(slot.getAttribute('data-lessons') || '[]'); } catch (e) {}
      if (lessons.length) {
        var next = lessons.filter(function (l) { return done.indexOf(l.id) === -1; })[0];
        if (next) {
          slot.innerHTML = '<div class="continue-card"><div><strong>تابعي من حيث توقفتِ</strong>' +
            '<span class="small muted">' + next.course + ' · ' + next.title + '</span></div>' +
            '<a class="btn btn-accent" href="' + next.url + '">افتحي الدرس</a></div>';
        } else {
          slot.innerHTML = '<div class="continue-card"><div><strong>أكملتِ كل الدروس المتاحة</strong>' +
            '<span class="small muted">الدروس الجديدة تُضاف إلى المسار، وتصلك عند نشرها.</span></div>' +
            '<a class="btn btn-ghost" href="register/">سجّلي لإشعارك</a></div>';
        }
      }
    }
  }

  document.addEventListener('click', function (ev) {
    var toggle = ev.target.closest('[data-lesson-toggle]');
    if (toggle) {
      var id = toggle.getAttribute('data-lesson-toggle');
      setDone(id, !isDone(id));
      return;
    }
    var facade = ev.target.closest('.video-facade');
    if (facade) {
      var box = facade.closest('.video');
      var vid = box && box.getAttribute('data-video-id');
      if (!vid) return;
      var frame = document.createElement('div');
      frame.className = 'video-frame';
      var iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(vid) + '?autoplay=1&rel=0';
      iframe.title = box.getAttribute('data-video-title') || 'فيديو الدرس';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      iframe.allowFullscreen = true;
      iframe.loading = 'lazy';
      frame.appendChild(iframe);
      box.replaceChildren(frame);
    }
  });

  /* فلترة الدروس */
  var search = document.getElementById('lesson-search');
  var list = document.getElementById('lesson-list');
  if (search && list) {
    var level = '';
    var empty = document.getElementById('lesson-empty');
    var apply = function () {
      var q = (search.value || '').trim();
      var shown = 0;
      list.querySelectorAll('.lesson-card').forEach(function (card) {
        var okQ = !q || (card.getAttribute('data-title') || '').indexOf(q) !== -1 || (card.getAttribute('data-course') || '').indexOf(q) !== -1;
        var okL = !level || card.getAttribute('data-level') === level;
        var show = okQ && okL;
        card.hidden = !show;
        if (show) shown++;
      });
      if (empty) empty.hidden = shown !== 0;
    };
    search.addEventListener('input', apply);
    document.querySelectorAll('#level-filters .chip-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        level = b.getAttribute('data-level') || '';
        document.querySelectorAll('#level-filters .chip-btn').forEach(function (x) { x.classList.toggle('is-on', x === b); });
        apply();
      });
    });
  }

  /* نموذج التسجيل: يبني رسالة واتساب أو بريدًا جاهزًا */
  var form = document.getElementById('reg-form');
  if (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var wa = (form.getAttribute('data-whatsapp') || '').replace(/[^\d]/g, '');
      var email = form.getAttribute('data-email') || '';
      var val = function (n) { var f = form.querySelector('[name="' + n + '"]'); return f ? f.value.trim() : ''; };
      var lines = [
        'طلب تسجيل في صبايا أكاديمي',
        'الاسم: ' + val('name'),
        'البلد: ' + val('country'),
        'واتساب: ' + val('phone'),
        'الدورة: ' + val('course'),
      ];
      if (val('note')) lines.push('ملاحظة: ' + val('note'));
      var text = lines.join('\n');
      var status = document.getElementById('reg-status');
      if (wa) {
        window.open('https://wa.me/' + wa + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
      } else if (email) {
        window.location.href = 'mailto:' + email + '?subject=' + encodeURIComponent('طلب تسجيل — ' + val('course')) + '&body=' + encodeURIComponent(text);
      } else if (status) {
        status.textContent = 'التسجيل لم يُفتح بعد. أرسلي طلبك من صفحة التواصل.';
      }
    });
  }

  if (document.readyState !== 'loading') paint();
  else document.addEventListener('DOMContentLoaded', paint);
})();
