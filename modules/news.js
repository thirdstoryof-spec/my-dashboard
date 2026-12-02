/* 뉴스 — 분야(종합·경제·IT)와 언론사를 고르면 최신 헤드라인(제목·링크만)을 보여줘요.
 *
 * 데이터는 어디서 오나요?
 *   GitHub Actions(.github/workflows/news.yml)가 30분마다 언론사 공개 RSS를 받아
 *   data/news/<피드>.json 파일로 저장해 둬요(scripts/fetch_news.py). 이 모듈은 그 JSON만 읽어요.
 *   (웹페이지는 다른 사이트의 RSS를 직접 못 읽어서(CORS) 이렇게 한 번 거쳐요.)
 * 기사 본문은 저장하지 않고, 제목을 누르면 언론사 사이트로 이동해요.
 */
(function () {
  var CATS = [{ id: 'general', name: '종합' }, { id: 'economy', name: '경제' }, { id: 'it', name: 'IT·과학' }];
  var BASE = 'data/news/';
  var index = null, indexJob = null, cache = {};

  function getIndex() {
    if (index) return Promise.resolve(index);
    if (!indexJob) indexJob = fetch(BASE + 'index.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) { index = j; return j; });
    return indexJob;
  }
  function getFeed(id, force) {
    if (cache[id] && !force && Date.now() - cache[id].at < 5 * 60 * 1000) return Promise.resolve(cache[id].json);
    return fetch(BASE + encodeURIComponent(id) + '.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) { cache[id] = { at: Date.now(), json: j }; return j; });
  }
  function ago(iso) {
    if (!iso) return ''; var t = new Date(iso).getTime(); if (isNaN(t)) return '';
    var m = Math.round((Date.now() - t) / 60000);
    if (m < 1) return '방금'; if (m < 60) return m + '분 전'; if (m < 1440) return Math.floor(m / 60) + '시간 전';
    var d = new Date(t); return (d.getMonth() + 1) + '/' + d.getDate();
  }
  function stamp(iso) { var d = new Date(iso); return isNaN(d) ? '' : (d.getMonth() + 1) + '/' + d.getDate() + ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }

  Dashboard.registerModule({
    id: 'news',
    title: '뉴스 헤드라인',
    icon: 'news',
    size: 'half',
    multiple: true,
    description: '분야(종합·경제·IT)와 언론사를 고르면 최신 헤드라인이 떠요. 카드를 여러 개 만들 수 있어요.',
    settings: [
      { key: 'count', label: '보여 줄 헤드라인 개수', type: 'number', default: 8, help: '3~20개' }
    ],
    render: function (el, ctx) {
      var h = ctx.h, s = ctx.settings, count = Math.min(20, Math.max(3, Number(s.count) || 8));
      el.innerHTML = '<div class="segmented" role="group" aria-label="뉴스 분야" data-cats>' + CATS.map(function (c) { return '<button type="button" data-cat="' + c.id + '">' + c.name + '</button>'; }).join('') + '</div>' +
        '<div class="field" style="margin-top:8px"><select aria-label="언론사 고르기" data-outlet><option>불러오는 중…</option></select><button class="btn small" data-refresh title="새로 불러오기" aria-label="새로 불러오기">' + ctx.icon('refresh') + '</button></div>' +
        '<div data-list style="margin-top:8px"><p class="muted small">헤드라인을 불러오고 있어요…</p></div><p class="data-note" data-note></p>';
      var sel = el.querySelector('[data-outlet]'), list = el.querySelector('[data-list]'), note = el.querySelector('[data-note]');
      var cat = s.category || 'general';

      function feedsOf(idx, c) { return idx.feeds.filter(function (f) { return f.category === c && f.ok; }); }
      function fillOutlets(idx) {
        var feeds = feedsOf(idx, cat), cur = s.feed || 'all';
        if (cur !== 'all' && !feeds.some(function (f) { return f.id === cur; })) cur = 'all';
        sel.innerHTML = '<option value="all"' + (cur === 'all' ? ' selected' : '') + '>전체 모아보기 (' + feeds.length + '곳)</option>' + feeds.map(function (f) { return '<option value="' + h(f.id) + '"' + (f.id === cur ? ' selected' : '') + '>' + h(f.name) + '</option>'; }).join('');
        el.querySelectorAll('[data-cat]').forEach(function (b) { var on = b.dataset.cat === cat; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); });
      }
      function show(idx, force) {
        var feeds = feedsOf(idx, cat), pick = sel.value, use = pick === 'all' ? feeds : feeds.filter(function (f) { return f.id === pick; });
        list.innerHTML = '<p class="muted small">헤드라인을 불러오고 있어요…</p>';
        Promise.all(use.map(function (f) { return getFeed(f.id, force).catch(function () { return null; }); })).then(function (all) {
          var items = [], upd = '';
          all.forEach(function (j) { if (!j) return; upd = upd < j.updatedAt ? j.updatedAt : upd; (j.items || []).slice(0, pick === 'all' ? 6 : 20).forEach(function (it) { items.push({ t: it.title, l: it.link, d: it.pubDate, o: j.name }); }); });
          items.sort(function (a, b) { return (b.d || '') < (a.d || '') ? -1 : (b.d || '') > (a.d || '') ? 1 : 0; });
          items = items.slice(0, count);
          if (!items.length) { list.innerHTML = '<p class="empty">지금은 헤드라인이 없어요.</p>'; return; }
          list.innerHTML = '<ol class="list news-list">' + items.map(function (it, i) {
            var url = ctx.safeUrl(it.l);
            return '<li><span class="news-rank">' + (i + 1) + '</span><span class="grow">' + (url ? '<a href="' + h(url) + '" target="_blank" rel="noopener noreferrer">' + h(it.t) + '</a>' : h(it.t)) + '<small>' + h(it.o) + (it.d ? ' · ' + h(ago(it.d)) : '') + '</small></span></li>';
          }).join('') + '</ol>';
          note.textContent = '출처: 각 언론사 공개 RSS · 제목과 링크만 보여 줘요 · 자동 갱신 ' + stamp(upd || idx.updatedAt) + ' (30분마다)';
        });
      }
      getIndex().then(function (idx) {
        fillOutlets(idx); show(idx, false);
        sel.addEventListener('change', function () { ctx.settings.feed = sel.value; ctx.saveQuiet(); show(idx, false); });
        el.querySelector('[data-cats]').addEventListener('click', function (e) {
          var b = e.target.closest('[data-cat]'); if (!b) return; cat = b.dataset.cat; ctx.settings.category = cat; ctx.settings.feed = 'all'; ctx.saveQuiet(); fillOutlets(idx); show(idx, false);
        });
        el.querySelector('[data-refresh]').addEventListener('click', function () { show(idx, true); });
      }).catch(function () {
        list.innerHTML = '<p class="empty">헤드라인 파일(data/news)을 찾지 못했어요. 파일로 직접 열었다면 인터넷 주소(GitHub Pages)에서 열어 보세요.</p>'; sel.innerHTML = '<option>-</option>';
      });
    }
  });
})();
