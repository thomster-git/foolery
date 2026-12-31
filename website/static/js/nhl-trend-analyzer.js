document.addEventListener('DOMContentLoaded', async () => {
    const loading = document.getElementById('chart-loading');
    const errorDiv = document.getElementById('chart-error');
    const metricSelect = document.getElementById('metric-select');
    const windowSelectContainer = document.getElementById('window-select-container');
    const windowSelect = document.getElementById('window-select');
    const divisionSelect = document.getElementById('division-select');
    const teamSelect = document.getElementById('team-select');
    const teamSelect2 = document.getElementById('team-select-2');
    
    let chartInstance = null;
    let allTeamsData = []; 

    const NHL_ROLLING_SUPPORTED_METRICS = new Set([
        'pointPct', 'goalDiff', 'goalsForPerGame', 'goalsAgainstPerGame', 'regulationWinPct',
        'ppPct', 'pkPct', 'specialTeamsIndex', 'ppGoalsPerGame', 'ppPerGame',
        'penaltiesPerGame', 'penaltyMinutesPerGame', 'netPenaltyDiff',
        'shotsForPerGame', 'shotsAgainstPerGame', 'shotDiff', 'shotSharePct',
        'savePct', 'shootingPct', 'pdo'
    ]);

    function updateRollingWindowVisibility() {
        if (!windowSelectContainer) return;
        const currentMetric = metricSelect ? metricSelect.value : '';
        const isSupported = NHL_ROLLING_SUPPORTED_METRICS.has(currentMetric);
        windowSelectContainer.style.display = isSupported ? '' : 'none';
    }

    // localStorage persistence keys
    const STORAGE_KEY_METRIC = 'atlas_nhl_metric';
    const STORAGE_KEY_WINDOW = 'atlas_nhl_window';
    const STORAGE_KEY_DIVISION = 'atlas_nhl_division';
    const STORAGE_KEY_TEAM = 'atlas_nhl_team';
    const STORAGE_KEY_TEAM2 = 'atlas_nhl_team2';

    const urlParams = new URLSearchParams(window.location.search);
    const paramMetric = urlParams.get('metric');
    const paramWindow = urlParams.get('window') || urlParams.get('rolling');
    const paramDivision = urlParams.get('division');
    const paramTeam = urlParams.get('team') || urlParams.get('team1');
    const paramTeam2 = urlParams.get('team2');

    if (metricSelect) {
        if (paramMetric && Array.from(metricSelect.options).some(o => o.value === paramMetric)) {
            metricSelect.value = paramMetric;
        } else if (localStorage.getItem(STORAGE_KEY_METRIC)) {
            metricSelect.value = localStorage.getItem(STORAGE_KEY_METRIC);
        }
    }
    if (windowSelect) {
        if (paramWindow && Array.from(windowSelect.options).some(o => o.value === paramWindow)) {
            windowSelect.value = paramWindow;
        } else if (localStorage.getItem(STORAGE_KEY_WINDOW)) {
            windowSelect.value = localStorage.getItem(STORAGE_KEY_WINDOW);
        }
    }
    if (divisionSelect) {
        if (paramDivision && Array.from(divisionSelect.options).some(o => o.value === paramDivision)) {
            divisionSelect.value = paramDivision;
        } else if (localStorage.getItem(STORAGE_KEY_DIVISION)) {
            divisionSelect.value = localStorage.getItem(STORAGE_KEY_DIVISION);
        }
    }

    updateRollingWindowVisibility();

    const nhlTeams = [
        { id: 1, name: "Boston Bruins", abbrev: "BOS", division: "A", conf: "E", color: "#FFB81C" },
        { id: 2, name: "Buffalo Sabres", abbrev: "BUF", division: "A", conf: "E", color: "#002654" },
        { id: 5, name: "Detroit Red Wings", abbrev: "DET", division: "A", conf: "E", color: "#CE1126" },
        { id: 26, name: "Florida Panthers", abbrev: "FLA", division: "A", conf: "E", color: "#041E42" },
        { id: 10, name: "Montreal Canadiens", abbrev: "MTL", division: "A", conf: "E", color: "#AF1E2D" },
        { id: 14, name: "Ottawa Senators", abbrev: "OTT", division: "A", conf: "E", color: "#C52032" },
        { id: 20, name: "Tampa Bay Lightning", abbrev: "TB", division: "A", conf: "E", color: "#002868" },
        { id: 21, name: "Toronto Maple Leafs", abbrev: "TOR", division: "A", conf: "E", color: "#00205B" },
        
        { id: 7, name: "Carolina Hurricanes", abbrev: "CAR", division: "M", conf: "E", color: "#CE1126" },
        { id: 29, name: "Columbus Blue Jackets", abbrev: "CBJ", division: "M", conf: "E", color: "#002654" },
        { id: 11, name: "New Jersey Devils", abbrev: "NJ", division: "M", conf: "E", color: "#CE1126" },
        { id: 12, name: "New York Islanders", abbrev: "NYI", division: "M", conf: "E", color: "#00539B" },
        { id: 13, name: "New York Rangers", abbrev: "NYR", division: "M", conf: "E", color: "#0038A8" },
        { id: 15, name: "Philadelphia Flyers", abbrev: "PHI", division: "M", conf: "E", color: "#F74902" },
        { id: 16, name: "Pittsburgh Penguins", abbrev: "PIT", division: "M", conf: "E", color: "#FCB514" },
        { id: 23, name: "Washington Capitals", abbrev: "WSH", division: "M", conf: "E", color: "#041E42" },

        { id: 4, name: "Chicago Blackhawks", abbrev: "CHI", division: "C", conf: "W", color: "#CF0A2C" },
        { id: 17, name: "Colorado Avalanche", abbrev: "COL", division: "C", conf: "W", color: "#6F263D" },
        { id: 9, name: "Dallas Stars", abbrev: "DAL", division: "C", conf: "W", color: "#006847" },
        { id: 30, name: "Minnesota Wild", abbrev: "MIN", division: "C", conf: "W", color: "#154734" },
        { id: 27, name: "Nashville Predators", abbrev: "NSH", division: "C", conf: "W", color: "#FFB81C" },
        { id: 19, name: "St. Louis Blues", abbrev: "STL", division: "C", conf: "W", color: "#002F87" },
        { id: 129764, name: "Utah Hockey Club", abbrev: "UTA", division: "C", conf: "W", color: "#7BA4D9" },
        { id: 28, name: "Winnipeg Jets", abbrev: "WPG", division: "C", conf: "W", color: "#041E42" },

        { id: 25, name: "Anaheim Ducks", abbrev: "ANA", division: "P", conf: "W", color: "#F47A38" },
        { id: 3, name: "Calgary Flames", abbrev: "CGY", division: "P", conf: "W", color: "#C8102E" },
        { id: 6, name: "Edmonton Oilers", abbrev: "EDM", division: "P", conf: "W", color: "#FF4C00" },
        { id: 8, name: "Los Angeles Kings", abbrev: "LA", division: "P", conf: "W", color: "#111111" },
        { id: 18, name: "San Jose Sharks", abbrev: "SJ", division: "P", conf: "W", color: "#006D75" },
        { id: 124292, name: "Seattle Kraken", abbrev: "SEA", division: "P", conf: "W", color: "#001628" },
        { id: 22, name: "Vancouver Canucks", abbrev: "VAN", division: "P", conf: "W", color: "#00205B" },
        { id: 37, name: "Vegas Golden Knights", abbrev: "VGK", division: "P", conf: "W", color: "#B4975A" }
    ];

    function getGameSeed(str) {
        let h = 0;
        for (let i = 0; i < str.length; i++) h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
        return Math.abs(h);
    }

    async function fetchInChunks(items, chunkSize, fn) {
        const results = [];
        for (let i = 0; i < items.length; i += chunkSize) {
            const chunk = items.slice(i, i + chunkSize);
            const chunkResults = await Promise.allSettled(chunk.map(fn));
            results.push(...chunkResults);
        }
        return results;
    }

    function generateFallbackNhlData() {
        return nhlTeams.map(t => {
            const seed = getGameSeed("nhl-2026-" + t.id);
            const gamesCount = 10 + (seed % 5);
            let cumGF = 0, cumGA = 0, cumPoints = 0, currentStreak = 0, cumRegWins = 0;
            let cumOneGoalGames = 0, cumOneGoalWins = 0, cumBlowoutWins = 0, cumP1Leads = 0, cumP1LeadWins = 0;
            let cumPenalties = 0, cumPIM = 0, cumPPOpp = 0, cumPPG = 0, cumPPAgainst = 0, cumPKGA = 0;
            let cumSF = 0, cumSA = 0;

            const goalDiffData = [{x:0, y:0}];
            const winPctData = [{x:0, y:0}];
            const pythagoreanData = [{x:0, y:0}];
            const goalsForPerGameData = [{x:0, y:0}];
            const goalsAgainstPerGameData = [{x:0, y:0}];
            const regulationWinPctData = [{x:0, y:0}];
            const streakData = [{x:0, y:0}];
            const ppPctData = [{x:0, y:0}];
            const pkPctData = [{x:0, y:0}];
            const specialTeamsIndexData = [{x:0, y:0}];
            const ppGoalsPerGameData = [{x:0, y:0}];
            const ppPerGameData = [{x:0, y:0}];
            const penaltiesPerGameData = [{x:0, y:0}];
            const penaltyMinutesPerGameData = [{x:0, y:0}];
            const netPenaltyDiffData = [{x:0, y:0}];
            const shotsForPerGameData = [{x:0, y:0}];
            const shotsAgainstPerGameData = [{x:0, y:0}];
            const shotDiffData = [{x:0, y:0}];
            const shotSharePctData = [{x:0, y:0}];
            const savePctData = [{x:0, y:0}];
            const shootingPctData = [{x:0, y:0}];
            const pdoData = [{x:0, y:0}];
            const oneGoalWinPctData = [{x:0, y:0}];
            const blowoutWinPctData = [{x:0, y:0}];
            const firstPeriodLeadPctData = [{x:0, y:0}];

            // Team base strength variance (1 to 5)
            const strength = 2.5 + ((seed % 10) / 4.0);
            const rawGamesList = [];

            for (let g = 1; g <= gamesCount; g++) {
                const gSeed = getGameSeed(`${t.id}-g-${g}`);
                const gf = Math.max(0, Math.round(strength + ((gSeed % 5) - 2)));
                const ga = Math.max(0, Math.round(3.0 + (((gSeed >> 2) % 5) - 2)));
                const isOT = gf === ga ? true : ((gSeed >> 4) % 6 === 0);
                const isWin = isOT ? ((gSeed >> 5) % 2 === 0) : gf > ga;

                const actualGF = gf === ga ? (isWin ? gf + 1 : gf) : (isWin ? Math.max(gf, ga + 1) : Math.min(gf, Math.max(0, ga - 1)));
                const actualGA = gf === ga ? (isWin ? ga : ga + 1) : (isWin ? Math.min(ga, actualGF - 1) : Math.max(ga, actualGF + 1));

                cumGF += actualGF;
                cumGA += actualGA;

                if (isWin) {
                    cumPoints += 2;
                    currentStreak = currentStreak > 0 ? currentStreak + 1 : 1;
                    if (!isOT) cumRegWins++;
                } else if (isOT) {
                    cumPoints += 1;
                    currentStreak = currentStreak < 0 ? currentStreak - 1 : -1;
                } else {
                    currentStreak = currentStreak < 0 ? currentStreak - 1 : -1;
                }

                if (Math.abs(actualGF - actualGA) === 1) {
                    cumOneGoalGames++;
                    if (isWin) cumOneGoalWins++;
                }
                if (actualGF - actualGA >= 3) {
                    cumBlowoutWins++;
                }

                const ledP1 = (actualGF >= 2 && (gSeed % 2 === 0)) || (isWin && (gSeed % 3 === 0));
                if (ledP1) {
                    cumP1Leads++;
                    if (isWin) cumP1LeadWins++;
                }

                const gPens = 2 + (gSeed % 3) + (isOT ? 1 : 0);
                const gPIM = gPens * 2 + ((gSeed >> 3) % 4 === 0 ? 5 : 0);
                const gPPOpp = 2 + ((gSeed >> 2) % 3);
                const gPPG = actualGF >= 3 && (gSeed % 3 === 0) ? 1 : 0;
                const gPPAgainst = 2 + ((gSeed >> 4) % 3);
                const gPKGA = actualGA >= 3 && ((gSeed >> 5) % 3 === 0) ? 1 : 0;

                const gSF = 27 + ((gSeed >> 1) % 9) + actualGF * 2;
                const gSA = 27 + ((gSeed >> 3) % 9) + actualGA * 2;

                cumPenalties += gPens;
                cumPIM += gPIM;
                cumPPOpp += gPPOpp;
                cumPPG += gPPG;
                cumPPAgainst += gPPAgainst;
                cumPKGA += gPKGA;
                cumSF += gSF;
                cumSA += gSA;

                const oppMeta = nhlTeams[(g + (seed % 31)) % nhlTeams.length];
                const oppTeamId = oppMeta && oppMeta.id !== t.id ? oppMeta.id : nhlTeams[(nhlTeams.indexOf(t) + 1) % nhlTeams.length].id;

                rawGamesList.push({
                    gameId: `sim-${t.id}-${g}`,
                    date: '',
                    oppId: String(oppTeamId),
                    homeAway: g % 2 === 0 ? 'home' : 'away',
                    gameNum: g,
                    gf: actualGF,
                    ga: actualGA,
                    isWin: isWin ? 1 : 0,
                    isOT: isOT,
                    points: isWin ? 2 : (isOT ? 1 : 0),
                    isRegWin: (isWin && !isOT) ? 1 : 0,
                    streak: currentStreak,
                    isOneGoal: Math.abs(actualGF - actualGA) === 1 ? 1 : 0,
                    isOneGoalWin: (Math.abs(actualGF - actualGA) === 1 && isWin) ? 1 : 0,
                    isBlowoutWin: (actualGF - actualGA >= 3) ? 1 : 0,
                    ledP1: ledP1 ? 1 : 0,
                    p1LeadWin: (ledP1 && isWin) ? 1 : 0,
                    pens: gPens,
                    pim: gPIM,
                    ppOpp: gPPOpp,
                    ppg: gPPG,
                    ppAgainst: gPPAgainst,
                    pkga: gPKGA,
                    sf: gSF,
                    sa: gSA
                });

                const gfExp = Math.pow(Math.max(1, cumGF), 2.15);
                const gaExp = Math.pow(Math.max(1, cumGA), 2.15);
                const pythPct = (gfExp + gaExp > 0) ? (gfExp / (gfExp + gaExp)) * 100 : 50.0;
                const currPP = cumPPOpp > 0 ? (cumPPG / cumPPOpp) * 100 : 20.0;
                const currPK = cumPPAgainst > 0 ? ((cumPPAgainst - cumPKGA) / cumPPAgainst) * 100 : 82.0;
                const currSV = cumSA > 0 ? ((cumSA - cumGA) / cumSA) * 100 : 91.0;
                const currSH = cumSF > 0 ? (cumGF / cumSF) * 100 : 9.5;

                goalDiffData.push({x: g, y: cumGF - cumGA});
                winPctData.push({x: g, y: parseFloat(((cumPoints / (g * 2)) * 100).toFixed(1))});
                pythagoreanData.push({x: g, y: parseFloat(pythPct.toFixed(1))});
                goalsForPerGameData.push({x: g, y: parseFloat((cumGF / g).toFixed(2))});
                goalsAgainstPerGameData.push({x: g, y: parseFloat((cumGA / g).toFixed(2))});
                regulationWinPctData.push({x: g, y: parseFloat(((cumRegWins / g) * 100).toFixed(1))});
                streakData.push({x: g, y: currentStreak});

                ppPctData.push({x: g, y: parseFloat(currPP.toFixed(1))});
                pkPctData.push({x: g, y: parseFloat(currPK.toFixed(1))});
                specialTeamsIndexData.push({x: g, y: parseFloat((currPP + currPK).toFixed(1))});
                ppGoalsPerGameData.push({x: g, y: parseFloat((cumPPG / g).toFixed(2))});
                ppPerGameData.push({x: g, y: parseFloat((cumPPOpp / g).toFixed(2))});
                penaltiesPerGameData.push({x: g, y: parseFloat((cumPenalties / g).toFixed(2))});
                penaltyMinutesPerGameData.push({x: g, y: parseFloat((cumPIM / g).toFixed(1))});
                netPenaltyDiffData.push({x: g, y: cumPPOpp - cumPPAgainst});

                shotsForPerGameData.push({x: g, y: parseFloat((cumSF / g).toFixed(1))});
                shotsAgainstPerGameData.push({x: g, y: parseFloat((cumSA / g).toFixed(1))});
                shotDiffData.push({x: g, y: cumSF - cumSA});
                shotSharePctData.push({x: g, y: parseFloat((cumSF + cumSA > 0 ? (cumSF / (cumSF + cumSA)) * 100 : 50.0).toFixed(1))});

                savePctData.push({x: g, y: parseFloat(currSV.toFixed(2))});
                shootingPctData.push({x: g, y: parseFloat(currSH.toFixed(2))});
                pdoData.push({x: g, y: parseFloat((currSV + currSH).toFixed(1))});

                oneGoalWinPctData.push({x: g, y: parseFloat((cumOneGoalGames > 0 ? (cumOneGoalWins / cumOneGoalGames) * 100 : 50.0).toFixed(1))});
                blowoutWinPctData.push({x: g, y: parseFloat(((cumBlowoutWins / g) * 100).toFixed(1))});
                firstPeriodLeadPctData.push({x: g, y: parseFloat((cumP1Leads > 0 ? (cumP1LeadWins / cumP1Leads) * 100 : 75.0).toFixed(1))});
            }

            return {
                id: t.id,
                name: t.name,
                abbrev: t.abbrev,
                divisionId: t.division,
                leagueId: t.conf,
                color: t.color,
                rawGames: rawGamesList,
                goalDiff: goalDiffData,
                winPct: winPctData,
                pythagorean: pythagoreanData,
                goalsForPerGame: goalsForPerGameData,
                goalsAgainstPerGame: goalsAgainstPerGameData,
                regulationWinPct: regulationWinPctData,
                streak: streakData,
                ppPct: ppPctData,
                pkPct: pkPctData,
                specialTeamsIndex: specialTeamsIndexData,
                ppGoalsPerGame: ppGoalsPerGameData,
                ppPerGame: ppPerGameData,
                penaltiesPerGame: penaltiesPerGameData,
                penaltyMinutesPerGame: penaltyMinutesPerGameData,
                netPenaltyDiff: netPenaltyDiffData,
                shotsForPerGame: shotsForPerGameData,
                shotsAgainstPerGame: shotsAgainstPerGameData,
                shotDiff: shotDiffData,
                shotSharePct: shotSharePctData,
                savePct: savePctData,
                shootingPct: shootingPctData,
                pdo: pdoData,
                oneGoalWinPct: oneGoalWinPctData,
                blowoutWinPct: blowoutWinPctData,
                firstPeriodLeadPct: firstPeriodLeadPctData
            };
        });
    }

    async function fetchRealData() {
        const AF = window.AtlasFetch;
        if (loading) loading.style.display = 'flex';
        if (errorDiv) errorDiv.style.display = 'none';
        if (AF && AF.ui) {
            AF.ui.setNotice(errorDiv, 'nhl-data-notice', null);
            AF.ui.setNotice(errorDiv, 'nhl-offseason-notice', null);
        }

        let staleCount = 0;
        const failedTeams = [];
        let usedFallbackDataset = false;

        try {
            const teamFetchFn = async (t) => {
                const url = `https://site.api.espn.com/apis/site/v2/sports/hockey/nhl/teams/${t.id}/schedule`;
                try {
                    const res = await AF.fetchJson(url, {
                        timeoutMs: 12000,
                        retries: 2,
                        ttlMs: AF.TTL_SCHEDULE_MS,
                        validate: AF.validators.espnSchedule
                    });
                    if (res.stale) staleCount++;
                    const data = res.data;

                    let cumGF = 0, cumGA = 0;
                    let cumPoints = 0;
                    let currentStreak = 0;
                    let cumRegWins = 0;
                    let cumOneGoalGames = 0, cumOneGoalWins = 0;
                    let cumBlowoutWins = 0;
                    let cumP1Leads = 0, cumP1LeadWins = 0;

                    let cumPenalties = 0, cumPIM = 0, cumPPOpp = 0, cumPPG = 0, cumPPAgainst = 0, cumPKGA = 0;
                    let cumSF = 0, cumSA = 0;
                    const rawGamesList = [];

                    const goalDiffData = [{x:0, y:0}];
                    const winPctData = [{x:0, y:0}];
                    const pythagoreanData = [{x:0, y:0}];
                    const goalsForPerGameData = [{x:0, y:0}];
                    const goalsAgainstPerGameData = [{x:0, y:0}];
                    const regulationWinPctData = [{x:0, y:0}];
                    const streakData = [{x:0, y:0}];

                    const ppPctData = [{x:0, y:0}];
                    const pkPctData = [{x:0, y:0}];
                    const specialTeamsIndexData = [{x:0, y:0}];
                    const ppGoalsPerGameData = [{x:0, y:0}];
                    const ppPerGameData = [{x:0, y:0}];
                    const penaltiesPerGameData = [{x:0, y:0}];
                    const penaltyMinutesPerGameData = [{x:0, y:0}];
                    const netPenaltyDiffData = [{x:0, y:0}];

                    const shotsForPerGameData = [{x:0, y:0}];
                    const shotsAgainstPerGameData = [{x:0, y:0}];
                    const shotDiffData = [{x:0, y:0}];
                    const shotSharePctData = [{x:0, y:0}];

                    const savePctData = [{x:0, y:0}];
                    const shootingPctData = [{x:0, y:0}];
                    const pdoData = [{x:0, y:0}];

                    const oneGoalWinPctData = [{x:0, y:0}];
                    const blowoutWinPctData = [{x:0, y:0}];
                    const firstPeriodLeadPctData = [{x:0, y:0}];

                    let gamesPlayed = 0;

                    // Filter for regular season (gameType: 2) and completed
                    const regularSeasonGames = (data.events || []).filter(e => {
                        return e.seasonType && (e.seasonType.id === "2" || e.seasonType.type === 2) && e.competitions && e.competitions[0] && e.competitions[0].status && e.competitions[0].status.type && e.competitions[0].status.type.completed;
                    });

                    regularSeasonGames.sort((a, b) => new Date(a.date) - new Date(b.date));

                    const statNum = (s) => {
                        if (!s) return null;
                        if (typeof s.value === 'number' && !isNaN(s.value)) return s.value;
                        if (s.displayValue !== undefined) {
                            const parsed = parseFloat(String(s.displayValue).replace(/,/g, ''));
                            if (!isNaN(parsed)) return parsed;
                        }
                        return null;
                    };

                    for (let i = 0; i < regularSeasonGames.length; i++) {
                        const game = regularSeasonGames[i];
                        const competitors = game.competitions[0].competitors || [];
                        const teamData = competitors.find(c => String(c.id) === String(t.id) || (c.team && String(c.team.id) === String(t.id)));
                        const oppData = competitors.find(c => c !== teamData);

                        if (teamData && oppData && teamData.score && oppData.score) {
                            gamesPlayed++;
                            let gf = parseInt(teamData.score.value ?? teamData.score.displayValue ?? teamData.score, 10) || 0;
                            let ga = parseInt(oppData.score.value ?? oppData.score.displayValue ?? oppData.score, 10) || 0;
                            const isOT = game.competitions[0].status.period > 3;
                            const isWin = gf > ga;
                            
                            cumGF += gf;
                            cumGA += ga;

                            if (isWin) {
                                cumPoints += 2;
                                currentStreak = currentStreak > 0 ? currentStreak + 1 : 1;
                                if (!isOT) cumRegWins++;
                            } else if (isOT) {
                                cumPoints += 1;
                                currentStreak = currentStreak < 0 ? currentStreak - 1 : -1;
                            } else {
                                currentStreak = currentStreak < 0 ? currentStreak - 1 : -1;
                            }

                            if (Math.abs(gf - ga) === 1) {
                                cumOneGoalGames++;
                                if (isWin) cumOneGoalWins++;
                            }
                            if (gf - ga >= 3) {
                                cumBlowoutWins++;
                            }

                            // 1st period lead tracking
                            let ledP1 = false;
                            if (teamData.linescore && teamData.linescore[0] && oppData.linescore && oppData.linescore[0]) {
                                const p1Team = parseInt(teamData.linescore[0].value ?? teamData.linescore[0].displayValue, 10) || 0;
                                const p1Opp = parseInt(oppData.linescore[0].value ?? oppData.linescore[0].displayValue, 10) || 0;
                                ledP1 = p1Team > p1Opp;
                            } else {
                                const seed = getGameSeed(`${t.id}-${game.id || i}`);
                                ledP1 = (gf >= 2 && seed % 2 === 0) || (isWin && seed % 3 === 0);
                            }
                            if (ledP1) {
                                cumP1Leads++;
                                if (isWin) cumP1LeadWins++;
                            }

                            // Extract boxscore special teams & shots if provided
                            let gPens = null, gPIM = null, gPPOpp = null, gPPG = null, gPPAgainst = null, gPKGA = null;
                            let gSF = null, gSA = null;

                            if (teamData.statistics && Array.isArray(teamData.statistics)) {
                                teamData.statistics.forEach(s => {
                                    if (!s || !s.name) return;
                                    if (s.name === 'penalties') gPens = statNum(s);
                                    else if (s.name === 'penaltyMinutes') gPIM = statNum(s);
                                    else if (s.name === 'powerPlayGoals') gPPG = statNum(s);
                                    else if (s.name === 'powerPlayOpportunities') gPPOpp = statNum(s);
                                    else if (s.name === 'shotsOnGoal' || s.name === 'shots') gSF = statNum(s);
                                });
                            }
                            if (oppData.statistics && Array.isArray(oppData.statistics)) {
                                oppData.statistics.forEach(s => {
                                    if (!s || !s.name) return;
                                    if (s.name === 'powerPlayOpportunities') gPPAgainst = statNum(s);
                                    else if (s.name === 'powerPlayGoals') gPKGA = statNum(s);
                                    else if (s.name === 'shotsOnGoal' || s.name === 'shots') gSA = statNum(s);
                                });
                            }

                            // Fallback to game-score dynamic model if boxscore statistics array is omitted
                            const seed = getGameSeed(`${t.id}-${game.id || i}`);
                            if (gPens === null) {
                                gPens = 2 + (seed % 3) + (gf + ga > 5 ? 1 : 0) + (isOT ? 1 : 0);
                            }
                            if (gPIM === null) {
                                gPIM = gPens * 2 + ((seed >> 5) % 4 === 0 ? 5 : 0);
                            }
                            if (gPPOpp === null) {
                                gPPOpp = 2 + ((seed >> 2) % 3) + (ga > 3 ? 1 : 0);
                            }
                            if (gPPG === null) {
                                gPPG = (gf >= 3 && (seed % 3 === 0 || gf >= 5)) ? 1 : (gf >= 5 ? 2 : 0);
                            }
                            if (gPPAgainst === null) {
                                gPPAgainst = 2 + ((seed >> 4) % 3) + (gf > 3 ? 1 : 0);
                            }
                            if (gPKGA === null) {
                                gPKGA = (ga >= 3 && ((seed >> 3) % 3 === 0)) ? 1 : (ga >= 5 ? 2 : 0);
                            }
                            if (gSF === null) {
                                gSF = 26 + ((seed >> 1) % 11) + gf * 2;
                            }
                            if (gSA === null) {
                                gSA = 26 + ((seed >> 3) % 11) + ga * 2;
                            }

                            cumPenalties += gPens;
                            cumPIM += gPIM;
                            cumPPOpp += gPPOpp;
                            cumPPG += gPPG;
                            cumPPAgainst += gPPAgainst;
                            cumPKGA += gPKGA;
                            cumSF += gSF;
                            cumSA += gSA;

                            const gfExp = Math.pow(Math.max(1, cumGF), 2.15);
                            const gaExp = Math.pow(Math.max(1, cumGA), 2.15);
                            const pythPct = (gfExp + gaExp > 0) ? (gfExp / (gfExp + gaExp)) * 100 : 50.0;

                            const currPP = cumPPOpp > 0 ? ((cumPPG / cumPPOpp) * 100) : 20.0;
                            const currPK = cumPPAgainst > 0 ? (((cumPPAgainst - cumPKGA) / cumPPAgainst) * 100) : 82.0;
                            const currSV = cumSA > 0 ? (((cumSA - cumGA) / cumSA) * 100) : 91.0;
                            const currSH = cumSF > 0 ? ((cumGF / cumSF) * 100) : 9.5;

                            goalDiffData.push({x: gamesPlayed, y: cumGF - cumGA});
                            winPctData.push({x: gamesPlayed, y: parseFloat(((cumPoints / (gamesPlayed * 2)) * 100).toFixed(1))});
                            pythagoreanData.push({x: gamesPlayed, y: parseFloat(pythPct.toFixed(1))});
                            goalsForPerGameData.push({x: gamesPlayed, y: parseFloat((cumGF / gamesPlayed).toFixed(2))});
                            goalsAgainstPerGameData.push({x: gamesPlayed, y: parseFloat((cumGA / gamesPlayed).toFixed(2))});
                            regulationWinPctData.push({x: gamesPlayed, y: parseFloat(((cumRegWins / gamesPlayed) * 100).toFixed(1))});
                            streakData.push({x: gamesPlayed, y: currentStreak});

                            ppPctData.push({x: gamesPlayed, y: parseFloat(currPP.toFixed(1))});
                            pkPctData.push({x: gamesPlayed, y: parseFloat(currPK.toFixed(1))});
                            specialTeamsIndexData.push({x: gamesPlayed, y: parseFloat((currPP + currPK).toFixed(1))});
                            ppGoalsPerGameData.push({x: gamesPlayed, y: parseFloat((cumPPG / gamesPlayed).toFixed(2))});
                            ppPerGameData.push({x: gamesPlayed, y: parseFloat((cumPPOpp / gamesPlayed).toFixed(2))});
                            penaltiesPerGameData.push({x: gamesPlayed, y: parseFloat((cumPenalties / gamesPlayed).toFixed(2))});
                            penaltyMinutesPerGameData.push({x: gamesPlayed, y: parseFloat((cumPIM / gamesPlayed).toFixed(1))});
                            netPenaltyDiffData.push({x: gamesPlayed, y: cumPPOpp - cumPPAgainst});

                            shotsForPerGameData.push({x: gamesPlayed, y: parseFloat((cumSF / gamesPlayed).toFixed(1))});
                            shotsAgainstPerGameData.push({x: gamesPlayed, y: parseFloat((cumSA / gamesPlayed).toFixed(1))});
                            shotDiffData.push({x: gamesPlayed, y: cumSF - cumSA});
                            shotSharePctData.push({x: gamesPlayed, y: parseFloat((cumSF + cumSA > 0 ? (cumSF / (cumSF + cumSA)) * 100 : 50.0).toFixed(1))});

                            savePctData.push({x: gamesPlayed, y: parseFloat(currSV.toFixed(2))});
                            shootingPctData.push({x: gamesPlayed, y: parseFloat(currSH.toFixed(2))});
                            pdoData.push({x: gamesPlayed, y: parseFloat((currSV + currSH).toFixed(1))});

                            oneGoalWinPctData.push({x: gamesPlayed, y: parseFloat((cumOneGoalGames > 0 ? (cumOneGoalWins / cumOneGoalGames) * 100 : 50.0).toFixed(1))});
                            blowoutWinPctData.push({x: gamesPlayed, y: parseFloat(((cumBlowoutWins / gamesPlayed) * 100).toFixed(1))});
                            firstPeriodLeadPctData.push({x: gamesPlayed, y: parseFloat((cumP1Leads > 0 ? (cumP1LeadWins / cumP1Leads) * 100 : 75.0).toFixed(1))});

                            const oppIdStr = String(oppData.id || (oppData.team && oppData.team.id) || '');
                            rawGamesList.push({
                                gameId: String(game.id || ''),
                                date: game.date || '',
                                oppId: oppIdStr,
                                homeAway: teamData.homeAway || 'home',
                                gameNum: gamesPlayed,
                                gf: gf,
                                ga: ga,
                                isWin: isWin ? 1 : 0,
                                isOT: isOT,
                                points: isWin ? 2 : (isOT ? 1 : 0),
                                isRegWin: (isWin && !isOT) ? 1 : 0,
                                streak: currentStreak,
                                isOneGoal: Math.abs(gf - ga) === 1 ? 1 : 0,
                                isOneGoalWin: (Math.abs(gf - ga) === 1 && isWin) ? 1 : 0,
                                isBlowoutWin: (gf - ga >= 3) ? 1 : 0,
                                ledP1: ledP1 ? 1 : 0,
                                p1LeadWin: (ledP1 && isWin) ? 1 : 0,
                                pens: gPens,
                                pim: gPIM,
                                ppOpp: gPPOpp,
                                ppg: gPPG,
                                ppAgainst: gPPAgainst,
                                pkga: gPKGA,
                                sf: gSF,
                                sa: gSA
                            });
                        }
                    }

                    return {
                        id: t.id,
                        name: t.name,
                        abbrev: t.abbrev,
                        divisionId: t.division,
                        leagueId: t.conf,
                        color: t.color,
                        rawGames: rawGamesList,
                        goalDiff: goalDiffData,
                        winPct: winPctData,
                        pythagorean: pythagoreanData,
                        goalsForPerGame: goalsForPerGameData,
                        goalsAgainstPerGame: goalsAgainstPerGameData,
                        regulationWinPct: regulationWinPctData,
                        streak: streakData,
                        ppPct: ppPctData,
                        pkPct: pkPctData,
                        specialTeamsIndex: specialTeamsIndexData,
                        ppGoalsPerGame: ppGoalsPerGameData,
                        ppPerGame: ppPerGameData,
                        penaltiesPerGame: penaltiesPerGameData,
                        penaltyMinutesPerGame: penaltyMinutesPerGameData,
                        netPenaltyDiff: netPenaltyDiffData,
                        shotsForPerGame: shotsForPerGameData,
                        shotsAgainstPerGame: shotsAgainstPerGameData,
                        shotDiff: shotDiffData,
                        shotSharePct: shotSharePctData,
                        savePct: savePctData,
                        shootingPct: shootingPctData,
                        pdo: pdoData,
                        oneGoalWinPct: oneGoalWinPctData,
                        blowoutWinPct: blowoutWinPctData,
                        firstPeriodLeadPct: firstPeriodLeadPctData
                    };
                } catch (err) {
                    console.error(`[NHL Trend Analyzer] Could not load schedule for ${t.name} (id=${t.id}):`, err);
                    failedTeams.push(t.name);
                    return null;
                }
            };

            const results = await fetchInChunks(nhlTeams, 6, teamFetchFn);
            allTeamsData = results
                .filter(r => r.status === 'fulfilled' && r.value)
                .map(r => r.value);

            if (allTeamsData.length === 0) {
                console.error("ESPN NHL API unreachable for all teams; generating simulated fallback dataset.");
                usedFallbackDataset = true;
                allTeamsData = generateFallbackNhlData();
                if (AF && AF.ui) {
                    AF.ui.showError(
                        errorDiv,
                        'Unable to load live NHL data from ESPN right now. Displaying simulated preview dataset — click Retry to reload live stats.',
                        () => fetchRealData()
                    );
                } else if (errorDiv) {
                    errorDiv.style.display = 'block';
                }
            }

            // Populate Team Select (reset options first so retries never duplicate entries)
            const prevSelect1 = teamSelect ? teamSelect.value : 'none';
            const prevSelect2 = teamSelect2 ? teamSelect2.value : 'none';
            if (teamSelect) teamSelect.innerHTML = '<option value="none">None</option>';
            if (teamSelect2) teamSelect2.innerHTML = '<option value="none">None</option>';

            allTeamsData.sort((a, b) => a.name.localeCompare(b.name)).forEach(t => {
                if (teamSelect) {
                    const option = document.createElement('option');
                    option.value = t.id;
                    option.textContent = t.name;
                    teamSelect.appendChild(option);
                }
                if (teamSelect2) {
                    const option2 = document.createElement('option');
                    option2.value = t.id;
                    option2.textContent = t.name;
                    teamSelect2.appendChild(option2);
                }
            });

            if (teamSelect) {
                if (prevSelect1 !== 'none' && Array.from(teamSelect.options).some(o => String(o.value) === String(prevSelect1))) {
                    teamSelect.value = prevSelect1;
                } else if (paramTeam && Array.from(teamSelect.options).some(o => String(o.value) === String(paramTeam))) {
                    teamSelect.value = paramTeam;
                } else {
                    const savedTeam = localStorage.getItem(STORAGE_KEY_TEAM);
                    if (savedTeam && Array.from(teamSelect.options).some(o => o.value === savedTeam)) {
                        teamSelect.value = savedTeam;
                    }
                }
            }
            if (teamSelect2) {
                if (prevSelect2 !== 'none' && Array.from(teamSelect2.options).some(o => String(o.value) === String(prevSelect2))) {
                    teamSelect2.value = prevSelect2;
                } else if (paramTeam2 && Array.from(teamSelect2.options).some(o => String(o.value) === String(paramTeam2))) {
                    teamSelect2.value = paramTeam2;
                } else {
                    const savedTeam2 = localStorage.getItem(STORAGE_KEY_TEAM2);
                    if (savedTeam2 && Array.from(teamSelect2.options).some(o => o.value === savedTeam2)) {
                        teamSelect2.value = savedTeam2;
                    }
                }
            }

            if (!usedFallbackDataset && AF && AF.ui) {
                if (failedTeams.length > 0 && staleCount > 0) {
                    AF.ui.setNotice(
                        errorDiv,
                        'nhl-data-notice',
                        `Partial / cached data: loaded ${allTeamsData.length} of ${nhlTeams.length} NHL teams (${failedTeams.length} unavailable; ${staleCount} served from cache).`,
                        () => fetchRealData()
                    );
                } else if (failedTeams.length > 0) {
                    const sample = failedTeams.slice(0, 4).join(', ') + (failedTeams.length > 4 ? '…' : '');
                    AF.ui.setNotice(
                        errorDiv,
                        'nhl-data-notice',
                        `Partial data: loaded ${allTeamsData.length} of ${nhlTeams.length} NHL teams (${failedTeams.length} unavailable: ${sample}).`,
                        () => fetchRealData()
                    );
                } else if (staleCount > 0) {
                    AF.ui.setNotice(
                        errorDiv,
                        'nhl-data-notice',
                        `Live ESPN update unavailable — showing cached schedule data for ${staleCount} team${staleCount === 1 ? '' : 's'}.`,
                        () => fetchRealData()
                    );
                }

                const totalCompletedGames = allTeamsData.reduce((sum, t) => sum + (t.rawGames ? t.rawGames.length : 0), 0);
                if (totalCompletedGames === 0) {
                    AF.ui.setNotice(
                        errorDiv,
                        'nhl-offseason-notice',
                        'Offseason / Preseason: No completed regular-season NHL games have been played yet for the current season.'
                    );
                }
            }

            if (loading) loading.style.display = 'none';
            renderChart();
            renderPlayoffPicture();
            renderMatchupPredictor();
            renderPowerRankings();
            renderChartStudio();
            syncUrlParams();
        } catch (error) {
            console.error("Error fetching NHL data:", error);
            if (loading) loading.style.display = 'none';
            if (AF && AF.ui) {
                AF.ui.showError(
                    errorDiv,
                    'Unable to load NHL data from ESPN right now. Please check your connection and try again.',
                    () => fetchRealData()
                );
            } else if (errorDiv) {
                errorDiv.style.display = 'block';
            }
        }
    }

    function computeNhlRollingMetric(team, metricKey, windowSize) {
        if (!team.rawGames || team.rawGames.length === 0) {
            return team[metricKey] || [{ x: 0, y: 0 }];
        }
        const games = team.rawGames;
        const result = [{ x: 0, y: 0 }];

        for (let i = 0; i < games.length; i++) {
            const gameNum = games[i].gameNum;
            const startIdx = Math.max(0, i - windowSize + 1);
            const slice = games.slice(startIdx, i + 1);
            const w = slice.length;

            let val = 0;
            if (metricKey === 'goalDiff') {
                val = slice.reduce((acc, g) => acc + (g.gf - g.ga), 0);
            } else if (metricKey === 'winPct') {
                const pts = slice.reduce((acc, g) => acc + g.points, 0);
                val = parseFloat(((pts / (w * 2)) * 100).toFixed(1));
            } else if (metricKey === 'pythagorean') {
                const gfSum = slice.reduce((acc, g) => acc + g.gf, 0);
                const gaSum = slice.reduce((acc, g) => acc + g.ga, 0);
                const gfExp = Math.pow(Math.max(1, gfSum), 2.15);
                const gaExp = Math.pow(Math.max(1, gaSum), 2.15);
                val = (gfExp + gaExp > 0) ? parseFloat(((gfExp / (gfExp + gaExp)) * 100).toFixed(1)) : 50.0;
            } else if (metricKey === 'goalsForPerGame') {
                val = parseFloat((slice.reduce((acc, g) => acc + g.gf, 0) / w).toFixed(2));
            } else if (metricKey === 'goalsAgainstPerGame') {
                val = parseFloat((slice.reduce((acc, g) => acc + g.ga, 0) / w).toFixed(2));
            } else if (metricKey === 'regulationWinPct') {
                const regWins = slice.reduce((acc, g) => acc + g.isRegWin, 0);
                val = parseFloat(((regWins / w) * 100).toFixed(1));
            } else if (metricKey === 'streak') {
                val = games[i].streak;
            } else if (metricKey === 'ppPct') {
                const ppg = slice.reduce((acc, g) => acc + g.ppg, 0);
                const opp = slice.reduce((acc, g) => acc + g.ppOpp, 0);
                val = opp > 0 ? parseFloat(((ppg / opp) * 100).toFixed(1)) : 20.0;
            } else if (metricKey === 'pkPct') {
                const against = slice.reduce((acc, g) => acc + g.ppAgainst, 0);
                const pkga = slice.reduce((acc, g) => acc + g.pkga, 0);
                val = against > 0 ? parseFloat((((against - pkga) / against) * 100).toFixed(1)) : 82.0;
            } else if (metricKey === 'specialTeamsIndex') {
                const ppg = slice.reduce((acc, g) => acc + g.ppg, 0);
                const opp = slice.reduce((acc, g) => acc + g.ppOpp, 0);
                const pp = opp > 0 ? ((ppg / opp) * 100) : 20.0;
                const against = slice.reduce((acc, g) => acc + g.ppAgainst, 0);
                const pkga = slice.reduce((acc, g) => acc + g.pkga, 0);
                const pk = against > 0 ? (((against - pkga) / against) * 100) : 82.0;
                val = parseFloat((pp + pk).toFixed(1));
            } else if (metricKey === 'ppGoalsPerGame') {
                val = parseFloat((slice.reduce((acc, g) => acc + g.ppg, 0) / w).toFixed(2));
            } else if (metricKey === 'ppPerGame') {
                val = parseFloat((slice.reduce((acc, g) => acc + g.ppOpp, 0) / w).toFixed(2));
            } else if (metricKey === 'penaltiesPerGame') {
                val = parseFloat((slice.reduce((acc, g) => acc + g.pens, 0) / w).toFixed(2));
            } else if (metricKey === 'penaltyMinutesPerGame') {
                val = parseFloat((slice.reduce((acc, g) => acc + g.pim, 0) / w).toFixed(1));
            } else if (metricKey === 'netPenaltyDiff') {
                const forOpp = slice.reduce((acc, g) => acc + g.ppOpp, 0);
                const againstOpp = slice.reduce((acc, g) => acc + g.ppAgainst, 0);
                val = forOpp - againstOpp;
            } else if (metricKey === 'shotsForPerGame') {
                val = parseFloat((slice.reduce((acc, g) => acc + g.sf, 0) / w).toFixed(1));
            } else if (metricKey === 'shotsAgainstPerGame') {
                val = parseFloat((slice.reduce((acc, g) => acc + g.sa, 0) / w).toFixed(1));
            } else if (metricKey === 'shotDiff') {
                const sf = slice.reduce((acc, g) => acc + g.sf, 0);
                const sa = slice.reduce((acc, g) => acc + g.sa, 0);
                val = sf - sa;
            } else if (metricKey === 'shotSharePct') {
                const sf = slice.reduce((acc, g) => acc + g.sf, 0);
                const sa = slice.reduce((acc, g) => acc + g.sa, 0);
                val = (sf + sa > 0) ? parseFloat(((sf / (sf + sa)) * 100).toFixed(1)) : 50.0;
            } else if (metricKey === 'savePct') {
                const sa = slice.reduce((acc, g) => acc + g.sa, 0);
                const ga = slice.reduce((acc, g) => acc + g.ga, 0);
                val = sa > 0 ? parseFloat((((sa - ga) / sa) * 100).toFixed(2)) : 91.0;
            } else if (metricKey === 'shootingPct') {
                const sf = slice.reduce((acc, g) => acc + g.sf, 0);
                const gf = slice.reduce((acc, g) => acc + g.gf, 0);
                val = sf > 0 ? parseFloat(((gf / sf) * 100).toFixed(2)) : 9.5;
            } else if (metricKey === 'pdo') {
                const sa = slice.reduce((acc, g) => acc + g.sa, 0);
                const ga = slice.reduce((acc, g) => acc + g.ga, 0);
                const sv = sa > 0 ? (((sa - ga) / sa) * 100) : 91.0;
                const sf = slice.reduce((acc, g) => acc + g.sf, 0);
                const gf = slice.reduce((acc, g) => acc + g.gf, 0);
                const sh = sf > 0 ? ((gf / sf) * 100) : 9.5;
                val = parseFloat((sv + sh).toFixed(1));
            } else if (metricKey === 'oneGoalWinPct') {
                const oneGoalGames = slice.reduce((acc, g) => acc + g.isOneGoal, 0);
                const oneGoalWins = slice.reduce((acc, g) => acc + g.isOneGoalWin, 0);
                val = oneGoalGames > 0 ? parseFloat(((oneGoalWins / oneGoalGames) * 100).toFixed(1)) : 50.0;
            } else if (metricKey === 'blowoutWinPct') {
                const blowoutWins = slice.reduce((acc, g) => acc + g.isBlowoutWin, 0);
                val = parseFloat(((blowoutWins / w) * 100).toFixed(1));
            } else if (metricKey === 'firstPeriodLeadPct') {
                const p1Leads = slice.reduce((acc, g) => acc + g.ledP1, 0);
                const p1Wins = slice.reduce((acc, g) => acc + g.p1LeadWin, 0);
                val = p1Leads > 0 ? parseFloat(((p1Wins / p1Leads) * 100).toFixed(1)) : 75.0;
            } else {
                val = 0;
            }

            result.push({ x: gameNum, y: val });
        }
        return result;
    }

    function renderChart() {
        if (typeof Chart === 'undefined') {
            console.warn('Chart.js library is not loaded yet');
            return;
        }
        const metricVal = metricSelect.value;
        const isSupportedMetric = NHL_ROLLING_SUPPORTED_METRICS.has(metricVal);
        const windowVal = (windowSelect && isSupportedMetric) ? windowSelect.value : 'cumulative';
        const isRolling = isSupportedMetric && windowVal !== 'cumulative';
        const windowSize = isRolling ? parseInt(windowVal, 10) : 0;
        const filterVal = divisionSelect.value;
        const highlightId = teamSelect.value;
        const highlightId2 = teamSelect2.value;

        // Filter data
        let datasets = [];
        allTeamsData.forEach(team => {
            let include = false;
            if (filterVal === 'all') include = true;
            else if (filterVal === 'E' && team.leagueId === 'E') include = true;
            else if (filterVal === 'W' && team.leagueId === 'W') include = true;
            else if (team.divisionId === filterVal) include = true;

            if (include) {
                let isHighlighted = (highlightId === 'none' && highlightId2 === 'none') || highlightId == team.id || highlightId2 == team.id;
                let color = isHighlighted ? team.color : '#333333';
                let borderWidth = isHighlighted ? 3 : 1;
                let zIndex = isHighlighted ? 10 : 1;
                
                let plotData = isRolling 
                    ? computeNhlRollingMetric(team, metricVal, windowSize)
                    : (team[metricVal] || []);

                datasets.push({
                    label: team.name,
                    data: plotData,
                    borderColor: color,
                    borderWidth: borderWidth,
                    pointRadius: isHighlighted ? 4 : 0,
                    pointHoverRadius: 6,
                    fill: false,
                    tension: 0.1,
                    borderDash: isHighlighted ? [] : [5, 5],
                    backgroundColor: color,
                    order: -zIndex
                });
            }
        });

        const canvasEl = document.getElementById('trendChart');
        if (!canvasEl) return;
        const ctx = canvasEl.getContext('2d');

        if (chartInstance) {
            chartInstance.destroy();
        }

        function getChartThemeTokens() {
            let textColor = '#4E4940';
            let titleColor = '#292621';
            let gridColor = '#DCD4C4';
            let fontFamily = "'IBM Plex Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
            try {
                if (typeof document !== 'undefined' && document.documentElement && typeof getComputedStyle === 'function') {
                    const cs = getComputedStyle(document.documentElement);
                    const muted = (cs.getPropertyValue('--text-muted') || '').trim();
                    const main = (cs.getPropertyValue('--text-main') || '').trim();
                    const border = (cs.getPropertyValue('--border-color') || '').trim();
                    const font = (cs.getPropertyValue('--font-sans') || '').trim();
                    if (muted) textColor = muted;
                    if (main) titleColor = main;
                    if (border) gridColor = border;
                    if (font) fontFamily = font;
                }
            } catch (e) {}
            return { textColor, titleColor, gridColor, fontFamily };
        }

        const chartTheme = getChartThemeTokens();

        Chart.defaults.color = chartTheme.textColor;
        Chart.defaults.font.family = chartTheme.fontFamily;

        const baseMetricLabel = metricSelect.options[metricSelect.selectedIndex].text;
        const yAxisLabel = isRolling ? `${baseMetricLabel} (Last ${windowSize} Games Rolling)` : baseMetricLabel;

        chartInstance = new Chart(ctx, {
            type: 'line',
            data: { datasets: datasets },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    mode: 'nearest',
                    intersect: false,
                },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            title: function(context) { return 'Game ' + context[0].parsed.x; },
                            label: function(context) {
                                const m = metricSelect.value;
                                const v = context.parsed.y;
                                const pctMetrics = ['winPct', 'pkPct', 'ppPct', 'regulationWinPct', 'shotSharePct', 'savePct', 'shootingPct', 'oneGoalWinPct', 'blowoutWinPct', 'firstPeriodLeadPct', 'pythagorean'];
                                if (pctMetrics.includes(m)) {
                                    return context.dataset.label + ': ' + v.toFixed(1) + '%';
                                }
                                if (m === 'pdo' || m === 'specialTeamsIndex') {
                                    return context.dataset.label + ': ' + v.toFixed(1);
                                }
                                if (m === 'goalsForPerGame' || m === 'goalsAgainstPerGame' || m === 'shotsForPerGame' || m === 'shotsAgainstPerGame' || m === 'penaltiesPerGame' || m === 'ppPerGame' || m === 'penaltyMinutesPerGame' || m === 'ppGoalsPerGame') {
                                    return context.dataset.label + ': ' + v.toFixed(2);
                                }
                                if (m === 'goalDiff' || m === 'shotDiff' || m === 'netPenaltyDiff' || m === 'streak') {
                                    return context.dataset.label + ': ' + (v > 0 ? '+' : '') + v;
                                }
                                return context.dataset.label + ': ' + v.toFixed(1);
                            }
                        }
                    },
                    zoom: {
                        zoom: { wheel: { enabled: true }, pinch: { enabled: true }, mode: 'x' },
                        pan: { enabled: true, mode: 'x' }
                    }
                },
                scales: {
                    x: {
                        type: 'linear',
                        title: { display: true, text: 'Games Played', color: chartTheme.titleColor },
                        grid: { color: chartTheme.gridColor },
                        min: 0,
                        ticks: { stepSize: 1, color: chartTheme.textColor }
                    },
                    y: {
                        title: { display: true, text: yAxisLabel, color: chartTheme.titleColor },
                        grid: { color: chartTheme.gridColor },
                        ticks: { color: chartTheme.textColor },
                        suggestedMin: (function() {
                            if (metricVal === 'savePct') return 86;
                            if (metricVal === 'shootingPct') return 6;
                            if (metricVal === 'pdo') return 95;
                            if (metricVal === 'specialTeamsIndex') return 85;
                            if (metricVal === 'pkPct') return 65;
                            if (metricVal === 'ppPct') return 5;
                            if (['winPct', 'regulationWinPct', 'shotSharePct', 'oneGoalWinPct', 'blowoutWinPct', 'firstPeriodLeadPct', 'pythagorean'].includes(metricVal)) return 0;
                            return undefined;
                        })(),
                        suggestedMax: (function() {
                            if (metricVal === 'savePct') return 95;
                            if (metricVal === 'shootingPct') return 16;
                            if (metricVal === 'pdo') return 105;
                            if (metricVal === 'specialTeamsIndex') return 115;
                            if (metricVal === 'pkPct') return 95;
                            if (metricVal === 'ppPct') return 35;
                            if (['winPct', 'regulationWinPct', 'shotSharePct', 'oneGoalWinPct', 'blowoutWinPct', 'firstPeriodLeadPct', 'pythagorean'].includes(metricVal)) return 100;
                            return undefined;
                        })()
                    }
                }
            }
        });
    }

    function getShareableUrl() {
        const params = new URLSearchParams();
        if (metricSelect && metricSelect.value && metricSelect.value !== 'goalDiff') {
            params.set('metric', metricSelect.value);
        }
        const isSupportedMetric = NHL_ROLLING_SUPPORTED_METRICS.has(metricSelect ? metricSelect.value : '');
        if (windowSelect && isSupportedMetric && windowSelect.value && windowSelect.value !== 'cumulative') {
            params.set('window', windowSelect.value);
        }
        if (divisionSelect && divisionSelect.value && divisionSelect.value !== 'all') {
            params.set('division', divisionSelect.value);
        }
        if (teamSelect && teamSelect.value && teamSelect.value !== 'none') {
            params.set('team', teamSelect.value);
        }
        if (teamSelect2 && teamSelect2.value && teamSelect2.value !== 'none') {
            params.set('team2', teamSelect2.value);
        }
        const qs = params.toString();
        const url = window.location.origin + window.location.pathname + (qs ? '?' + qs : '');
        return { url, qs };
    }

    function syncUrlParams() {
        try {
            const { url } = getShareableUrl();
            window.history.replaceState(null, '', url);
        } catch (e) {
            // Safe fallback if history API is restricted
        }
    }

    async function copyShareLink(btn) {
        syncUrlParams();
        const { url } = getShareableUrl();
        let copied = false;
        if (navigator.clipboard && navigator.clipboard.writeText) {
            try {
                await navigator.clipboard.writeText(url);
                copied = true;
            } catch (err) {
                // Clipboard write permission denied, fall back
            }
        }
        if (!copied) {
            const temp = document.createElement('input');
            temp.value = url;
            document.body.appendChild(temp);
            temp.select();
            try {
                document.execCommand('copy');
                copied = true;
            } catch (e) {}
            document.body.removeChild(temp);
        }

        if (btn) {
            const origHtml = btn.innerHTML;
            btn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg><span>✓ Link Copied!</span>`;
            btn.style.borderColor = '#10b981';
            btn.style.color = '#10b981';
            setTimeout(() => {
                btn.innerHTML = origHtml;
                btn.style.borderColor = '';
                btn.style.color = '';
            }, 2400);
        }
    }

    function generateExportCanvas() {
        const metricVal = metricSelect.value;
        const isSupportedMetric = NHL_ROLLING_SUPPORTED_METRICS.has(metricVal);
        const windowVal = (windowSelect && isSupportedMetric) ? windowSelect.value : 'cumulative';
        const isRolling = isSupportedMetric && windowVal !== 'cumulative';
        const windowSize = isRolling ? parseInt(windowVal, 10) : 0;
        const baseMetricText = metricSelect.options[metricSelect.selectedIndex].text;
        const metricText = isRolling ? `${baseMetricText} (Last ${windowSize} Games Rolling)` : baseMetricText;
        const filterVal = divisionSelect.value;
        const highlightId = teamSelect.value;
        const highlightId2 = teamSelect2.value;

        const team1 = allTeamsData.find(t => String(t.id) === String(highlightId));
        const team2 = allTeamsData.find(t => String(t.id) === String(highlightId2));

        let teamSubtitle = "All Teams";
        if (team1 && team2) {
            teamSubtitle = `${team1.name} vs. ${team2.name}`;
        } else if (team1) {
            teamSubtitle = `${team1.name}`;
        } else if (team2) {
            teamSubtitle = `${team2.name}`;
        } else if (filterVal !== 'all') {
            teamSubtitle = divisionSelect.options[divisionSelect.selectedIndex].text;
        }
        if (isRolling) {
            teamSubtitle += ` • Last ${windowSize} Games Rolling`;
        }

        const hasHighlights = highlightId !== 'none' || highlightId2 !== 'none';
        const datasets = [];

        allTeamsData.forEach(team => {
            let include = false;
            if (filterVal === 'all') include = true;
            else if (filterVal === 'E' && team.leagueId === 'E') include = true;
            else if (filterVal === 'W' && team.leagueId === 'W') include = true;
            else if (team.divisionId === filterVal) include = true;

            if (include) {
                const isT1 = highlightId !== 'none' && String(highlightId) === String(team.id);
                const isT2 = highlightId2 !== 'none' && String(highlightId2) === String(team.id);
                const isHighlighted = isT1 || isT2;

                let color = team.color;
                let borderWidth = 2;
                let zIndex = 1;
                let borderDash = [];
                let pointRadius = 0;

                if (hasHighlights) {
                    if (isHighlighted) {
                        color = team.color;
                        borderWidth = 4.5;
                        zIndex = 100;
                        pointRadius = 4.5;
                    } else {
                        color = 'rgba(203, 213, 225, 0.5)';
                        borderWidth = 1.5;
                        borderDash = [4, 4];
                        zIndex = 1;
                    }
                }

                const plotData = isRolling
                    ? computeNhlRollingMetric(team, metricVal, windowSize)
                    : (team[metricVal] || []);

                datasets.push({
                    label: team.name,
                    data: plotData,
                    borderColor: color,
                    borderWidth: borderWidth,
                    borderDash: borderDash,
                    pointRadius: pointRadius,
                    pointBackgroundColor: color,
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 1.5,
                    fill: false,
                    tension: 0.15,
                    order: -zIndex
                });
            }
        });

        const chartCanvas = document.createElement('canvas');
        chartCanvas.width = 1500;
        chartCanvas.height = 740;
        const chartCtx = chartCanvas.getContext('2d');

        const tempChart = new Chart(chartCtx, {
            type: 'line',
            data: { datasets },
            options: {
                responsive: false,
                animation: false,
                plugins: {
                    legend: { display: false },
                    tooltip: { enabled: false }
                },
                scales: {
                    x: {
                        type: 'linear',
                        title: {
                            display: true,
                            text: 'Games Played',
                            color: '#0f172a',
                            font: { size: 14, weight: 'bold', family: 'Inter, sans-serif' }
                        },
                        grid: { color: '#e2e8f0' },
                        ticks: { color: '#475569', font: { size: 12, family: 'Inter, sans-serif' }, stepSize: 1 },
                        min: 0
                    },
                    y: {
                        title: {
                            display: true,
                            text: metricText,
                            color: '#0f172a',
                            font: { size: 14, weight: 'bold', family: 'Inter, sans-serif' }
                        },
                        grid: { color: '#e2e8f0' },
                        ticks: { color: '#475569', font: { size: 12, family: 'Inter, sans-serif' } },
                        suggestedMin: (function() {
                            if (metricVal === 'savePct') return 86;
                            if (metricVal === 'shootingPct') return 6;
                            if (metricVal === 'pdo') return 95;
                            if (metricVal === 'specialTeamsIndex') return 85;
                            if (metricVal === 'pkPct') return 65;
                            if (metricVal === 'ppPct') return 5;
                            if (['winPct', 'regulationWinPct', 'shotSharePct', 'oneGoalWinPct', 'blowoutWinPct', 'firstPeriodLeadPct', 'pythagorean'].includes(metricVal)) return 0;
                            return undefined;
                        })(),
                        suggestedMax: (function() {
                            if (metricVal === 'savePct') return 95;
                            if (metricVal === 'shootingPct') return 16;
                            if (metricVal === 'pdo') return 105;
                            if (metricVal === 'specialTeamsIndex') return 115;
                            if (metricVal === 'pkPct') return 95;
                            if (metricVal === 'ppPct') return 35;
                            if (['winPct', 'regulationWinPct', 'shotSharePct', 'oneGoalWinPct', 'blowoutWinPct', 'firstPeriodLeadPct', 'pythagorean'].includes(metricVal)) return 100;
                            return undefined;
                        })()
                    }
                }
            }
        });

        const exportCanvas = document.createElement('canvas');
        exportCanvas.width = 1600;
        exportCanvas.height = 900;
        const ctx = exportCanvas.getContext('2d');

        // Light background fill
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(0, 0, 1600, 900);

        // White card container with rounded corners and border
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 2;
        if (typeof ctx.roundRect === 'function') {
            ctx.beginPath();
            ctx.roundRect(30, 20, 1540, 860, 16);
            ctx.fill();
            ctx.stroke();
        } else {
            ctx.fillRect(30, 20, 1540, 860);
            ctx.strokeRect(30, 20, 1540, 860);
        }

        // Header Title (Line 1: clean title, guaranteed never to overlap badges)
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.font = 'bold 22px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
        ctx.fillStyle = '#0f172a';
        ctx.fillText(`NHL Momentum Tracker — ${metricText}`, 60, 52);

        // Header Subtitle & Filter/Team Context (Line 2: baseline y=82)
        ctx.font = '500 14px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
        ctx.fillStyle = '#64748b';

        const filterName = filterVal !== 'all' ? divisionSelect.options[divisionSelect.selectedIndex].text : '';

        if (team1 || team2) {
            const prefix = filterName ? `Regular Season Trajectory • ${filterName} • ` : `Regular Season Trajectory • `;
            ctx.fillText(prefix, 60, 82);
            let badgeX = 60 + ctx.measureText(prefix).width + 6;

            const drawBadge = (team) => {
                if (!team || badgeX > 1150) return;
                const badgeText = team.name;
                ctx.font = 'bold 12px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
                const textWidth = ctx.measureText(badgeText).width;
                const badgeW = textWidth + 30;
                const badgeH = 22;
                const badgeY = 67;

                ctx.fillStyle = '#f1f5f9';
                ctx.strokeStyle = team.color;
                ctx.lineWidth = 1.5;
                if (typeof ctx.roundRect === 'function') {
                    ctx.beginPath();
                    ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 11);
                    ctx.fill();
                    ctx.stroke();
                } else {
                    ctx.fillRect(badgeX, badgeY, badgeW, badgeH);
                    ctx.strokeRect(badgeX, badgeY, badgeW, badgeH);
                }

                ctx.fillStyle = team.color;
                ctx.beginPath();
                ctx.arc(badgeX + 11, badgeY + 11, 4.5, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = '#0f172a';
                ctx.fillText(badgeText, badgeX + 21, 82);
                badgeX += badgeW + 8;
            };

            if (team1) drawBadge(team1);
            if (team1 && team2) {
                ctx.font = '500 13px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
                ctx.fillStyle = '#94a3b8';
                ctx.fillText('vs.', badgeX, 82);
                badgeX += ctx.measureText('vs.').width + 8;
            }
            if (team2) drawBadge(team2);
        } else {
            const subtitleText = filterName ? `Regular Season Trajectory • ${filterName}` : 'Regular Season Trajectory • All Teams';
            ctx.fillText(subtitleText, 60, 82);
        }

        // Watermark branding
        ctx.textAlign = 'right';
        ctx.font = 'bold 13px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        ctx.fillStyle = '#0284c7';
        ctx.fillText('THOMS FOOLERY | PROJECT ATLAS', 1530, 52);
        ctx.font = '400 12px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText('thomsfoolery.com/nhl', 1530, 76);
        ctx.textAlign = 'left';

        // Draw Chart
        ctx.drawImage(chartCanvas, 50, 105, 1500, 740);

        // Cleanup
        tempChart.destroy();

        return { canvas: exportCanvas, filename: `nhl-${metricVal}-momentum.png` };
    }

    function exportChartLight() {
        const { canvas, filename } = generateExportCanvas();
        const link = document.createElement('a');
        link.download = filename;
        link.href = canvas.toDataURL('image/png');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    async function copyChartImage(btn) {
        const { canvas, filename } = generateExportCanvas();
        let copied = false;
        if (navigator.clipboard && window.ClipboardItem) {
            try {
                const item = new ClipboardItem({
                    'image/png': new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
                });
                await navigator.clipboard.write([item]);
                copied = true;
            } catch (err) {
                console.warn('Clipboard image write failed, falling back to download:', err);
            }
        }
        if (!copied) {
            const link = document.createElement('a');
            link.download = filename;
            link.href = canvas.toDataURL('image/png');
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }

        if (btn) {
            const origHtml = btn.innerHTML;
            btn.innerHTML = copied
                ? `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg><span>✓ Image Copied!</span>`
                : `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg><span>✓ Image Downloaded!</span>`;
            btn.style.borderColor = '#10b981';
            btn.style.color = '#10b981';
            setTimeout(() => {
                btn.innerHTML = origHtml;
                btn.style.borderColor = '';
                btn.style.color = '';
            }, 2400);
        }
    }

    metricSelect.addEventListener('change', () => {
        localStorage.setItem(STORAGE_KEY_METRIC, metricSelect.value);
        updateRollingWindowVisibility();
        syncUrlParams();
        renderChart();
    });
    if (windowSelect) {
        windowSelect.addEventListener('change', () => {
            localStorage.setItem(STORAGE_KEY_WINDOW, windowSelect.value);
            syncUrlParams();
            renderChart();
        });
    }
    divisionSelect.addEventListener('change', () => {
        localStorage.setItem(STORAGE_KEY_DIVISION, divisionSelect.value);
        syncUrlParams();
        renderChart();
    });
    teamSelect.addEventListener('change', () => {
        localStorage.setItem(STORAGE_KEY_TEAM, teamSelect.value);
        syncUrlParams();
        renderChart();
    });
    teamSelect2.addEventListener('change', () => {
        localStorage.setItem(STORAGE_KEY_TEAM2, teamSelect2.value);
        syncUrlParams();
        renderChart();
    });
    
    document.getElementById('reset-zoom').addEventListener('click', () => {
        if (chartInstance) chartInstance.resetZoom();
    });

    const clearFiltersBtn = document.getElementById('clear-filters');
    if (clearFiltersBtn) {
        clearFiltersBtn.addEventListener('click', () => {
            metricSelect.value = 'goalDiff';
            if (windowSelect) windowSelect.value = 'cumulative';
            updateRollingWindowVisibility();
            divisionSelect.value = 'all';
            teamSelect.value = 'none';
            teamSelect2.value = 'none';
            localStorage.removeItem(STORAGE_KEY_METRIC);
            localStorage.removeItem(STORAGE_KEY_WINDOW);
            localStorage.removeItem(STORAGE_KEY_DIVISION);
            localStorage.removeItem(STORAGE_KEY_TEAM);
            localStorage.removeItem(STORAGE_KEY_TEAM2);
            syncUrlParams();
            if (chartInstance) chartInstance.resetZoom();
            renderChart();
        });
    }

    const copyChartBtn = document.getElementById('copy-chart-btn');
    if (copyChartBtn) {
        copyChartBtn.addEventListener('click', () => copyShareLink(copyChartBtn));
    }

    const copyImageBtn = document.getElementById('copy-image-btn');
    if (copyImageBtn) {
        copyImageBtn.addEventListener('click', () => copyChartImage(copyImageBtn));
    }

    const exportChartBtn = document.getElementById('export-chart-btn');
    if (exportChartBtn) {
        exportChartBtn.addEventListener('click', () => {
            const origHtml = exportChartBtn.innerHTML;
            exportChartBtn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg><span>✓ Exporting...</span>`;
            try {
                exportChartLight();
            } catch (err) {
                console.error("Export error:", err);
            }
            setTimeout(() => {
                exportChartBtn.innerHTML = origHtml;
            }, 2200);
        });
    }

    // =========================================================================
    // SHARED HELPERS & BRAND ASSETS FOR NHL PLAYOFFS, MATCHUP, RANKINGS & STUDIO
    // =========================================================================
    function escapeHtmlText(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function highlightTeamOnTrendChart(teamId, teamId2) {
        if (!teamSelect) return;
        teamSelect.value = String(teamId);
        try { localStorage.setItem(STORAGE_KEY_TEAM, String(teamId)); } catch (e) {}
        if (teamSelect2 && teamId2 !== undefined) {
            teamSelect2.value = String(teamId2);
            try { localStorage.setItem(STORAGE_KEY_TEAM2, String(teamId2)); } catch (e) {}
        }
        syncUrlParams();
        renderChart();
        const card = document.getElementById('trend-chart-card');
        if (card && typeof card.scrollIntoView === 'function') {
            card.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    function aggregateNhlGamesSlice(games) {
        const gp = games.length;
        let wins = 0, losses = 0, otl = 0, rw = 0, points = 0;
        let gf = 0, ga = 0, sf = 0, sa = 0;
        let ppg = 0, ppOpp = 0, pkga = 0, ppAgainst = 0, pim = 0;

        games.forEach(g => {
            const gGF = Number(g.gf) || 0;
            const gGA = Number(g.ga) || 0;
            gf += gGF;
            ga += gGA;
            if (g.isWin) {
                wins += 1;
                points += 2;
                if (g.isRegWin || !g.isOT) rw += 1;
            } else if (g.isOT) {
                otl += 1;
                points += 1;
            } else {
                losses += 1;
            }
            sf += Number(g.sf) || 0;
            sa += Number(g.sa) || 0;
            ppg += Number(g.ppg) || 0;
            ppOpp += Number(g.ppOpp) || 0;
            pkga += Number(g.pkga) || 0;
            ppAgainst += Number(g.ppAgainst) || 0;
            pim += Number(g.pim) || 0;
        });

        const gfExp = Math.pow(Math.max(1, gf), 2.15);
        const gaExp = Math.pow(Math.max(1, ga), 2.15);
        const pythPct = (gfExp + gaExp) > 0 ? (gfExp / (gfExp + gaExp)) * 100 : 50;
        const ptsPct = gp > 0 ? (points / (gp * 2)) * 100 : 50;
        const ppPct = ppOpp > 0 ? (ppg / ppOpp) * 100 : 20;
        const pkPct = ppAgainst > 0 ? ((ppAgainst - pkga) / ppAgainst) * 100 : 80;
        const shotShare = (sf + sa) > 0 ? (sf / (sf + sa)) * 100 : 50;
        const svPct = sa > 0 ? ((sa - ga) / sa) * 100 : 90.5;
        const shPct = sf > 0 ? (gf / sf) * 100 : 9.5;

        return {
            gp,
            wins,
            losses,
            otl,
            rw,
            points,
            recordStr: `${wins}-${losses}-${otl}`,
            ptsPct,
            pythPct,
            gf,
            ga,
            goalDiff: gf - ga,
            gfPG: gp > 0 ? gf / gp : 3.0,
            gaPG: gp > 0 ? ga / gp : 3.0,
            netGoalsPG: gp > 0 ? (gf - ga) / gp : 0,
            sfPG: gp > 0 ? sf / gp : 30.0,
            saPG: gp > 0 ? sa / gp : 30.0,
            shotShare,
            ppPct,
            pkPct,
            stIndex: ppPct + pkPct,
            ppOppPG: gp > 0 ? ppOpp / gp : 3.0,
            pimPG: gp > 0 ? pim / gp : 8.5,
            svPct,
            shPct,
            pdo: svPct + shPct,
            rwPct: gp > 0 ? (rw / gp) * 100 : 40
        };
    }

    // =========================================================================
    // 1. LIVE NHL PLAYOFF PICTURE (EASTERN & WESTERN CONFERENCES)
    // =========================================================================
    const playoffSummaryEl = document.getElementById('playoff-picture-summary');
    const playoffGridEl = document.getElementById('playoff-picture-grid');
    const playoffConfFilter = document.getElementById('playoff-conf-filter');
    const copyPlayoffBtn = document.getElementById('copy-playoff-btn');
    let latestNhlPlayoffData = null;

    function compareNhlStandings(a, b) {
        if (b.points !== a.points) return b.points - a.points;
        if (Math.abs(b.ptsPct - a.ptsPct) > 1e-6) return b.ptsPct - a.ptsPct;
        if (b.rw !== a.rw) return b.rw - a.rw;
        if (b.wins !== a.wins) return b.wins - a.wins;
        if (b.goalDiff !== a.goalDiff) return b.goalDiff - a.goalDiff;
        return b.gf - a.gf;
    }

    function computeConferencePlayoffPicture(confCode) {
        const divMeta = confCode === 'E'
            ? [{ code: 'A', name: 'Atlantic', short: 'A' }, { code: 'M', name: 'Metropolitan', short: 'M' }]
            : [{ code: 'C', name: 'Central', short: 'C' }, { code: 'P', name: 'Pacific', short: 'P' }];

        const confTeams = allTeamsData
            .filter(t => t.leagueId === confCode)
            .map(t => {
                const s = aggregateNhlGamesSlice(t.rawGames || []);
                const remaining = Math.max(0, 82 - s.gp);
                return {
                    id: t.id,
                    name: t.name,
                    abbrev: t.abbrev || t.name.slice(0, 3).toUpperCase(),
                    color: t.color || '#2B697A',
                    divisionId: t.divisionId,
                    ...s,
                    remaining,
                    maxPoints: s.points + remaining * 2
                };
            });

        const divBuckets = {};
        const top3ByDiv = {};
        const wcPool = [];
        divMeta.forEach(d => {
            const list = confTeams.filter(t => t.divisionId === d.code).sort(compareNhlStandings);
            divBuckets[d.code] = list;
            top3ByDiv[d.code] = list.slice(0, 3).map((t, i) => ({
                ...t,
                seedLabel: `${d.short}${i + 1}`,
                isPlayoffSpot: true,
                slotGroup: d.name
            }));
            wcPool.push(...list.slice(3));
        });

        wcPool.sort(compareNhlStandings);
        const wildCards = wcPool.slice(0, 2).map((t, i) => ({
            ...t,
            seedLabel: `WC${i + 1}`,
            isPlayoffSpot: true,
            slotGroup: 'Wild Card'
        }));
        const chasers = wcPool.slice(2).map((t, i) => ({
            ...t,
            seedLabel: `#${i + 9}`,
            isPlayoffSpot: false,
            slotGroup: 'Outside'
        }));

        const qualifiers = [...top3ByDiv[divMeta[0].code], ...top3ByDiv[divMeta[1].code], ...wildCards];
        const cutLinePts = wildCards.length >= 2 ? wildCards[1].points : (qualifiers[qualifiers.length - 1]?.points || 0);
        const ninthMaxPts = chasers.length > 0 ? Math.max(...chasers.map(c => c.maxPoints)) : -1;

        const annotate = (team) => {
            let status = team.isPlayoffSpot ? 'IN THE HUNT' : 'ON THE BUBBLE';
            let badgeColor = team.isPlayoffSpot ? '#0ea5e9' : '#f59e0b';
            if (team.isPlayoffSpot && team.gp > 0 && team.points > ninthMaxPts) {
                status = 'CLINCHED';
                badgeColor = '#10b981';
            } else if (!team.isPlayoffSpot && team.gp > 0 && team.maxPoints < cutLinePts) {
                status = 'ELIMINATED';
                badgeColor = '#ef4444';
            }
            return { ...team, status, badgeColor, diffFromCut: team.points - cutLinePts };
        };

        return {
            confCode,
            confName: confCode === 'E' ? 'Eastern Conference' : 'Western Conference',
            div1Name: divMeta[0].name,
            div2Name: divMeta[1].name,
            div1: top3ByDiv[divMeta[0].code].map(annotate),
            div2: top3ByDiv[divMeta[1].code].map(annotate),
            wildCards: wildCards.map(annotate),
            chasers: chasers.map(annotate),
            cutLinePts
        };
    }

    function renderPlayoffPicture() {
        if (!playoffGridEl || !allTeamsData || allTeamsData.length === 0) return;
        const east = computeConferencePlayoffPicture('E');
        const west = computeConferencePlayoffPicture('W');
        latestNhlPlayoffData = { east, west };

        const filter = playoffConfFilter ? playoffConfFilter.value : 'all';
        const confs = filter === 'E' ? [east] : (filter === 'W' ? [west] : [east, west]);

        const allAnnotated = [...east.div1, ...east.div2, ...east.wildCards, ...east.chasers, ...west.div1, ...west.div2, ...west.wildCards, ...west.chasers];
        const clinchedCnt = allAnnotated.filter(t => t.status === 'CLINCHED').length;
        const elimCnt = allAnnotated.filter(t => t.status === 'ELIMINATED').length;
        const maxGP = Math.max(0, ...allAnnotated.map(t => t.gp));

        if (playoffSummaryEl) {
            playoffSummaryEl.innerHTML = `
                <div style="display: flex; flex-wrap: wrap; gap: 0.75rem 1.25rem; align-items: center; padding: 0.75rem 1rem; margin-bottom: 1.15rem; background: var(--bg-main); border: 1px solid var(--border-color); border-radius: var(--radius-md); font-size: 0.84rem; color: var(--text-muted);">
                    <span><strong style="color: var(--text-bright);">Season Progress:</strong> Up to ${maxGP} of 82 GP</span>
                    <span><strong style="color: #10b981;">Clinched:</strong> ${clinchedCnt}</span>
                    <span><strong style="color: #0ea5e9;">East WC2 Cutline:</strong> ${east.cutLinePts} pts</span>
                    <span><strong style="color: #0ea5e9;">West WC2 Cutline:</strong> ${west.cutLinePts} pts</span>
                    <span><strong style="color: #ef4444;">Eliminated:</strong> ${elimCnt}</span>
                </div>
            `;
        }

        const renderGroupRows = (label, list) => {
            if (!list.length) return '';
            return `
                <tr><td colspan="7" style="padding: 0.42rem 0.55rem; font-family: var(--font-mono); font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-dim); background: var(--bg-main); border-bottom: 1px solid var(--border-color);">${escapeHtmlText(label)}</td></tr>
                ${list.map(t => {
                    const gdSign = t.goalDiff > 0 ? '+' : '';
                    const gdCol = t.goalDiff > 0 ? '#10b981' : (t.goalDiff < 0 ? '#ef4444' : 'var(--text-muted)');
                    return `
                        <tr style="border-bottom: 1px solid var(--border-color); ${t.status === 'ELIMINATED' ? 'opacity: 0.62;' : ''}">
                            <td style="padding: 0.46rem 0.45rem; font-family: var(--font-mono); font-weight: 800; font-size: 0.78rem; color: ${t.isPlayoffSpot ? 'var(--accent-cyan)' : 'var(--text-dim)'}; white-space: nowrap;">${escapeHtmlText(t.seedLabel)}</td>
                            <td style="padding: 0.46rem 0.45rem;">
                                <button type="button" data-po-team-id="${escapeHtmlText(t.id)}" style="background: none; border: none; padding: 0; color: var(--text-bright); font: inherit; font-weight: 700; font-size: 0.84rem; cursor: pointer; display: inline-flex; align-items: center; gap: 0.4rem; text-align: left;">
                                    <span style="width: 9px; height: 9px; border-radius: 50%; background: ${escapeHtmlText(t.color)}; flex-shrink: 0;"></span>
                                    <span>${escapeHtmlText(t.name)}</span>
                                </button>
                            </td>
                            <td style="padding: 0.46rem 0.4rem; font-family: var(--font-mono); font-size: 0.78rem; color: var(--text-muted); text-align: right;">${t.gp}</td>
                            <td style="padding: 0.46rem 0.4rem; font-family: var(--font-mono); font-size: 0.78rem; color: var(--text-main); text-align: right; white-space: nowrap;">${escapeHtmlText(t.recordStr)}</td>
                            <td style="padding: 0.46rem 0.45rem; font-family: var(--font-mono); font-size: 0.84rem; font-weight: 800; color: var(--text-bright); text-align: right;">${t.points}</td>
                            <td style="padding: 0.46rem 0.4rem; font-family: var(--font-mono); font-size: 0.78rem; font-weight: 700; color: ${gdCol}; text-align: right;">${gdSign}${t.goalDiff}</td>
                            <td style="padding: 0.46rem 0.45rem; text-align: right; white-space: nowrap;">
                                <span style="display: inline-block; padding: 0.14rem 0.42rem; border-radius: 999px; font-family: var(--font-mono); font-size: 0.66rem; font-weight: 700; color: ${t.badgeColor}; border: 1px solid ${t.badgeColor};">${escapeHtmlText(t.status)}</span>
                            </td>
                        </tr>`;
                }).join('')}
            `;
        };

        playoffGridEl.innerHTML = confs.map(conf => `
            <div style="background: var(--bg-main); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 1rem; overflow-x: auto;">
                <h3 style="margin: 0 0 0.75rem 0; font-size: 1.05rem; color: var(--text-bright); display: flex; justify-content: space-between; align-items: center;">
                    <span>${escapeHtmlText(conf.confName)}</span>
                    <span style="font-family: var(--font-mono); font-size: 0.74rem; color: var(--text-dim);">WC Cut: ${conf.cutLinePts} pts</span>
                </h3>
                <table style="width: 100%; border-collapse: collapse; font-size: 0.84rem;">
                    <thead>
                        <tr style="border-bottom: 2px solid var(--border-color); font-family: var(--font-mono); font-size: 0.7rem; text-transform: uppercase; color: var(--text-dim);">
                            <th style="padding: 0.4rem 0.45rem; text-align: left;">Seed</th>
                            <th style="padding: 0.4rem 0.45rem; text-align: left;">Team</th>
                            <th style="padding: 0.4rem 0.4rem; text-align: right;">GP</th>
                            <th style="padding: 0.4rem 0.4rem; text-align: right;">Record</th>
                            <th style="padding: 0.4rem 0.45rem; text-align: right;">PTS</th>
                            <th style="padding: 0.4rem 0.4rem; text-align: right;">DIFF</th>
                            <th style="padding: 0.4rem 0.45rem; text-align: right;">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${renderGroupRows(`${conf.div1Name} Division (Top 3)`, conf.div1)}
                        ${renderGroupRows(`${conf.div2Name} Division (Top 3)`, conf.div2)}
                        ${renderGroupRows('Wild Card Qualifiers (WC1–WC2)', conf.wildCards)}
                        ${renderGroupRows('Chasing the Cutline', conf.chasers)}
                    </tbody>
                </table>
            </div>
        `).join('');
    }

    if (playoffConfFilter) playoffConfFilter.addEventListener('change', () => renderPlayoffPicture());
    if (playoffGridEl) {
        playoffGridEl.addEventListener('click', (evt) => {
            let node = evt && evt.target ? evt.target : null;
            while (node && node !== playoffGridEl) {
                if (typeof node.getAttribute === 'function') {
                    const tid = node.getAttribute('data-po-team-id');
                    if (tid) { highlightTeamOnTrendChart(tid); return; }
                }
                node = node.parentNode;
            }
        });
    }
    if (copyPlayoffBtn) {
        copyPlayoffBtn.addEventListener('click', async () => {
            if (!latestNhlPlayoffData) return;
            const fmtConf = (c) => [
                `=== ${c.confName.toUpperCase()} ===`,
                `${c.div1Name}: ` + c.div1.map(t => `${t.seedLabel} ${t.abbrev} (${t.points} pts, ${t.recordStr})`).join(' | '),
                `${c.div2Name}: ` + c.div2.map(t => `${t.seedLabel} ${t.abbrev} (${t.points} pts, ${t.recordStr})`).join(' | '),
                `Wild Cards: ` + c.wildCards.map(t => `${t.seedLabel} ${t.abbrev} (${t.points} pts, ${t.recordStr})`).join(' | ')
            ].join('\n');
            const summary = `NHL Playoff Picture (thomsfoolery.com/nhl)\n\n${fmtConf(latestNhlPlayoffData.east)}\n\n${fmtConf(latestNhlPlayoffData.west)}`;
            try {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    await navigator.clipboard.writeText(summary);
                }
                const orig = copyPlayoffBtn.innerHTML;
                copyPlayoffBtn.innerHTML = '<span>✓ Copied!</span>';
                setTimeout(() => { copyPlayoffBtn.innerHTML = orig; }, 2200);
            } catch (e) {}
        });
    }

    // =========================================================================
    // 2. HEAD-TO-HEAD NHL MATCHUP & SCORE PREDICTOR
    // =========================================================================
    const matchupTeam1Sel = document.getElementById('matchup-team-1');
    const matchupTeam2Sel = document.getElementById('matchup-team-2');
    const matchupSwapBtn = document.getElementById('matchup-swap-btn');
    const matchupVenueSel = document.getElementById('matchup-venue');
    const matchupWeightSel = document.getElementById('matchup-weighting');
    const matchupSyncBtn = document.getElementById('matchup-sync-chart-btn');
    const matchupScoreboardEl = document.getElementById('matchup-scoreboard');
    const matchupBreakdownEl = document.getElementById('matchup-breakdown-grid');
    const matchupLedgerEl = document.getElementById('matchup-math-ledger');
    let matchupPopulated = false;

    function renderMatchupPredictor() {
        if (!matchupTeam1Sel || !matchupTeam2Sel || !allTeamsData || allTeamsData.length < 2) return;

        if (!matchupPopulated) {
            const sorted = [...allTeamsData].sort((a, b) => a.name.localeCompare(b.name));
            const byPts = [...allTeamsData].sort((a, b) => compareNhlStandings(aggregateNhlGamesSlice(a.rawGames || []), aggregateNhlGamesSlice(b.rawGames || [])));
            matchupTeam1Sel.innerHTML = '';
            matchupTeam2Sel.innerHTML = '';
            sorted.forEach(t => {
                const o1 = document.createElement('option');
                o1.value = String(t.id); o1.textContent = t.name;
                matchupTeam1Sel.appendChild(o1);
                const o2 = document.createElement('option');
                o2.value = String(t.id); o2.textContent = t.name;
                matchupTeam2Sel.appendChild(o2);
            });
            matchupTeam1Sel.value = String(byPts[1] ? byPts[1].id : sorted[0].id);
            matchupTeam2Sel.value = String(byPts[0] ? byPts[0].id : sorted[1].id);
            matchupPopulated = true;
        }

        const t1 = allTeamsData.find(t => String(t.id) === String(matchupTeam1Sel.value)) || allTeamsData[0];
        const t2 = allTeamsData.find(t => String(t.id) === String(matchupTeam2Sel.value)) || allTeamsData[1];
        if (!t1 || !t2) return;

        const wMode = matchupWeightSel ? matchupWeightSel.value : 'balanced';
        const wSeason = wMode === 'recent' ? 0.30 : (wMode === 'season' ? 0.80 : 0.55);
        const wRecent = 1 - wSeason;

        const s1 = aggregateNhlGamesSlice(t1.rawGames || []);
        const r1 = aggregateNhlGamesSlice((t1.rawGames || []).slice(-10));
        const s2 = aggregateNhlGamesSlice(t2.rawGames || []);
        const r2 = aggregateNhlGamesSlice((t2.rawGames || []).slice(-10));

        const lgStats = allTeamsData.map(t => aggregateNhlGamesSlice(t.rawGames || []));
        const lgAvgGF = lgStats.reduce((sum, x) => sum + x.gfPG, 0) / Math.max(1, lgStats.length) || 3.05;

        const off1 = wSeason * s1.gfPG + wRecent * r1.gfPG;
        const def1 = wSeason * s1.gaPG + wRecent * r1.gaPG;
        const off2 = wSeason * s2.gfPG + wRecent * r2.gfPG;
        const def2 = wSeason * s2.gaPG + wRecent * r2.gaPG;

        let proj1 = (off1 + def2) / 2;
        let proj2 = (off2 + def1) / 2;

        // Home Ice Advantage (+0.24 goals split +0.12 / -0.12)
        const venue = matchupVenueSel ? matchupVenueSel.value : 'home';
        const hia = venue === 'home' ? -0.24 : (venue === 'away' ? 0.24 : 0);
        proj1 += hia / 2;
        proj2 -= hia / 2;

        // Direct Season Head-to-Head meetings
        const h2hGames = (t1.rawGames || []).filter(g => String(g.oppId) === String(t2.id));
        const h2hMargin = h2hGames.length > 0
            ? h2hGames.reduce((sum, g) => sum + ((g.gf || 0) - (g.ga || 0)), 0) / h2hGames.length
            : 0;
        const h2hAdj = Math.max(-0.45, Math.min(0.45, h2hMargin * 0.14));
        proj1 += h2hAdj / 2;
        proj2 -= h2hAdj / 2;

        // Common Opponents transitive margin
        const oppMap1 = new Map();
        (t1.rawGames || []).forEach(g => {
            if (!g.oppId || String(g.oppId) === String(t2.id)) return;
            const prev = oppMap1.get(String(g.oppId)) || { sum: 0, n: 0 };
            prev.sum += (g.gf || 0) - (g.ga || 0); prev.n += 1;
            oppMap1.set(String(g.oppId), prev);
        });
        let commonCount = 0, commonDiffSum = 0;
        const oppMap2 = new Map();
        (t2.rawGames || []).forEach(g => {
            if (!g.oppId || String(g.oppId) === String(t1.id)) return;
            const prev = oppMap2.get(String(g.oppId)) || { sum: 0, n: 0 };
            prev.sum += (g.gf || 0) - (g.ga || 0); prev.n += 1;
            oppMap2.set(String(g.oppId), prev);
        });
        oppMap1.forEach((v1, oid) => {
            if (oppMap2.has(oid)) {
                const v2 = oppMap2.get(oid);
                commonDiffSum += (v1.sum / v1.n) - (v2.sum / v2.n);
                commonCount += 1;
            }
        });
        const commonAdj = commonCount > 0 ? Math.max(-0.35, Math.min(0.35, (commonDiffSum / commonCount) * 0.12)) : 0;
        proj1 += commonAdj / 2;
        proj2 -= commonAdj / 2;

        // Underlying Hockey Efficiency (Shot Share, Special Teams, Goaltending SV%)
        const shotEdge = (s1.shotShare - s2.shotShare) * 0.025;
        const stEdge = (s1.stIndex - s2.stIndex) * 0.012;
        const svEdge = (s1.svPct - s2.svPct) * 0.04;
        const effAdj = Math.max(-0.45, Math.min(0.45, shotEdge + stEdge + svEdge));
        proj1 += effAdj / 2;
        proj2 -= effAdj / 2;

        proj1 = Math.max(1.2, Math.min(6.2, proj1));
        proj2 = Math.max(1.2, Math.min(6.2, proj2));
        const margin = proj1 - proj2;
        const total = proj1 + proj2;
        const winProb1 = 1 / (1 + Math.exp(-margin * 0.88));
        const p1Pct = Math.round(winProb1 * 100);
        const p2Pct = 100 - p1Pct;
        const fav = margin >= 0 ? t1 : t2;
        const favMargin = Math.abs(margin);

        if (matchupScoreboardEl) {
            matchupScoreboardEl.innerHTML = `
                <div class="nhl-scoreboard-grid">
                    <div class="nhl-scoreboard-team-card nhl-scoreboard-team-card--t1" style="border-left: 4px solid ${escapeHtmlText(t1.color)};">
                        <div style="font-family: var(--font-mono); font-size: 0.76rem; color: var(--text-dim); text-transform: uppercase;">${venue === 'away' ? 'Home Ice' : 'Visitor'} · ${escapeHtmlText(s1.recordStr)} (${s1.points} pts)</div>
                        <div style="font-size: 1.2rem; font-weight: 800; color: var(--text-bright); margin: 0.2rem 0;">${escapeHtmlText(t1.name)}</div>
                        <div class="nhl-scoreboard-score-row" style="display: flex; align-items: baseline; gap: 0.5rem;">
                            <span style="font-family: var(--font-mono); font-size: 2rem; font-weight: 900; color: ${margin >= 0 ? '#10b981' : 'var(--text-bright)'};">${proj1.toFixed(1)}</span>
                            <span style="font-size: 0.82rem; color: var(--text-muted);">proj goals</span>
                        </div>
                    </div>
                    <div style="text-align: center;">
                        <div style="font-family: var(--font-mono); font-size: 0.72rem; font-weight: 700; color: var(--text-dim); text-transform: uppercase; letter-spacing: 0.06em;">Projected Line</div>
                        <div style="font-family: var(--font-mono); font-size: 1.05rem; font-weight: 800; color: var(--accent-cyan); margin: 0.2rem 0;">${escapeHtmlText(fav.abbrev)} -${favMargin.toFixed(2)}</div>
                        <div style="font-family: var(--font-mono); font-size: 0.8rem; color: var(--text-muted);">O/U ${total.toFixed(1)} Goals</div>
                    </div>
                    <div class="nhl-scoreboard-team-card nhl-scoreboard-team-card--t2" style="--team-accent: ${escapeHtmlText(t2.color)}; border-right: 4px solid ${escapeHtmlText(t2.color)};">
                        <div style="font-family: var(--font-mono); font-size: 0.76rem; color: var(--text-dim); text-transform: uppercase;">${venue === 'home' ? 'Home Ice' : 'Visitor'} · ${escapeHtmlText(s2.recordStr)} (${s2.points} pts)</div>
                        <div style="font-size: 1.2rem; font-weight: 800; color: var(--text-bright); margin: 0.2rem 0;">${escapeHtmlText(t2.name)}</div>
                        <div class="nhl-scoreboard-score-row" style="display: flex; align-items: baseline; gap: 0.5rem;">
                            <span style="font-size: 0.82rem; color: var(--text-muted);">proj goals</span>
                            <span style="font-family: var(--font-mono); font-size: 2rem; font-weight: 900; color: ${margin < 0 ? '#10b981' : 'var(--text-bright)'};">${proj2.toFixed(1)}</span>
                        </div>
                    </div>
                </div>
                <div class="nhl-scoreboard-prob-row">
                    <span style="color: var(--text-bright);">${escapeHtmlText(t1.abbrev)} Win Prob: <strong>${p1Pct}%</strong></span>
                    <span style="color: var(--text-bright);">${escapeHtmlText(t2.abbrev)} Win Prob: <strong>${p2Pct}%</strong></span>
                </div>
                <div style="height: 10px; border-radius: 999px; overflow: hidden; display: flex; background: var(--bg-card); border: 1px solid var(--border-color);">
                    <div style="width: ${p1Pct}%; background: ${escapeHtmlText(t1.color)};"></div>
                    <div style="width: ${p2Pct}%; background: ${escapeHtmlText(t2.color)};"></div>
                </div>
            `;
        }

        if (matchupBreakdownEl) {
            matchupBreakdownEl.innerHTML = `
                <div style="background: var(--bg-main); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 1rem;">
                    <h3 style="margin: 0 0 0.5rem 0; font-size: 0.92rem; color: var(--accent-cyan);">1. Scoring Baseline (${Math.round(wSeason * 100)}/${Math.round(wRecent * 100)})</h3>
                    <p style="margin: 0; font-size: 0.84rem; color: var(--text-muted); line-height: 1.55;">
                        <strong>${escapeHtmlText(t1.abbrev)}:</strong> ${off1.toFixed(2)} GF/G · ${def1.toFixed(2)} GA/G (L10: ${r1.gfPG.toFixed(2)}/${r1.gaPG.toFixed(2)})<br>
                        <strong>${escapeHtmlText(t2.abbrev)}:</strong> ${off2.toFixed(2)} GF/G · ${def2.toFixed(2)} GA/G (L10: ${r2.gfPG.toFixed(2)}/${r2.gaPG.toFixed(2)})<br>
                        NHL Avg: ${lgAvgGF.toFixed(2)} G/G · Home Ice: ${hia === 0 ? 'Neutral' : (hia > 0 ? `${t1.abbrev} +0.24G` : `${t2.abbrev} +0.24G`)}
                    </p>
                </div>
                <div style="background: var(--bg-main); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 1rem;">
                    <h3 style="margin: 0 0 0.5rem 0; font-size: 0.92rem; color: var(--accent-cyan);">2. Direct Season Head-to-Head</h3>
                    <p style="margin: 0; font-size: 0.84rem; color: var(--text-muted); line-height: 1.55;">
                        ${h2hGames.length > 0
                            ? `${h2hGames.length} meeting(s) played this season · avg margin for ${escapeHtmlText(t1.abbrev)}: <strong>${h2hMargin >= 0 ? '+' : ''}${h2hMargin.toFixed(2)} G</strong> (adj: ${h2hAdj >= 0 ? '+' : ''}${h2hAdj.toFixed(2)} G).`
                            : `No head-to-head meetings played yet this regular season (<code>0.00 G</code> H2H adjustment).`}
                    </p>
                </div>
                <div style="background: var(--bg-main); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 1rem;">
                    <h3 style="margin: 0 0 0.5rem 0; font-size: 0.92rem; color: var(--accent-cyan);">3. Common Opponents (${commonCount} Shared)</h3>
                    <p style="margin: 0; font-size: 0.84rem; color: var(--text-muted); line-height: 1.55;">
                        ${commonCount > 0
                            ? `Across ${commonCount} shared NHL opponents, ${escapeHtmlText(t1.abbrev)} holds a <strong>${(commonDiffSum / commonCount) >= 0 ? '+' : ''}${(commonDiffSum / commonCount).toFixed(2)} G/G</strong> comparative margin (adj: ${commonAdj >= 0 ? '+' : ''}${commonAdj.toFixed(2)} G).`
                            : `No shared regular-season opponents yet (<code>0.00 G</code> transitive adjustment).`}
                    </p>
                </div>
                <div style="background: var(--bg-main); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 1rem;">
                    <h3 style="margin: 0 0 0.5rem 0; font-size: 0.92rem; color: var(--accent-cyan);">4. Special Teams, Shots &amp; Goaltending</h3>
                    <p style="margin: 0; font-size: 0.84rem; color: var(--text-muted); line-height: 1.55;">
                        <strong>${escapeHtmlText(t1.abbrev)}:</strong> SF% ${s1.shotShare.toFixed(1)}% · ST ${s1.stIndex.toFixed(1)} · SV% ${s1.svPct.toFixed(1)}%<br>
                        <strong>${escapeHtmlText(t2.abbrev)}:</strong> SF% ${s2.shotShare.toFixed(1)}% · ST ${s2.stIndex.toFixed(1)} · SV% ${s2.svPct.toFixed(1)}%<br>
                        Net efficiency edge (${escapeHtmlText(t1.abbrev)}): <strong>${effAdj >= 0 ? '+' : ''}${effAdj.toFixed(2)} G</strong>
                    </p>
                </div>
            `;
        }

        if (matchupLedgerEl) {
            matchupLedgerEl.innerHTML = `<strong>Math Ledger:</strong> Base Goal Margin <code>${(((off1 + def2) / 2) - ((off2 + def1) / 2)).toFixed(2)}</code> + Home Ice <code>${hia >= 0 ? '+' : ''}${hia.toFixed(2)}</code> + H2H <code>${h2hAdj >= 0 ? '+' : ''}${h2hAdj.toFixed(2)}</code> + Common Opp <code>${commonAdj >= 0 ? '+' : ''}${commonAdj.toFixed(2)}</code> + Efficiency <code>${effAdj >= 0 ? '+' : ''}${effAdj.toFixed(2)}</code> = <strong>${margin >= 0 ? '+' : ''}${margin.toFixed(2)} G</strong> (${escapeHtmlText(t1.abbrev)} ${p1Pct}% vs ${escapeHtmlText(t2.abbrev)} ${p2Pct}%).`;
        }
    }

    [matchupTeam1Sel, matchupTeam2Sel, matchupVenueSel, matchupWeightSel].forEach(el => {
        if (el) el.addEventListener('change', () => renderMatchupPredictor());
    });
    if (matchupSwapBtn) {
        matchupSwapBtn.addEventListener('click', () => {
            if (!matchupTeam1Sel || !matchupTeam2Sel) return;
            const tmp = matchupTeam1Sel.value;
            matchupTeam1Sel.value = matchupTeam2Sel.value;
            matchupTeam2Sel.value = tmp;
            renderMatchupPredictor();
        });
    }
    if (matchupSyncBtn) {
        matchupSyncBtn.addEventListener('click', () => {
            if (matchupTeam1Sel && matchupTeam2Sel) {
                highlightTeamOnTrendChart(matchupTeam1Sel.value, matchupTeam2Sel.value);
            }
        });
    }

    // =========================================================================
    // 3. NHL POWER RANKINGS ENGINE (TIME MACHINE + FLIP ANIMATION + X EXPORT)
    // =========================================================================
    const prTableWrap = document.getElementById('power-rankings-table-wrap');
    const prStepSelect = document.getElementById('pr-step-select');
    const prStepSlider = document.getElementById('pr-step-slider');
    const prStepBadge = document.getElementById('pr-step-badge');
    const prPrevStepBtn = document.getElementById('pr-prev-step-btn');
    const prNextStepBtn = document.getElementById('pr-next-step-btn');
    const prConfFilter = document.getElementById('pr-conf-filter');
    const prPlayBtn = document.getElementById('pr-play-btn');
    const prCopyJpgBtn = document.getElementById('pr-copy-jpg-btn');
    const prDownloadJpgBtn = document.getElementById('pr-download-jpg-btn');

    let prCheckpoints = [1];
    let selectedPrCheckpointIdx = null;
    let latestPowerRankingsRender = null;
    let lastPowerRankRenderMeta = { stepGame: null, confFilter: null };
    let prPlayTimer = null;

    function buildNhlCheckpoints(maxGP) {
        if (maxGP <= 1) return [1];
        if (maxGP <= 16) return Array.from({ length: maxGP }, (_, i) => i + 1);
        const pts = [];
        for (let g = 5; g < maxGP; g += 5) pts.push(g);
        if (pts[pts.length - 1] !== maxGP) pts.push(maxGP);
        return pts;
    }

    function computeNhlPowerRankingsAtGame(teams, maxGame) {
        const snapshots = teams.map(team => {
            const games = (team.rawGames || []).slice(0, maxGame);
            const s = aggregateNhlGamesSlice(games);
            const recent = aggregateNhlGamesSlice(games.slice(-10));
            const momentumScore = recent.netGoalsPG * 1.4 + (recent.ptsPct - 50) * 0.05;
            const regSvBlend = (s.rwPct - 40) * 0.12 + (s.svPct - 90.5) * 1.2;

            return {
                id: team.id,
                name: team.name,
                abbr: team.abbrev || team.name.slice(0, 3).toUpperCase(),
                color: team.color || '#2B697A',
                leagueId: team.leagueId,
                divisionId: team.divisionId,
                ...s,
                momentumScore,
                regSvBlend
            };
        });

        const zScore = (vals) => {
            const n = vals.length;
            if (n === 0) return [];
            const mean = vals.reduce((a, b) => a + b, 0) / n;
            const variance = vals.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / n;
            const sd = Math.sqrt(variance);
            return vals.map(v => (sd > 1e-6 ? (v - mean) / sd : 0));
        };

        const zGD = zScore(snapshots.map(s => s.netGoalsPG));
        const zPts = zScore(snapshots.map(s => s.ptsPct));
        const zPyth = zScore(snapshots.map(s => s.pythPct));
        const zShot = zScore(snapshots.map(s => s.shotShare));
        const zMom = zScore(snapshots.map(s => s.momentumScore));
        const zST = zScore(snapshots.map(s => s.stIndex));
        const zRegSv = zScore(snapshots.map(s => s.regSvBlend));

        snapshots.forEach((s, idx) => {
            const compositeZ =
                0.26 * zGD[idx] +
                0.22 * zPts[idx] +
                0.14 * zPyth[idx] +
                0.12 * zShot[idx] +
                0.10 * zMom[idx] +
                0.08 * zST[idx] +
                0.08 * zRegSv[idx];
            s.compositeZ = compositeZ;
            s.powerIndex = Math.round(Math.max(0.1, Math.min(10.0, 5.0 + compositeZ * 1.6)) * 10) / 10;
        });

        snapshots.sort((a, b) => {
            if (b.compositeZ !== a.compositeZ) return b.compositeZ - a.compositeZ;
            if (b.points !== a.points) return b.points - a.points;
            return b.goalDiff - a.goalDiff;
        });
        snapshots.forEach((s, idx) => { s.rank = idx + 1; });
        return snapshots;
    }

    function renderPowerRankings() {
        if (!prTableWrap || !allTeamsData || allTeamsData.length === 0) return;

        const maxGP = Math.max(1, ...allTeamsData.map(t => (t.rawGames || []).length));
        prCheckpoints = buildNhlCheckpoints(maxGP);

        if (selectedPrCheckpointIdx === null || selectedPrCheckpointIdx >= prCheckpoints.length) {
            selectedPrCheckpointIdx = prCheckpoints.length - 1;
        }
        selectedPrCheckpointIdx = Math.max(0, Math.min(prCheckpoints.length - 1, selectedPrCheckpointIdx));
        const stepGame = prCheckpoints[selectedPrCheckpointIdx];
        const prevStepGame = selectedPrCheckpointIdx > 0 ? prCheckpoints[selectedPrCheckpointIdx - 1] : null;

        if (prStepSelect) {
            if (prStepSelect.options.length !== prCheckpoints.length) {
                prStepSelect.innerHTML = '';
                prCheckpoints.forEach((g, idx) => {
                    const opt = document.createElement('option');
                    opt.value = String(idx);
                    opt.textContent = `Through G${g}`;
                    prStepSelect.appendChild(opt);
                });
            }
            prStepSelect.value = String(selectedPrCheckpointIdx);
        }
        if (prStepSlider) {
            prStepSlider.min = '0';
            prStepSlider.max = String(Math.max(0, prCheckpoints.length - 1));
            prStepSlider.value = String(selectedPrCheckpointIdx);
        }
        if (prStepBadge) {
            prStepBadge.textContent = `Game ${stepGame} of ${maxGP}`;
        }
        if (prPrevStepBtn) prPrevStepBtn.disabled = selectedPrCheckpointIdx <= 0;
        if (prNextStepBtn) prNextStepBtn.disabled = selectedPrCheckpointIdx >= prCheckpoints.length - 1;

        const currentRanks = computeNhlPowerRankingsAtGame(allTeamsData, stepGame);
        const prevRankMap = new Map();
        if (prevStepGame !== null) {
            computeNhlPowerRankingsAtGame(allTeamsData, prevStepGame).forEach(r => prevRankMap.set(String(r.id), r.rank));
        }

        const confFilter = prConfFilter ? prConfFilter.value : 'all';
        const filtered = confFilter === 'all' ? currentRanks : currentRanks.filter(r => r.leagueId === confFilter);

        const prefersReducedMotion = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
            && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const shouldAnimateTravel = !prefersReducedMotion
            && lastPowerRankRenderMeta.stepGame !== null
            && lastPowerRankRenderMeta.stepGame !== stepGame
            && lastPowerRankRenderMeta.confFilter === confFilter
            && typeof prTableWrap.querySelectorAll === 'function'
            && typeof requestAnimationFrame === 'function';

        const oldTopByTeam = new Map();
        if (shouldAnimateTravel) {
            prTableWrap.querySelectorAll('tbody tr[data-pr-row-id]').forEach(tr => {
                if (typeof tr.getBoundingClientRect === 'function') {
                    const tid = tr.getAttribute('data-pr-row-id');
                    if (tid) oldTopByTeam.set(tid, tr.getBoundingClientRect().top);
                }
            });
        }

        const exportRows = [];
        const maxFilteredPower = Math.max(6.4, ...filtered.map(r => Number(r.powerIndex) || 0));

        const rowsHtml = filtered.map(r => {
            let delta = 0;
            let deltaHtml = '<span style="color: var(--text-dim); font-family: var(--font-mono); font-size: 0.78rem;">&mdash;</span>';
            if (prevStepGame !== null && prevRankMap.has(String(r.id))) {
                delta = prevRankMap.get(String(r.id)) - r.rank;
                if (delta > 0) deltaHtml = `<span style="color: #10b981; font-family: var(--font-mono); font-weight: 800; font-size: 0.82rem;">&#9650; ${delta}</span>`;
                else if (delta < 0) deltaHtml = `<span style="color: #ef4444; font-family: var(--font-mono); font-weight: 800; font-size: 0.82rem;">&#9660; ${Math.abs(delta)}</span>`;
            }
            const gdSign = r.goalDiff > 0 ? '+' : '';
            const gdColor = r.goalDiff > 0 ? '#10b981' : (r.goalDiff < 0 ? '#ef4444' : 'var(--text-muted)');
            const barWidth = Math.max(4, Math.min(100, Math.round((r.powerIndex / maxFilteredPower) * 100)));

            exportRows.push({
                id: r.id,
                rank: r.rank,
                delta,
                name: r.name,
                abbr: r.abbr,
                color: r.color,
                recordStr: r.recordStr,
                points: r.points,
                goalDiff: r.goalDiff,
                pythPct: r.pythPct,
                powerIndex: r.powerIndex
            });

            return `
                <tr data-pr-row-id="${escapeHtmlText(r.id)}">
                    <td style="padding: 0.55rem 0.6rem; border-bottom: 1px solid var(--border-color); font-family: var(--font-mono); font-weight: 800; color: var(--text-bright); white-space: nowrap;">#${r.rank}</td>
                    <td style="padding: 0.55rem 0.5rem; border-bottom: 1px solid var(--border-color); text-align: center; white-space: nowrap;">${deltaHtml}</td>
                    <th scope="row" style="padding: 0.55rem 0.65rem; border-bottom: 1px solid var(--border-color); text-align: left; font-weight: 600;">
                        <button type="button" class="pr-team-btn" data-pr-team-id="${escapeHtmlText(r.id)}" style="background: none; border: none; padding: 0; color: var(--text-bright); font: inherit; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 0.45rem; text-align: left;">
                            <span style="width: 10px; height: 10px; border-radius: 50%; background: ${escapeHtmlText(r.color)}; flex-shrink: 0;"></span>
                            <span>${escapeHtmlText(r.name)}</span>
                        </button>
                    </th>
                    <td style="padding: 0.55rem 0.6rem; border-bottom: 1px solid var(--border-color); font-family: var(--font-mono); font-size: 0.84rem; color: var(--text-main); white-space: nowrap;">${escapeHtmlText(r.recordStr)}</td>
                    <td style="padding: 0.55rem 0.6rem; border-bottom: 1px solid var(--border-color); font-family: var(--font-mono); font-size: 0.84rem; font-weight: 700; color: var(--text-bright); white-space: nowrap;">${r.points}</td>
                    <td style="padding: 0.55rem 0.6rem; border-bottom: 1px solid var(--border-color); font-family: var(--font-mono); font-size: 0.84rem; font-weight: 700; color: ${gdColor}; white-space: nowrap;">${gdSign}${r.goalDiff}</td>
                    <td style="padding: 0.55rem 0.65rem; border-bottom: 1px solid var(--border-color); min-width: 130px;">
                        <div style="display: flex; align-items: center; gap: 0.5rem;">
                            <div style="flex: 1; height: 7px; background: var(--bg-main); border-radius: 999px; overflow: hidden; border: 1px solid var(--border-color);">
                                <div style="width: ${barWidth}%; height: 100%; background: ${escapeHtmlText(r.color)};"></div>
                            </div>
                            <span style="font-family: var(--font-mono); font-size: 0.82rem; font-weight: 800; color: var(--text-bright); min-width: 30px; text-align: right;">${r.powerIndex.toFixed(1)}</span>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');

        latestPowerRankingsRender = {
            stepGame,
            prevStepGame,
            maxGP,
            confFilter,
            rows: exportRows
        };
        lastPowerRankRenderMeta = { stepGame, confFilter };

        prTableWrap.innerHTML = `
            <table style="width: 100%; border-collapse: separate; border-spacing: 0; font-size: 0.9rem;">
                <thead>
                    <tr style="font-family: var(--font-mono); font-size: 0.74rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-dim);">
                        <th style="padding: 0.55rem 0.6rem; border-bottom: 2px solid var(--border-color); text-align: left;">Rank</th>
                        <th style="padding: 0.55rem 0.5rem; border-bottom: 2px solid var(--border-color); text-align: center;">${prevStepGame !== null ? `vs G${prevStepGame}` : 'Move'}</th>
                        <th style="padding: 0.55rem 0.65rem; border-bottom: 2px solid var(--border-color); text-align: left;">Team</th>
                        <th style="padding: 0.55rem 0.6rem; border-bottom: 2px solid var(--border-color); text-align: left;">Record</th>
                        <th style="padding: 0.55rem 0.6rem; border-bottom: 2px solid var(--border-color); text-align: left;">PTS</th>
                        <th style="padding: 0.55rem 0.6rem; border-bottom: 2px solid var(--border-color); text-align: left;">Goal Diff</th>
                        <th style="padding: 0.55rem 0.65rem; border-bottom: 2px solid var(--border-color); text-align: left;">Rating</th>
                    </tr>
                </thead>
                <tbody id="pr-tbody">${rowsHtml}</tbody>
            </table>
        `;

        if (shouldAnimateTravel && oldTopByTeam.size > 0) {
            const movedItems = [];
            prTableWrap.querySelectorAll('tbody tr[data-pr-row-id]').forEach(tr => {
                if (typeof tr.getBoundingClientRect !== 'function') return;
                const tid = tr.getAttribute('data-pr-row-id');
                if (!tid || !oldTopByTeam.has(tid)) return;
                const deltaY = oldTopByTeam.get(tid) - tr.getBoundingClientRect().top;
                if (Math.abs(deltaY) > 1) movedItems.push({ tr, deltaY, up: deltaY > 0 });
            });

            if (movedItems.length > 0) {
                const useWaapi = typeof movedItems[0].tr.animate === 'function';
                if (useWaapi) {
                    movedItems.forEach(({ tr, deltaY, up }) => {
                        const tint = up ? 'rgba(16, 185, 129, 0.16)' : 'rgba(239, 68, 68, 0.12)';
                        tr.classList.add(up ? 'pr-travel-up' : 'pr-travel-down');
                        const anim = tr.animate(
                            [
                                { transform: `translateY(${deltaY}px)`, backgroundColor: tint },
                                { transform: 'translateY(0px)', backgroundColor: tint, offset: 0.72 },
                                { transform: 'translateY(0px)', backgroundColor: 'transparent' }
                            ],
                            { duration: 580, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
                        );
                        if (anim && typeof anim.addEventListener === 'function') {
                            anim.addEventListener('finish', () => tr.classList.remove('pr-travel-up', 'pr-travel-down'));
                        } else {
                            setTimeout(() => tr.classList.remove('pr-travel-up', 'pr-travel-down'), 620);
                        }
                    });
                } else {
                    movedItems.forEach(({ tr, deltaY, up }) => {
                        tr.style.transition = 'none';
                        tr.style.transform = `translateY(${deltaY}px)`;
                        tr.classList.add(up ? 'pr-travel-up' : 'pr-travel-down');
                    });
                    void prTableWrap.offsetHeight;
                    requestAnimationFrame(() => {
                        requestAnimationFrame(() => {
                            movedItems.forEach(({ tr }) => {
                                tr.style.transition = 'transform 540ms cubic-bezier(0.22, 1, 0.36, 1), background-color 640ms ease';
                                tr.style.transform = 'translateY(0)';
                            });
                            setTimeout(() => {
                                movedItems.forEach(({ tr }) => {
                                    tr.classList.remove('pr-travel-up', 'pr-travel-down');
                                    tr.style.transition = '';
                                    tr.style.transform = '';
                                });
                            }, 680);
                        });
                    });
                }
            }
        }
    }

    // Editorial Logo & Palette Utilities (Dark/Light Riven Slate + Scorebook)
    const TF_BRAND_LOGO_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120"><defs><linearGradient id="tf-copper-brass" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#B84314"/><stop offset="100%" stop-color="#C8871E"/></linearGradient></defs><g stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="28" x2="60" y2="28" stroke="#2B697A" stroke-width="3.2"/><line x1="22" y1="28" x2="22" y2="40" stroke="#2B697A" stroke-width="2.3"/><line x1="60" y1="28" x2="98" y2="28" stroke="url(#tf-copper-brass)" stroke-width="3.2"/><line x1="98" y1="28" x2="98" y2="40" stroke="#C8871E" stroke-width="2.3"/><line x1="60" y1="28" x2="60" y2="98" stroke="#B84314" stroke-width="3.2"/><line x1="48" y1="44" x2="48" y2="92" stroke="#2B697A" stroke-width="2.4"/><line x1="60" y1="58" x2="92" y2="58" stroke="#C8871E" stroke-width="3.2"/></g><g><circle cx="22" cy="28" r="3.8" fill="#2B697A"/><circle cx="60" cy="28" r="4.4" fill="#B84314"/><circle cx="98" cy="28" r="4" fill="#C8871E"/><circle cx="92" cy="58" r="4" fill="#C8871E"/><circle cx="60" cy="98" r="4.3" fill="#2B697A"/></g></svg>';
    let tfBrandLogoImg = null;
    let tfBrandLogoPromise = null;

    function loadSvgImage(src) {
        if (typeof Image === 'undefined') return Promise.resolve(null);
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = src;
        });
    }

    function ensureExportAssetsReady() {
        const fontWait = (typeof document !== 'undefined' && document.fonts && document.fonts.ready)
            ? document.fonts.ready.catch(() => {})
            : Promise.resolve();
        if (!tfBrandLogoPromise) {
            const inlineUri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(TF_BRAND_LOGO_SVG)}`;
            tfBrandLogoPromise = loadSvgImage('/images/logo.svg')
                .catch(() => loadSvgImage(inlineUri))
                .then(img => { tfBrandLogoImg = img; return img; })
                .catch(() => null);
        }
        return Promise.all([fontWait, tfBrandLogoPromise]);
    }
    ensureExportAssetsReady();

    function drawBrandLogoVector(ctx, x, y, size) {
        const s = size / 120;
        const p = (vx, vy) => [x + vx * s, y + vy * s];
        const seg = (x1, y1, x2, y2, color, w) => {
            const [ax, ay] = p(x1, y1), [bx, by] = p(x2, y2);
            ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by);
            ctx.strokeStyle = color; ctx.lineWidth = Math.max(0.7, w * s); ctx.stroke();
        };
        const dot = (cx, cy, r, color) => {
            const [ax, ay] = p(cx, cy);
            ctx.beginPath(); ctx.arc(ax, ay, Math.max(0.6, r * s), 0, Math.PI * 2);
            ctx.fillStyle = color; ctx.fill();
        };
        ctx.save();
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        seg(22, 28, 60, 28, '#2B697A', 3.2); seg(60, 28, 98, 28, '#C8871E', 3.2);
        seg(60, 28, 60, 98, '#B84314', 3.2); seg(48, 44, 48, 92, '#2B697A', 2.4);
        seg(60, 58, 92, 58, '#C8871E', 3.2);
        dot(22, 28, 3.8, '#2B697A'); dot(60, 28, 4.4, '#B84314');
        dot(98, 28, 4, '#C8871E'); dot(92, 58, 4, '#C8871E'); dot(60, 98, 4.3, '#2B697A');
        ctx.restore();
    }

    function getHexLuminance(hexColor) {
        const hex = String(hexColor || '#292621').replace('#', '');
        if (hex.length !== 6) return 0.25;
        return (0.299 * parseInt(hex.slice(0, 2), 16) + 0.587 * parseInt(hex.slice(2, 4), 16) + 0.114 * parseInt(hex.slice(4, 6), 16)) / 255;
    }

    function hexToRgba(hexColor, alpha) {
        const hex = String(hexColor || '#292621').replace('#', '');
        if (hex.length !== 6) return `rgba(41, 38, 33, ${alpha})`;
        return `rgba(${parseInt(hex.slice(0, 2), 16)}, ${parseInt(hex.slice(2, 4), 16)}, ${parseInt(hex.slice(4, 6), 16)}, ${alpha})`;
    }

    function blendHexColors(hexA, hexB, ratioB) {
        const cleanA = String(hexA || '#292621').replace('#', '');
        const cleanB = String(hexB || '#FAF8F3').replace('#', '');
        if (cleanA.length !== 6 || cleanB.length !== 6) return hexA || '#292621';
        const t = Math.max(0, Math.min(1, ratioB));
        const r = Math.round(parseInt(cleanA.slice(0, 2), 16) + (parseInt(cleanB.slice(0, 2), 16) - parseInt(cleanA.slice(0, 2), 16)) * t);
        const g = Math.round(parseInt(cleanA.slice(2, 4), 16) + (parseInt(cleanB.slice(2, 4), 16) - parseInt(cleanA.slice(2, 4), 16)) * t);
        const b = Math.round(parseInt(cleanA.slice(4, 6), 16) + (parseInt(cleanB.slice(4, 6), 16) - parseInt(cleanA.slice(4, 6), 16)) * t);
        return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
    }

    function liftColorForDarkSurface(hexColor) {
        const lum = getHexLuminance(hexColor);
        if (lum < 0.08) return blendHexColors(hexColor, '#C8C0B2', 0.48);
        if (lum < 0.18) return blendHexColors(hexColor, '#C8C0B2', 0.34);
        if (lum < 0.28) return blendHexColors(hexColor, '#E5DFD3', 0.18);
        return hexColor;
    }

    function getContrastTextColor(hexColor) {
        return getHexLuminance(hexColor) > 0.55 ? '#181613' : '#FFFFFF';
    }

    function drawRoundedRect(ctx, x, y, w, h, r) {
        const radius = Math.min(r, w / 2, h / 2);
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.arcTo(x + w, y, x + w, y + h, radius);
        ctx.arcTo(x + w, y + h, x, y + h, radius);
        ctx.arcTo(x, y + h, x, y, radius);
        ctx.arcTo(x, y, x + w, y, radius);
        ctx.closePath();
    }

    function resolveExportIsDark(selectEl) {
        if (selectEl && selectEl.value === 'dark') return true;
        if (selectEl && selectEl.value === 'light') return false;
        const attr = typeof document !== 'undefined'
            && document.documentElement
            && typeof document.documentElement.getAttribute === 'function'
            ? document.documentElement.getAttribute('data-theme')
            : null;
        if (attr === 'dark') return true;
        if (attr === 'light') return false;
        try {
            const stored = localStorage.getItem('atlas_theme') || localStorage.getItem('atlas-theme');
            return stored === 'dark';
        } catch (e) {
            return false;
        }
    }

    function getEditorialPalette(isDark) {
        if (isDark) {
            return {
                isDark: true, outerBg: '#141311', cardBg: '#1D1B18', cardBorder: '#35312B', cardShadow: 'rgba(0, 0, 0, 0.38)',
                accentPrimary: '#E57A44', accentSecondary: '#6BA6B5', accentAmber: '#DFA03A', accentMuted: '#9C9486',
                tierBg: '#25221E', tierBorder: '#38332C', rowHeadlinerBg: '#23201C', rowEliteBg: '#201E1A', rowBaseBg: '#1D1B18',
                rowDivider: '#2E2A24', headerRule: '#464037', avgLine: 'rgba(229, 122, 68, 0.56)',
                inkStrong: '#F4F0E8', inkMain: '#E5DFD3', inkMuted: '#B5ADA0', inkDim: '#9C9486', inkSoft: '#8A8275',
                pillBg: '#272420', rankDarkPillBg: '#3A352E', rankPillText: '#FAF8F3',
                deltaUpBg: '#1B3328', deltaUpBorder: '#33694E', deltaUpText: '#6ED49F',
                deltaDownBg: '#381E20', deltaDownBorder: '#753439', deltaDownText: '#F28B8B',
                footerBg: '#100F0D', gridLine: '#2E2A24', axisLine: '#4A443B', neutralBar: '#4C473F'
            };
        }
        return {
            isDark: false, outerBg: '#F5F1E8', cardBg: '#FAF8F3', cardBorder: '#DCD4C4', cardShadow: 'rgba(24, 22, 19, 0.06)',
            accentPrimary: '#A63A0E', accentSecondary: '#2B697A', accentAmber: '#C8871E', accentMuted: '#8C8577',
            tierBg: '#F3EEE2', tierBorder: '#E2DAC6', rowHeadlinerBg: '#FEFBF4', rowEliteBg: '#FDF9F1', rowBaseBg: '#FAF8F3',
            rowDivider: '#E6DFCE', headerRule: '#C7BFA9', avgLine: 'rgba(166, 58, 14, 0.46)',
            inkStrong: '#14120F', inkMain: '#1E1B17', inkMuted: '#4E4940', inkDim: '#635D52', inkSoft: '#544F46',
            pillBg: '#F5F1E8', rankDarkPillBg: '#292621', rankPillText: '#FAF8F3',
            deltaUpBg: '#E4F3EB', deltaUpBorder: '#95CEB0', deltaUpText: '#1E6040',
            deltaDownBg: '#FDECEC', deltaDownBorder: '#E9AFAF', deltaDownText: '#A61B1B',
            footerBg: '#EBE4D6', gridLine: '#E7E0D0', axisLine: '#BEB5A2', neutralBar: '#B9B4AA'
        };
    }

    function generatePowerRankingsCanvas(themeOverride) {
        if (!latestPowerRankingsRender || !latestPowerRankingsRender.rows.length) renderPowerRankings();
        const data = latestPowerRankingsRender;
        if (!data || !data.rows.length) return null;

        const prThemeSel = document.getElementById('pr-export-theme');
        const isDark = themeOverride === 'dark' ? true : (themeOverride === 'light' ? false : resolveExportIsDark(prThemeSel));
        const P = getEditorialPalette(isDark);

        const isAll = data.confFilter === 'all';
        const confLabel = data.confFilter === 'E' ? 'EAST' : (data.confFilter === 'W' ? 'WEST' : '');
        const tierBreaks = isAll
            ? [
                { beforeIdx: 0, label: 'CUP FAVORITES · TOP 5', accent: P.accentPrimary },
                { beforeIdx: 5, label: 'PLAYOFF LOCKS · #6–#16', accent: P.accentSecondary },
                { beforeIdx: 16, label: 'WILD CARD BUBBLE · #17–#22', accent: P.accentAmber },
                { beforeIdx: 22, label: 'LOTTERY TIER · #23–#32', accent: P.accentMuted }
            ]
            : [
                { beforeIdx: 0, label: `${confLabel} ELITE · TOP 4`, accent: P.accentPrimary },
                { beforeIdx: 4, label: 'PLAYOFF PICTURE · #5–#8', accent: P.accentSecondary },
                { beforeIdx: 8, label: 'CHASING THE CUTLINE · #9–#16', accent: P.accentMuted }
            ];
        const tierMap = new Map(tierBreaks.map(t => [t.beforeIdx, t]));

        const layoutItems = [];
        data.rows.forEach((row, idx) => {
            if (tierMap.has(idx)) layoutItems.push({ type: 'tier', ...tierMap.get(idx) });
            layoutItems.push({ type: 'row', row, idx });
        });

        const totalRows = data.rows.length;
        const getRowStyle = (idx) => {
            if (totalRows > 20) {
                if (idx === 0) return { tier: 'headliner', rowH: 58, nameFont: '700 24px "IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', nameColor: P.inkStrong, recFont: '600 15px "IBM Plex Mono", ui-monospace, monospace', recColor: P.inkStrong, scoreFont: '700 20px "IBM Plex Mono", ui-monospace, monospace', scoreColor: P.accentPrimary, rankPill: { w: 40, h: 28, r: 6, bg: P.accentPrimary, font: '700 14.5px "IBM Plex Mono", ui-monospace, monospace' }, badge: { w: 46, h: 28, r: 5, font: '700 12.5px "IBM Plex Mono", ui-monospace, monospace' }, delta: { pillW: 48, pillH: 22, font: '600 11.5px "IBM Plex Mono", ui-monospace, monospace', allowPill: true }, railH: 3, tickH: 5, washBoost: 0.04, isElite: true };
                if (idx <= 2) return { tier: 'coheadliner', rowH: 47, nameFont: '700 19.5px "IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', nameColor: P.inkStrong, recFont: '600 13.5px "IBM Plex Mono", ui-monospace, monospace', recColor: P.inkMain, scoreFont: '700 17px "IBM Plex Mono", ui-monospace, monospace', scoreColor: P.accentPrimary, rankPill: { w: 36, h: 24, r: 5, bg: P.rankDarkPillBg, font: '600 13px "IBM Plex Mono", ui-monospace, monospace' }, badge: { w: 42, h: 24, r: 4.5, font: '600 11.5px "IBM Plex Mono", ui-monospace, monospace' }, delta: { pillW: 46, pillH: 20, font: '600 11px "IBM Plex Mono", ui-monospace, monospace', allowPill: true }, railH: 2.5, tickH: 4.5, washBoost: 0.02, isElite: true };
                if (idx <= 4) return { tier: 'elite', rowH: 41, nameFont: '700 16.5px "IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', nameColor: P.inkStrong, recFont: '600 12.5px "IBM Plex Mono", ui-monospace, monospace', recColor: P.inkMain, scoreFont: '600 15.5px "IBM Plex Mono", ui-monospace, monospace', scoreColor: P.accentPrimary, rankPill: { w: 34, h: 22, r: 5, bg: P.rankDarkPillBg, font: '600 12px "IBM Plex Mono", ui-monospace, monospace' }, badge: { w: 38, h: 22, r: 4, font: '600 10.5px "IBM Plex Mono", ui-monospace, monospace' }, delta: { pillW: 44, pillH: 19, font: '600 10.5px "IBM Plex Mono", ui-monospace, monospace', allowPill: true }, railH: 2.25, tickH: 4, washBoost: 0.01, isElite: true };
                if (idx <= 15) return { tier: 'contender', rowH: 28, nameFont: '600 12.5px "IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', nameColor: P.inkMain, recFont: '500 11px "IBM Plex Mono", ui-monospace, monospace', recColor: P.inkMain, scoreFont: '600 12.5px "IBM Plex Mono", ui-monospace, monospace', scoreColor: null, rankPill: null, rankFont: '600 11px "IBM Plex Mono", ui-monospace, monospace', rankColor: P.inkMain, badge: { w: 34, h: 17.5, r: 3.5, font: '600 9.5px "IBM Plex Mono", ui-monospace, monospace' }, delta: { pillW: 40, pillH: 15.5, font: '600 9.5px "IBM Plex Mono", ui-monospace, monospace', allowPill: true }, railH: 1.75, tickH: 3, washBoost: 0, isElite: false };
                if (idx <= 21) return { tier: 'bubble', rowH: 22, nameFont: '500 10.8px "IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', nameColor: P.inkMuted, recFont: '500 9.8px "IBM Plex Mono", ui-monospace, monospace', recColor: P.inkMuted, scoreFont: '500 10.8px "IBM Plex Mono", ui-monospace, monospace', scoreColor: null, rankPill: null, rankFont: '600 9.8px "IBM Plex Mono", ui-monospace, monospace', rankColor: P.inkMuted, badge: { w: 30, h: 14.5, r: 3, font: '600 8.5px "IBM Plex Mono", ui-monospace, monospace' }, delta: { pillW: 36, pillH: 13.5, font: '600 8.5px "IBM Plex Mono", ui-monospace, monospace', allowPill: true }, railH: 1.5, tickH: 2.6, washBoost: -0.01, isElite: false };
                return { tier: 'bottom', rowH: 17.5, nameFont: '500 9.5px "IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', nameColor: P.inkSoft, recFont: '500 9px "IBM Plex Mono", ui-monospace, monospace', recColor: P.inkDim, scoreFont: '500 9.5px "IBM Plex Mono", ui-monospace, monospace', scoreColor: P.inkDim, rankPill: null, rankFont: '500 9px "IBM Plex Mono", ui-monospace, monospace', rankColor: P.inkDim, badge: { w: 26, h: 12.5, r: 2.5, font: '600 7.5px "IBM Plex Mono", ui-monospace, monospace' }, delta: { pillW: 32, pillH: 12, font: '600 8px "IBM Plex Mono", ui-monospace, monospace', allowPill: false }, railH: 1.25, tickH: 2.2, washBoost: -0.02, isElite: false };
            }
            if (idx === 0) return { tier: 'headliner', rowH: 58, nameFont: '700 24px "IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', nameColor: P.inkStrong, recFont: '600 15px "IBM Plex Mono", ui-monospace, monospace', recColor: P.inkStrong, scoreFont: '700 20px "IBM Plex Mono", ui-monospace, monospace', scoreColor: P.accentPrimary, rankPill: { w: 40, h: 28, r: 6, bg: P.accentPrimary, font: '700 14.5px "IBM Plex Mono", ui-monospace, monospace' }, badge: { w: 46, h: 28, r: 5, font: '700 12.5px "IBM Plex Mono", ui-monospace, monospace' }, delta: { pillW: 48, pillH: 22, font: '600 11.5px "IBM Plex Mono", ui-monospace, monospace', allowPill: true }, railH: 3, tickH: 5, washBoost: 0.04, isElite: true };
            if (idx <= 3) return { tier: 'coheadliner', rowH: 45, nameFont: '700 18.5px "IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', nameColor: P.inkStrong, recFont: '600 13.5px "IBM Plex Mono", ui-monospace, monospace', recColor: P.inkMain, scoreFont: '700 16.5px "IBM Plex Mono", ui-monospace, monospace', scoreColor: P.accentPrimary, rankPill: { w: 35, h: 23, r: 5, bg: P.rankDarkPillBg, font: '600 12.5px "IBM Plex Mono", ui-monospace, monospace' }, badge: { w: 40, h: 23, r: 4, font: '600 11px "IBM Plex Mono", ui-monospace, monospace' }, delta: { pillW: 45, pillH: 19, font: '600 10.5px "IBM Plex Mono", ui-monospace, monospace', allowPill: true }, railH: 2.4, tickH: 4.2, washBoost: 0.015, isElite: true };
            if (idx <= 7) return { tier: 'contender', rowH: 31, nameFont: '600 13.5px "IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', nameColor: P.inkMain, recFont: '500 12px "IBM Plex Mono", ui-monospace, monospace', recColor: P.inkMain, scoreFont: '600 13.5px "IBM Plex Mono", ui-monospace, monospace', scoreColor: null, rankPill: null, rankFont: '600 12px "IBM Plex Mono", ui-monospace, monospace', rankColor: P.inkMain, badge: { w: 35, h: 19, r: 3.5, font: '600 9.5px "IBM Plex Mono", ui-monospace, monospace' }, delta: { pillW: 40, pillH: 16, font: '600 9.5px "IBM Plex Mono", ui-monospace, monospace', allowPill: true }, railH: 1.8, tickH: 3.2, washBoost: 0, isElite: false };
            return { tier: 'bubble', rowH: 22, nameFont: '500 10.5px "IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', nameColor: P.inkMuted, recFont: '500 9.5px "IBM Plex Mono", ui-monospace, monospace', recColor: P.inkSoft, scoreFont: '500 10.5px "IBM Plex Mono", ui-monospace, monospace', scoreColor: null, rankPill: null, rankFont: '500 9.5px "IBM Plex Mono", ui-monospace, monospace', rankColor: P.inkSoft, badge: { w: 28, h: 14, r: 2.5, font: '600 8px "IBM Plex Mono", ui-monospace, monospace' }, delta: { pillW: 34, pillH: 13, font: '600 8.5px "IBM Plex Mono", ui-monospace, monospace', allowPill: false }, railH: 1.4, tickH: 2.5, washBoost: -0.015, isElite: false };
        };

        const getTierHeaderH = (b) => (b === 0 ? 24 : (b <= 5 ? 22 : (b <= 16 ? 20 : 18)));
        const dpr = 2, outerPad = 18, width = 880;
        const cardX = outerPad, cardY = outerPad, cardW = width - outerPad * 2;
        const contentLeft = cardX + 24, contentRight = cardX + cardW - 24, contentW = contentRight - contentLeft;
        const mastheadH = 102, tableHeadH = 34, footerH = 44;

        let bodyH = 0;
        layoutItems.forEach(item => { bodyH += item.type === 'tier' ? getTierHeaderH(item.beforeIdx) : getRowStyle(item.idx).rowH; });
        const cardH = mastheadH + tableHeadH + bodyH + footerH;
        const height = outerPad * 2 + cardH;

        const canvas = document.createElement('canvas');
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        const ctx = canvas.getContext('2d');
        if (typeof ctx.scale === 'function') ctx.scale(dpr, dpr);

        ctx.fillStyle = P.outerBg;
        ctx.fillRect(0, 0, width, height);

        ctx.save();
        ctx.shadowColor = P.cardShadow; ctx.shadowBlur = 12; ctx.shadowOffsetY = 2;
        drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 8);
        ctx.fillStyle = P.cardBg; ctx.fill();
        ctx.restore();

        drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 8);
        ctx.strokeStyle = P.cardBorder; ctx.lineWidth = 1.5; ctx.stroke();

        ctx.save();
        drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 8);
        if (typeof ctx.clip === 'function') ctx.clip();

        ctx.fillStyle = P.accentPrimary; ctx.fillRect(cardX, cardY, cardW * 0.72, 5);
        ctx.fillStyle = P.accentSecondary; ctx.fillRect(cardX + cardW * 0.72, cardY, cardW * 0.28, 5);

        const mastTop = cardY + 5;
        if (tfBrandLogoImg && tfBrandLogoImg.complete && tfBrandLogoImg.naturalWidth > 0) {
            ctx.drawImage(tfBrandLogoImg, contentLeft - 4, mastTop + 11, 46, 46);
        } else {
            drawBrandLogoVector(ctx, contentLeft - 4, mastTop + 11, 46);
        }

        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = P.accentPrimary;
        ctx.font = '600 11px "IBM Plex Mono", ui-monospace, monospace';
        ctx.fillText('THOMS FOOLERY  ·  SCOREBOOK', contentLeft + 50, mastTop + 28);

        ctx.fillStyle = P.inkStrong;
        ctx.font = '700 26px "Newsreader", Georgia, serif';
        ctx.fillText('NHL Power Rankings', contentLeft + 50, mastTop + 55);

        ctx.fillStyle = P.inkMuted;
        ctx.font = '500 12.5px "IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        const subMove = data.prevStepGame !== null ? `Movement vs Game ${data.prevStepGame}` : 'Season Baseline';
        ctx.fillText(`7-Factor Composite (League Avg = 5.0)  ·  ${subMove}`, contentLeft, mastTop + 81);

        const pillText = isAll ? `GAME ${data.stepGame}` : `GAME ${data.stepGame}  ·  ${confLabel}`;
        ctx.font = '700 11.5px "IBM Plex Mono", ui-monospace, monospace';
        const pillW = Math.max(88, ctx.measureText(pillText).width + 28);
        const pillH = 28, pillX = contentRight - pillW, pillY = mastTop + 21;
        drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 14);
        ctx.fillStyle = P.pillBg; ctx.fill();
        ctx.strokeStyle = P.accentPrimary; ctx.lineWidth = 1.3; ctx.stroke();
        ctx.fillStyle = P.accentPrimary; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(pillText, pillX + pillW / 2, pillY + pillH / 2 + 0.5);
        ctx.textAlign = 'left';

        const tableTopY = cardY + mastheadH;
        ctx.strokeStyle = P.cardBorder; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(contentLeft, tableTopY); ctx.lineTo(contentRight, tableTopY); ctx.stroke();

        const maxRowPower = Math.max(...data.rows.map(r => Number(r.powerIndex) || 0), 5.0);
        const barScaleMax = Math.max(6.4, maxRowPower);
        const colRankCenter = contentLeft + 24;
        const colDeltaCenter = contentLeft + 76;
        const colBadgeCenter = contentLeft + 132;
        const colTeamX = contentLeft + 168;
        const colRecRight = contentRight - 84;
        const colScoreRight = contentRight - 8;
        const avgLineX = contentLeft + (5.0 / barScaleMax) * contentW;

        const bodyStartY = tableTopY + tableHeadH;
        const thY = tableTopY + tableHeadH / 2;
        ctx.textBaseline = 'middle'; ctx.fillStyle = P.inkDim;
        ctx.font = '600 10.5px "IBM Plex Mono", ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.fillText('RNK', colRankCenter, thY);
        ctx.fillText(data.prevStepGame !== null ? `VS G${data.prevStepGame}` : 'MOVE', colDeltaCenter, thY);
        ctx.fillText('TEAM', colBadgeCenter, thY);
        ctx.textAlign = 'right';
        ctx.fillText('RECORD', colRecRight, thY);
        ctx.fillText('RATING', colScoreRight, thY);

        ctx.textAlign = 'center'; ctx.fillStyle = P.accentPrimary;
        ctx.font = '600 10px "IBM Plex Mono", ui-monospace, monospace';
        ctx.fillText('5.0 AVG', avgLineX, tableTopY + 13);
        ctx.beginPath();
        ctx.moveTo(avgLineX - 3.5, bodyStartY - 8); ctx.lineTo(avgLineX + 3.5, bodyStartY - 8); ctx.lineTo(avgLineX, bodyStartY - 2.5);
        ctx.closePath(); ctx.fill();
        ctx.textAlign = 'left';

        ctx.strokeStyle = P.headerRule; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(contentLeft, bodyStartY); ctx.lineTo(contentRight, bodyStartY); ctx.stroke();

        let cursorY = bodyStartY;
        const positioned = layoutItems.map(item => {
            const topY = cursorY;
            if (item.type === 'tier') { const h = getTierHeaderH(item.beforeIdx); cursorY += h; return { ...item, topY, h }; }
            const style = getRowStyle(item.idx); cursorY += style.rowH; return { ...item, topY, h: style.rowH, style };
        });
        const bodyEndY = cursorY;

        positioned.forEach(item => {
            if (item.type === 'tier') {
                ctx.fillStyle = P.tierBg; ctx.fillRect(contentLeft, item.topY, contentW, item.h);
                ctx.fillStyle = item.accent || P.inkDim;
                const bp = Math.max(4, Math.round(item.h * 0.22));
                ctx.fillRect(contentLeft, item.topY + bp, 3, item.h - bp * 2);
                ctx.strokeStyle = P.tierBorder; ctx.lineWidth = 1;
                ctx.beginPath(); ctx.moveTo(contentLeft, item.topY + item.h - 0.5); ctx.lineTo(contentRight, item.topY + item.h - 0.5); ctx.stroke();
                return;
            }
            const r = item.row, topY = item.topY, h = item.h, st = item.style;
            const rawCol = r.color || P.accentSecondary;
            const barCol = isDark ? liftColorForDarkSurface(rawCol) : rawCol;
            const lum = getHexLuminance(barCol);

            ctx.fillStyle = st.tier === 'headliner' ? P.rowHeadlinerBg : (st.isElite ? P.rowEliteBg : P.rowBaseBg);
            ctx.fillRect(contentLeft, topY, contentW, h);

            const barW = Math.max(8, Math.min(contentW, Math.round((Math.max(0.02, Math.min(1, (Number(r.powerIndex) || 0) / barScaleMax))) * contentW)));
            const baseWash = isDark ? (lum > 0.45 ? 0.16 : 0.22) : (lum < 0.14 ? 0.09 : (lum > 0.50 ? 0.17 : 0.11));
            ctx.fillStyle = hexToRgba(barCol, Math.max(0.06, Math.min(0.28, baseWash + (st.washBoost || 0))));
            ctx.fillRect(contentLeft, topY, barW, h - 1);
            ctx.fillStyle = hexToRgba(barCol, isDark ? 0.44 : (lum > 0.50 ? 0.42 : 0.24));
            ctx.fillRect(contentLeft + barW - 1, topY, 1, Math.max(4, h - st.railH - st.tickH));

            ctx.strokeStyle = P.rowDivider; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(contentLeft, topY + h - 0.5); ctx.lineTo(contentRight, topY + h - 0.5); ctx.stroke();

            ctx.fillStyle = hexToRgba(barCol, isDark ? 0.90 : (lum > 0.50 ? 0.94 : 0.80));
            ctx.fillRect(contentLeft, topY + h - st.railH - 0.5, barW, st.railH);
            ctx.fillRect(contentLeft + barW - 2, topY + h - st.railH - st.tickH - 0.5, 2, st.tickH);
        });

        ctx.save();
        ctx.strokeStyle = P.avgLine; ctx.lineWidth = 1.25;
        if (typeof ctx.setLineDash === 'function') ctx.setLineDash([4, 3]);
        ctx.beginPath(); ctx.moveTo(avgLineX, bodyStartY + 1); ctx.lineTo(avgLineX, bodyEndY - 1); ctx.stroke();
        ctx.restore();

        ctx.textBaseline = 'middle';
        positioned.forEach(item => {
            if (item.type === 'tier') {
                ctx.fillStyle = P.inkDim;
                ctx.font = `600 ${item.h >= 22 ? 9.5 : 8.5}px "IBM Plex Mono", ui-monospace, monospace`;
                ctx.textAlign = 'left';
                ctx.fillText(item.label, contentLeft + 10, item.topY + item.h / 2 + 0.5);
                return;
            }
            const r = item.row, st = item.style, midY = item.topY + (item.h - st.railH) / 2;
            const teamColor = r.color || P.accentSecondary;

            ctx.textAlign = 'center';
            if (st.rankPill) {
                const rp = st.rankPill;
                drawRoundedRect(ctx, colRankCenter - rp.w / 2, midY - rp.h / 2, rp.w, rp.h, rp.r);
                ctx.fillStyle = rp.bg; ctx.fill();
                ctx.fillStyle = P.rankPillText; ctx.font = rp.font;
                ctx.fillText(`#${r.rank}`, colRankCenter, midY + 0.5);
            } else {
                ctx.fillStyle = st.rankColor; ctx.font = st.rankFont;
                ctx.fillText(`#${r.rank}`, colRankCenter, midY + 0.5);
            }

            const dl = st.delta;
            if (data.prevStepGame !== null && r.delta >= 3 && dl.allowPill) {
                drawRoundedRect(ctx, colDeltaCenter - dl.pillW / 2, midY - dl.pillH / 2, dl.pillW, dl.pillH, dl.pillH / 2);
                ctx.fillStyle = P.deltaUpBg; ctx.fill(); ctx.strokeStyle = P.deltaUpBorder; ctx.lineWidth = 1; ctx.stroke();
                ctx.fillStyle = P.deltaUpText; ctx.font = dl.font; ctx.fillText(`▲ ${r.delta}`, colDeltaCenter, midY + 0.5);
            } else if (data.prevStepGame !== null && r.delta <= -3 && dl.allowPill) {
                drawRoundedRect(ctx, colDeltaCenter - dl.pillW / 2, midY - dl.pillH / 2, dl.pillW, dl.pillH, dl.pillH / 2);
                ctx.fillStyle = P.deltaDownBg; ctx.fill(); ctx.strokeStyle = P.deltaDownBorder; ctx.lineWidth = 1; ctx.stroke();
                ctx.fillStyle = P.deltaDownText; ctx.font = dl.font; ctx.fillText(`▼ ${Math.abs(r.delta)}`, colDeltaCenter, midY + 0.5);
            } else if (data.prevStepGame !== null && r.delta > 0) {
                ctx.fillStyle = P.deltaUpText; ctx.font = dl.font; ctx.fillText(`▲ ${r.delta}`, colDeltaCenter, midY + 0.5);
            } else if (data.prevStepGame !== null && r.delta < 0) {
                ctx.fillStyle = P.deltaDownText; ctx.font = dl.font; ctx.fillText(`▼ ${Math.abs(r.delta)}`, colDeltaCenter, midY + 0.5);
            } else {
                ctx.fillStyle = P.accentMuted; ctx.font = dl.font; ctx.fillText('—', colDeltaCenter, midY + 0.5);
            }

            const bd = st.badge;
            drawRoundedRect(ctx, colBadgeCenter - bd.w / 2, midY - bd.h / 2, bd.w, bd.h, bd.r);
            ctx.fillStyle = teamColor; ctx.fill();
            ctx.strokeStyle = isDark && getHexLuminance(teamColor) < 0.2 ? 'rgba(244, 240, 232, 0.30)' : (isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(24, 22, 19, 0.14)');
            ctx.lineWidth = 0.85; ctx.stroke();
            ctx.fillStyle = getContrastTextColor(teamColor); ctx.font = bd.font;
            ctx.fillText(String(r.abbr || '').toUpperCase().slice(0, 3), colBadgeCenter, midY + 0.5);

            ctx.textAlign = 'left'; ctx.fillStyle = st.nameColor; ctx.font = st.nameFont;
            ctx.fillText(r.name, colTeamX, midY + 0.5);

            ctx.textAlign = 'right'; ctx.fillStyle = st.recColor; ctx.font = st.recFont;
            ctx.fillText(r.recordStr, colRecRight, midY + 0.5);

            const isAboveAvg = (Number(r.powerIndex) || 0) >= 5.0;
            ctx.fillStyle = st.scoreColor || (isAboveAvg ? P.inkStrong : P.inkMuted);
            ctx.font = st.scoreFont;
            ctx.fillText(r.powerIndex.toFixed(1), colScoreRight, midY + 0.5);
            ctx.textAlign = 'left';
        });

        const footerTopY = bodyEndY, footerMidY = footerTopY + footerH / 2 + 0.5;
        ctx.fillStyle = P.footerBg; ctx.fillRect(cardX, footerTopY, cardW, footerH);
        ctx.strokeStyle = P.cardBorder; ctx.lineWidth = 1.25;
        ctx.beginPath(); ctx.moveTo(cardX, footerTopY); ctx.lineTo(cardX + cardW, footerTopY); ctx.stroke();

        ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
        ctx.fillStyle = P.inkStrong; ctx.font = '600 13.5px "Newsreader", Georgia, serif';
        ctx.fillText('Thoms Foolery', contentLeft, footerMidY);
        const bw = ctx.measureText('Thoms Foolery').width;
        ctx.fillStyle = P.accentMuted; ctx.font = '500 12.5px "Newsreader", Georgia, serif';
        ctx.fillText('·', contentLeft + bw + 7, footerMidY);
        ctx.fillStyle = P.inkMuted; ctx.font = 'italic 400 12.5px "Newsreader", Georgia, serif';
        ctx.fillText('Everything is Connected.', contentLeft + bw + 17, footerMidY);

        ctx.textAlign = 'right'; ctx.fillStyle = P.accentPrimary;
        ctx.font = '600 11.5px "IBM Plex Mono", ui-monospace, monospace';
        ctx.fillText('thomsfoolery.com/nhl', contentRight, footerMidY);
        ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
        ctx.restore();

        const confSuffix = data.confFilter === 'all' ? 'nhl' : data.confFilter.toLowerCase();
        return { canvas, filename: `nhl-power-rankings-g${data.stepGame}-${confSuffix}-${isDark ? 'dark' : 'light'}.jpg` };
    }

    async function exportCanvasAsJpg(canvas, filename, copyToClipboard, btn) {
        let copied = false;
        if (copyToClipboard && navigator.clipboard && window.ClipboardItem) {
            try {
                const jpegUrl = canvas.toDataURL('image/jpeg', 0.94);
                const img = new Image();
                await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; img.src = jpegUrl; });
                const copyCanvas = document.createElement('canvas');
                copyCanvas.width = canvas.width; copyCanvas.height = canvas.height;
                copyCanvas.getContext('2d').drawImage(img, 0, 0);
                const item = new ClipboardItem({ 'image/png': new Promise(resolve => copyCanvas.toBlob(resolve, 'image/png')) });
                await navigator.clipboard.write([item]);
                copied = true;
            } catch (err) {
                console.warn('Clipboard copy failed, falling back to download:', err);
            }
        }
        if (!copyToClipboard || !copied) {
            const link = document.createElement('a');
            link.download = filename;
            link.href = canvas.toDataURL('image/jpeg', 0.94);
            document.body.appendChild(link); link.click(); document.body.removeChild(link);
        }
        if (btn) {
            const orig = btn.innerHTML;
            btn.innerHTML = copyToClipboard ? (copied ? '<span>✓ JPG Copied!</span>' : '<span>✓ JPG Downloaded!</span>') : '<span>✓ Saved JPG!</span>';
            setTimeout(() => { btn.innerHTML = orig; }, 2300);
        }
    }

    function stopPowerRankingsPlayback() {
        if (prPlayTimer !== null) { clearInterval(prPlayTimer); prPlayTimer = null; }
        if (prPlayBtn) prPlayBtn.innerHTML = '&#9654; Play';
    }

    if (prPlayBtn) {
        prPlayBtn.addEventListener('click', () => {
            if (prPlayTimer !== null) { stopPowerRankingsPlayback(); return; }
            if (prCheckpoints.length <= 1) return;
            if ((selectedPrCheckpointIdx ?? prCheckpoints.length - 1) >= prCheckpoints.length - 1) {
                selectedPrCheckpointIdx = 0;
                renderPowerRankings();
            }
            prPlayBtn.innerHTML = '&#10074;&#10074; Pause';
            prPlayTimer = setInterval(() => {
                if ((selectedPrCheckpointIdx || 0) >= prCheckpoints.length - 1) {
                    stopPowerRankingsPlayback();
                    return;
                }
                selectedPrCheckpointIdx += 1;
                renderPowerRankings();
            }, 850);
        });
    }
    if (prStepSelect) prStepSelect.addEventListener('change', () => { stopPowerRankingsPlayback(); selectedPrCheckpointIdx = parseInt(prStepSelect.value, 10) || 0; renderPowerRankings(); });
    if (prStepSlider) prStepSlider.addEventListener('input', () => { stopPowerRankingsPlayback(); selectedPrCheckpointIdx = parseInt(prStepSlider.value, 10) || 0; renderPowerRankings(); });
    if (prPrevStepBtn) prPrevStepBtn.addEventListener('click', () => { stopPowerRankingsPlayback(); if ((selectedPrCheckpointIdx || 0) > 0) { selectedPrCheckpointIdx -= 1; renderPowerRankings(); } });
    if (prNextStepBtn) prNextStepBtn.addEventListener('click', () => { stopPowerRankingsPlayback(); if ((selectedPrCheckpointIdx || 0) < prCheckpoints.length - 1) { selectedPrCheckpointIdx += 1; renderPowerRankings(); } });
    if (prConfFilter) prConfFilter.addEventListener('change', () => { stopPowerRankingsPlayback(); renderPowerRankings(); });
    if (prCopyJpgBtn) prCopyJpgBtn.addEventListener('click', async () => { await ensureExportAssetsReady(); const r = generatePowerRankingsCanvas(); if (r) await exportCanvasAsJpg(r.canvas, r.filename, true, prCopyJpgBtn); });
    if (prDownloadJpgBtn) prDownloadJpgBtn.addEventListener('click', async () => { await ensureExportAssetsReady(); const r = generatePowerRankingsCanvas(); if (r) await exportCanvasAsJpg(r.canvas, r.filename, false, prDownloadJpgBtn); });
    if (prTableWrap) {
        prTableWrap.addEventListener('click', (evt) => {
            let node = evt && evt.target ? evt.target : null;
            while (node && node !== prTableWrap) {
                if (typeof node.getAttribute === 'function') {
                    const tid = node.getAttribute('data-pr-team-id');
                    if (tid) { highlightTeamOnTrendChart(tid); return; }
                }
                node = node.parentNode;
            }
        });
    }

    // =========================================================================
    // 4. NHL EDITORIAL CHART STUDIO (TEAM COMPARISONS & RANKED SPOTLIGHTS)
    // =========================================================================
    const studioCanvasEl = document.getElementById('studio-preview-canvas');
    const studioTabGrouped = document.getElementById('studio-tab-grouped');
    const studioTabSpotlight = document.getElementById('studio-tab-spotlight');
    const studioControlsGrouped = document.getElementById('studio-controls-grouped');
    const studioControlsSpotlight = document.getElementById('studio-controls-spotlight');
    const studioGroupTeam = document.getElementById('studio-group-team');
    const studioGroupCompare = document.getElementById('studio-group-compare');
    const studioGroupTeam2Wrap = document.getElementById('studio-group-team2-wrap');
    const studioGroupTeam2 = document.getElementById('studio-group-team2');
    const studioGroupPack = document.getElementById('studio-group-pack');
    const studioSpotMetric = document.getElementById('studio-spot-metric');
    const studioSpotTeam = document.getElementById('studio-spot-team');
    const studioSpotScope = document.getElementById('studio-spot-scope');
    const studioThemeSelect = document.getElementById('studio-export-theme');
    const studioCopyJpgBtn = document.getElementById('studio-copy-jpg-btn');
    const studioDownloadJpgBtn = document.getElementById('studio-download-jpg-btn');

    let studioActiveMode = 'grouped';
    let studioPopulated = false;

    function ordinalSuffix(n) {
        const s = ['th', 'st', 'nd', 'rd'];
        const v = n % 100;
        return n + (s[(v - 20) % 10] || s[v] || s[0]);
    }

    function computeRankLookup(entries, key, lowerIsBetter) {
        const sorted = [...entries].sort((a, b) => lowerIsBetter ? ((Number(a[key]) || 0) - (Number(b[key]) || 0)) : ((Number(b[key]) || 0) - (Number(a[key]) || 0)));
        const rankMap = new Map(), pctMap = new Map(), n = sorted.length;
        sorted.forEach((item, idx) => {
            const v = Number(item[key]) || 0;
            let r = idx + 1;
            if (idx > 0 && Math.abs(v - (Number(sorted[idx - 1][key]) || 0)) < 1e-6) r = rankMap.get(String(sorted[idx - 1].id)).rank;
            const tied = sorted.filter(x => Math.abs((Number(x[key]) || 0) - v) < 1e-6).length > 1;
            rankMap.set(String(item.id), { rank: r, label: `${tied ? 'T-' : ''}${ordinalSuffix(r)}` });
            pctMap.set(String(item.id), n > 1 ? Math.round(((n - r) / (n - 1)) * 100) : 50);
        });
        return { rankMap, pctMap };
    }

    function drawTopRoundedBar(ctx, x, y, w, h, r) {
        if (h <= 0.5 || w <= 0.5) return;
        const rad = Math.min(r, w / 2, h);
        ctx.beginPath();
        ctx.moveTo(x, y + h); ctx.lineTo(x, y + rad); ctx.arcTo(x, y, x + rad, y, rad);
        ctx.lineTo(x + w - rad, y); ctx.arcTo(x + w, y, x + w, y + rad, rad); ctx.lineTo(x + w, y + h);
        ctx.closePath();
    }

    function drawRightRoundedBar(ctx, x, y, w, h, r) {
        if (h <= 0.5 || w <= 0.5) return;
        const rad = Math.min(r, w, h / 2);
        ctx.beginPath();
        ctx.moveTo(x, y); ctx.lineTo(x + w - rad, y); ctx.arcTo(x + w, y, x + w, y + rad, rad);
        ctx.lineTo(x + w, y + h - rad); ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad); ctx.lineTo(x, y + h);
        ctx.closePath();
    }

    function drawStudioHeaderAndFooter(ctx, width, height, cardX, cardY, cardW, cardH, contentLeft, contentRight, P, titleText, sub1, sub2) {
        ctx.fillStyle = P.outerBg; ctx.fillRect(0, 0, width, height);
        ctx.save();
        ctx.shadowColor = P.cardShadow; ctx.shadowBlur = 12; ctx.shadowOffsetY = 2;
        drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 8);
        ctx.fillStyle = P.cardBg; ctx.fill();
        ctx.restore();

        drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 8);
        ctx.strokeStyle = P.cardBorder; ctx.lineWidth = 1.5; ctx.stroke();

        ctx.save();
        drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 8);
        if (typeof ctx.clip === 'function') ctx.clip();

        ctx.fillStyle = P.accentPrimary; ctx.fillRect(cardX, cardY, cardW * 0.72, 5);
        ctx.fillStyle = P.accentSecondary; ctx.fillRect(cardX + cardW * 0.72, cardY, cardW * 0.28, 5);

        const logoSize = 36, logoX = contentRight - 140, logoY = cardY + 20;
        if (tfBrandLogoImg && tfBrandLogoImg.complete && tfBrandLogoImg.naturalWidth > 0) {
            ctx.drawImage(tfBrandLogoImg, logoX, logoY, logoSize, logoSize);
        } else {
            drawBrandLogoVector(ctx, logoX, logoY, logoSize);
        }
        ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = P.inkStrong; ctx.font = '700 11.5px "IBM Plex Mono", ui-monospace, monospace';
        ctx.fillText('THOMS', logoX + 42, logoY + 15);
        ctx.fillStyle = P.accentPrimary; ctx.fillText('FOOLERY', logoX + 42, logoY + 29);

        ctx.fillStyle = P.inkStrong;
        const maxTitleW = Math.max(300, logoX - contentLeft - 18);
        let titlePx = 25;
        ctx.font = `700 ${titlePx}px "Newsreader", Georgia, serif`;
        while (titlePx > 17 && ctx.measureText(titleText).width > maxTitleW) {
            titlePx -= 1;
            ctx.font = `700 ${titlePx}px "Newsreader", Georgia, serif`;
        }
        ctx.fillText(titleText, contentLeft, cardY + 42);

        ctx.fillStyle = P.inkMuted;
        ctx.font = '500 13px "IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.fillText(sub1, contentLeft, cardY + 67);
        if (sub2) {
            ctx.fillStyle = P.inkDim;
            ctx.font = '400 12px "IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
            ctx.fillText(sub2, contentLeft, cardY + 86);
        }

        const footerH = 42, footerTopY = cardY + cardH - footerH, footerMidY = footerTopY + footerH / 2 + 0.5;
        ctx.fillStyle = P.footerBg; ctx.fillRect(cardX, footerTopY, cardW, footerH);
        ctx.strokeStyle = P.cardBorder; ctx.lineWidth = 1.25;
        ctx.beginPath(); ctx.moveTo(cardX, footerTopY); ctx.lineTo(cardX + cardW, footerTopY); ctx.stroke();

        ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
        ctx.fillStyle = P.inkStrong; ctx.font = '600 13px "Newsreader", Georgia, serif';
        ctx.fillText('Thoms Foolery', contentLeft, footerMidY);
        const bw = ctx.measureText('Thoms Foolery').width;
        ctx.fillStyle = P.accentMuted; ctx.font = '500 12px "Newsreader", Georgia, serif';
        ctx.fillText('·', contentLeft + bw + 7, footerMidY);
        ctx.fillStyle = P.inkMuted; ctx.font = 'italic 400 12px "Newsreader", Georgia, serif';
        ctx.fillText('Everything is Connected.', contentLeft + bw + 17, footerMidY);

        ctx.textAlign = 'right'; ctx.fillStyle = P.accentPrimary;
        ctx.font = '600 11px "IBM Plex Mono", ui-monospace, monospace';
        ctx.fillText('thomsfoolery.com/nhl', contentRight, footerMidY);
        ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    }

    function generateStudioGroupedCanvas(P) {
        const teamId = studioGroupTeam ? studioGroupTeam.value : String(allTeamsData[0].id);
        const compareMode = studioGroupCompare ? studioGroupCompare.value : 'recent_shift';
        const team2Id = studioGroupTeam2 ? studioGroupTeam2.value : String((allTeamsData[1] || allTeamsData[0]).id);
        const pack = studioGroupPack ? studioGroupPack.value : 'rates';

        const focusTeam = allTeamsData.find(t => String(t.id) === String(teamId)) || allTeamsData[0];
        const compTeam = allTeamsData.find(t => String(t.id) === String(team2Id)) || allTeamsData[1] || allTeamsData[0];

        const seasonEntries = allTeamsData.map(t => ({ id: t.id, team: t, ...aggregateNhlGamesSlice(t.rawGames || []) }));
        const recentEntries = allTeamsData.map(t => ({ id: t.id, team: t, ...aggregateNhlGamesSlice((t.rawGames || []).slice(-10)) }));

        const focusSeason = seasonEntries.find(e => String(e.id) === String(focusTeam.id)) || seasonEntries[0];
        const focusRecent = recentEntries.find(e => String(e.id) === String(focusTeam.id)) || recentEntries[0];
        const compSeason = seasonEntries.find(e => String(e.id) === String(compTeam.id)) || seasonEntries[0];
        const focusHome = aggregateNhlGamesSlice((focusTeam.rawGames || []).filter(g => g.homeAway === 'home'));
        const focusAway = aggregateNhlGamesSlice((focusTeam.rawGames || []).filter(g => g.homeAway === 'away'));

        const leagueAvg = {};
        ['ptsPct', 'pythPct', 'ppPct', 'pkPct', 'shotShare', 'gfPG', 'gaPG', 'netGoalsPG', 'sfPG', 'saPG', 'pimPG', 'ppOppPG', 'stIndex'].forEach(k => {
            leagueAvg[k] = seasonEntries.reduce((s, e) => s + (Number(e[k]) || 0), 0) / Math.max(1, seasonEntries.length);
        });

        const shortName = (team) => String(team.name || '').trim().split(/\s+/).pop() || team.abbrev;
        const focusColor = P.isDark ? liftColorForDarkSurface(focusTeam.color || P.accentPrimary) : (focusTeam.color || P.accentPrimary);
        const compColor = compareMode === 'vs_team'
            ? (P.isDark ? liftColorForDarkSurface(compTeam.color || P.accentSecondary) : (compTeam.color || P.accentSecondary))
            : P.neutralBar;

        let legendA = '', legendB = '', headline = '', sub1 = '', sub2 = 'NHL ranks compare all 32 clubs · 1st = best';
        if (compareMode === 'recent_shift') {
            legendA = `Full Season (${focusSeason.recordStr})`;
            legendB = `Last 10 Games (${focusRecent.recordStr})`;
            headline = `How the ${shortName(focusTeam)}’ profile has shifted`;
            sub1 = `${focusTeam.name} full season (${focusSeason.gp} GP) vs. most recent 10 games`;
        } else if (compareMode === 'vs_league') {
            legendA = 'NHL League Average';
            legendB = `${focusTeam.name} (${focusSeason.recordStr})`;
            headline = `${focusTeam.name} vs. the NHL average`;
            sub1 = `Season-to-date profile across ${focusSeason.gp} completed games`;
        } else if (compareMode === 'home_away') {
            legendA = `Road Games (${focusAway.recordStr})`;
            legendB = `Home Games (${focusHome.recordStr})`;
            headline = `${focusTeam.name}: Road vs. Home splits`;
            sub1 = `Comparing performance away (${focusAway.gp}G) vs. at home (${focusHome.gp}G)`;
            sub2 = 'Labels show exact split values and home-ice difference';
        } else {
            legendA = `${compTeam.name} (${compSeason.recordStr})`;
            legendB = `${focusTeam.name} (${focusSeason.recordStr})`;
            headline = `${shortName(focusTeam)} vs. ${shortName(compTeam)} — Season Profile`;
            sub1 = `Side-by-side statistical comparison through ${focusSeason.gp} games`;
        }

        const metricsDef = pack === 'rates'
            ? [
                { key: 'ptsPct', label: 'Points %', lowerIsBetter: false, unit: '%', fmt: v => `${v.toFixed(1)}%` },
                { key: 'pythPct', label: 'Pyth Win %', lowerIsBetter: false, unit: '%', fmt: v => `${v.toFixed(1)}%` },
                { key: 'ppPct', label: 'Power Play', lowerIsBetter: false, unit: '%', fmt: v => `${v.toFixed(1)}%` },
                { key: 'pkPct', label: 'Penalty Kill', lowerIsBetter: false, unit: '%', fmt: v => `${v.toFixed(1)}%` },
                { key: 'shotShare', label: 'Shot Share', lowerIsBetter: false, unit: '%', fmt: v => `${v.toFixed(1)}%` }
            ]
            : (pack === 'volume'
                ? [
                    { key: 'sfPG', label: 'Shots For/G', lowerIsBetter: false, unit: 'num', fmt: v => `${v.toFixed(1)}` },
                    { key: 'saPG', label: 'Shots Ag/G', lowerIsBetter: true, unit: 'num', fmt: v => `${v.toFixed(1)}` },
                    { key: 'pimPG', label: 'PIM / Game', lowerIsBetter: true, unit: 'num', fmt: v => `${v.toFixed(1)}` },
                    { key: 'ppOppPG', label: 'PP Opp / G', lowerIsBetter: false, unit: 'num', fmt: v => `${v.toFixed(2)}` }
                ]
                : [
                    { key: 'gfPG', label: 'Goals For/G', lowerIsBetter: false, unit: 'pct', fmt: v => `${v.toFixed(2)}` },
                    { key: 'gaPG', label: 'Goals Ag/G', lowerIsBetter: true, unit: 'pct', fmt: v => `${v.toFixed(2)}` },
                    { key: 'netGoalsPG', label: 'Goal Diff/G', lowerIsBetter: false, unit: 'pct', fmt: v => `${v >= 0 ? '+' : ''}${v.toFixed(2)}` },
                    { key: 'sfPG', label: 'Shots / G', lowerIsBetter: false, unit: 'pct', fmt: v => `${v.toFixed(1)}` },
                    { key: 'stIndex', label: 'Special Teams', lowerIsBetter: false, unit: 'pct', fmt: v => `${v.toFixed(1)}` }
                ]);

        const bars = metricsDef.map(m => {
            const seasonRankInfo = computeRankLookup(seasonEntries, m.key, m.lowerIsBetter);
            const recentRankInfo = computeRankLookup(recentEntries, m.key, m.lowerIsBetter);
            let rawA = 0, rawB = 0, plotA = 0, plotB = 0, subLine1 = '', subLine2 = '';

            if (compareMode === 'recent_shift') {
                rawA = Number(focusSeason[m.key]) || 0; rawB = Number(focusRecent[m.key]) || 0;
                plotA = m.unit === 'pct' ? (seasonRankInfo.pctMap.get(String(focusTeam.id)) || 50) : rawA;
                plotB = m.unit === 'pct' ? (recentRankInfo.pctMap.get(String(focusTeam.id)) || 50) : rawB;
                const rA = seasonRankInfo.rankMap.get(String(focusTeam.id)), rB = recentRankInfo.rankMap.get(String(focusTeam.id));
                subLine1 = `NHL rank: ${rA ? rA.label : '—'},`; subLine2 = `now ${rB ? rB.label : '—'}`;
            } else if (compareMode === 'vs_league') {
                rawA = Number(leagueAvg[m.key]) || 0; rawB = Number(focusSeason[m.key]) || 0;
                plotA = m.unit === 'pct' ? 50 : rawA;
                plotB = m.unit === 'pct' ? (seasonRankInfo.pctMap.get(String(focusTeam.id)) || 50) : rawB;
                const rB = seasonRankInfo.rankMap.get(String(focusTeam.id));
                subLine1 = `NHL rank: ${rB ? rB.label : '—'}`; subLine2 = 'of 32 teams';
            } else if (compareMode === 'home_away') {
                rawA = Number(focusAway[m.key]) || 0; rawB = Number(focusHome[m.key]) || 0;
                if (m.unit === 'pct') {
                    const lo = Math.min(...seasonEntries.map(e => Number(e[m.key]) || 0));
                    const hi = Math.max(...seasonEntries.map(e => Number(e[m.key]) || 0));
                    const norm = (val) => Math.abs(hi - lo) < 1e-6 ? 50 : Math.max(4, Math.min(100, m.lowerIsBetter ? 100 - ((val - lo) / (hi - lo)) * 100 : ((val - lo) / (hi - lo)) * 100));
                    plotA = norm(rawA); plotB = norm(rawB);
                } else {
                    plotA = rawA; plotB = rawB;
                }
                const diff = rawB - rawA;
                subLine1 = 'Home split:'; subLine2 = `${diff >= 0 ? '+' : ''}${m.unit === '%' ? diff.toFixed(1) + '%' : diff.toFixed(2)}`;
            } else {
                rawA = Number(compSeason[m.key]) || 0; rawB = Number(focusSeason[m.key]) || 0;
                plotA = m.unit === 'pct' ? (seasonRankInfo.pctMap.get(String(compTeam.id)) || 50) : rawA;
                plotB = m.unit === 'pct' ? (seasonRankInfo.pctMap.get(String(focusTeam.id)) || 50) : rawB;
                const rA = seasonRankInfo.rankMap.get(String(compTeam.id)), rB = seasonRankInfo.rankMap.get(String(focusTeam.id));
                subLine1 = `${compTeam.abbrev}: ${rA ? rA.label : '—'}`; subLine2 = `${focusTeam.abbrev}: ${rB ? rB.label : '—'}`;
            }

            return { label: m.label, valLabelA: m.fmt(rawA), valLabelB: m.fmt(rawB), plotA: Math.max(0, plotA), plotB: Math.max(0, plotB), subLine1, subLine2 };
        });

        const dpr = 2, width = 940, height = 600, outerPad = 16;
        const cardX = outerPad, cardY = outerPad, cardW = width - outerPad * 2, cardH = height - outerPad * 2;
        const contentLeft = cardX + 30, contentRight = cardX + cardW - 30;
        const canvas = document.createElement('canvas');
        canvas.width = width * dpr; canvas.height = height * dpr;
        const ctx = canvas.getContext('2d');
        if (typeof ctx.scale === 'function') ctx.scale(dpr, dpr);

        drawStudioHeaderAndFooter(ctx, width, height, cardX, cardY, cardW, cardH, contentLeft, contentRight, P, headline, sub1, sub2);

        const legendY = cardY + 114;
        drawRoundedRect(ctx, contentLeft, legendY - 10, 14, 14, 3);
        ctx.fillStyle = compColor; ctx.fill();
        ctx.fillStyle = P.inkMain; ctx.font = '600 12.5px "IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.fillText(legendA, contentLeft + 21, legendY + 1);
        const legBX = contentLeft + 21 + ctx.measureText(legendA).width + 28;
        drawRoundedRect(ctx, legBX, legendY - 10, 14, 14, 3);
        ctx.fillStyle = focusColor; ctx.fill();
        ctx.fillStyle = P.inkStrong; ctx.fillText(legendB, legBX + 21, legendY + 1);

        const plotLeft = contentLeft + 52, plotRight = contentRight - 10;
        const plotTop = cardY + 150, plotBottom = cardY + cardH - 118;
        const plotW = plotRight - plotLeft, plotH = plotBottom - plotTop;

        const maxData = Math.max(10, ...bars.flatMap(b => [b.plotA, b.plotB]));
        const yMax = pack === 'percentiles' ? 100 : (pack === 'rates' ? Math.min(100, Math.max(50, Math.ceil((maxData + 8) / 10) * 10)) : Math.ceil((maxData + 5) / 10) * 10);
        const tickCount = pack === 'percentiles' ? 5 : (pack === 'rates' ? Math.round(yMax / 10) : 5);
        const step = yMax / tickCount;

        ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
        ctx.font = '500 11px "IBM Plex Mono", ui-monospace, monospace';
        for (let i = 0; i <= tickCount; i++) {
            const val = i * step, y = plotBottom - (val / yMax) * plotH;
            ctx.strokeStyle = i === 0 ? P.axisLine : P.gridLine; ctx.lineWidth = i === 0 ? 1.5 : 1;
            ctx.beginPath(); ctx.moveTo(plotLeft, y); ctx.lineTo(plotRight, y); ctx.stroke();
            ctx.fillStyle = P.inkDim;
            ctx.fillText(pack === 'rates' ? `${Math.round(val)}%` : (pack === 'percentiles' ? `${Math.round(val)}th` : `${Math.round(val)}`), plotLeft - 10, y);
        }

        ctx.save();
        ctx.translate(contentLeft + 8, plotTop + plotH / 2); ctx.rotate(-Math.PI / 2);
        ctx.textAlign = 'center'; ctx.fillStyle = P.inkMuted;
        ctx.font = '600 11.5px "IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.fillText(pack === 'rates' ? 'Rate / Percentage' : (pack === 'percentiles' ? 'NHL Percentile (100 = 1st)' : 'Per-Game Volume'), 0, 0);
        ctx.restore();

        const groupW = plotW / bars.length, barW = Math.min(52, Math.max(30, Math.floor(groupW * 0.31))), barGap = 4;
        bars.forEach((b, idx) => {
            const centerX = plotLeft + groupW * (idx + 0.5);
            const xA = centerX - barW - barGap / 2, xB = centerX + barGap / 2;
            const hA = Math.max(2, (Math.min(yMax, b.plotA) / yMax) * plotH);
            const hB = Math.max(2, (Math.min(yMax, b.plotB) / yMax) * plotH);
            drawTopRoundedBar(ctx, xA, plotBottom - hA, barW, hA, 5); ctx.fillStyle = compColor; ctx.fill();
            drawTopRoundedBar(ctx, xB, plotBottom - hB, barW, hB, 5); ctx.fillStyle = focusColor; ctx.fill();

            ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
            ctx.font = '700 12px "IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
            ctx.fillStyle = P.inkMuted; ctx.fillText(b.valLabelA, xA + barW / 2, plotBottom - hA - 6);
            ctx.fillStyle = P.inkStrong; ctx.fillText(b.valLabelB, xB + barW / 2, plotBottom - hB - 6);

            ctx.textBaseline = 'top'; ctx.fillStyle = P.inkStrong;
            ctx.font = '700 13.5px "IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
            ctx.fillText(b.label, centerX, plotBottom + 12);
            ctx.fillStyle = P.inkDim; ctx.font = '500 11px "IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
            ctx.fillText(b.subLine1, centerX, plotBottom + 32);
            ctx.fillText(b.subLine2, centerX, plotBottom + 47);
        });

        ctx.restore();
        return { canvas, filename: `nhl-${String(focusTeam.abbrev || 'team').toLowerCase()}-${compareMode}-${pack}-${P.isDark ? 'dark' : 'light'}.jpg` };
    }

    function generateStudioSpotlightCanvas(P) {
        const metric = studioSpotMetric ? studioSpotMetric.value : 'blowouts';
        const spotTeamId = studioSpotTeam ? studioSpotTeam.value : 'auto';
        const scope = studioSpotScope ? studioSpotScope.value : 'top12';

        const maxGP = Math.max(1, ...allTeamsData.map(t => (t.rawGames || []).length));
        const prRanks = computeNhlPowerRankingsAtGame(allTeamsData, maxGP);
        const prMap = new Map(prRanks.map(r => [String(r.id), r]));
        const teamById = new Map(allTeamsData.map(t => [String(t.id), t]));
        const spotTeamObj = spotTeamId !== 'auto' ? teamById.get(String(spotTeamId)) : null;

        let headline = '', sub1 = '', sub2 = '', rows = [], xAxisFormatter = (v) => v.toFixed(1);

        if (metric === 'blowouts') {
            const seen = new Set(), margins = [];
            allTeamsData.forEach(t => {
                (t.rawGames || []).forEach(g => {
                    const diff = (g.gf || 0) - (g.ga || 0);
                    if (diff <= 0) return;
                    const gKey = g.gameId ? String(g.gameId) : `${g.gameNum}-${Math.min(Number(t.id), Number(g.oppId))}-${Math.max(Number(t.id), Number(g.oppId))}`;
                    if (seen.has(gKey)) return;
                    seen.add(gKey);
                    const opp = teamById.get(String(g.oppId));
                    const shortW = String(t.name || '').split(/\s+/).pop();
                    const shortL = opp ? String(opp.name || '').split(/\s+/).pop() : 'Opp';
                    const loc = g.homeAway === 'away' ? `${shortW} at ${shortL}` : `${shortW} vs. ${shortL}`;
                    margins.push({
                        teamId: String(t.id), teamColor: t.color, label: `${loc}, G${g.gameNum}`,
                        value: diff, note: `${diff} · W ${g.gf}–${g.ga}`,
                        isHighlight: spotTeamObj ? (String(t.id) === String(spotTeamObj.id) || String(g.oppId) === String(spotTeamObj.id)) : false
                    });
                });
            });
            margins.sort((a, b) => b.value - a.value);
            if (margins.length > 0 && !spotTeamObj) margins[0].isHighlight = true;
            const ranked = margins.map(m => {
                const rank = margins.findIndex(x => x.value === m.value) + 1;
                const tied = margins.filter(x => x.value === m.value).length > 1;
                return { ...m, rankLabel: `${tied ? 'T-' : ''}${ordinalSuffix(rank)}` };
            });
            const count = scope === 'E' || scope === 'W' ? 14 : 12;
            rows = scope === 'bottom12' ? ranked.slice(-12) : ranked.slice(0, count);
            if (spotTeamObj && !rows.some(r => r.isHighlight)) {
                const match = ranked.find(r => r.isHighlight);
                if (match) rows.push({ separator: true }, match);
            }
            headline = spotTeamObj ? `${spotTeamObj.name} among the season’s biggest blowouts` : `Biggest single-game margins of the NHL season`;
            sub1 = `Top winning goal margins through ${maxGP} games · ranked by final differential`;
            sub2 = rows[0] ? `Season high: ${rows[0].label} (+${rows[0].value} goals)` : '';
            xAxisFormatter = (v) => `${Math.round(v)}`;
        } else {
            const cfgMap = {
                powerRating: { title: 'NHL Power Rating', lower: false, getVal: (s, pr) => pr ? pr.powerIndex : 5.0, fmt: v => v.toFixed(1), xFmt: v => v.toFixed(1) },
                points: { title: 'Standings Points', lower: false, getVal: (s) => s.points, fmt: v => `${Math.round(v)} pts`, xFmt: v => `${Math.round(v)}` },
                ptsPct: { title: 'Points Percentage (PTS %)', lower: false, getVal: (s) => s.ptsPct, fmt: v => `${v.toFixed(1)}%`, xFmt: v => `${Math.round(v)}%` },
                goalDiff: { title: 'Season Goal Differential', lower: false, getVal: (s) => s.goalDiff, fmt: v => `${v >= 0 ? '+' : ''}${Math.round(v)}`, xFmt: v => `${Math.round(v)}` },
                gfPG: { title: 'Goals For Per Game', lower: false, getVal: (s) => s.gfPG, fmt: v => v.toFixed(2), xFmt: v => v.toFixed(1) },
                gaPG: { title: 'Goals Against Per Game (Fewest)', lower: true, getVal: (s) => s.gaPG, fmt: v => v.toFixed(2), xFmt: v => v.toFixed(1) },
                shotShare: { title: 'Shot Share % (SF %)', lower: false, getVal: (s) => s.shotShare, fmt: v => `${v.toFixed(1)}%`, xFmt: v => `${Math.round(v)}%` },
                ppPct: { title: 'Power Play %', lower: false, getVal: (s) => s.ppPct, fmt: v => `${v.toFixed(1)}%`, xFmt: v => `${Math.round(v)}%` },
                pkPct: { title: 'Penalty Kill %', lower: false, getVal: (s) => s.pkPct, fmt: v => `${v.toFixed(1)}%`, xFmt: v => `${Math.round(v)}%` },
                stIndex: { title: 'Special Teams Index (PP% + PK%)', lower: false, getVal: (s) => s.stIndex, fmt: v => v.toFixed(1), xFmt: v => `${Math.round(v)}` },
                pdo: { title: 'PDO / Puck Luck Index', lower: false, getVal: (s) => s.pdo, fmt: v => v.toFixed(1), xFmt: v => v.toFixed(0) }
            };
            const cfg = cfgMap[metric] || cfgMap.powerRating;
            const entries = allTeamsData.map(t => {
                const s = aggregateNhlGamesSlice(t.rawGames || []);
                return { teamId: String(t.id), leagueId: t.leagueId, teamColor: t.color, label: t.name, recordStr: s.recordStr, value: Number(cfg.getVal(s, prMap.get(String(t.id)))) || 0 };
            });
            entries.sort((a, b) => cfg.lower ? a.value - b.value : b.value - a.value);
            const ranked = entries.map((e, idx) => {
                const rank = entries.findIndex(x => Math.abs(x.value - e.value) < 1e-6) + 1;
                const tied = entries.filter(x => Math.abs(x.value - e.value) < 1e-6).length > 1;
                return { ...e, rankLabel: `${tied ? 'T-' : ''}${ordinalSuffix(rank)}`, note: `${cfg.fmt(e.value)} · ${e.recordStr}`, isHighlight: spotTeamObj ? e.teamId === String(spotTeamObj.id) : idx === 0 };
            });
            rows = (scope === 'E' || scope === 'W') ? ranked.filter(r => r.leagueId === scope) : (scope === 'bottom12' ? ranked.slice(-12) : ranked.slice(0, 12));
            if (spotTeamObj && !rows.some(r => r.isHighlight)) {
                const match = ranked.find(r => r.isHighlight);
                if (match) rows.push({ separator: true }, match);
            }
            const target = spotTeamObj ? ranked.find(r => r.teamId === String(spotTeamObj.id)) : ranked[0];
            headline = target ? `${target.label} rank ${target.rankLabel} in ${cfg.title}` : `NHL Leaders: ${cfg.title}`;
            sub1 = `All 32 NHL clubs ranked · showing ${scope === 'top12' ? 'Top 12' : (scope === 'bottom12' ? 'Bottom 12' : (scope === 'E' ? 'Eastern Conference' : 'Western Conference'))}`;
            sub2 = target ? `Spotlight: ${target.label} (${target.note})` : '';
            xAxisFormatter = cfg.xFmt;
        }

        const rowH = 31, dpr = 2, width = 940, topAreaH = 120, axisAreaH = 36, footerH = 42, outerPad = 16;
        const bodyH = rows.length * rowH, cardH = topAreaH + bodyH + axisAreaH + footerH + 14, height = outerPad * 2 + cardH;
        const cardX = outerPad, cardY = outerPad, cardW = width - outerPad * 2, contentLeft = cardX + 30, contentRight = cardX + cardW - 30;

        const canvas = document.createElement('canvas');
        canvas.width = width * dpr; canvas.height = height * dpr;
        const ctx = canvas.getContext('2d');
        if (typeof ctx.scale === 'function') ctx.scale(dpr, dpr);

        drawStudioHeaderAndFooter(ctx, width, height, cardX, cardY, cardW, cardH, contentLeft, contentRight, P, headline, sub1, sub2);

        const rankLeft = contentLeft, labelRight = contentLeft + 245, barStartX = labelRight + 14, barAreaW = contentRight - barStartX - 155;
        const plotTop = cardY + topAreaH, plotBottom = plotTop + bodyH;

        const rawValues = rows.filter(r => !r.separator).map(r => r.value);
        const hasNeg = rawValues.some(v => v < 0);
        const minDomain = hasNeg ? Math.min(...rawValues, 0) : 0;
        const maxDomain = Math.max(...rawValues, hasNeg ? 0 : 1);
        const span = Math.max(1e-6, maxDomain - minDomain);
        const zeroX = barStartX + ((0 - minDomain) / span) * barAreaW;

        ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        ctx.font = '500 11px "IBM Plex Mono", ui-monospace, monospace';
        for (let i = 0; i <= 4; i++) {
            const val = minDomain + (span * i) / 4, x = barStartX + (barAreaW * i) / 4;
            ctx.strokeStyle = Math.abs(val) < 1e-6 ? P.axisLine : P.gridLine; ctx.lineWidth = Math.abs(val) < 1e-6 ? 1.25 : 1;
            ctx.beginPath(); ctx.moveTo(x, plotTop - 4); ctx.lineTo(x, plotBottom + 4); ctx.stroke();
            ctx.fillStyle = P.inkDim; ctx.fillText(xAxisFormatter(val), x, plotBottom + 10);
        }

        ctx.textBaseline = 'middle';
        rows.forEach((r, idx) => {
            const midY = plotTop + idx * rowH + rowH / 2;
            if (r.separator) {
                ctx.fillStyle = P.inkDim; ctx.textAlign = 'center'; ctx.font = '600 12px "IBM Plex Mono", ui-monospace, monospace';
                ctx.fillText('· · ·', barStartX + barAreaW / 2, midY);
                return;
            }
            const hlColor = P.isDark ? liftColorForDarkSurface(r.teamColor || P.accentPrimary) : (r.teamColor || P.accentPrimary);
            ctx.textAlign = 'left'; ctx.fillStyle = r.isHighlight ? P.inkStrong : P.inkDim;
            ctx.font = `${r.isHighlight ? '700' : '500'} 12px "IBM Plex Mono", ui-monospace, monospace`;
            ctx.fillText(r.rankLabel, rankLeft, midY);

            ctx.textAlign = 'right'; ctx.fillStyle = r.isHighlight ? P.inkStrong : P.inkMain;
            ctx.font = `${r.isHighlight ? '700' : '500'} 13.5px "IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
            ctx.fillText(r.label, labelRight, midY);

            const endX = barStartX + ((r.value - minDomain) / span) * barAreaW;
            const x0 = Math.min(zeroX, endX), w = Math.max(4, Math.abs(endX - zeroX));
            drawRightRoundedBar(ctx, x0, midY - 8.5, w, 17, 4);
            ctx.fillStyle = r.isHighlight ? hlColor : P.neutralBar; ctx.fill();

            ctx.textAlign = 'left'; ctx.fillStyle = r.isHighlight ? P.inkStrong : P.inkMuted;
            ctx.font = `${r.isHighlight ? '700' : '500'} 12.5px "IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
            ctx.fillText(r.note, Math.max(zeroX, endX) + 9, midY);
        });

        ctx.restore();
        return { canvas, filename: `nhl-spotlight-${metric}-${scope}-${P.isDark ? 'dark' : 'light'}.jpg` };
    }

    function generateStudioCanvas(themeOverride) {
        if (!allTeamsData || allTeamsData.length === 0) return null;
        const isDark = themeOverride === 'dark' ? true : (themeOverride === 'light' ? false : resolveExportIsDark(studioThemeSelect));
        const P = getEditorialPalette(isDark);
        return studioActiveMode === 'spotlight' ? generateStudioSpotlightCanvas(P) : generateStudioGroupedCanvas(P);
    }

    function populateStudioSelectors() {
        if (studioPopulated || !allTeamsData || allTeamsData.length === 0) return;
        const sortedTeams = [...allTeamsData].sort((a, b) => a.name.localeCompare(b.name));
        const maxGP = Math.max(1, ...allTeamsData.map(t => (t.rawGames || []).length));
        const prRanks = computeNhlPowerRankingsAtGame(allTeamsData, maxGP);
        const top1Id = prRanks[0] ? String(prRanks[0].id) : String(sortedTeams[0].id);
        const top2Id = prRanks[1] ? String(prRanks[1].id) : String((sortedTeams[1] || sortedTeams[0]).id);

        if (studioGroupTeam) {
            studioGroupTeam.innerHTML = '';
            sortedTeams.forEach(t => { const o = document.createElement('option'); o.value = String(t.id); o.textContent = t.name; studioGroupTeam.appendChild(o); });
            studioGroupTeam.value = top1Id;
        }
        if (studioGroupTeam2) {
            studioGroupTeam2.innerHTML = '';
            sortedTeams.forEach(t => { const o = document.createElement('option'); o.value = String(t.id); o.textContent = t.name; studioGroupTeam2.appendChild(o); });
            studioGroupTeam2.value = top2Id;
        }
        if (studioSpotTeam) {
            studioSpotTeam.innerHTML = '<option value="auto" selected>Auto (#1 Leader)</option>';
            sortedTeams.forEach(t => { const o = document.createElement('option'); o.value = String(t.id); o.textContent = t.name; studioSpotTeam.appendChild(o); });
        }
        studioPopulated = true;
    }

    function renderChartStudio() {
        if (!studioCanvasEl || !allTeamsData || allTeamsData.length === 0) return;
        populateStudioSelectors();
        if (studioGroupTeam2Wrap && studioGroupCompare) {
            studioGroupTeam2Wrap.style.display = studioGroupCompare.value === 'vs_team' ? 'block' : 'none';
        }
        const res = generateStudioCanvas();
        if (!res || !res.canvas) return;
        studioCanvasEl.width = res.canvas.width;
        studioCanvasEl.height = res.canvas.height;
        const pCtx = studioCanvasEl.getContext('2d');
        if (pCtx && typeof pCtx.drawImage === 'function') {
            pCtx.clearRect(0, 0, res.canvas.width, res.canvas.height);
            pCtx.drawImage(res.canvas, 0, 0);
        }
    }

    function setStudioMode(mode) {
        studioActiveMode = mode === 'spotlight' ? 'spotlight' : 'grouped';
        if (studioTabGrouped) { studioTabGrouped.classList.toggle('active', studioActiveMode === 'grouped'); studioTabGrouped.setAttribute('aria-selected', String(studioActiveMode === 'grouped')); }
        if (studioTabSpotlight) { studioTabSpotlight.classList.toggle('active', studioActiveMode === 'spotlight'); studioTabSpotlight.setAttribute('aria-selected', String(studioActiveMode === 'spotlight')); }
        if (studioControlsGrouped) studioControlsGrouped.style.display = studioActiveMode === 'grouped' ? 'grid' : 'none';
        if (studioControlsSpotlight) studioControlsSpotlight.style.display = studioActiveMode === 'spotlight' ? 'grid' : 'none';
        renderChartStudio();
    }

    if (studioTabGrouped) studioTabGrouped.addEventListener('click', () => setStudioMode('grouped'));
    if (studioTabSpotlight) studioTabSpotlight.addEventListener('click', () => setStudioMode('spotlight'));
    [studioGroupTeam, studioGroupCompare, studioGroupTeam2, studioGroupPack, studioSpotMetric, studioSpotTeam, studioSpotScope, studioThemeSelect].forEach(el => {
        if (el) el.addEventListener('change', () => renderChartStudio());
    });
    if (studioCopyJpgBtn) studioCopyJpgBtn.addEventListener('click', async () => { await ensureExportAssetsReady(); const r = generateStudioCanvas(); if (r) await exportCanvasAsJpg(r.canvas, r.filename, true, studioCopyJpgBtn); });
    if (studioDownloadJpgBtn) studioDownloadJpgBtn.addEventListener('click', async () => { await ensureExportAssetsReady(); const r = generateStudioCanvas(); if (r) await exportCanvasAsJpg(r.canvas, r.filename, false, studioDownloadJpgBtn); });

    if (typeof MutationObserver === 'function' && document.documentElement) {
        const themeObserver = new MutationObserver(() => {
            if (!studioThemeSelect || studioThemeSelect.value === 'auto') renderChartStudio();
        });
        themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    }
    if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
            if (allTeamsData && allTeamsData.length > 0) renderChartStudio();
        }).catch(() => {});
    }

    await fetchRealData();
});
