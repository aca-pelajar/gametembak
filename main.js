const usernameInput = document.getElementById("username");
const startBtn = document.getElementById("start-btn");
const instructionBtn = document.getElementById("instruction-btn");
const instructionPopup = document.getElementById("instruction-popup");
const closeInstruction = document.getElementById("close-instruction");
const gameScreen = document.getElementById("game-screen");
const welcomeScreen = document.getElementById("welcome-screen");
const playerNameDisplay = document.getElementById("player-name");
const timerDisplay = document.getElementById("timer");
const scoreDisplay = document.getElementById("score");
const gameCanvas = document.getElementById("gameCanvas");
const ctx = gameCanvas.getContext("2d");
const pauseBtn = document.getElementById("pause-btn");
const pausePopup = document.getElementById("pause-popup");
const continueBtn = document.getElementById("continue-btn");
const restartBtn = document.getElementById("restart-btn");
const saveScoreBtn = document.getElementById("save-score");
const gameoverPopup = document.getElementById("gameover-popup");

// Game state
let timer = 0;
let score = 0;
let gameInterval;
let countdown;
let animationFrame;
let lastTime = 0;
let targets = [];
let gunPosition = { x: 500, y: 550 };
let isPaused = false;
let gameHistory = [];

let selectedGun = 'gun1';
let selectedTarget = 'target1';

// Colors for different guns and targets
const gunColors = {
    gun1: '#00ff00',  // Hijau
    gun2: '#ff0000'   // Merah
};

const targetColors = {
    target1: '#ffff00',  // Kuning
    target2: '#ff00ff',  // Magenta
    target3: '#00ffff'   // Cyan
};

// Event listeners for gun and target selection
document.querySelectorAll('input[name="gun"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
        selectedGun = e.target.value;
    });
});

document.querySelectorAll('input[name="target"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
        selectedTarget = e.target.value;
    });
});

usernameInput.addEventListener("input", () => {
    startBtn.disabled = !usernameInput.value.trim();
});

instructionBtn.addEventListener("click", () => {
    instructionPopup.classList.remove("hidden");
});

closeInstruction.addEventListener("click", () => {
    instructionPopup.classList.add("hidden");
});

// Mouse movement handler
gameCanvas.addEventListener('mousemove', (e) => {
    const rect = gameCanvas.getBoundingClientRect();
    gunPosition.x = e.clientX - rect.left;
});

// Tambahkan event listener untuk tombol ESC
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && timer > 0) {
        togglePause();
    }
});

// Fungsi pause game
function togglePause() {
    isPaused = !isPaused;
    if (isPaused) {
        pausePopup.classList.remove('hidden');
        cancelAnimationFrame(animationFrame);
        clearInterval(gameInterval);
    } else {
        pausePopup.classList.add('hidden');
        lastTime = 0;
        animationFrame = requestAnimationFrame(draw);
        startGameInterval();
    }
}

// Event listener untuk tombol pause
pauseBtn.addEventListener('click', togglePause);

// Event listener untuk tombol continue
continueBtn.addEventListener('click', () => {
    togglePause();
});

// Event listener untuk tombol restart
restartBtn.addEventListener('click', () => {
    gameoverPopup.classList.add('hidden');
    welcomeScreen.classList.remove('hidden');
    gameScreen.classList.add('hidden');
    isPaused = false;
});

// Event listener untuk tombol save score
saveScoreBtn.addEventListener('click', () => {
    const gameData = {
        playerName: playerNameDisplay.textContent,
        score: score,
        date: new Date().toLocaleString()
    };
    gameHistory.push(gameData);
    
    // Update history display
    const historyList = document.getElementById('history-list');
    const listItem = document.createElement('li');
    listItem.textContent = `${gameData.playerName} - Score: ${gameData.score} - ${gameData.date}`;
    historyList.appendChild(listItem);
    
    // Disable save button after saving
    saveScoreBtn.disabled = true;
});

function checkTargetHit() {
    for (let target of targets) {
        const distance = Math.sqrt(
            Math.pow(gunPosition.x - target.x, 2) + 
            Math.pow(gunPosition.y - target.y, 2)
        );
        if (distance < 25) { // Hit radius
            return target;
        }
    }
    return null;
}

function removeTarget(target) {
    const index = targets.indexOf(target);
    if (index > -1) {
        targets.splice(index, 1);
    }
}

function spawnTarget() {
    if (targets.length < 5) { // Maximum 5 targets at once
        targets.push({
            x: Math.random() * (gameCanvas.width - 50),
            y: Math.random() * (gameCanvas.height - 200),
            type: selectedTarget,
            speed: Math.random() * 2 + 1
        });
    }
}

function updateTargets(deltaTime) {
    targets.forEach(target => {
        target.x += target.speed * deltaTime;
        if (target.x > gameCanvas.width) {
            target.x = -50;
        }
    });
}

function drawGun(x, y, type) {
    ctx.save();
    ctx.fillStyle = gunColors[type];
    
    // Draw gun base
    ctx.fillRect(x - 20, y, 40, 20);
    
    // Draw gun barrel
    ctx.fillRect(x - 5, y - 20, 10, 20);
    
    ctx.restore();
}

function drawTarget(x, y, type) {
    ctx.save();
    ctx.fillStyle = targetColors[type];
    
    // Draw circular target
    ctx.beginPath();
    ctx.arc(x, y, 20, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw target rings
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 15, 0, Math.PI * 2);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.stroke();
    
    ctx.restore();
}

function draw(timestamp) {
    if (isPaused) return;
    
    if (!lastTime) lastTime = timestamp;
    const deltaTime = (timestamp - lastTime) / 16;
    lastTime = timestamp;

    ctx.clearRect(0, 0, gameCanvas.width, gameCanvas.height);

    targets.forEach(target => {
        drawTarget(target.x, target.y, target.type);
    });

    drawGun(gunPosition.x, gunPosition.y, selectedGun);

    if (timer > 0) {
        animationFrame = requestAnimationFrame(draw);
    }

    updateTargets(deltaTime);
}

startBtn.addEventListener("click", () => {
    welcomeScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");

    const username = usernameInput.value.trim();
    playerNameDisplay.textContent = username;
    score = 0;
    scoreDisplay.textContent = score;
    targets = [];

    const level = document.getElementById("level").value;
    switch (level) {
        case "easy": timer = 30; break;
        case "medium": timer = 20; break;
        case "hard": timer = 15; break;
    }

    startCountdown();
});

function startCountdown() {
    let count = 3;
    const countdownDiv = document.createElement("div");
    countdownDiv.style.position = "absolute";
    countdownDiv.style.top = "50%";
    countdownDiv.style.left = "50%";
    countdownDiv.style.transform = "translate(-50%, -50%)";
    countdownDiv.style.fontSize = "64px";
    countdownDiv.style.color = "white";
    gameScreen.appendChild(countdownDiv);

    countdown = setInterval(() => {
        countdownDiv.textContent = count;
        count--;
        if (count < 0) {
            clearInterval(countdown);
            gameScreen.removeChild(countdownDiv);
            startGame();
        }
    }, 1000);
}

function startGame() {
    timerDisplay.textContent = timer;
    lastTime = 0;
    isPaused = false;
    score = 0;
    scoreDisplay.textContent = score;
    
    // Reset save button
    saveScoreBtn.disabled = false;
    
    // Start game loop
    animationFrame = requestAnimationFrame(draw);
    
    startGameInterval();
}

function endGame() {
    const gameoverName = document.getElementById("gameover-name");
    const gameoverScore = document.getElementById("gameover-score");
    
    gameoverName.textContent = playerNameDisplay.textContent;
    gameoverScore.textContent = score;
    gameoverPopup.classList.remove("hidden");
}

// Fungsi untuk mengelola interval game
function startGameInterval() {
    if (gameInterval) {
        clearInterval(gameInterval);
    }
    
    gameInterval = setInterval(() => {
        if (!isPaused) {
            timer--;
            timerDisplay.textContent = timer;
            spawnTarget();
            
            if (timer <= 0) {
                clearInterval(gameInterval);
                cancelAnimationFrame(animationFrame);
                endGame();
            }
        }
    }, 1000);
}

// Modifikasi event listener untuk click pada canvas
gameCanvas.addEventListener('click', (e) => {
    if (timer > 0 && !isPaused) {
        const rect = gameCanvas.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const clickY = e.clientY - rect.top;
        
        // Update gunPosition untuk memastikan posisi tembakan akurat
        gunPosition.x = clickX;
        
        const hit = checkTargetHit();
        if (hit) {
            score += 10;
            scoreDisplay.textContent = score;
            removeTarget(hit);
        } else {
            // Penalty for missing
            timer = Math.max(0, timer - 5);
            timerDisplay.textContent = timer;
        }
    }
});
