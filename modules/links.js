/* 즐겨찾기 링크 — 자주 가는 사이트를 타일로 */
(function () {
  Dashboard.registerModule({
    id: 'links',
    title: '즐겨찾기',
    icon: 'link',
    size: 'half',
    description: '자주 가는 사이트를 타일로 모아 둬요.',
    defaults: { links: [
      { name: '네이버', url: 'https://www.naver.com/' },
      { name: '구글 캘린더', url: 'https://calendar.google.com/' },
      { name: '구글 드라이브', url: 'https://drive.google.com/' },
      { name: '홈택스', url: 'https://www.hometax.go.kr/' },
      { name: '정부24', url: 'https://www.gov.kr/' },
      { name: '유튜브 · 오성급세무사 권오성', url: 'https://www.youtube.com/@osungcta' },
      { name: '유튜브 · AI Work by AI', url: 'https://www.youtube.com/@AIWorkByAI' },
      { name: 'GitHub', url: 'https://github.com/' }
    ] },
    render: function (el, ctx) {
      var h = ctx.h, d = ctx.data, edit = !!d.edit;
      el.innerHTML = '<div class="link-grid">' + d.links.map(function (l, i) {
        var u = ctx.safeUrl(l.url); if (!u) return '';
        return edit ? '<div class="link-tile"><span class="link-fav">' + h(l.name.slice(0, 1)) + '</span><span style="flex:1">' + h(l.name) + '</span><button class="icon-btn" data-del="' + i + '" aria-label="' + h(l.name) + ' 삭제" style="width:26px;height:26px">' + ctx.icon('close') + '</button></div>'
          : '<a class="link-tile" href="' + h(u) + '" target="_blank" rel="noopener noreferrer" title="' + h(u) + '"><span class="link-fav">' + h(l.name.slice(0, 1)) + '</span><span>' + h(l.name) + '</span></a>';
      }).join('') + '</div>' +
        (edit ? '<form class="field" data-add style="margin-top:10px"><input type="text" name="nm" maxlength="20" placeholder="이름" style="max-width:120px" aria-label="이름"><input type="url" name="url" placeholder="https://" aria-label="주소"><button class="btn small primary">추가</button></form>' : '') +
        '<button class="btn small ghost" data-edit style="margin-top:8px">' + (edit ? '다 고쳤어요' : '링크 고치기') + '</button>';
      el.querySelector('[data-edit]').addEventListener('click', function () { d.edit = !edit; ctx.save(d); });
      el.addEventListener('click', function (e) { var b = e.target.closest('[data-del]'); if (!b) return; d.links.splice(Number(b.dataset.del), 1); ctx.save(d); });
      var f = el.querySelector('[data-add]');
      if (f) f.addEventListener('submit', function (e) {
        e.preventDefault(); e.stopPropagation(); var n = f.nm.value.trim(), u = f.url.value.trim(); if (u && !/^https?:\/\//.test(u)) u = 'https://' + u;
        if (!n || !ctx.safeUrl(u)) { ctx.toast('이름과 주소를 확인해 주세요'); return; } d.links.push({ name: n, url: u }); ctx.save(d);
      });
    }
  });
})();
