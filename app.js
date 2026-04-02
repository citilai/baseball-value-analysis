/* ============================================
   棒球內在價值分析系統 - Application Logic
   Baseball Intrinsic Value Analysis Dashboard
   ============================================ */

// ============================================
// 1. DATA LAYER — 2025 Season Statcast Data
// ============================================

const PLAYERS_DATA = {
    undervalued: [
        {
            name: "Salvador Perez",
            nameZh: "乘風・乘龍",
            team: "KC Royals",
            position: "C",
            avg: 0.220,
            xba: 0.269,
            barrel: 18.2,
            hardHit: 46.8,
            babip: 0.248,
            exitVelo: 91.3,
            xwoba: 0.348,
            diagnosis: "核心基本面穩固，研發實力（Barrel%）遠高於產出。BABIP 極度偏低暗示嚴重壞運氣，安全邊際最大。",
            category: "undervalued"
        },
        {
            name: "Andrew Vaughn",
            nameZh: "乘載價值",
            team: "CWS",
            position: "1B/DH",
            avg: 0.238,
            xba: 0.273,
            barrel: 14.5,
            hardHit: 44.2,
            babip: 0.262,
            exitVelo: 90.1,
            xwoba: 0.335,
            diagnosis: "穩定的強擊基礎搭配低 BABIP，運氣逆轉將帶來顯著回升。白襪隊中被忽視的帳面資產。",
            category: "undervalued"
        },
        {
            name: "Eugenio Suárez",
            nameZh: "潛力股",
            team: "ARI",
            position: "3B",
            avg: 0.232,
            xba: 0.265,
            barrel: 15.8,
            hardHit: 43.5,
            babip: 0.259,
            exitVelo: 90.7,
            xwoba: 0.332,
            diagnosis: "長打型打者重力未被數據反映。Barrel% 穩定維持雙位數，經驗豐富的老將具備回歸能力。",
            category: "undervalued"
        },
        {
            name: "Giancarlo Stanton",
            nameZh: "力量之塔",
            team: "NYY",
            position: "DH",
            avg: 0.228,
            xba: 0.261,
            barrel: 19.5,
            hardHit: 52.3,
            babip: 0.244,
            exitVelo: 93.8,
            xwoba: 0.355,
            diagnosis: "聯盟頂尖的擊球初速與 Hard-Hit%，純粹的物理產出被壞運氣掩蓋。高研發高基本面的旗艦標的。",
            category: "undervalued"
        },
        {
            name: "Josh Naylor",
            nameZh: "穩健增長",
            team: "CLE",
            position: "1B",
            avg: 0.241,
            xba: 0.274,
            barrel: 12.8,
            hardHit: 45.1,
            babip: 0.268,
            exitVelo: 89.5,
            xwoba: 0.340,
            diagnosis: "擊球品質與實際產出的落差明顯。中等偏上的核心指標搭配顯著低估，是穩健型投資標的。",
            category: "undervalued"
        }
    ],
    overvalued: [
        {
            name: "Yandy Díaz",
            nameZh: "泡沫嫌疑",
            team: "TB Rays",
            position: "1B",
            avg: 0.300,
            xba: 0.268,
            barrel: 6.2,
            hardHit: 38.5,
            babip: 0.348,
            exitVelo: 87.2,
            xwoba: 0.318,
            diagnosis: "極高 BABIP 推升表面數據，但 Barrel% 跌至個位數暴露研發實力不足。價格已遠超內在價值。",
            category: "overvalued"
        },
        {
            name: "Luis Arraez",
            nameZh: "接觸型溢價",
            team: "SD",
            position: "1B/DH",
            avg: 0.314,
            xba: 0.289,
            barrel: 2.1,
            hardHit: 26.8,
            babip: 0.352,
            exitVelo: 84.6,
            xwoba: 0.310,
            diagnosis: "接觸率極高但幾乎無 Barrel 能力，仰賴 BABIP 運氣維持高打擊率。缺乏長打的「收益型資產」有下修風險。",
            category: "overvalued"
        },
        {
            name: "Nico Hoerner",
            nameZh: "速度溢價",
            team: "CHC",
            position: "2B",
            avg: 0.285,
            xba: 0.258,
            barrel: 3.8,
            hardHit: 30.2,
            babip: 0.338,
            exitVelo: 85.9,
            xwoba: 0.305,
            diagnosis: "跑壘速度部分支撐 BABIP，但低 Barrel% 與低 Hard-Hit% 顯示資本支出嚴重不足。股價含速度溢價。",
            category: "overvalued"
        }
    ]
};

// Combine all players for convenience
const ALL_PLAYERS = [...PLAYERS_DATA.undervalued, ...PLAYERS_DATA.overvalued];

// ============================================
// 2. UTILITY FUNCTIONS
// ============================================

function formatAvg(val) {
    return val.toFixed(3).replace(/^0/, '');
}

function formatPct(val) {
    return val.toFixed(1) + '%';
}

function getValueGap(player) {
    return Math.round((player.xba - player.avg) * 1000);
}

function getGapClass(gap) {
    if (gap > 0) return 'gap-positive';
    if (gap < 0) return 'gap-negative';
    return '';
}

function getStatClass(val, thresholdHigh, thresholdLow) {
    if (val >= thresholdHigh) return 'stat-positive';
    if (val <= thresholdLow) return 'stat-negative';
    return 'stat-neutral';
}

// ============================================
// 3. CHART CONFIGURATION & RENDERING
// ============================================

// Chart.js Global Defaults
Chart.defaults.color = '#9CA3AF';
Chart.defaults.borderColor = 'rgba(255, 255, 255, 0.06)';
Chart.defaults.font.family = "'Inter', 'Noto Sans TC', sans-serif";

// -- 3A. Scatter Plot: Price (AVG) vs Value (xBA) --
function createScatterChart() {
    const ctx = document.getElementById('scatterChart').getContext('2d');

    const underData = PLAYERS_DATA.undervalued.map(p => ({
        x: p.avg,
        y: p.xba,
        label: p.name,
        barrel: p.barrel,
        gap: getValueGap(p)
    }));

    const overData = PLAYERS_DATA.overvalued.map(p => ({
        x: p.avg,
        y: p.xba,
        label: p.name,
        barrel: p.barrel,
        gap: getValueGap(p)
    }));

    window.scatterChart = new Chart(ctx, {
        type: 'scatter',
        data: {
            datasets: [
                {
                    label: '低估 (Value Buy)',
                    data: underData,
                    backgroundColor: 'rgba(52, 211, 153, 0.8)',
                    borderColor: 'rgba(52, 211, 153, 1)',
                    borderWidth: 2,
                    pointRadius: 10,
                    pointHoverRadius: 14,
                    pointStyle: 'circle',
                    hoverBorderWidth: 3
                },
                {
                    label: '高估 (Overvalued)',
                    data: overData,
                    backgroundColor: 'rgba(248, 113, 113, 0.8)',
                    borderColor: 'rgba(248, 113, 113, 1)',
                    borderWidth: 2,
                    pointRadius: 10,
                    pointHoverRadius: 14,
                    pointStyle: 'triangle',
                    hoverBorderWidth: 3
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'nearest',
                intersect: true
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(17, 24, 39, 0.95)',
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderWidth: 1,
                    cornerRadius: 12,
                    padding: 16,
                    titleFont: { size: 14, weight: 'bold' },
                    bodyFont: { size: 12 },
                    callbacks: {
                        title: (items) => items[0].raw.label,
                        label: (item) => {
                            const d = item.raw;
                            return [
                                `AVG (價格): ${formatAvg(d.x)}`,
                                `xBA (價值): ${formatAvg(d.y)}`,
                                `Value Gap: ${d.gap > 0 ? '+' : ''}${d.gap} pts`,
                                `Barrel%: ${d.barrel}%`
                            ];
                        }
                    }
                },
                annotation: {
                    annotations: {
                        diagonalLine: {
                            type: 'line',
                            xMin: 0.180,
                            xMax: 0.340,
                            yMin: 0.180,
                            yMax: 0.340,
                            borderColor: 'rgba(255, 255, 255, 0.2)',
                            borderWidth: 2,
                            borderDash: [8, 4],
                            label: {
                                display: true,
                                content: '公允價值線 (Fair Value)',
                                position: 'end',
                                backgroundColor: 'rgba(17, 24, 39, 0.8)',
                                color: '#9CA3AF',
                                font: { size: 11, weight: '500' },
                                padding: 6
                            }
                        },
                        undervaluedZone: {
                            type: 'label',
                            xValue: 0.200,
                            yValue: 0.310,
                            content: ['⬆ 低估區域', 'Undervalued Zone'],
                            color: 'rgba(52, 211, 153, 0.6)',
                            font: { size: 12, weight: '600' }
                        },
                        overvaluedZone: {
                            type: 'label',
                            xValue: 0.310,
                            yValue: 0.240,
                            content: ['⬇ 高估區域', 'Overvalued Zone'],
                            color: 'rgba(248, 113, 113, 0.6)',
                            font: { size: 12, weight: '600' }
                        }
                    }
                }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'AVG — 市場價格 (Market Price)',
                        font: { size: 13, weight: '600' },
                        color: '#FBBF24',
                        padding: 12
                    },
                    min: 0.180,
                    max: 0.340,
                    ticks: {
                        callback: (v) => formatAvg(v),
                        stepSize: 0.020,
                        font: { family: "'JetBrains Mono', monospace", size: 11 }
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.04)'
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'xBA — 內在價值 (Intrinsic Value)',
                        font: { size: 13, weight: '600' },
                        color: '#34D399',
                        padding: 12
                    },
                    min: 0.230,
                    max: 0.310,
                    ticks: {
                        callback: (v) => formatAvg(v),
                        stepSize: 0.010,
                        font: { family: "'JetBrains Mono', monospace", size: 11 }
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.04)'
                    }
                }
            }
        }
    });
}

// -- 3B. Value Gap Horizontal Bar Chart --
function createValueGapChart() {
    const ctx = document.getElementById('valueGapChart').getContext('2d');

    // Sort all players by value gap
    const sorted = [...ALL_PLAYERS].sort((a, b) => getValueGap(b) - getValueGap(a));

    const labels = sorted.map(p => p.name);
    const gaps = sorted.map(p => getValueGap(p));
    const colors = sorted.map(p =>
        p.category === 'undervalued' ? 'rgba(52, 211, 153, 0.8)' : 'rgba(248, 113, 113, 0.8)'
    );
    const borderColors = sorted.map(p =>
        p.category === 'undervalued' ? 'rgba(52, 211, 153, 1)' : 'rgba(248, 113, 113, 1)'
    );

    window.valueGapChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Value Gap (xBA - AVG) in points',
                data: gaps,
                backgroundColor: colors,
                borderColor: borderColors,
                borderWidth: 1,
                borderRadius: 6,
                borderSkipped: false
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(17, 24, 39, 0.95)',
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderWidth: 1,
                    cornerRadius: 12,
                    padding: 14,
                    callbacks: {
                        label: (item) => {
                            const val = item.raw;
                            return `${val > 0 ? '+' : ''}${val} pts (${val > 0 ? '低估' : '高估'})`;
                        }
                    }
                },
                annotation: {
                    annotations: {
                        zeroLine: {
                            type: 'line',
                            xMin: 0,
                            xMax: 0,
                            borderColor: 'rgba(255, 255, 255, 0.3)',
                            borderWidth: 2,
                            borderDash: [4, 4]
                        }
                    }
                }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Value Gap (points)',
                        font: { size: 11, weight: '500' }
                    },
                    grid: { color: 'rgba(255, 255, 255, 0.04)' },
                    ticks: {
                        callback: (v) => (v > 0 ? '+' : '') + v,
                        font: { family: "'JetBrains Mono', monospace", size: 10 }
                    }
                },
                y: {
                    grid: { display: false },
                    ticks: {
                        font: { size: 11, weight: '500' }
                    }
                }
            }
        }
    });
}

// -- 3C. Barrel% & Hard-Hit% Grouped Bar Chart --
function createBarrelChart() {
    const ctx = document.getElementById('barrelChart').getContext('2d');

    const allSorted = [...ALL_PLAYERS].sort((a, b) => b.barrel - a.barrel);
    const labels = allSorted.map(p => p.name);

    window.barrelChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Barrel%',
                    data: allSorted.map(p => p.barrel),
                    backgroundColor: 'rgba(167, 139, 250, 0.7)',
                    borderColor: 'rgba(167, 139, 250, 1)',
                    borderWidth: 1,
                    borderRadius: 4,
                    borderSkipped: false
                },
                {
                    label: 'Hard-Hit%',
                    data: allSorted.map(p => p.hardHit),
                    backgroundColor: 'rgba(96, 165, 250, 0.5)',
                    borderColor: 'rgba(96, 165, 250, 1)',
                    borderWidth: 1,
                    borderRadius: 4,
                    borderSkipped: false
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        usePointStyle: true,
                        pointStyle: 'rect',
                        padding: 16,
                        font: { size: 11 }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(17, 24, 39, 0.95)',
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderWidth: 1,
                    cornerRadius: 12,
                    padding: 14,
                    callbacks: {
                        label: (item) => `${item.dataset.label}: ${item.raw}%`
                    }
                }
            },
            scales: {
                x: {
                    grid: { display: false },
                    ticks: {
                        font: { size: 10 },
                        maxRotation: 45,
                        minRotation: 45
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: '%',
                        font: { size: 11 }
                    },
                    grid: { color: 'rgba(255, 255, 255, 0.04)' },
                    ticks: {
                        callback: (v) => v + '%',
                        font: { family: "'JetBrains Mono', monospace", size: 10 }
                    }
                }
            }
        }
    });
}

// -- 3D. Radar Chart (Player Comparison) --
function createRadarChart(player1, player2) {
    const ctx = document.getElementById('radarChart').getContext('2d');

    // Destroy existing chart
    if (window.radarChart && typeof window.radarChart.destroy === 'function') {
        window.radarChart.destroy();
    }

    const labels = ['xBA\n(內在價值)', 'Barrel%\n(研發實力)', 'Hard-Hit%\n(基本面)', 'Exit Velo\n(出口速度)', 'xwOBA\n(綜合預期)', 'BABIP\n(運氣指標)'];

    // Normalize data to 0-100 scale for radar
    function normalize(p) {
        return [
            ((p.xba - 0.200) / 0.120) * 100,       // xBA: 0.200-0.320 → 0-100
            (p.barrel / 25) * 100,                   // Barrel%: 0-25 → 0-100
            ((p.hardHit - 20) / 40) * 100,           // HH%: 20-60 → 0-100
            ((p.exitVelo - 82) / 15) * 100,          // EV: 82-97 → 0-100
            ((p.xwoba - 0.280) / 0.120) * 100,      // xwOBA: 0.280-0.400 → 0-100
            ((p.babip - 0.200) / 0.180) * 100        // BABIP: 0.200-0.380 → 0-100
        ];
    }

    const datasets = [];

    if (player1) {
        datasets.push({
            label: player1.name,
            data: normalize(player1),
            backgroundColor: 'rgba(52, 211, 153, 0.15)',
            borderColor: 'rgba(52, 211, 153, 0.8)',
            borderWidth: 2,
            pointBackgroundColor: 'rgba(52, 211, 153, 1)',
            pointBorderColor: '#fff',
            pointBorderWidth: 1,
            pointRadius: 5,
            pointHoverRadius: 7
        });
    }

    if (player2) {
        datasets.push({
            label: player2.name,
            data: normalize(player2),
            backgroundColor: 'rgba(248, 113, 113, 0.15)',
            borderColor: 'rgba(248, 113, 113, 0.8)',
            borderWidth: 2,
            pointBackgroundColor: 'rgba(248, 113, 113, 1)',
            pointBorderColor: '#fff',
            pointBorderWidth: 1,
            pointRadius: 5,
            pointHoverRadius: 7
        });
    }

    window.radarChart = new Chart(ctx, {
        type: 'radar',
        data: {
            labels: labels,
            datasets: datasets
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        usePointStyle: true,
                        padding: 20,
                        font: { size: 12, weight: '600' }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(17, 24, 39, 0.95)',
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderWidth: 1,
                    cornerRadius: 12,
                    padding: 14,
                    callbacks: {
                        label: (item) => `${item.dataset.label}: ${item.raw.toFixed(0)}%ile`
                    }
                }
            },
            scales: {
                r: {
                    angleLines: {
                        color: 'rgba(255, 255, 255, 0.06)'
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.06)'
                    },
                    pointLabels: {
                        color: '#9CA3AF',
                        font: { size: 11, weight: '500' }
                    },
                    ticks: {
                        display: false
                    },
                    suggestedMin: 0,
                    suggestedMax: 100
                }
            }
        }
    });
}

// ============================================
// 4. TABLE RENDERING
// ============================================

function renderTable(containerId, players) {
    const tbody = document.getElementById(containerId);
    tbody.innerHTML = '';

    players.forEach((player, idx) => {
        const gap = getValueGap(player);
        const row = document.createElement('tr');
        row.style.animationDelay = `${idx * 80}ms`;
        row.classList.add('table-row-animate');

        row.innerHTML = `
            <td>
                <span class="player-name">${player.name}</span>
                <span class="player-position">${player.position}</span>
            </td>
            <td><span class="stat-neutral">${player.team}</span></td>
            <td><span class="stat-value stat-neutral">${formatAvg(player.avg)}</span></td>
            <td><span class="stat-value ${player.category === 'undervalued' ? 'stat-positive' : 'stat-warning'}">${formatAvg(player.xba)}</span></td>
            <td>
                <span class="gap-badge ${getGapClass(gap)}">${gap > 0 ? '+' : ''}${gap} pts</span>
            </td>
            <td><span class="stat-value ${getStatClass(player.barrel, 12, 5)}">${formatPct(player.barrel)}</span></td>
            <td><span class="stat-value ${getStatClass(player.hardHit, 42, 32)}">${formatPct(player.hardHit)}</span></td>
            <td><span class="stat-value ${player.babip < 0.270 ? 'stat-positive' : player.babip > 0.330 ? 'stat-negative' : 'stat-neutral'}">${formatAvg(player.babip)}</span></td>
            <td><span class="diagnosis-text">${player.diagnosis}</span></td>
        `;

        tbody.appendChild(row);
    });
}

// ============================================
// 5. RADAR SELECT POPULATION
// ============================================

function populateRadarSelects() {
    const select1 = document.getElementById('radar-player-1');
    const select2 = document.getElementById('radar-player-2');

    ALL_PLAYERS.forEach((p, i) => {
        const opt1 = document.createElement('option');
        opt1.value = i;
        opt1.textContent = `${p.name} (${p.team})`;
        select1.appendChild(opt1);

        const opt2 = document.createElement('option');
        opt2.value = i;
        opt2.textContent = `${p.name} (${p.team})`;
        select2.appendChild(opt2);
    });

    // Default selections
    select1.value = '0'; // Salvador Perez
    select2.value = '5'; // Yandy Díaz

    function updateRadar() {
        const p1 = select1.value !== '' ? ALL_PLAYERS[parseInt(select1.value)] : null;
        const p2 = select2.value !== '' ? ALL_PLAYERS[parseInt(select2.value)] : null;
        createRadarChart(p1, p2);
    }

    select1.addEventListener('change', updateRadar);
    select2.addEventListener('change', updateRadar);

    updateRadar();
}

// ============================================
// 6. KPI COUNTER ANIMATION
// ============================================

function animateCounters() {
    const kpiValues = document.querySelectorAll('.kpi-value');

    kpiValues.forEach(el => {
        const target = parseFloat(el.dataset.count);
        const isDecimal = target % 1 !== 0;
        const duration = 1500;
        const startTime = performance.now();

        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic

            const current = target * eased;

            if (isDecimal) {
                el.textContent = current.toFixed(1);
            } else {
                el.textContent = Math.round(current);
            }

            if (progress < 1) {
                requestAnimationFrame(update);
            }
        }

        requestAnimationFrame(update);
    });
}

// ============================================
// 7. SCROLL REVEAL ANIMATION
// ============================================

function initScrollReveal() {
    const sections = document.querySelectorAll('.section');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    sections.forEach(section => observer.observe(section));
}

// ============================================
// 8. NAVIGATION - Active Link Tracking
// ============================================

function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.section');

    // Click handlers
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').substring(1);
            const targetSection = document.getElementById(targetId);
            if (targetSection) {
                const headerHeight = document.querySelector('.header').offsetHeight;
                const targetPos = targetSection.offsetTop - headerHeight - 20;
                window.scrollTo({ top: targetPos, behavior: 'smooth' });
            }
        });
    });

    // Scroll tracking
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.id;
                navLinks.forEach(link => {
                    link.classList.toggle('active', link.dataset.section === id);
                });
            }
        });
    }, {
        threshold: 0.3,
        rootMargin: '-80px 0px -50% 0px'
    });

    sections.forEach(section => {
        if (section.id) observer.observe(section);
    });
}

// ============================================
// 9. SCATTER CHART FILTER BUTTONS
// ============================================

function initScatterFilters() {
    const buttons = document.querySelectorAll('.chart-btn');

    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            buttons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.dataset.filter;
            const chart = window.scatterChart;

            if (filter === 'all') {
                chart.data.datasets[0].hidden = false;
                chart.data.datasets[1].hidden = false;
            } else if (filter === 'undervalued') {
                chart.data.datasets[0].hidden = false;
                chart.data.datasets[1].hidden = true;
            } else if (filter === 'overvalued') {
                chart.data.datasets[0].hidden = true;
                chart.data.datasets[1].hidden = false;
            }

            chart.update('active');
        });
    });
}

// ============================================
// 10. TABLE SORTING
// ============================================

function initTableSorting() {
    const tables = document.querySelectorAll('.data-table');

    tables.forEach(table => {
        const headers = table.querySelectorAll('th.sortable');
        const tbody = table.querySelector('tbody');

        headers.forEach(th => {
            let ascending = true;

            th.addEventListener('click', () => {
                const sortKey = th.dataset.sort;
                const rows = Array.from(tbody.querySelectorAll('tr'));

                rows.sort((a, b) => {
                    let aVal, bVal;
                    const colIdx = Array.from(th.parentNode.children).indexOf(th);
                    const aCells = a.querySelectorAll('td');
                    const bCells = b.querySelectorAll('td');

                    if (sortKey === 'name' || sortKey === 'team') {
                        aVal = aCells[colIdx].textContent.trim();
                        bVal = bCells[colIdx].textContent.trim();
                        return ascending ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
                    } else {
                        aVal = parseFloat(aCells[colIdx].textContent.replace(/[^0-9.\-]/g, ''));
                        bVal = parseFloat(bCells[colIdx].textContent.replace(/[^0-9.\-]/g, ''));
                        return ascending ? aVal - bVal : bVal - aVal;
                    }
                });

                rows.forEach(row => tbody.appendChild(row));
                ascending = !ascending;

                // Visual indicator
                headers.forEach(h => h.style.color = '');
                th.style.color = '#60A5FA';
            });
        });
    });
}

// ============================================
// 11. HEADER SCROLL EFFECT
// ============================================

function initHeaderScroll() {
    const header = document.querySelector('.header');
    let lastScroll = 0;

    window.addEventListener('scroll', () => {
        const currentScroll = window.scrollY;

        if (currentScroll > 100) {
            header.style.background = 'rgba(11, 15, 26, 0.95)';
            header.style.borderBottomColor = 'rgba(255, 255, 255, 0.08)';
        } else {
            header.style.background = 'rgba(11, 15, 26, 0.8)';
            header.style.borderBottomColor = 'rgba(255, 255, 255, 0.05)';
        }

        lastScroll = currentScroll;
    }, { passive: true });
}

// ============================================
// 12. ADD TABLE ROW ANIMATION STYLES
// ============================================

function addDynamicStyles() {
    const style = document.createElement('style');
    style.textContent = `
        .table-row-animate {
            animation: tableRowIn 0.5s ease-out forwards;
            opacity: 0;
        }
        @keyframes tableRowIn {
            from {
                opacity: 0;
                transform: translateX(-20px);
            }
            to {
                opacity: 1;
                transform: translateX(0);
            }
        }
        
        .kpi-card {
            animation: kpiIn 0.6s ease-out forwards;
            opacity: 0;
        }
        .kpi-card:nth-child(1) { animation-delay: 100ms; }
        .kpi-card:nth-child(2) { animation-delay: 200ms; }
        .kpi-card:nth-child(3) { animation-delay: 300ms; }
        .kpi-card:nth-child(4) { animation-delay: 400ms; }
        
        @keyframes kpiIn {
            from {
                opacity: 0;
                transform: translateY(20px) scale(0.95);
            }
            to {
                opacity: 1;
                transform: translateY(0) scale(1);
            }
        }
        
        .framework-card {
            animation: frameworkIn 0.5s ease-out forwards;
            opacity: 0;
        }
        .framework-card:nth-child(1) { animation-delay: 200ms; }
        .framework-card:nth-child(2) { animation-delay: 300ms; }
        .framework-card:nth-child(3) { animation-delay: 400ms; }
        .framework-card:nth-child(4) { animation-delay: 500ms; }
        
        @keyframes frameworkIn {
            from {
                opacity: 0;
                transform: translateY(16px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }

        .column-card {
            transition: transform 0.3s ease, border-color 0.3s ease;
        }
        .column-card:hover {
            transform: translateY(-3px);
        }

        .method-card {
            transition: transform 0.3s ease, border-color 0.3s ease;
        }
        .method-card:hover {
            transform: translateY(-2px);
            border-color: rgba(96, 165, 250, 0.3);
        }

        /* Sortable header indicator */
        th.sortable::after {
            content: ' ↕';
            font-size: 0.7rem;
            opacity: 0.4;
        }
        th.sortable:hover::after {
            opacity: 1;
        }
    `;
    document.head.appendChild(style);
}

// ============================================
// 13. INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    // Add dynamic CSS
    addDynamicStyles();

    // Render tables
    renderTable('undervalued-body', PLAYERS_DATA.undervalued);
    renderTable('overvalued-body', PLAYERS_DATA.overvalued);

    // Create charts
    createScatterChart();
    createValueGapChart();
    createBarrelChart();

    // Populate radar selects & create initial radar
    populateRadarSelects();

    // Animations
    animateCounters();
    initScrollReveal();

    // Interactions
    initNavigation();
    initScatterFilters();
    initTableSorting();
    initHeaderScroll();

    // Make first section visible immediately
    setTimeout(() => {
        document.getElementById('overview').classList.add('visible');
    }, 100);

    console.log('⚾ Baseball Intrinsic Value Analysis System initialized.');
    console.log('📊 "Price is what you pay. Value is what you get." — Warren Buffett');
});
