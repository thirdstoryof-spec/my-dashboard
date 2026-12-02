/* 집중 타이머(뽀모도로) — 25분 집중 / 5분 휴식, 오늘 끝낸 횟수를 세요 */
(function () {
  var timer = { left: 25 * 60, running: false, mode: 'focus', end: 0 };
  Dashboard.registerModule({
    id: 'pomodoro',
    title: '집중 타이머',
    icon: 'timer',
    size: 'half',
    description: '25분 집중, 5분 휴식(뽀모도로). 오늘 몇 번 집중했는지 세요.',
    settings: [
      { key: 'focus', label: '집중 시간(분)', type: 'number', default: 25 },
      { key: 'rest', label: '휴식 시간(분)', type: 'number', default: 5 }
    ],
    defaults: { counts: {} },
    metric: function (ctx) { var n = (ctx.data.counts || {})[ctx.today()] || 0; return { label: '오늘 집중', value: n, unit: '회', note: '1회 ' + (Number(ctx.settings.focus) || 25) + '분' }; },
    render: function (el, ctx) {
      var d = ctx.data, F = (Number(ctx.settings.focus) || 25) * 60, R = (Number(ctx.settings.rest) || 5) * 60;
      if (!timer.running && timer.left > (timer.mode === 'focus' ? F : R)) timer.left = timer.mode === 'focus' ? F : R;
      function fmt(s) { return ctx.pad(Math.floor(s / 60)) + ':' + ctx.pad(s % 60); }
      function draw() {
        if (timer.running) { timer.left = Math.max(0, Math.round((timer.end - Date.now()) / 1000)); if (timer.left === 0) finish(); }
        var n = (d.counts || {})[ctx.today()] || 0;
        el.innerHTML = '<div style="text-align:center"><span class="chip ' + (timer.mode === 'focus' ? '' : 'green') + '">' + (timer.mode === 'focus' ? '집중' : '휴식') + '</span></div><div class="timer" aria-live="off">' + fmt(timer.left) + '</div>' +
          '<div class="btn-row"><button class="btn primary small" data-go>' + (timer.running ? '잠깐 멈춤' : '시작') + '</button><button class="btn small" data-reset>처음부터</button><button class="btn small ghost" data-skip>' + (timer.mode === 'focus' ? '휴식으로' : '집중으로') + '</button></div>' +
          '<p class="data-note" style="text-align:center">오늘 집중 ' + n + '회 · 탭을 닫으면 타이머는 멈춰요</p>';
      }
      function finish() {
        timer.running = false;
        if (timer.mode === 'focus') { d.counts = d.counts || {}; d.counts[ctx.today()] = (d.counts[ctx.today()] || 0) + 1; ctx.saveQuiet(d); ctx.toast('집중 끝! 5분 쉬어요'); timer.mode = 'rest'; timer.left = R; }
        else { ctx.toast('휴식 끝! 다시 집중해요'); timer.mode = 'focus'; timer.left = F; }
      }
      el.addEventListener('click', function (e) {
        if (e.target.closest('[data-go]')) { if (timer.running) { timer.running = false; } else { timer.running = true; timer.end = Date.now() + timer.left * 1000; } draw(); }
        else if (e.target.closest('[data-reset]')) { timer.running = false; timer.left = timer.mode === 'focus' ? F : R; draw(); }
        else if (e.target.closest('[data-skip]')) { timer.running = false; timer.mode = timer.mode === 'focus' ? 'rest' : 'focus'; timer.left = timer.mode === 'focus' ? F : R; draw(); }
      });
      draw(); ctx.every(1000, function () { if (timer.running) draw(); });
    }
  });
})();
