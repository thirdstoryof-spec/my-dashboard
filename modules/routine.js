/* 하루 루틴 — 시간·할 일·걸리는 시간(분) 블록을 차례로 체크해요.
 * 구조는 기존 개인 대시보드의 '오늘의 루틴' 카드를 따랐어요:
 *   요일별 루틴(평일/주말) · 완료 수 n / 전체 · '다음:' 안내 · 전체 루틴 펼치기 · 체크는 날짜별로 이 브라우저에 저장 */
(function () {
  var DAY = ['일', '월', '화', '수', '목', '금', '토'];
  function setFor(d) { var w = Dashboard.seoulWeekday(); return (w === 0 || w === 6) ? 'weekend' : 'weekday'; }
  function hours(m) { return m >= 60 ? (Math.round(m / 6) / 10) + '시간' : m + '분'; }
  function nowHM() { return Dashboard.seoulHM(); }

  Dashboard.registerModule({
    id: 'routine',
    title: '나의 하루 루틴',
    icon: 'routine',
    size: 'half',
    description: '평일·주말 루틴을 시간 블록으로 적고, 하나씩 체크해요. 체크는 날짜별로 저장돼요.',
    defaults: function () {
      return {
        templates: {
          weekday: [
            ['07:00', '일어나서 하루 시작 준비 (예시)', 15],
            ['08:30', '오늘 일정·할 일 3개 확인 (예시)', 15],
            ['09:00', '집중 작업 1 (예시)', 120],
            ['12:00', '점심 (예시)', 60],
            ['13:30', '집중 작업 2 (예시)', 90],
            ['18:00', '하루 정리 · 내일 준비 (예시)', 20]
          ],
          weekend: [
            ['09:00', '여유 있게 하루 시작 (예시)', 30],
            ['10:00', '이번 주 돌아보기 · 다음 주 목표 (예시)', 30],
            ['14:00', '하고 싶은 일 한 가지 (예시)', 60],
            ['20:00', '다음 주 일정 정리 (예시)', 20]
          ]
        },
        checks: {}, editing: false, editSet: 'weekday'
      };
    },
    metric: function (ctx) {
      var d = ctx.data, items = d.templates[setFor()] || [], done = d.checks[ctx.today()] || {};
      var n = items.filter(function (_, i) { return done[i]; }).length;
      return { label: '오늘 루틴', value: n + '/' + items.length, note: items.length ? Math.round(n / items.length * 100) + '% 완료' : '루틴을 적어 보세요' };
    },
    render: function (el, ctx) {
      var h = ctx.h, d = ctx.data, date = ctx.today(), set = setFor(), items = d.templates[set] || [], done = d.checks[date] || {};
      // 오래된 체크 기록은 30일만 남겨요
      Object.keys(d.checks).forEach(function (k) { if ((new Date(date) - new Date(k)) / 864e5 > 30) delete d.checks[k]; });
      if (d.editing) return renderEdit(el, ctx);
      var count = items.filter(function (_, i) { return done[i]; }).length, mins = items.reduce(function (a, x) { return a + (Number(x[2]) || 0); }, 0);
      var next = items.find(function (_, i) { return !done[i]; }), now = nowHM();
      var curIdx = -1; items.forEach(function (x, i) { if (x[0] <= now) curIdx = i; });
      el.innerHTML = '<div class="routine-head"><div><p>' + DAY[Dashboard.seoulWeekday()] + '요일 · ' + (set === 'weekday' ? '평일 루틴' : '주말 루틴') + ' · 약 ' + hours(mins) + '</p></div><strong class="routine-count" aria-live="polite">' + count + ' / ' + items.length + '</strong></div>' +
        '<div class="progress" style="margin-top:8px"><i style="width:' + (items.length ? count / items.length * 100 : 0) + '%"></i></div>' +
        '<p class="routine-next">다음: <strong>' + h(next ? next[0] + ' ' + next[1] : '오늘 루틴 완료 🎉') + '</strong></p>' +
        '<details class="fold" ' + (d.open !== false ? 'open' : '') + ' data-fold><summary>전체 루틴 펼치기</summary><ol class="routine-list">' +
        items.map(function (x, i) { return '<li' + (i === curIdx ? ' class="now"' : '') + '><label><input type="checkbox" data-item="' + i + '"' + (done[i] ? ' checked' : '') + '><span class="routine-time">' + h(x[0]) + '</span><span class="routine-task">' + h(x[1]) + '</span><small>' + h(x[2]) + '분</small></label></li>'; }).join('') +
        '</ol></details><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><button class="btn small" data-edit>' + ctx.icon('edit') + '루틴 고치기</button><button class="btn small ghost" data-reset>오늘 체크 지우기</button></div>' +
        '<p class="data-note">파란 배경은 지금 시간대 블록이에요. 체크는 이 기기 브라우저에 날짜별로 저장돼요.</p>';
      el.addEventListener('change', function (e) {
        var b = e.target.closest('[data-item]'); if (!b) return;
        var c = d.checks[date] = d.checks[date] || {}; c[b.dataset.item] = b.checked; ctx.save(d);
      });
      el.querySelector('[data-fold]').addEventListener('toggle', function (e) { d.open = e.target.open; ctx.saveQuiet(d); });
      el.querySelector('[data-edit]').addEventListener('click', function () { d.editing = true; d.editSet = set; ctx.save(d); });
      el.querySelector('[data-reset]').addEventListener('click', function () { delete d.checks[date]; ctx.save(d); });
      ctx.every(60000, function () { if (nowHM() !== now) ctx.rerender(); });
    }
  });

  function renderEdit(el, ctx) {
    var h = ctx.h, d = ctx.data, s = d.editSet || 'weekday', items = d.templates[s];
    el.innerHTML = '<div class="segmented" role="group" aria-label="루틴 종류">' + [['weekday', '평일 (월~금)'], ['weekend', '주말 (토·일)']].map(function (x) { return '<button type="button" data-set="' + x[0] + '" class="' + (s === x[0] ? 'active' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      '<form data-routine-form><ul class="list" style="margin-top:8px">' + items.map(function (x, i) {
        return '<li style="flex-wrap:wrap"><input type="time" name="t' + i + '" value="' + h(x[0]) + '" style="max-width:110px" aria-label="시간"><input type="text" name="k' + i + '" value="' + h(x[1]) + '" style="flex:1;min-width:140px" aria-label="할 일"><input type="number" name="m' + i + '" value="' + h(x[2]) + '" min="5" max="600" step="5" style="max-width:80px" aria-label="분"><button type="button" class="icon-btn" data-del="' + i + '" aria-label="삭제">' + ctx.icon('trash') + '</button></li>';
      }).join('') + '</ul><div class="btn-row" style="justify-content:space-between;margin-top:8px"><button type="button" class="btn small" data-addrow>' + ctx.icon('plus') + '블록 추가</button><span><button type="button" class="btn small ghost" data-cancel>취소</button> <button class="btn small primary">저장</button></span></div></form>';
    function collect() { var f = el.querySelector('[data-routine-form]'); return items.map(function (_, i) { return [f['t' + i].value || '09:00', f['k' + i].value.trim() || '할 일', Number(f['m' + i].value) || 30]; }); }
    el.addEventListener('click', function (e) {
      var b;
      if ((b = e.target.closest('[data-set]'))) { d.templates[s] = collect(); d.editSet = b.dataset.set; ctx.save(d); }
      else if ((b = e.target.closest('[data-del]'))) { var c = collect(); c.splice(Number(b.dataset.del), 1); d.templates[s] = c; ctx.save(d); }
      else if (e.target.closest('[data-addrow]')) { var c2 = collect(); c2.push(['18:00', '새 블록', 30]); d.templates[s] = c2; ctx.save(d); }
      else if (e.target.closest('[data-cancel]')) { d.editing = false; ctx.save(d); }
    });
    el.querySelector('[data-routine-form]').addEventListener('submit', function (e) {
      e.preventDefault(); e.stopPropagation(); d.templates[s] = collect().sort(function (a, b) { return a[0] < b[0] ? -1 : 1; }); d.editing = false; d.checks = {}; ctx.save(d); ctx.toast('루틴을 저장했어요 (오늘 체크는 새로 시작해요)');
    });
  }
})();
