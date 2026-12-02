/* 프로젝트 진행상황 — 프로젝트마다 마일스톤(단계)을 적고 체크하면 진행률 막대와 D-day가 바뀌어요. */
(function () {
  function dday(due, today) { if (!due) return ''; var n = Math.round((new Date(due) - new Date(today)) / 864e5); return n === 0 ? 'D-day' : n > 0 ? 'D-' + n : 'D+' + (-n); }
  function plus(days) { var d = new Date(); d.setDate(d.getDate() + days); return Dashboard.today(d); }
  Dashboard.registerModule({
    id: 'projects',
    title: '프로젝트 진행',
    icon: 'flag',
    size: 'full',
    description: '프로젝트별 마일스톤과 마감일을 적고, 진행률을 막대로 봐요.',
    defaults: function () {
      return { projects: [
        { id: 1, name: '블로그', due: '', open: true, ms: [
          { id: 11, title: '이번 주 주제 정하기 (예시)', due: '', done: false },
          { id: 12, title: '초안 작성 (예시)', due: '', done: false },
          { id: 13, title: '발행·검수 (예시)', due: '', done: false }
        ] },
        { id: 2, name: '유튜브 · 오성급세무사 권오성 @osungcta · AI Work by AI @AIWorkByAI', due: '', open: true, ms: [
          { id: 21, title: '오성급세무사 권오성(@osungcta) 다음 영상 주제 정하기 (예시)', due: '', done: false },
          { id: 22, title: 'AI Work by AI(@AIWorkByAI) 다음 영상 주제 정하기 (예시)', due: '', done: false },
          { id: 23, title: '촬영·편집 일정 잡기 (예시)', due: '', done: false }
        ] },
        { id: 3, name: '보험설계사 부업 (GA 위촉 준비)', due: '', open: true, ms: [
          { id: 31, title: 'GA 위촉 서류 목록 확인 (예시)', due: '', done: false },
          { id: 32, title: '필요 교육·일정 정리 (예시)', due: '', done: false },
          { id: 33, title: '위촉 준비 다음 단계 적기 (예시)', due: '', done: false }
        ] }
      ] };
    },
    metric: function (ctx) {
      var ps = ctx.data.projects || []; if (!ps.length) return null;
      var avg = Math.round(ps.reduce(function (a, p) { return a + (p.ms.length ? p.ms.filter(function (m) { return m.done; }).length / p.ms.length : 0); }, 0) / ps.length * 100);
      return { label: '프로젝트 평균 진행률', value: avg, unit: '%', note: '프로젝트 ' + ps.length + '개' };
    },
    render: function (el, ctx) {
      var h = ctx.h, d = ctx.data, t = ctx.today();
      el.innerHTML = (d.projects.length ? d.projects.map(function (p) {
        var n = p.ms.filter(function (m) { return m.done; }).length, pct = p.ms.length ? Math.round(n / p.ms.length * 100) : 0;
        var dd = dday(p.due, t), late = p.due && p.due < t && pct < 100;
        var nextMs = p.ms.filter(function (m) { return !m.done; }).sort(function (a, b) { return (a.due || '9') < (b.due || '9') ? -1 : 1; })[0];
        return '<div class="proj"><div class="proj-head"><strong>' + h(p.name) + '</strong><span style="display:flex;gap:6px;align-items:center">' + (pct === 100 ? '<span class="chip green">완료</span>' : late ? '<span class="chip red">마감 지남 ' + dd + '</span>' : dd ? '<span class="chip ' + (/^D-([0-6])$|D-day/.test(dd) ? 'amber' : '') + '">' + dd + '</span>' : '') +
          '<span class="small muted">' + n + '/' + p.ms.length + ' · ' + pct + '%</span></span></div><div class="progress"><i style="width:' + pct + '%"></i></div>' +
          '<p class="small muted" style="margin-top:6px">마감 ' + h(p.due || '없음') + (nextMs ? ' · 다음 단계: ' + h(nextMs.title) : '') + '</p>' +
          '<details class="fold" data-proj="' + p.id + '"' + (p.open ? ' open' : '') + '><summary>마일스톤 ' + p.ms.length + '개</summary><ul class="list ms-list">' + p.ms.map(function (m) {
            return '<li><input type="checkbox" data-ms="' + p.id + ':' + m.id + '"' + (m.done ? ' checked' : '') + ' aria-label="' + h(m.title) + ' 완료"><span class="grow ' + (m.done ? 'done-text' : '') + '">' + h(m.title) + '</span><span class="small muted">' + h(m.due ? m.due.slice(5).replace('-', '/') : '') + '</span><button class="icon-btn" data-delms="' + p.id + ':' + m.id + '" aria-label="마일스톤 삭제">' + ctx.icon('trash') + '</button></li>';
          }).join('') + '</ul><form class="field" data-addms="' + p.id + '" style="margin-top:6px"><input type="text" name="title" maxlength="80" placeholder="마일스톤 추가" aria-label="마일스톤 이름"><input type="date" name="due" style="max-width:150px" aria-label="마감일"><button class="btn small">추가</button></form>' +
          '<button class="btn small ghost danger" data-delp="' + p.id + '" style="margin-top:6px">이 프로젝트 지우기</button></details></div>';
      }).join('') : '<p class="empty">프로젝트가 없어요. 아래에서 추가해 보세요.</p>') +
        '<form class="field" data-addp style="margin-top:12px"><input type="text" name="name" maxlength="60" placeholder="새 프로젝트 이름" aria-label="새 프로젝트 이름"><input type="date" name="due" style="max-width:150px" aria-label="프로젝트 마감일"><button class="btn primary small">프로젝트 추가</button></form>';
      function find(id) { return d.projects.find(function (p) { return String(p.id) === String(id); }); }
      el.addEventListener('change', function (e) {
        var b = e.target.closest('[data-ms]'); if (!b) return; var k = b.dataset.ms.split(':'), p = find(k[0]);
        p.ms.forEach(function (m) { if (String(m.id) === k[1]) m.done = b.checked; }); ctx.save(d);
      });
      el.addEventListener('click', function (e) {
        var b;
        if ((b = e.target.closest('[data-delms]'))) { var k = b.dataset.delms.split(':'), p = find(k[0]); p.ms = p.ms.filter(function (m) { return String(m.id) !== k[1]; }); ctx.save(d); }
        else if ((b = e.target.closest('[data-delp]'))) { if (confirm('이 프로젝트를 지울까요?')) { d.projects = d.projects.filter(function (p) { return String(p.id) !== b.dataset.delp; }); ctx.save(d); } }
      });
      el.querySelectorAll('[data-proj]').forEach(function (x) { x.addEventListener('toggle', function () { var p = find(x.dataset.proj); if (p) { p.open = x.open; ctx.saveQuiet(d); } }); });
      el.addEventListener('submit', function (e) {
        var f = e.target; e.preventDefault(); e.stopPropagation();
        if (f.dataset.addms) { var p = find(f.dataset.addms), t2 = f.elements.namedItem('title').value.trim(); if (!t2) return; p.ms.push({ id: Date.now(), title: t2, due: f.due.value, done: false }); p.open = true; ctx.save(d); }
        else if (f.hasAttribute('data-addp')) { var nm = f.elements.namedItem('name').value.trim(); if (!nm) return; d.projects.push({ id: Date.now(), name: nm, due: f.due.value, open: true, ms: [] }); ctx.save(d); }
      });
    }
  });
})();
