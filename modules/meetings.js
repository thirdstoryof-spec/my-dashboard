/* 회의·미팅 노트 — 회의 유형·참석자·목적·결정 사항·할 일(액션)을 한 곳에 정리해요.
 * (사업자용: 거래처 미팅, 팀 회의, 고객 상담 기록에 쓰기 좋아요. 아래 샘플은 모두 '예시'예요.) */
(function () {
  var TYPES = ['정기 회의', '거래처 미팅', '고객 상담', '아이디어 회의', '기타'];
  function plus(n) { var d = new Date(); d.setDate(d.getDate() + n); return Dashboard.today(d); }
  Dashboard.registerModule({
    id: 'meetings',
    title: '회의·미팅 노트',
    icon: 'note',
    size: 'half',
    description: '회의 유형·참석자·결정 사항·후속 할 일을 정리해요. 거래처 미팅이나 고객 상담 기록에 좋아요.',
    defaults: function () {
      return { filter: 'all', items: [
        { id: 1, title: '주간 운영 회의 (예시)', type: '정기 회의', date: plus(-1), who: '김대표, 이실장, 박매니저 (예시)', purpose: '이번 주 매출·재고 점검', notes: '신제품 소개 페이지는 금요일까지 공개하기로 함 (예시)', actions: [{ t: '소개 페이지 초안 작성', done: true }, { t: '재고 수량 다시 세기', done: false }] },
        { id: 2, title: '신규 거래처 첫 미팅 (예시)', type: '거래처 미팅', date: plus(2), who: '○○상사 담당자 (예시)', purpose: '납품 조건과 일정 협의', notes: '', actions: [{ t: '견적서 준비', done: false }] }
      ] };
    },
    metric: function (ctx) {
      var left = 0; ctx.data.items.forEach(function (m) { m.actions.forEach(function (a) { if (!a.done) left++; }); });
      return { label: '회의 후속 할 일', value: left, unit: '개', note: '노트 ' + ctx.data.items.length + '건' };
    },
    render: function (el, ctx) {
      var h = ctx.h, d = ctx.data, f = d.filter || 'all';
      var rows = d.items.filter(function (m) { return f === 'all' || m.type === f; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
      el.innerHTML = '<div class="field"><select aria-label="유형 필터" data-filter><option value="all">모든 유형</option>' + TYPES.map(function (t) { return '<option' + (t === f ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select></div>' +
        (rows.length ? rows.map(function (m) {
          var open = m.actions.filter(function (a) { return !a.done; }).length;
          return '<details class="fold meeting" data-m="' + m.id + '" style="border-bottom:1px solid #EEF1F5;padding:4px 0"><summary style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;color:var(--ink)"><b style="font-size:14px">' + h(m.title) + '</b><span class="chip">' + h(m.type) + '</span><span class="small muted">' + h(m.date.slice(5).replace('-', '/')) + '</span>' + (open ? '<span class="chip amber">할 일 ' + open + '</span>' : '<span class="chip green">완료</span>') + '</summary>' +
            '<div class="stack small" style="padding:6px 0 10px"><div><b>참석자</b> ' + h(m.who || '-') + '</div><div><b>목적</b> ' + h(m.purpose || '-') + '</div>' +
            '<label><b>결정 사항·메모</b><textarea data-notes="' + m.id + '" style="min-height:70px" maxlength="1500">' + h(m.notes || '') + '</textarea></label>' +
            '<ul class="list">' + m.actions.map(function (a, i) { return '<li><input type="checkbox" data-act="' + m.id + ':' + i + '"' + (a.done ? ' checked' : '') + ' aria-label="' + h(a.t) + '"><span class="grow ' + (a.done ? 'done-text' : '') + '">' + h(a.t) + '</span></li>'; }).join('') + '</ul>' +
            '<form class="field" data-addact="' + m.id + '"><input type="text" name="t" maxlength="80" placeholder="후속 할 일 추가" aria-label="후속 할 일"><button class="btn small">추가</button></form>' +
            '<div><button class="btn small ghost danger" data-del="' + m.id + '">이 노트 지우기</button></div></div></details>';
        }).join('') : '<p class="empty" style="margin-top:8px">회의 노트가 없어요.</p>') +
        '<details class="fold" style="margin-top:8px"><summary>+ 새 회의 노트</summary><form class="stack" data-new><input type="text" name="title" maxlength="60" placeholder="회의 이름" aria-label="회의 이름"><div class="field"><select name="type" aria-label="회의 유형">' + TYPES.map(function (t) { return '<option>' + t + '</option>'; }).join('') + '</select><input type="date" name="date" value="' + ctx.today() + '" aria-label="날짜"></div><input type="text" name="who" maxlength="80" placeholder="참석자 (이름만, 연락처는 적지 마세요)" aria-label="참석자"><input type="text" name="purpose" maxlength="100" placeholder="목적" aria-label="목적"><div><button class="btn primary small">노트 만들기</button></div></form></details>' +
        '<p class="data-note">예시 내용은 내 내용으로 바꿔 쓰세요. 전화번호·계좌 같은 개인정보는 적지 않는 게 안전해요.</p>';
      function find(id) { return d.items.find(function (m) { return String(m.id) === String(id); }); }
      var open = {}; el.querySelectorAll('details.meeting[open]').forEach(function (x) { open[x.dataset.m] = 1; });
      el.querySelector('[data-filter]').addEventListener('change', function (e) { d.filter = e.target.value; ctx.save(d); });
      el.addEventListener('change', function (e) {
        var b = e.target.closest('[data-act]'); if (!b) return; var k = b.dataset.act.split(':'); find(k[0]).actions[+k[1]].done = b.checked; ctx.save(d);
      });
      el.querySelectorAll('[data-notes]').forEach(function (t) { var tm; t.addEventListener('input', function () { clearTimeout(tm); tm = setTimeout(function () { find(t.dataset.notes).notes = t.value; ctx.saveQuiet(d); }, 400); }); });
      el.addEventListener('click', function (e) { var b = e.target.closest('[data-del]'); if (b && confirm('이 회의 노트를 지울까요?')) { d.items = d.items.filter(function (m) { return String(m.id) !== b.dataset.del; }); ctx.save(d); } });
      el.addEventListener('submit', function (e) {
        var f2 = e.target; e.preventDefault(); e.stopPropagation();
        if (f2.dataset.addact) { var t = f2.elements.namedItem('t').value.trim(); if (!t) return; find(f2.dataset.addact).actions.push({ t: t, done: false }); ctx.save(d); }
        else if (f2.hasAttribute('data-new')) { var n = f2.elements.namedItem('title').value.trim(); if (!n) { ctx.toast('회의 이름을 적어 주세요'); return; } d.items.push({ id: Date.now(), title: n, type: f2.elements.namedItem('type').value, date: f2.elements.namedItem('date').value || ctx.today(), who: f2.elements.namedItem('who').value.trim(), purpose: f2.elements.namedItem('purpose').value.trim(), notes: '', actions: [] }); ctx.save(d); }
      });
    }
  });
})();
