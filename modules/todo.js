/* 할 일 — 추가·체크·삭제·필터(전체/남은 일/끝낸 일) */
(function () {
  Dashboard.registerModule({
    id: 'todo',
    title: '오늘 할 일',
    icon: 'check',
    size: 'half',
    description: '오늘 할 일을 적고 끝나면 체크해요. 남은 일만 골라 볼 수 있어요.',
    defaults: function () {
      return { filter: 'all', items: [
        { id: 1, text: '오늘 할 일 확인하고 이 목록을 나의 것으로 바꾸기 (예시)', done: false, important: true },
        { id: 2, text: '프로젝트 다음 단계 하나 진행하기 (예시)', done: false, important: false },
        { id: 3, text: '내일 준비 적기 (예시)', done: false, important: false }
      ] };
    },
    metric: function (ctx) {
      var items = ctx.data.items || [], left = items.filter(function (i) { return !i.done; }).length;
      return { label: '남은 할 일', value: left, unit: '개', note: '전체 ' + items.length + '개 중 ' + (items.length - left) + '개 끝냄' };
    },
    render: function (el, ctx) {
      var h = ctx.h, d = ctx.data, f = d.filter || 'all';
      var shown = d.items.filter(function (i) { return f === 'all' || (f === 'open' ? !i.done : i.done); });
      var left = d.items.filter(function (i) { return !i.done; }).length;
      el.innerHTML = '<form class="field" data-add><input type="text" name="text" maxlength="120" placeholder="할 일을 적고 Enter" aria-label="새 할 일"><button class="btn primary small">추가</button></form>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin:10px 0 2px;gap:8px;flex-wrap:wrap"><div class="segmented" role="group" aria-label="필터">' +
        [['all', '전체'], ['open', '남은 일'], ['done', '끝낸 일']].map(function (x) { return '<button type="button" data-filter="' + x[0] + '" class="' + (f === x[0] ? 'active' : '') + '" aria-pressed="' + (f === x[0]) + '">' + x[1] + '</button>'; }).join('') +
        '</div><span class="small muted">남은 일 ' + left + '개</span></div>' +
        (shown.length ? '<ul class="list">' + shown.map(function (i) {
          return '<li><input type="checkbox" data-toggle="' + i.id + '"' + (i.done ? ' checked' : '') + ' aria-label="' + h(i.text) + ' 완료"><span class="grow ' + (i.done ? 'done-text' : '') + '">' + h(i.text) + '</span>' +
            '<button class="icon-btn" data-star="' + i.id + '" aria-label="중요 표시" title="중요" style="color:' + (i.important ? '#E8A400' : '#C3CAD3') + '">★</button>' +
            '<button class="icon-btn" data-del="' + i.id + '" aria-label="삭제" title="삭제">' + ctx.icon('trash') + '</button></li>';
        }).join('') + '</ul>' : '<p class="empty" style="margin-top:8px">' + (f === 'done' ? '아직 끝낸 일이 없어요.' : '할 일이 없어요. 위에 적어 보세요.') + '</p>') +
        (d.items.some(function (i) { return i.done; }) ? '<button class="btn small ghost" data-clear style="margin-top:6px">끝낸 일 모두 지우기</button>' : '');
      el.querySelector('[data-add]').addEventListener('submit', function (e) {
        e.preventDefault(); e.stopPropagation(); var t = e.target.text.value.trim(); if (!t) return;
        d.items.unshift({ id: Date.now(), text: t, done: false, important: false }); ctx.save(d);
        var inp = el.querySelector('input[name=text]'); if (inp) inp.focus();
      });
      el.addEventListener('click', function (e) {
        var b;
        if ((b = e.target.closest('[data-filter]'))) { d.filter = b.dataset.filter; ctx.save(d); }
        else if ((b = e.target.closest('[data-del]'))) { d.items = d.items.filter(function (i) { return String(i.id) !== b.dataset.del; }); ctx.save(d); }
        else if ((b = e.target.closest('[data-star]'))) { d.items.forEach(function (i) { if (String(i.id) === b.dataset.star) i.important = !i.important; }); ctx.save(d); }
        else if (e.target.closest('[data-clear]')) { d.items = d.items.filter(function (i) { return !i.done; }); ctx.save(d); }
      });
      el.addEventListener('change', function (e) { var b = e.target.closest('[data-toggle]'); if (!b) return; d.items.forEach(function (i) { if (String(i.id) === b.dataset.toggle) i.done = b.checked; }); ctx.save(d); });
    }
  });
})();
