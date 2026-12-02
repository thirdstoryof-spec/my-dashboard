/* 메모 — 적는 대로 자동 저장되는 메모장 */
(function () {
  Dashboard.registerModule({
    id: 'memo',
    title: '메모',
    icon: 'note',
    size: 'half',
    multiple: true,
    description: '적는 대로 자동 저장되는 메모장. 여러 개 만들 수 있어요.',
    defaults: { text: '오늘 떠오른 아이디어를 적어 두세요.\n- \n- ' },
    render: function (el, ctx) {
      var d = ctx.data, t;
      el.innerHTML = '<textarea aria-label="메모" maxlength="5000">' + ctx.h(d.text || '') + '</textarea><p class="data-note" data-st>자동 저장돼요 · ' + (d.text || '').length + '자</p>';
      var ta = el.querySelector('textarea'), st = el.querySelector('[data-st]');
      ta.addEventListener('input', function () { clearTimeout(t); st.textContent = '저장 중…'; t = setTimeout(function () { d.text = ta.value; d.updated = new Date().toISOString(); ctx.saveQuiet(d); st.textContent = '저장했어요 · ' + ta.value.length + '자'; }, 400); });
    }
  });
})();
