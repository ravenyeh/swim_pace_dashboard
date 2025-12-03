// 世界紀錄數據（2024年 LCM）- 每100m的配速（秒）
const wrPaces = {
    50: 20.91,
    100: 46.80,
    200: 51.00,
    400: 53.06,
    800: 56.52,
    1500: 58.05,
    3000: 58.05
};

const distances = [50, 100, 200, 400, 800, 1500, 3000];

function secondsToTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.round(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function timeToSeconds(timeStr) {
    const parts = timeStr.trim().split(':');
    if (parts.length !== 2) return null;
    const mins = parseInt(parts[0]);
    const secs = parseInt(parts[1]);
    if (isNaN(mins) || isNaN(secs)) return null;
    return mins * 60 + secs;
}

function calculatePacePerHundred(timeSeconds, distance) {
    return (timeSeconds / distance) * 100;
}

function calculateSpeedRatio(userTimeSeconds, userDistance) {
    const userPace = calculatePacePerHundred(userTimeSeconds, userDistance);
    const wrPace = wrPaces[userDistance];
    return userPace / wrPace;
}

function calculateCSS(userTimeSeconds, userDistance, speedRatio) {
    const pace1500wr = wrPaces[1500];
    const cssWr = pace1500wr * 0.94;
    return cssWr * speedRatio;
}

function calculatePace() {
    const distanceSelect = document.getElementById('distance');
    const minutesInput = document.getElementById('minutes');
    const poolType = document.getElementById('poolType');

    const baseDistance = parseInt(distanceSelect.value);
    const timeStr = minutesInput.value;
    const timeSeconds = timeToSeconds(timeStr);

    if (timeSeconds === null || timeSeconds <= 0) {
        showWarning('請輸入有效的時間格式，例如: 20:30');
        return;
    }

    const speedRatio = calculateSpeedRatio(timeSeconds, baseDistance);
    const basePace = calculatePacePerHundred(timeSeconds, baseDistance);
    const css = calculateCSS(timeSeconds, baseDistance, speedRatio);

    const trainingSpeeds = {
        e: css * 1.15,
        l: css * 1.10,
        m: css * 1.05,
        t: css * 1.00,
        i: css * 0.92,
        s: css * 0.82
    };

    const allDistancePaces = {};
    distances.forEach(distance => {
        const wrPace = wrPaces[distance];
        allDistancePaces[distance] = wrPace * speedRatio;
    });

    displayResults(allDistancePaces, css, basePace, trainingSpeeds);
}

function displayResults(allDistancePaces, css, basePace, trainingSpeeds) {
    const resultsContainer = document.getElementById('resultsContainer');
    const emptyState = document.getElementById('emptyState');

    emptyState.style.display = 'none';
    resultsContainer.style.display = 'block';

    document.getElementById('cssValue').textContent = secondsToTime(css);
    document.getElementById('cssDesc').textContent =
        `臨界泳速: ${secondsToTime(css)}/100m - 這是你能維持30-40分鐘的最快配速，是有氧/無氧訓練的分界線。`;

    document.getElementById('basePaceValue').textContent = secondsToTime(basePace);
    document.getElementById('basePaceDesc').textContent =
        `根據你輸入的 ${document.getElementById('distance').value}m 成績計算的配速。`;

    generateDistanceTable(allDistancePaces);
    generateIntensityTable(trainingSpeeds, css);
}

function generateDistanceTable(allDistancePaces) {
    const tbody = document.getElementById('distanceTableBody');
    tbody.innerHTML = '';

    distances.forEach(distance => {
        const basePace = allDistancePaces[distance];

        const row = document.createElement('tr');
        row.innerHTML = `
            <td class="distance-col">${distance}m</td>
            <td class="pace-value">${secondsToTime(basePace * 1.15)}</td>
            <td class="pace-value">${secondsToTime(basePace * 1.10)}</td>
            <td class="pace-value">${secondsToTime(basePace * 1.05)}</td>
            <td class="pace-value">${secondsToTime(basePace * 1.00)}</td>
            <td class="pace-value">${secondsToTime(basePace * 0.92)}</td>
            <td class="pace-value">${secondsToTime(basePace * 0.82)}</td>
        `;
        tbody.appendChild(row);
    });
}

function generateIntensityTable(trainingSpeeds, css) {
    const container = document.getElementById('intensityTable');
    container.innerHTML = '';

    const intensities = [
        {
            key: 'e',
            name: 'E-pace',
            fullName: 'Easy (恢復)',
            effort: '60-75%',
            description: '輕鬆配速，用於恢復日和基礎耐力訓練。心率低，長時間訓練',
            pace: trainingSpeeds.e
        },
        {
            key: 'l',
            name: 'L-pace',
            fullName: 'Long (長距離)',
            effort: '75-85%',
            description: '長距離訓練配速，建立有氧基礎和耐力。適合45分鐘以上',
            pace: trainingSpeeds.l
        },
        {
            key: 'm',
            name: 'M-pace',
            fullName: 'Moderate (有氧)',
            effort: '85-90%',
            description: '中等強度有氧訓練，提高有氧能力。適合30-45分鐘',
            pace: trainingSpeeds.m
        },
        {
            key: 't',
            name: 'T-pace',
            fullName: 'Threshold (臨界)',
            effort: '90-95%',
            description: '臨界速度 = CSS，乳酸閾值訓練。適合20-30分鐘',
            pace: trainingSpeeds.t
        },
        {
            key: 'i',
            name: 'I-pace',
            fullName: 'Interval (間歇)',
            effort: '95-100%',
            description: '高強度間歇訓練，刺激VO2max。短距離重複，如8x100m',
            pace: trainingSpeeds.i
        },
        {
            key: 's',
            name: 'S-pace',
            fullName: 'Sprint (衝刺)',
            effort: '100%+',
            description: '短距離全力衝刺，如25-50m反覆。恢復時間充足',
            pace: trainingSpeeds.s
        }
    ];

    intensities.forEach(intensity => {
        const div = document.createElement('div');
        div.className = `intensity-row ${intensity.key}`;
        div.innerHTML = `
            <div class="intensity-label">${intensity.name}</div>
            <div class="intensity-desc">
                <strong>${intensity.fullName}</strong> (${intensity.effort})<br>
                ${intensity.description}
            </div>
            <div class="intensity-pace">${secondsToTime(intensity.pace)}/100m</div>
        `;
        container.appendChild(div);
    });
}

function showWarning(message) {
    const warningBox = document.getElementById('warningBox');
    warningBox.textContent = message;
    warningBox.style.display = 'block';
    document.getElementById('resultsContainer').style.display = 'none';
    document.getElementById('emptyState').style.display = 'block';
}

function resetForm() {
    document.getElementById('distance').value = '100';
    document.getElementById('minutes').value = '2:15';
    document.getElementById('poolType').value = 'scm';
    document.getElementById('resultsContainer').style.display = 'none';
    document.getElementById('emptyState').style.display = 'block';
    document.getElementById('warningBox').style.display = 'none';
}

document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('minutes').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') calculatePace();
    });
});
