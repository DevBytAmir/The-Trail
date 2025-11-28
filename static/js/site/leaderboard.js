/**
 * @file leaderboard.js
 * @summary Handles loading, processing, filtering, sorting, and rendering of the leaderboard.
 * @description
 * Fetches leaderboard data from the backend API, processes it (parsing scores, times,
 * and achievements),
 * and renders it into an HTML table. Supports filtering by difficulty and sorting by score,
 * time, or cases solved.
 * Provides fallback UI when no data is available or an error occurs.
 */

document.addEventListener('DOMContentLoaded', () => {
    const leaderboardBody = document.getElementById('leaderboard-body');
    const leaderboardNote = document.getElementById('leaderboard-note');
    const loadingIndicator = document.getElementById('loading-indicator');
    const tableWrapper = document.getElementById('leaderboard-table-wrapper');
    const filterDifficulty = document.getElementById('filter-difficulty');
    const sortBy = document.getElementById('sort-by');

    let rawPlayerRanks = [];
    let processedPlayerRanks = [];

    /**
     * Converts a time string in MM:SS format into total seconds.
     * Returns Infinity if the input is invalid.
     * @param {string} timeStr - Time string
     * @returns {number} Total seconds
     */
    function timeToSeconds(timeStr) {
        const parts = timeStr.split(':');
        if (parts.length === 2) {
            const minutes = Number(parts[0]);
            const seconds = Number(parts[1]);
            if (!isNaN(minutes) && !isNaN(seconds)) {
                return minutes * 60 + seconds;
            }
        }
        return Infinity;
    }

    /**
     * Loads leaderboard data from the API and processes it for display.
     * Handles errors gracefully and updates UI elements.
     */
    async function loadLeaderboard() {
        if (loadingIndicator) loadingIndicator.style.display = 'block';
        if (tableWrapper) tableWrapper.style.display = 'none';

        try {
            const response = await fetch('/api/leaderboard');
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            const jsonData = await response.json();
            if (jsonData.status !== 'success') throw new Error('API returned error');

            rawPlayerRanks = jsonData.leaderboard || [];

            processedPlayerRanks = rawPlayerRanks.map(player => ({
                ...player,
                score: Number(player.score) || 0,
                casesSolved: Number(player.casesSolved) || 0,
                completionTimeSeconds: timeToSeconds(player.time || ''),
                difficulty: player.difficulty || 'N/A',
                achievements: Array.isArray(player.achievements) ? player.achievements : [],
                date: player.date || ''
            }));

            processAndRenderLeaderboard();
        } catch (error) {
            console.error('Failed to load leaderboard data:', error);
            if (loadingIndicator) loadingIndicator.style.display = 'none';
            if (leaderboardNote) {
                leaderboardNote.textContent = 'Error loading leaderboard data. Please try again later.';
                leaderboardNote.style.display = 'block';
            }
        }
    }

    /**
     * Processes leaderboard data according to the selected filters and sort order,
     * then calls renderTableRows() to display.
     */
    function processAndRenderLeaderboard() {
        const selectedSort = sortBy.value;
        const selectedDifficulty = filterDifficulty.value;

        let filteredData = processedPlayerRanks.filter(player => {
            return selectedDifficulty === 'all' || player.difficulty === selectedDifficulty;
        });

        filteredData.sort((a, b) => {
            switch (selectedSort) {
                case 'score':
                    return b.score - a.score;
                case 'time':
                    return a.completionTimeSeconds - b.completionTimeSeconds;
                case 'casesSolved':
                    return b.casesSolved - a.casesSolved;
                default:
                    return b.score - a.score;
            }
        });

        renderTableRows(filteredData);
    }
    /**
     * Renders leaderboard data into the table body.
     * @param {Array<Object>} data - Array of processed player objects
     */
    function renderTableRows(data) {
        leaderboardBody.innerHTML = '';

        if (loadingIndicator) loadingIndicator.style.display = 'none';
        if (tableWrapper) tableWrapper.style.display = 'block';

        if (data.length === 0) {
            leaderboardBody.innerHTML = '<tr><td colspan="8" class="text-center" style="padding: 2rem; color: #aaa;">No agents meet the current filter criteria.</td></tr>';
            if (leaderboardNote) leaderboardNote.style.display = 'none';
            return;
        }

        data.forEach((player, index) => {
            const rank = index + 1;
            const row = document.createElement('tr');
            row.classList.add('leaderboard-row');

            const rankCell = document.createElement('th');
            rankCell.setAttribute('scope', 'row');
            rankCell.textContent = rank;
            row.appendChild(rankCell);

            const nameCell = document.createElement('td');
            nameCell.textContent = player.name || 'N/A';
            row.appendChild(nameCell);

            const scoreCell = document.createElement('td');
            scoreCell.textContent = player.score.toLocaleString('en-US');
            row.appendChild(scoreCell);

            const timeCell = document.createElement('td');
            timeCell.textContent = player.time || 'N/A';
            row.appendChild(timeCell);

            const casesCell = document.createElement('td');
            casesCell.textContent = player.casesSolved.toLocaleString('en-US');
            row.appendChild(casesCell);

            const difficultyCell = document.createElement('td');
            difficultyCell.innerHTML = `<span class="difficulty-label difficulty-${player.difficulty.toLowerCase()}">${player.difficulty}</span>`;
            row.appendChild(difficultyCell);

            const achievementsCell = document.createElement('td');
            if (player.achievements.length > 0) {
                const achievementList = document.createElement('ul');
                achievementList.classList.add('achievement-list');
                player.achievements.slice(0, 2).forEach(a => {
                    const li = document.createElement('li');
                    li.innerHTML = `<span class="achievement-badge">${a}</span>`;
                    achievementList.appendChild(li);
                });
                if (player.achievements.length > 2) {
                    const li = document.createElement('li');
                    li.textContent = `+ ${player.achievements.length - 2} more`;
                    li.classList.add('more-achievements');
                    achievementList.appendChild(li);
                }
                achievementsCell.appendChild(achievementList);
            } else {
                achievementsCell.textContent = 'None';
                achievementsCell.classList.add('text-muted');
            }
            row.appendChild(achievementsCell);

            const dateCell = document.createElement('td');
            if (player.date) {
                const d = new Date(player.date);
                dateCell.textContent = d.toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' });
            } else {
                dateCell.textContent = 'N/A';
            }
            row.appendChild(dateCell);

            leaderboardBody.appendChild(row);
        });

        if (leaderboardNote) {
            leaderboardNote.style.display = 'block';
            leaderboardNote.textContent = 'Data reflects current filtered scores. New scores update every hour.';
        }
    }

    filterDifficulty.addEventListener('change', processAndRenderLeaderboard);
    sortBy.addEventListener('change', processAndRenderLeaderboard);

    loadLeaderboard();
});
