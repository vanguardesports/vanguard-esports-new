
document.addEventListener('DOMContentLoaded', () => {
  initLoader();
  initMobileMenu();
  initMatchFilters();
  initNewsFilters();
  initPlayers();
  initStatistics();
});

/* ЗАГРУЗЧИК */

function initLoader() {
  const loader = document.getElementById('loader');

  if (!loader) return;

  const hideLoader = () => {
    loader.classList.add('loaded');
  };

  window.addEventListener('load', hideLoader);

  setTimeout(hideLoader, 1800);
}

/* МОБИЛЬНОЕ МЕНЮ */

function initMobileMenu() {
  const button = document.getElementById('menuButton');
  const navigation = document.querySelector('.navigation');

  if (!button || !navigation) return;

  button.addEventListener('click', () => {
    document.body.classList.toggle('menu-open');

    const isOpen = document.body.classList.contains('menu-open');

    button.textContent = isOpen ? '×' : '☰';
    button.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
  });

  navigation.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      document.body.classList.remove('menu-open');
      button.textContent = '☰';
      button.setAttribute('aria-label', 'Открыть меню');
    });
  });
}

/* АКТИВНАЯ СТРАНИЦА В МЕНЮ */

function initActiveNavigation() {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';

  document.querySelectorAll('.navigation a').forEach(link => {
    const linkPage = link.getAttribute('href');

    if (linkPage === currentPage) {
      link.classList.add('active');
    }
  });
}

/* ФИЛЬТРЫ МАТЧЕЙ */

function initMatchFilters() {
  const filters = document.querySelectorAll('.match-filter');
  const cards = document.querySelectorAll('.match-card');
  const emptyMessage = document.querySelector('.match-empty');

  if (!filters.length || !cards.length) return;

  filters.forEach(filter => {
    filter.addEventListener('click', () => {
      const selectedTeam = filter.dataset.team;

      filters.forEach(item => item.classList.remove('active'));
      filter.classList.add('active');

      let visibleCount = 0;

      cards.forEach(card => {
        const cardTeam = card.dataset.team;
        const isVisible =
          selectedTeam === 'all' ||
          selectedTeam === cardTeam;

        card.hidden = !isVisible;

        if (isVisible) visibleCount++;
      });

      if (emptyMessage) {
        emptyMessage.hidden = visibleCount > 0;
      }
    });
  });
}

/* ФИЛЬТРЫ НОВОСТЕЙ */

function initNewsFilters() {
  const filters = document.querySelectorAll('.news-filter');
  const cards = document.querySelectorAll('.news-card');
  const emptyMessage = document.querySelector('.news-empty');

  if (!filters.length || !cards.length) return;

  filters.forEach(filter => {
    filter.addEventListener('click', () => {
      const selectedCategory = filter.dataset.category;

      filters.forEach(item => item.classList.remove('active'));
      filter.classList.add('active');

      let visibleCount = 0;

      cards.forEach(card => {
        const cardCategory = card.dataset.category;

        const isVisible =
          selectedCategory === 'all' ||
          selectedCategory === cardCategory;

        card.hidden = !isVisible;

        if (isVisible) visibleCount++;
      });

      if (emptyMessage) {
        emptyMessage.hidden = visibleCount > 0;
      }
    });
  });
}

/* БАЗА ИГРОКОВ */

function initPlayers() {
  const grid = document.getElementById('playersGrid');
  const search = document.getElementById('playerSearch');
  const teamFilter = document.getElementById('teamFilter');
  const sortFilter = document.getElementById('sortFilter');
  const emptyMessage = document.getElementById('playersEmpty');
  const countElement = document.getElementById('playersCount');

  if (!grid) return;

  const cards = Array.from(grid.querySelectorAll('.player-card'));

  function updatePlayers() {
    const searchValue = search ? search.value.trim().toLowerCase() : '';
    const selectedTeam = teamFilter ? teamFilter.value : 'all';
    const sortValue = sortFilter ? sortFilter.value : 'default';

    let visibleCards = cards.filter(card => {
      const nickname = card.dataset.nick ||
        card.querySelector('.player-name')?.textContent ||
        '';

      const team = card.dataset.team || '';

      const matchesSearch = nickname.toLowerCase().includes(searchValue);
      const matchesTeam = selectedTeam === 'all' || team === selectedTeam;

      return matchesSearch && matchesTeam;
    });

    if (sortValue === 'az') {
      visibleCards.sort((a, b) => {
        const nameA = (a.dataset.nick || '').toLowerCase();
        const nameB = (b.dataset.nick || '').toLowerCase();

        return nameA.localeCompare(nameB);
      });
    }

    if (sortValue === 'za') {
      visibleCards.sort((a, b) => {
        const nameA = (a.dataset.nick || '').toLowerCase();
        const nameB = (b.dataset.nick || '').toLowerCase();

        return nameB.localeCompare(nameA);
      });
    }

    cards.forEach(card => {
      card.hidden = true;
    });

    visibleCards.forEach(card => {
      card.hidden = false;
      grid.appendChild(card);
    });

    if (countElement) {
      countElement.textContent = `${visibleCards.length} / ${cards.length}`;
    }

    if (emptyMessage) {
      emptyMessage.hidden = visibleCards.length > 0;
    }
  }

  if (search) search.addEventListener('input', updatePlayers);
  if (teamFilter) teamFilter.addEventListener('change', updatePlayers);
  if (sortFilter) sortFilter.addEventListener('change', updatePlayers);

  updatePlayers();
}

/* СТАТИСТИКА */

async function initStatistics() {
  const table = document.getElementById('statsPlayersTable');

  if (!table) return;

  const totalMatches = document.getElementById('totalMatches');
  const totalMaps = document.getElementById('totalMaps');
  const totalWins = document.getElementById('totalWins');
  const totalPlayers = document.getElementById('totalPlayers');

  const teamFilter = document.getElementById('statsTeamFilter');
  const tournamentFilter = document.getElementById('statsTournamentFilter');
  const metricFilter = document.getElementById('statsMetricFilter');

  const updateLabel = document.getElementById('statsUpdate');
  const emptyMessage = document.getElementById('statsEmpty');
  const matchList = document.getElementById('statsMatchList');

  try {
    const response = await fetch('statistics-data.json');

    if (!response.ok) {
      throw new Error('Не удалось загрузить файл статистики');
    }

    const data = await response.json();
    const matches = Array.isArray(data.matches) ? data.matches : [];

    const allMaps = matches.flatMap(match =>
      (match.maps || []).map(map => ({
        ...map,
        match
      }))
    );

    const allPlayers = new Set();

    allMaps.forEach(map => {
      (map.players || []).forEach(player => {
        if (player.nickname) allPlayers.add(player.nickname);
      });
    });

    const seriesWins = matches.filter(match => {
      const result = String(match.series_result || '').split(':');

      return Number(result[0]) > Number(result[1]);
    }).length;

    if (totalMatches) totalMatches.textContent = matches.length;
    if (totalMaps) totalMaps.textContent = allMaps.length;
    if (totalWins) totalWins.textContent = seriesWins;
    if (totalPlayers) totalPlayers.textContent = allPlayers.size;

    if (updateLabel) {
      updateLabel.textContent = `Версия данных: ${data.version ?? '—'}`;
    }

    function getFilteredMatches() {
      const selectedTeam = teamFilter ? teamFilter.value : 'all';
      const selectedTournament = tournamentFilter
        ? tournamentFilter.value
        : 'all';

      return matches.filter(match => {
        const matchesTeam =
          selectedTeam === 'all' || match.team === selectedTeam;

        const matchesTournament =
          selectedTournament === 'all' ||
          match.tournament === selectedTournament;

        return matchesTeam && matchesTournament;
      });
    }

    function renderStatistics() {
      const filteredMatches = getFilteredMatches();

      const playerStats = {};

      filteredMatches.forEach(match => {
        (match.maps || []).forEach(map => {
          (map.players || []).forEach(player => {
            const nickname = player.nickname;

            if (!nickname) return;

            if (!playerStats[nickname]) {
              playerStats[nickname] = {
                nickname,
                team: match.team,
                matches: new Set(),
                maps: 0,
                kills: 0,
                deaths: 0,
                assists: 0,
                adrTotal: 0,
                adrCount: 0,
                hsTotal: 0,
                hsCount: 0,
                ratingTotal: 0,
                ratingCount: 0
              };
            }

            const stats = playerStats[nickname];

            stats.matches.add(match.id);
            stats.maps++;

            stats.kills += Number(player.kills) || 0;
            stats.deaths += Number(player.deaths) || 0;
            stats.assists += Number(player.assists) || 0;

            if (player.adr !== null && player.adr !== undefined) {
              stats.adrTotal += Number(player.adr);
              stats.adrCount++;
            }

            if (player.hs !== null && player.hs !== undefined) {
              stats.hsTotal += Number(player.hs);
              stats.hsCount++;
            }

            if (player.rating !== null && player.rating !== undefined) {
              stats.ratingTotal += Number(player.rating);
              stats.ratingCount++;
            }
          });
        });
      });

      let rows = Object.values(playerStats);

      const selectedMetric = metricFilter ? metricFilter.value : 'kills';

      rows.sort((a, b) => {
        if (selectedMetric === 'adr') {
          return getAverage(b.adrTotal, b.adrCount) -
            getAverage(a.adrTotal, a.adrCount);
        }

        if (selectedMetric === 'rating') {
          return getAverage(b.ratingTotal, b.ratingCount) -
            getAverage(a.ratingTotal, a.ratingCount);
        }

        if (selectedMetric === 'deaths') {
          return a.deaths - b.deaths;
        }

        if (selectedMetric === 'assists') {
          return b.assists - a.assists;
        }

        return b.kills - a.kills;
      });

      table.innerHTML = '';

      rows.forEach(player => {
        const row = document.createElement('tr');

        row.innerHTML = `
          <td>${escapeHTML(player.nickname)}</td>
          <td>${escapeHTML(player.team)}</td>
          <td>${player.maps}</td>
          <td>${player.kills}</td>
          <td>${player.deaths}</td>
          <td>${player.assists}</td>
          <td>${formatAverage(player.adrTotal, player.adrCount)}</td>
          <td>${formatAverage(player.hsTotal, player.hsCount)}%</td>
          <td>${formatAverage(player.ratingTotal, player.ratingCount)}</td>
        `;

        table.appendChild(row);
      });

      if (emptyMessage) {
        emptyMessage.hidden = rows.length > 0;
      }

      renderMatchList(filteredMatches);
    }

    function renderMatchList(filteredMatches) {
      if (!matchList) return;

      matchList.innerHTML = '';

      filteredMatches.forEach(match => {
        const item = document.createElement('div');

        const mapSummary = (match.maps || [])
          .map(map => {
            const technical = map.technical ? ' · тех. результат' : '';

            return `${map.name} ${map.score}${technical}`;
          })
          .join(' / ');

        item.innerHTML = `
          <strong>${escapeHTML(match.team || '')}</strong>
          — ${escapeHTML(match.opponent || '')}
          <span>${escapeHTML(match.series_result || '')}</span>
          <p>${escapeHTML(match.tournament || '')} · ${escapeHTML(match.stage || '')}</p>
          <p>${escapeHTML(mapSummary)}</p>
        `;

        matchList.appendChild(item);
      });
    }

    if (teamFilter) teamFilter.addEventListener('change', renderStatistics);
    if (tournamentFilter) tournamentFilter.addEventListener('change', renderStatistics);
    if (metricFilter) metricFilter.addEventListener('change', renderStatistics);

    renderStatistics();

  } catch (error) {
    console.error('Ошибка статистики Vanguard:', error);

    if (emptyMessage) {
      emptyMessage.hidden = false;
      emptyMessage.textContent =
        'Не удалось загрузить статистику. Проверьте файл statistics-data.json.';
    }

    if (updateLabel) {
      updateLabel.textContent = 'Ошибка загрузки данных';
    }
  }
}

/* ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ */

function getAverage(total, count) {
  return count ? total / count : 0;
}

function formatAverage(total, count) {
  return count ? (total / count).toFixed(2) : '—';
}

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => {
    const entities = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };

    return entities[character];
  });
}

/* ЗАПУСК */

initActiveNavigation();
