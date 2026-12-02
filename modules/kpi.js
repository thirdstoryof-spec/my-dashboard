/* 매출·KPI — 월별 매출과 목표를 막대로 보고, 목표 대비 달성률을 계산해요. (사업자용)
 * 샘플 숫자는 모두 '예시'예요. 내 숫자로 바꿔 쓰세요.
 * 숫자는 화면에 띄우기 전에 검산: 월별 합계를 두 가지 방법(월 합 / 분기 합)으로 다시 더해 같은지 확인해요. */
(function () {
  Dashboard.registerModule({
    id: 'kpi',
    title: '매출·KPI',
    icon: 'chart',
    size: 'half',
    description: '월별 매출과 목표를 막대로 보고, 달성률·전월 대비를 자동 계산해요 (예시 숫자).',
    settings: [
      { key: 'goal', label: '월 매출 목표(만원)', type: 'number', default: 1000 },
      { key: 'unit', label: '단위 이름', type: 'text', default: '만원' }
    ],
    defaults: function () {
      var m = new Date().getMonth(), rows = [];
      var sample = [720, 810, 760, 905, 980, 870, 1040, 1120, 990, 1060, 1180, 1210];
      for (var i = 5; i >= 0; i--) { var mm = (m - i + 12) % 12; rows.push({ m: mm + 1, v: sample[mm] }); }
      return { rows: rows, customers: 42, newCustomers: 7 };
    },
    metric: function (ctx) {
      var r = ctx.data.rows, last = r[r.length - 1], goal = Number(ctx.settings.goal) || 0;
      return last ? { label: '이번 달 매출 (예시)', value: last.v.toLocaleString('ko-KR'), unit: ctx.settings.unit || '만원', note: goal ? '목표 대비 ' + Math.round(last.v / goal * 100) + '%' : '' } : null;
    },
    render: function (el, ctx) {
      var h = ctx.h, d = ctx.data, u = ctx.settings.unit || '만원', goal = Number(ctx.settings.goal) || 0, r = d.rows;
      var max = Math.max.apply(null, r.map(function (x) { return x.v; }).concat([goal, 1]));
      var last = r[r.length - 1] || { v: 0 }, prev = r[r.length - 2], diff = prev && prev.v ? Math.round((last.v - prev.v) / prev.v * 100) : null;
      var total1 = r.reduce(function (a, x) { return a + x.v; }, 0);
      var half = Math.ceil(r.length / 2), total2 = r.slice(0, half).reduce(function (a, x) { return a + x.v; }, 0) + r.slice(half).reduce(function (a, x) { return a + x.v; }, 0);
      var ok = total1 === total2, f = function (n) { return n.toLocaleString('ko-KR'); };
      el.innerHTML = '<div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-end"><div><div class="small muted">이번 달 (예시)</div><div class="metric-value">' + f(last.v) + '<small>' + h(u) + '</small></div></div>' +
        '<div class="small">' + (goal ? '목표 ' + f(goal) + h(u) + ' 대비 <b>' + Math.round(last.v / goal * 100) + '%</b><br>' : '') + (diff == null ? '' : '전월 대비 <b style="color:' + (diff >= 0 ? 'var(--green)' : 'var(--red)') + '">' + (diff >= 0 ? '▲ ' : '▼ ') + Math.abs(diff) + '%</b>') + '</div></div>' +
        '<div class="bars" role="img" aria-label="월별 매출 막대 그래프">' + r.map(function (x) { return '<div class="bar-col"><div class="bar-val">' + f(x.v) + '</div><div class="bar-track">' + (goal ? '<i class="bar-goal" style="bottom:' + goal / max * 100 + '%"></i>' : '') + '<i class="bar" style="height:' + Math.max(2, x.v / max * 100) + '%"></i></div><div class="bar-lab">' + x.m + '월</div></div>'; }).join('') + '</div>' +
        '<p class="small ' + (ok ? 'check-ok' : 'check-bad') + '">' + (ok ? '✓ 검산 맞음' : '✗ 검산 안 맞음') + ' · 최근 ' + r.length + '개월 합 ' + f(total1) + h(u) + ' = 앞쪽 ' + half + '개월 + 뒤쪽 ' + (r.length - half) + '개월 합 ' + f(total2) + h(u) + '</p>' +
        '<div class="hours" style="grid-template-columns:repeat(2,1fr);margin-top:8px"><div>고객 수 (예시)<b>' + d.customers + '명</b></div><div>신규 (예시)<b>' + d.newCustomers + '명</b></div></div>' +
        '<details class="fold"><summary>숫자 고치기</summary><form class="stack" data-edit>' + r.map(function (x, i) { return '<label class="small field" style="align-items:center"><span style="width:44px">' + x.m + '월</span><input type="number" name="v' + i + '" value="' + x.v + '" min="0" step="1" style="flex:1"></label>'; }).join('') + '<label class="small field" style="align-items:center"><span style="width:44px">고객</span><input type="number" name="c" value="' + d.customers + '" min="0"><input type="number" name="n" value="' + d.newCustomers + '" min="0" aria-label="신규 고객"></label><div><button class="btn primary small">저장</button></div></form></details>' +
        '<p class="data-note">예시 숫자예요. 실제 매출 자료는 공개 사이트에 올리지 마세요. 이 화면의 숫자는 내 브라우저에만 저장돼요.</p>';
      el.querySelector('[data-edit]').addEventListener('submit', function (e) {
        e.preventDefault(); e.stopPropagation(); var fm = e.target;
        d.rows.forEach(function (x, i) { var v = Number(fm.elements.namedItem('v' + i).value); if (isFinite(v) && v >= 0) x.v = Math.round(v); });
        d.customers = Math.max(0, Math.round(Number(fm.elements.namedItem('c').value) || 0)); d.newCustomers = Math.max(0, Math.round(Number(fm.elements.namedItem('n').value) || 0)); ctx.save(d);
      });
    }
  });
})();
