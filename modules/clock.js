/* 시계·날짜 — 지금 시각, 오늘 날짜, 하루·한 해가 얼마나 지났는지 */
(function () {
  var DAY = ['일', '월', '화', '수', '목', '금', '토'];
  Dashboard.registerModule({
    id: 'clock',
    title: '시계·날짜',
    icon: 'clock',
    size: 'half',
    description: '지금 시각과 날짜, 오늘 하루와 올해가 얼마나 지났는지 보여 줘요.',
    render: function (el, ctx) {
      function draw() {
        var n = new Date(), p = ctx.pad, y0 = new Date(n.getFullYear(), 0, 1), y1 = new Date(n.getFullYear() + 1, 0, 1);
        var dayPct = Math.floor((n.getHours() * 60 + n.getMinutes()) / 1440 * 100), yearPct = Math.floor((n - y0) / (y1 - y0) * 100);
        var greet = n.getHours() < 6 ? '늦은 밤이에요' : n.getHours() < 12 ? '좋은 아침이에요' : n.getHours() < 18 ? '오후도 힘내요' : '오늘 하루 수고했어요';
        el.innerHTML = '<div class="clock-time">' + p(n.getHours()) + ':' + p(n.getMinutes()) + '<span class="muted" style="font-size:22px">:' + p(n.getSeconds()) + '</span></div>' +
          '<p style="margin-top:4px;font-weight:700">' + n.getFullYear() + '년 ' + (n.getMonth() + 1) + '월 ' + n.getDate() + '일 ' + DAY[n.getDay()] + '요일 · <span class="muted">' + greet + ', ' + ctx.h(Dashboard._state().profile.name) + '님</span></p>' +
          '<div class="stack" style="margin-top:12px"><div><div class="small" style="display:flex;justify-content:space-between"><span>오늘 지난 시간</span><b>' + dayPct + '%</b></div><div class="progress"><i style="width:' + dayPct + '%"></i></div></div>' +
          '<div><div class="small" style="display:flex;justify-content:space-between"><span>' + n.getFullYear() + '년 지난 날</span><b>' + yearPct + '%</b></div><div class="progress"><i style="width:' + yearPct + '%;background:#5EB1FF"></i></div></div></div>';
      }
      draw(); ctx.every(1000, draw);
    }
  });
})();
