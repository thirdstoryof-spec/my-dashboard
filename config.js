/*
 * ★ 여기가 내 대시보드의 "설정 파일"이에요. (코딩을 몰라도 고칠 수 있어요)
 *
 * 1) modules 목록: 위에서부터 화면에 나오는 순서예요.
 *      on: true  → 보여요 / on: false → 숨겨요
 *      size: 'half' → 반 칸 / 'full' → 한 줄 전체
 *    줄을 위아래로 옮기면 순서가 바뀌어요.
 * 2) settings: 모듈마다 처음 값을 정할 수 있어요 (예: 날씨 지역).
 * 3) 고친 뒤에는 version 숫자를 1 올리세요. 그래야 이미 열어 본 브라우저에도 새 배치가 적용돼요.
 *
 * 화면에서 직접 하는 방법도 있어요: [모듈 추가] 버튼 → 추가·빼기·순서 바꾸기 (내 브라우저에만 저장).
 */
window.DASHBOARD_CONFIG = {
  version: 1,

  title: '대표님의 대시보드 · 오늘 하루를 한눈에',
  siteName: '대표님의 대시보드',
  tagline: '오늘 하루를 한눈에',

  profile: { name: '권오성', role: '대표님' },

  intro: '아침에 <b>오늘 하루를 한눈에</b> 정리하는 화면이에요. 일정·할 일·루틴·프로젝트에 적은 내용은 모두 <b>이 브라우저에만</b> 저장돼요. 처음에 보이는 항목 중 <b>(예시)</b>가 붙은 것은 자리만 잡아 둔 것이니, 대표님 일정으로 바꿔 주세요.',

  modules: [
    // ── 아침 한눈에: 날씨 · 루틴 · 할 일 · 오늘 일정 · 프로젝트 ──
    { id: 'weather',   on: true,  size: 'full', settings: { place: 'yeongtong' } },
    { id: 'routine',   on: true,  size: 'half' },
    { id: 'todo',      on: true,  size: 'half' },
    { id: 'calendar',  on: true,  size: 'full' },
    { id: 'projects',  on: true,  size: 'full' },

    // ── 필요하면 화면의 [모듈 추가]로 켜거나, 아래를 true 로 바꾸세요 ──
    { id: 'news',      on: false, size: 'half', settings: { category: 'general', feed: 'all', count: 8 } },
    { id: 'meetings',  on: false, size: 'half' },
    { id: 'kpi',       on: false, size: 'half' },
    { id: 'links',     on: false, size: 'half' },
    { id: 'memo',      on: false, size: 'half' },
    { id: 'clock',     on: false, size: 'half' },
    { id: 'expenses',  on: false, size: 'half' },
    { id: 'pomodoro',  on: false, size: 'half' }
  ]
};
