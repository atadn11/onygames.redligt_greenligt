const character = document.getElementById('character');
const player = document.getElementById('player');
const messageDisplay = document.getElementById('message');
const statusText = document.getElementById('status-text');
const gameContainer = document.querySelector('.game-area');
const levelDisplay = document.getElementById('current-level');
const scoreDisplay = document.getElementById('score');
const restartButton = document.getElementById('restart-button');

let gameState = 'waiting'; // waiting, green, red, gameover
let turnTimerId = null;
let playerPosition = 0;
let currentLevel = 1;
let score = 0;

const levelConfig = [
    { level: 1, greenMin: 3000, greenMax: 7000, red: 4000, moveDist: 100 },
    { level: 2, greenMin: 2500, greenMax: 6000, red: 3500, moveDist: 80 },
    { level: 3, greenMin: 2000, greenMax: 5000, red: 3000, moveDist: 60 },
    { level: 4, greenMin: 1500, greenMax: 4000, red: 2500, moveDist: 50 },
    { level: 5, greenMin: 1200, greenMax: 3500, red: 2000, moveDist: 40 },
];

function applyLevelSettings(level) {
    const config = levelConfig.find(c => c.level === level) || levelConfig[levelConfig.length - 1];
    greenPhaseDurationMin = config.greenMin;
    greenPhaseDurationMax = config.greenMax;
    redPhaseDuration = config.red;
    playerMoveDistance = config.moveDist;
}

let greenPhaseDurationMin, greenPhaseDurationMax, redPhaseDuration, playerMoveDistance;

function updateGameUI() {
    levelDisplay.textContent = currentLevel;
    scoreDisplay.textContent = score;

    switch (gameState) {
        case 'waiting':
            statusText.textContent = 'منتظر شروع...';
            restartButton.style.display = 'none';
            break;
        case 'green':
            statusText.textContent = 'چراغ سبز - حرکت کن!';
            restartButton.style.display = 'none';
            break;
        case 'red':
            statusText.textContent = 'چراغ قرمز - بایست!';
            restartButton.style.display = 'none';
            break;
        case 'gameover':
            statusText.textContent = 'شکست خوردی!';
            restartButton.style.display = 'inline-block';
            break;
    }
    player.style.left = `${playerPosition}px`;
}

function setCharacterState(state) {
    if (state === 'green') {
        character.classList.remove('facing-player');
        character.classList.add('facing-away');
        character.classList.remove('red-clothes');
        character.classList.add('green-clothes');
    } else if (state === 'red') {
        character.classList.remove('facing-away');
        character.classList.add('facing-player');
        character.classList.remove('green-clothes');
        character.classList.add('red-clothes');
    }
}

function startGame() {
    gameState = 'waiting';
    playerPosition = 0;
    player.style.left = '0px';
    currentLevel = 1;
    score = 0;
    applyLevelSettings(currentLevel);
    messageDisplay.textContent = '';
    updateGameUI();
    setCharacterState('green');

    if (turnTimerId) clearTimeout(turnTimerId);

    const initialWait = Math.random() * 1000 + 500;
    turnTimerId = setTimeout(startRedPhase, initialWait);
}

function startRedPhase() {
    gameState = 'red';
    updateGameUI();
    setCharacterState('red');

    if (turnTimerId) clearTimeout(turnTimerId);
    turnTimerId = setTimeout(startGreenPhase, redPhaseDuration);
}

function startGreenPhase() {
    gameState = 'green';
    updateGameUI();
    setCharacterState('green');

    if (turnTimerId) clearTimeout(turnTimerId);
    const greenDuration = Math.random() * (greenPhaseDurationMax - greenPhaseDurationMin) + greenPhaseDurationMin;
    turnTimerId = setTimeout(startRedPhase, greenDuration);
}

function gameOver() {
    gameState = 'gameover';
    updateGameUI();
    messageDisplay.textContent = 'حرکت در زمان چراغ قرمز باعث باخت شد!';
    if (turnTimerId) clearTimeout(turnTimerId);
}

function winLevel() {
    score++;
    currentLevel++;
    applyLevelSettings(currentLevel);

    playerPosition = 0;
    player.style.left = '0px';

    messageDisplay.textContent = `تبریک! مرحله ${currentLevel} شروع شد.`;
    messageDisplay.style.color = '#27ae60';
    gameState = 'waiting';
    updateGameUI();
    setCharacterState('green');

    if (turnTimerId) clearTimeout(turnTimerId);
    const initialWait = Math.random() * 1000 + 500;
    turnTimerId = setTimeout(startRedPhase, initialWait);
}

let spacePressed = false;
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !spacePressed && (gameState === 'green' || gameState === 'red')) {
        e.preventDefault();
        spacePressed = true;

        if (gameState === 'green') {
            movePlayer();
        } else if (gameState === 'red') {
            gameOver();
        }
    }
});
document.addEventListener('keyup', (e) => {
    if (e.code === 'Space') {
        spacePressed = false;
    }
});

function movePlayer() {
    playerPosition += playerMoveDistance;
    const maxPos = gameContainer.offsetWidth - player.offsetWidth - 10;
    if (playerPosition > maxPos) playerPosition = maxPos;

    player.style.left = playerPosition + 'px';

    if (playerPosition >= maxPos) {
        winLevel();
    }
}

restartButton.addEventListener('click', () => {
    messageDisplay.style.color = '#e74c3c';
    messageDisplay.textContent = '';
    startGame();
});

// شروع بازی هنگام بارگذاری صفحه
startGame();