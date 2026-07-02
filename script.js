// Mobile navigation
const navToggle = document.querySelector('.nav-toggle');
const header2 = document.querySelector('.header2');
const navLinks = document.querySelector('.nav-links');

navToggle.addEventListener('click', () => {
  header2.classList.toggle('open');
  navToggle.classList.toggle('open');
});

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    header2.classList.remove('open');
    navToggle.classList.remove('open');
  });
});

// Header scroll shadow
const header = document.querySelector('.header');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 20);
});

// Hero slider (FC서울 main1 스타일)
const heroSlides = document.querySelectorAll('#hero-slides li');
const heroIndicators = document.getElementById('hero-indicators');
const heroStop = document.getElementById('hero-stop');
let heroIndex = 0;
let heroTimer = null;
let heroPaused = false;

if (heroSlides.length && heroIndicators) {
  heroSlides.forEach((_, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-label', `슬라이드 ${i + 1}`);
    if (i === 0) btn.classList.add('on');
    btn.addEventListener('click', () => goHeroSlide(i));
    heroIndicators.appendChild(btn);
  });

  function goHeroSlide(index) {
    heroSlides[heroIndex].classList.remove('active');
    heroIndicators.children[heroIndex]?.classList.remove('on');
    heroIndex = index;
    heroSlides[heroIndex].classList.add('active');
    heroIndicators.children[heroIndex]?.classList.add('on');
  }

  function nextHeroSlide() {
    goHeroSlide((heroIndex + 1) % heroSlides.length);
  }

  function startHeroTimer() {
    if (heroTimer) clearInterval(heroTimer);
    if (!heroPaused) heroTimer = setInterval(nextHeroSlide, 5000);
  }

  heroStop?.addEventListener('click', () => {
    heroPaused = !heroPaused;
    heroStop.textContent = heroPaused ? '▶' : '■';
    if (heroPaused) clearInterval(heroTimer);
    else startHeroTimer();
  });

  startHeroTimer();
}

// K League tabs
const tabs = document.querySelectorAll('.tab');
const tabContents = document.querySelectorAll('.tab-content');

tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    const target = tab.dataset.tab;
    tabs.forEach(t => t.classList.remove('active'));
    tabContents.forEach(c => c.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(target).classList.add('active');
  });
});

// Fade-in on scroll
const observer = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }
    });
  },
  { threshold: 0.1 }
);

const TEAM_COLORS = {
  서울: '#c70101', 울산: '#004B87', 전북: '#00205B', 강원: '#FF6600',
  포항: '#E4002B', 인천: '#005BAC', 안양: '#602D89', 제주: '#006633',
  부천: '#B82240', 대전: '#006633', 김천: '#006400', 광주: '#E4002B',
  부산: '#1B365D', 수원: '#003DA5', 서울E: '#0B2D5C', 대구: '#0066CC',
  화성: '#004B87', 김포: '#006633', 수원FC: '#004B87', 아산: '#006633',
  천안: '#FFD700', 성남: '#005BAC', 경남: '#006633', 파주: '#003478',
  용인: '#c70101', 충북청주: '#004B87', 안산: '#006633', 전남: '#006633',
  김해: '#005BAC',
};

const FORM_LABELS = { W: '승', D: '무', L: '패' };

function parseLeagueTeams(json) {
  const names = json.data.teamNameList || [];
  const formMap = { 승: 'W', 무: 'D', 패: 'L' };
  return json.data.teamRank.map((team, index) => ({
    rank: team.rank,
    teamName: team.teamName,
    fullName: names[index] || team.teamName,
    played: team.gameCount,
    points: team.gainPoint,
    won: team.winCnt,
    drawn: team.tieCnt,
    lost: team.lossCnt,
    gf: team.gainGoal,
    ga: team.lossGoal,
    gd: team.gapCnt,
    form: [team.game01, team.game02, team.game03, team.game04, team.game05, team.game06]
      .filter(Boolean)
      .map(result => formMap[result] || result),
    homepage: team.homepage,
  }));
}

function renderStandingsPreview(teams) {
  const preview = document.getElementById('standings-preview');
  const label = document.getElementById('preview-rank-label');
  if (!preview) return;

  const top = teams.slice(0, 4);
  if (label && top[0]) label.textContent = `${top[0].fullName} 1위`;

  preview.innerHTML = `<table>
    <thead>
      <tr>
        <th>순위</th>
        <th>팀명</th>
        <th>경기</th>
        <th>승점</th>
        <th>승</th>
        <th>무</th>
        <th>패</th>
      </tr>
    </thead>
    <tbody>${top.map(team => `
      <tr class="${team.rank === 1 ? 'on' : ''}">
        <td>${team.rank}</td>
        <td class="team-name">${team.fullName}</td>
        <td>${team.played}</td>
        <td>${team.points}</td>
        <td>${team.won}</td>
        <td>${team.drawn}</td>
        <td>${team.lost}</td>
      </tr>
    `).join('')}</tbody>
  </table>`;
}

function renderStandings(container, teams) {
  const rows = teams.map(team => {
    const color = TEAM_COLORS[team.teamName] || '#999';
    const gdText = team.gd > 0 ? `+${team.gd}` : String(team.gd);
    const rowClass = team.rank === 1 ? ' standings-row on rank-1' : ' standings-row';
    const formHtml = team.form.map(result =>
      `<span class="form-badge form-${result}" title="${FORM_LABELS[result] || result}">${FORM_LABELS[result] || result}</span>`
    ).join('');

    return `<tr class="${rowClass.trim()}">
      <td class="col-rank">${team.rank}</td>
      <td class="col-club">
        <span class="club-dot" style="background:${color}"></span>
        ${team.homepage
          ? `<a href="${team.homepage}" target="_blank" rel="noopener noreferrer">${team.fullName}</a>`
          : team.fullName}
      </td>
      <td>${team.played}</td>
      <td class="col-points">${team.points}</td>
      <td>${team.won}</td>
      <td>${team.drawn}</td>
      <td>${team.lost}</td>
      <td>${team.gf}:${team.ga}</td>
      <td class="col-gd">${gdText}</td>
      <td class="col-form">${formHtml}</td>
    </tr>`;
  }).join('');

  container.innerHTML = `<div class="standings-table-wrapper">
    <table class="standings-table">
      <thead>
        <tr>
          <th>순위</th>
          <th>클럽</th>
          <th>경기</th>
          <th>승점</th>
          <th>승</th>
          <th>무</th>
          <th>패</th>
          <th>득:실</th>
          <th>득실</th>
          <th>최근 5경기</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  </div>`;
}

async function fetchLeagueStandings(leagueId) {
  const response = await fetch(`https://www.kleague.com/record/teamRank.do?leagueId=${leagueId}`, {
    headers: { 'Accept-Language': 'ko-KR,ko;q=0.9' },
  });
  if (!response.ok) throw new Error('API error');
  return parseLeagueTeams(await response.json());
}

async function loadStandings() {
  const updatedEl = document.getElementById('standings-updated');
  const k1Container = document.getElementById('k1-standings');
  const k2Container = document.getElementById('k2-standings');

  k1Container.innerHTML = '<p class="standings-loading">순위표 불러오는 중…</p>';
  k2Container.innerHTML = '<p class="standings-loading">순위표 불러오는 중…</p>';

  let data;
  try {
    const [k1, k2] = await Promise.all([fetchLeagueStandings(1), fetchLeagueStandings(2)]);
    const today = new Date();
    const updated = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(today.getDate()).padStart(2, '0')}`;
    data = { updated, season: today.getFullYear(), k1, k2 };
  } catch {
    const response = await fetch('standings.json');
    data = await response.json();
  }

  updatedEl.textContent = `${data.season} 시즌 · ${data.updated} 현재`;
  renderStandingsPreview(data.k1);
  renderStandings(k1Container, data.k1);
  renderStandings(k2Container, data.k2);
}

loadStandings();

const CATEGORY_LABELS = {
  감독: '감독', 대표팀: '대표팀', 협회: '협회', 월드컵: '월드컵', 아시안컵: '아시안컵',
};

function formatNewsDate(dateStr) {
  const [year, month, day] = dateStr.split('-');
  return `${year}.${month}.${day}`;
}

function renderNewsPreview(items) {
  const preview = document.getElementById('news-preview');
  if (!preview) return;
  preview.innerHTML = items.slice(0, 4).map(item => `
    <a class="news-preview-item${item.image ? ' has-thumb' : ''}" href="${item.url}" target="_blank" rel="noopener noreferrer">
      ${item.image ? `<img class="news-preview-thumb" src="${item.image}" alt="" loading="lazy" />` : ''}
      <div class="news-preview-body">
        <span class="cat">${CATEGORY_LABELS[item.category] || item.category}</span>
        <h4>${item.title}</h4>
        <time datetime="${item.date}">${formatNewsDate(item.date)}</time>
      </div>
    </a>
  `).join('');
}

function renderNews(items) {
  const grid = document.getElementById('news-grid');
  grid.innerHTML = items.map(item => `
    <a class="news-card${item.image ? ' has-image' : ''}" href="${item.url}" target="_blank" rel="noopener noreferrer">
      ${item.image ? `<img class="news-card-image" src="${item.image}" alt="" loading="lazy" />` : ''}
      <div class="news-card-body">
        <div class="news-card-header">
          <span class="news-category">${CATEGORY_LABELS[item.category] || item.category}</span>
          <time class="news-date" datetime="${item.date}">${formatNewsDate(item.date)}</time>
        </div>
        <h3>${item.title}</h3>
        <p class="news-summary">${item.summary}</p>
        <span class="news-source">${item.source}</span>
      </div>
    </a>
  `).join('');

  grid.querySelectorAll('.news-card').forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(16px)';
    card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    observer.observe(card);
  });
}

async function loadNews() {
  const updatedEl = document.getElementById('news-updated');
  const grid = document.getElementById('news-grid');
  grid.innerHTML = '<p class="news-loading">소식 불러오는 중…</p>';

  try {
    const response = await fetch('news.json');
    const data = await response.json();
    updatedEl.textContent = `${data.updated} 기준 · ${data.items.length}건`;
    renderNewsPreview(data.items);
    renderNews(data.items);
  } catch {
    updatedEl.textContent = '소식을 불러오지 못했습니다';
    grid.innerHTML = '<p class="news-loading">소식을 불러오지 못했습니다.</p>';
  }
}

loadNews();

document.querySelectorAll(
  '.timeline-item, .team-card, .legend-card, .section-header, .wc-2026-detail, .kfa-panel'
).forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(20px)';
  el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  observer.observe(el);
});
