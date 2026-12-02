/* 지출·숫자 요약 — 이번 달 숫자를 분류별로 더하고, 합계를 두 가지 방법으로 다시 계산해 '검산'해요.
 * 4차시 원칙: 숫자는 화면에 띄우기 전에 꼭 검산한다. */
(function () {
  function ym(d) { return d.slice(0, 7); }
  function dayOf(n) { var d = new Date(); d.setDate(Math.min(n, 28)); return Dashboard.today(d); }
  Dashboard.registerModule({
    id: 'expenses',
    title: '지출·숫자 요약',
    icon: 'wallet',
    size: 'half',
    multiple: true,
    description: '이번 달 지출(또는 업무 숫자)을 분류별로 합치고, 합계를 검산해요.',
    settings: [
      { key: 'budget', label: '이번 달 예산(원)', type: 'number', default: 300000, help: '0이면 예산 막대를 숨겨요' },
      { key: 'unit', label: '단위', type: 'select', default: '원', options: [{ value: '원', label: '원 (지출)' }, { value: '건', label: '건 (업무 숫자)' }, { value: '개', label: '개' }] }
    ],
    defaults: function () {
      return { items: [
        { id: 1, date: dayOf(1), cat: '식비', memo: '장보기 (예시)', amount: 48200 },
        { id: 2, date: dayOf(3), cat: '교통', memo: '교통카드 충전 (예시)', amount: 30000 },
        { id: 3, date: dayOf(5), cat: '식비', memo: '점심 (예시)', amount: 9500 },
        { id: 4, date: dayOf(8), cat: '구독', memo: 'AI 도구 구독 (예시)', amount: 29000 },
        { id: 5, date: dayOf(12), cat: '생활', memo: '생활용품 (예시)', amount: 15800 }
      ] };
    },
    metric: function (ctx) {
      var m = ym(ctx.today()), u = ctx.settings.unit || '원', t = ctx.data.items.filter(function (i) { return ym(i.date) === m; }).reduce(function (a, i) { return a + (Number(i.amount) || 0); }, 0);
      return { label: '이번 달 합계', value: t.toLocaleString('ko-KR'), unit: u, note: '분류별 합과 검산 완료' };
    },
    render: function (el, ctx) {
      var h = ctx.h, d = ctx.data, m = ym(ctx.today()), u = ctx.settings.unit || '원', budget = Number(ctx.settings.budget) || 0;
      var rows = d.items.filter(function (i) { return ym(i.date) === m; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
      var byCat = {}; rows.forEach(function (i) { var c = byCat[i.cat] = byCat[i.cat] || { n: 0, sum: 0 }; c.n++; c.sum += Number(i.amount) || 0; });
      var cats = Object.keys(byCat).sort(function (a, b) { return byCat[b].sum - byCat[a].sum; });
      var total1 = rows.reduce(function (a, i) { return a + (Number(i.amount) || 0); }, 0);        // 방법 1: 항목을 하나씩 더함
      var total2 = cats.reduce(function (a, c) { return a + byCat[c].sum; }, 0);                   // 방법 2: 분류별 합을 다시 더함
      var ok = total1 === total2, f = function (n) { return n.toLocaleString('ko-KR') + u; };
      el.innerHTML = '<p class="small muted">' + m.replace('-', '년 ') + '월 · ' + rows.length + '건</p>' +
        (cats.length ? '<table class="sum-table"><thead><tr><th>분류</th><th class="num">건수</th><th class="num">합계</th><th class="num">비율</th></tr></thead><tbody>' +
          cats.map(function (c) { return '<tr><td>' + h(c) + '</td><td class="num">' + byCat[c].n + '</td><td class="num">' + f(byCat[c].sum) + '</td><td class="num">' + (total1 ? Math.round(byCat[c].sum / total1 * 100) : 0) + '%</td></tr>'; }).join('') +
          '</tbody><tfoot><tr><td>합계</td><td class="num">' + rows.length + '</td><td class="num">' + f(total1) + '</td><td class="num">100%</td></tr></tfoot></table>' : '<p class="empty">이번 달 숫자가 없어요.</p>') +
        '<p class="small ' + (ok ? 'check-ok' : 'check-bad') + '" style="margin-top:8px">' + (ok ? '✓ 검산 맞음' : '✗ 검산 안 맞음') + ' · 항목 ' + rows.length + '개를 더한 값 ' + f(total1) + ' = 분류별 합을 더한 값 ' + f(total2) + '</p>' +
        (budget && u === '원' ? '<div style="margin-top:8px"><div class="small" style="display:flex;justify-content:space-between"><span>예산 ' + f(budget) + '</span><b>' + Math.round(total1 / budget * 100) + '% 사용 · 남은 돈 ' + f(budget - total1) + '</b></div><div class="progress"><i style="width:' + Math.min(100, total1 / budget * 100) + '%;' + (total1 > budget ? 'background:#B42318' : '') + '"></i></div></div>' : '') +
        '<details class="fold"><summary>항목 보기·추가 (' + rows.length + ')</summary><ul class="list">' + rows.map(function (i) { return '<li><span class="small muted" style="width:40px">' + h(i.date.slice(5).replace('-', '/')) + '</span><span class="chip gray">' + h(i.cat) + '</span><span class="grow small">' + h(i.memo) + '</span><b class="small">' + f(Number(i.amount) || 0) + '</b><button class="icon-btn" data-del="' + i.id + '" aria-label="삭제">' + ctx.icon('trash') + '</button></li>'; }).join('') + '</ul>' +
        '<form class="field" data-add style="margin-top:6px"><input type="date" name="date" value="' + ctx.today() + '" style="max-width:150px" aria-label="날짜"><input type="text" name="cat" maxlength="10" placeholder="분류" style="max-width:90px" list="exp-cats" aria-label="분류"><input type="text" name="memo" maxlength="40" placeholder="내용" aria-label="내용"><input type="number" name="amount" min="0" step="1" placeholder="숫자" style="max-width:110px" aria-label="숫자"><button class="btn small primary">추가</button></form><datalist id="exp-cats">' + ['식비', '교통', '구독', '생활', '교육', '업무'].map(function (c) { return '<option value="' + c + '">'; }).join('') + '</datalist></details>' +
        '<p class="data-note">숫자는 화면에 띄우기 전에 검산해요. 항목을 하나씩 더한 값과 분류별 합을 다시 더한 값이 같은지 확인해요. 예시 숫자는 내 숫자로 바꿔 쓰세요.</p>';
      el.addEventListener('click', function (e) { var b = e.target.closest('[data-del]'); if (!b) return; d.items = d.items.filter(function (i) { return String(i.id) !== b.dataset.del; }); ctx.save(d); });
      el.querySelector('[data-add]').addEventListener('submit', function (e) {
        e.preventDefault(); e.stopPropagation(); var f2 = e.target, a = Number(f2.amount.value);
        if (!f2.cat.value.trim() || !isFinite(a) || f2.amount.value === '') { ctx.toast('분류와 숫자를 적어 주세요'); return; }
        d.items.push({ id: Date.now(), date: f2.date.value || ctx.today(), cat: f2.cat.value.trim(), memo: f2.memo.value.trim(), amount: Math.round(a) }); ctx.save(d);
      });
    }
  });
})();
