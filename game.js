// ============================================
// TURBO KART RACING - Game Engine
// ============================================

const Game = {
    canvas: null,
    ctx: null,
    mapCanvas: null,
    mapCtx: null,
    width: 0,
    height: 0,
    running: false,
    paused: false,
    
    state: 'menu',
    selectedTrack: 'circuit',
    
    lastTime: 0,
    deltaTime: 0,
    raceTime: 0,
    lapTimes: [],
    bestLapTime: Infinity,
    
    tracks: {
        circuit: {
            name: 'Rainbow Circuit',
            roadColor: '#3a3a5a',
            rumbleColor1: '#ff3366',
            rumbleColor2: '#00ffcc',
            grassColor1: '#1a1a4e',
            grassColor2: '#12123a',
            skyGradient: ['#0a0a2e', '#1a0a4e', '#2a0a5e'],
            fogColor: 'rgba(10, 10, 46, 0.9)',
            segments: generateRainbowTrack(),
            laps: 3
        },
        beach: {
            name: 'Sunset Beach',
            roadColor: '#b89a64',
            rumbleColor1: '#ffffff',
            rumbleColor2: '#ff8844',
            grassColor1: '#2a8e5e',
            grassColor2: '#1e7a4e',
            skyGradient: ['#ff6b35', '#ff8c42', '#ffa54f'],
            fogColor: 'rgba(255, 140, 66, 0.6)',
            segments: generateBeachTrack(),
            laps: 3
        },
        volcano: {
            name: 'Volcano Valley',
            roadColor: '#2a2a2a',
            rumbleColor1: '#ff4400',
            rumbleColor2: '#ffaa00',
            grassColor1: '#1a1a1a',
            grassColor2: '#0f0f0f',
            skyGradient: ['#1a0000', '#330000', '#660000'],
            fogColor: 'rgba(51, 0, 0, 0.8)',
            segments: generateVolcanoTrack(),
            laps: 3
        }
    },
    
    road: {
        length: 0,
        width: 2000,
        segmentLength: 200,
        rumbleLength: 3,
        lanes: 3
    },
    
    camera: {
        depth: 0,
        height: 1000,
        fieldOfView: 100,
        drawDistance: 150
    },
    
    // Improved player physics
    player: {
        x: 0,
        y: 0,
        z: 0,
        speed: 0,
        targetSpeed: 0,
        maxSpeed: 320,
        accel: 120,           // Gradual acceleration
        decel: 80,            // Gradual deceleration
        braking: 250,
        offRoadDecel: 200,
        offRoadMaxSpeed: 100,
        centrifugal: 0.25,
        steerSpeed: 2.5,
        steering: 0,
        targetSteering: 0,    // For smooth steering
        steerLerp: 0.08,      // Steering smoothness
        position: 1,
        lap: 1,
        item: null,
        invincible: false,
        boosted: false,
        boostTime: 0,
        hitTimer: 0,          // Collision cooldown
        spinAngle: 0          // For spin-out effect
    },
    
    opponents: [],
    numOpponents: 7,
    
    itemBoxes: [],
    activeItems: [],
    itemTypes: ['mushroom', 'banana', 'shell', 'star'],
    
    keys: { up: false, down: false, left: false, right: false, space: false }
};

// ============================================
// TRACK GENERATION
// ============================================

function generateRainbowTrack() {
    const segments = [];
    for (let i = 0; i < 500; i++) {
        let curve = 0, y = 0;
        
        if (i > 20 && i < 60) curve = 2.5;
        if (i > 80 && i < 120) curve = -3;
        if (i > 150 && i < 200) curve = 4;
        if (i > 220 && i < 260) curve = -2.5;
        if (i > 300 && i < 350) curve = -5;
        if (i > 380 && i < 420) curve = 3.5;
        if (i > 450 && i < 480) curve = -4;
        
        if (i > 40 && i < 80) y = Math.sin((i - 40) * Math.PI / 40) * 40;
        if (i > 130 && i < 180) y = Math.sin((i - 130) * Math.PI / 50) * 60;
        if (i > 250 && i < 300) y = Math.sin((i - 250) * Math.PI / 50) * -50;
        if (i > 350 && i < 400) y = Math.sin((i - 350) * Math.PI / 50) * 80;
        
        segments.push({ curve, y });
    }
    return segments;
}

function generateBeachTrack() {
    const segments = [];
    for (let i = 0; i < 450; i++) {
        let curve = 0, y = 0;
        
        if (i > 30 && i < 80) curve = 3;
        if (i > 100 && i < 150) curve = -2.5;
        if (i > 180 && i < 250) curve = 4;
        if (i > 280 && i < 320) curve = -4;
        if (i > 350 && i < 400) curve = 2.5;
        
        if (i > 50 && i < 100) y = Math.sin((i - 50) * Math.PI / 50) * 25;
        if (i > 200 && i < 280) y = Math.sin((i - 200) * Math.PI / 80) * 40;
        
        segments.push({ curve, y });
    }
    return segments;
}

function generateVolcanoTrack() {
    const segments = [];
    for (let i = 0; i < 400; i++) {
        let curve = 0, y = 0;
        
        if (i > 20 && i < 50) curve = -5;
        if (i > 70 && i < 100) curve = 6;
        if (i > 130 && i < 170) curve = -4;
        if (i > 200 && i < 250) curve = 5;
        if (i > 280 && i < 320) curve = -6;
        if (i > 350 && i < 380) curve = 4;
        
        if (i > 30 && i < 70) y = Math.sin((i - 30) * Math.PI / 40) * 80;
        if (i > 120 && i < 170) y = Math.sin((i - 120) * Math.PI / 50) * -60;
        if (i > 220 && i < 280) y = Math.sin((i - 220) * Math.PI / 60) * 100;
        if (i > 330 && i < 380) y = Math.sin((i - 330) * Math.PI / 50) * -80;
        
        segments.push({ curve, y });
    }
    return segments;
}

// ============================================
// INITIALIZATION
// ============================================

function init() {
    Game.canvas = document.getElementById('game-canvas');
    Game.ctx = Game.canvas.getContext('2d');
    Game.mapCanvas = document.getElementById('map-canvas');
    Game.mapCtx = Game.mapCanvas.getContext('2d');
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    setupInput();
    setupUI();
    
    Game.camera.depth = 1 / Math.tan((Game.camera.fieldOfView / 2) * Math.PI / 180);
    console.log('Turbo Kart Racing initialized!');
}

function resizeCanvas() {
    Game.width = window.innerWidth;
    Game.height = window.innerHeight;
    Game.canvas.width = Game.width;
    Game.canvas.height = Game.height;
    Game.mapCanvas.width = 150;
    Game.mapCanvas.height = 150;
}

function setupInput() {
    document.addEventListener('keydown', (e) => {
        handleKey(e.key, true);
        if (e.key === 'Escape' && Game.state === 'racing') togglePause();
    });
    document.addEventListener('keyup', (e) => handleKey(e.key, false));
}

function handleKey(key, pressed) {
    switch(key) {
        case 'ArrowUp': case 'w': case 'W': Game.keys.up = pressed; break;
        case 'ArrowDown': case 's': case 'S': Game.keys.down = pressed; break;
        case 'ArrowLeft': case 'a': case 'A': Game.keys.left = pressed; break;
        case 'ArrowRight': case 'd': case 'D': Game.keys.right = pressed; break;
        case ' ':
            Game.keys.space = pressed;
            if (pressed && Game.player.item) useItem();
            break;
    }
}

function setupUI() {
    document.getElementById('start-btn').addEventListener('click', startRace);
    document.querySelectorAll('.track-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.track-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            Game.selectedTrack = btn.dataset.track;
        });
    });
    document.getElementById('resume-btn').addEventListener('click', togglePause);
    document.getElementById('quit-btn').addEventListener('click', quitToMenu);
    document.getElementById('retry-btn').addEventListener('click', startRace);
    document.getElementById('menu-btn').addEventListener('click', quitToMenu);
}

// ============================================
// GAME STATE
// ============================================

function startRace() {
    resetGame();
    showScreen('game-screen');
    Game.state = 'countdown';
    startCountdown();
}

function resetGame() {
    const track = Game.tracks[Game.selectedTrack];
    
    Game.player.x = 0;
    Game.player.y = 0;
    Game.player.z = 0;
    Game.player.speed = 0;
    Game.player.targetSpeed = 0;
    Game.player.steering = 0;
    Game.player.targetSteering = 0;
    Game.player.position = 1;
    Game.player.lap = 1;
    Game.player.item = null;
    Game.player.invincible = false;
    Game.player.boosted = false;
    Game.player.boostTime = 0;
    Game.player.hitTimer = 0;
    Game.player.spinAngle = 0;
    
    Game.raceTime = 0;
    Game.lapTimes = [];
    Game.bestLapTime = Infinity;
    Game.road.length = track.segments.length * Game.road.segmentLength;
    
    createOpponents();
    createItemBoxes();
    Game.activeItems = [];
    
    document.getElementById('total-laps').textContent = track.laps;
    document.getElementById('current-lap').textContent = '1';
    document.getElementById('item-box').classList.add('hidden');
}

function createOpponents() {
    Game.opponents = [];
    const colors = ['#e74c3c', '#2ecc71', '#3498db', '#f1c40f', '#9b59b6', '#1abc9c', '#e67e22', '#34495e'];
    
    for (let i = 0; i < Game.numOpponents; i++) {
        Game.opponents.push({
            x: (Math.random() - 0.5) * 1.4,
            z: (i + 1) * 600,
            speed: 160 + Math.random() * 40,
            maxSpeed: 220 + Math.random() * 60,
            color: colors[i],
            lap: 1,
            finished: false,
            hitTimer: 0
        });
    }
}

function createItemBoxes() {
    Game.itemBoxes = [];
    const track = Game.tracks[Game.selectedTrack];
    const numBoxes = Math.floor(track.segments.length / 25);
    
    for (let i = 0; i < numBoxes; i++) {
        const segIdx = 15 + i * 25;
        if (segIdx < track.segments.length) {
            // Place boxes in different lanes
            const laneOffset = (i % 3 - 1) * 0.5;
            Game.itemBoxes.push({
                z: segIdx * Game.road.segmentLength,
                x: laneOffset,
                active: true,
                respawnTimer: 0,
                rotation: 0
            });
        }
    }
}

function startCountdown() {
    const countdownEl = document.getElementById('countdown');
    countdownEl.classList.remove('hidden');
    
    let count = 3;
    countdownEl.textContent = count;
    countdownEl.style.color = '#ffcc00';
    
    const countInterval = setInterval(() => {
        count--;
        if (count > 0) {
            countdownEl.textContent = count;
            countdownEl.style.animation = 'none';
            countdownEl.offsetHeight;
            countdownEl.style.animation = 'countdownPulse 1s ease-in-out';
        } else if (count === 0) {
            countdownEl.textContent = 'GO!';
            countdownEl.style.color = '#00ffcc';
        } else {
            clearInterval(countInterval);
            countdownEl.classList.add('hidden');
            countdownEl.style.color = '#ffcc00';
            Game.state = 'racing';
            Game.running = true;
            Game.lastTime = performance.now();
            requestAnimationFrame(gameLoop);
        }
    }, 1000);
}

function togglePause() {
    Game.paused = !Game.paused;
    if (Game.paused) {
        showScreen('pause-screen', false);
    } else {
        hideScreen('pause-screen');
        Game.lastTime = performance.now();
        requestAnimationFrame(gameLoop);
    }
}

function quitToMenu() {
    Game.running = false;
    Game.paused = false;
    Game.state = 'menu';
    showScreen('start-screen');
}

function finishRace() {
    Game.state = 'finished';
    Game.running = false;
    
    const positions = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'];
    const bestLap = Math.min(...Game.lapTimes, Infinity);
    
    document.getElementById('final-position').textContent = positions[Game.player.position - 1] || Game.player.position + 'th';
    document.getElementById('best-lap-time').textContent = formatTime(bestLap);
    document.getElementById('total-time').textContent = formatTime(Game.raceTime);
    document.getElementById('finish-title').textContent = Game.player.position === 1 ? 'WINNER!' : 'FINISH!';
    
    showScreen('finish-screen');
}

function showScreen(screenId, hideOthers = true) {
    if (hideOthers) document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
    document.getElementById(screenId).classList.remove('hidden');
}

function hideScreen(screenId) {
    document.getElementById(screenId).classList.add('hidden');
}

function formatTime(ms) {
    if (!isFinite(ms)) return '0:00.00';
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    const centiseconds = Math.floor((ms % 1000) / 10);
    return `${minutes}:${seconds.toString().padStart(2, '0')}.${centiseconds.toString().padStart(2, '0')}`;
}

// ============================================
// ITEMS
// ============================================

function useItem() {
    if (!Game.player.item) return;
    
    const item = Game.player.item;
    Game.player.item = null;
    document.getElementById('item-box').classList.add('hidden');
    
    switch(item) {
        case 'mushroom':
            Game.player.boosted = true;
            Game.player.boostTime = 2500;
            break;
        case 'banana':
            Game.activeItems.push({ 
                type: 'banana', 
                x: Game.player.x, 
                z: Game.player.z - 400, 
                active: true,
                rotation: Math.random() * Math.PI * 2
            });
            break;
        case 'shell':
            Game.activeItems.push({ 
                type: 'shell', 
                x: Game.player.x, 
                z: Game.player.z + 300, 
                speed: 600, 
                active: true,
                rotation: 0
            });
            break;
        case 'star':
            Game.player.invincible = true;
            Game.player.boosted = true;
            Game.player.boostTime = 6000;
            break;
    }
}

function collectItem() {
    if (Game.player.item) return;
    
    const randomItem = Game.itemTypes[Math.floor(Math.random() * Game.itemTypes.length)];
    Game.player.item = randomItem;
    
    const itemBox = document.getElementById('item-box');
    const itemIcon = document.getElementById('item-icon');
    const itemEmojis = { mushroom: '🍄', banana: '🍌', shell: '🐚', star: '⭐' };
    
    itemIcon.textContent = itemEmojis[randomItem];
    itemIcon.style.fontSize = '40px';
    itemBox.classList.remove('hidden');
}

// ============================================
// SMOOTH LINEAR INTERPOLATION
// ============================================

function lerp(a, b, t) {
    return a + (b - a) * t;
}

function smoothStep(t) {
    return t * t * (3 - 2 * t);
}

// ============================================
// GAME LOOP
// ============================================

function gameLoop(timestamp) {
    if (!Game.running || Game.paused) return;
    
    Game.deltaTime = Math.min((timestamp - Game.lastTime) / 1000, 0.05);
    Game.lastTime = timestamp;
    
    Game.raceTime += Game.deltaTime * 1000;
    
    update();
    render();
    updateHUD();
    
    requestAnimationFrame(gameLoop);
}

function update() {
    const track = Game.tracks[Game.selectedTrack];
    const dt = Game.deltaTime;
    const p = Game.player;
    
    // Reduce hit timer
    if (p.hitTimer > 0) p.hitTimer -= dt * 1000;
    
    // Spin-out recovery
    if (p.spinAngle !== 0) {
        p.spinAngle *= 0.92;
        if (Math.abs(p.spinAngle) < 0.01) p.spinAngle = 0;
    }
    
    const playerSegment = Math.floor(p.z / Game.road.segmentLength) % track.segments.length;
    const segment = track.segments[playerSegment];
    
    // SMOOTH STEERING
    if (Game.keys.left) {
        p.targetSteering = -1;
    } else if (Game.keys.right) {
        p.targetSteering = 1;
    } else {
        p.targetSteering = 0;
    }
    
    // Smooth steering interpolation
    const steerDelta = p.targetSteering - p.steering;
    const steerChange = p.steerLerp * (1 + p.speed / p.maxSpeed);
    p.steering = lerp(p.steering, p.targetSteering, steerChange);
    
    // SMOOTH SPEED
    const offRoad = Math.abs(p.x) > 1.05;
    let targetMaxSpeed = offRoad ? p.offRoadMaxSpeed : p.maxSpeed;
    if (p.boosted) targetMaxSpeed *= 1.4;
    
    // Calculate target speed based on input
    if (Game.keys.up) {
        p.targetSpeed = targetMaxSpeed;
    } else if (Game.keys.down) {
        p.targetSpeed = -50; // Reverse
    } else {
        p.targetSpeed = 0;
    }
    
    // Gradual speed change
    if (p.speed < p.targetSpeed) {
        const accelRate = Game.keys.up ? p.accel : p.decel * 0.5;
        p.speed = Math.min(p.speed + accelRate * dt, p.targetSpeed);
    } else if (p.speed > p.targetSpeed) {
        const decelRate = Game.keys.down ? p.braking : p.decel;
        p.speed = Math.max(p.speed - decelRate * dt, Math.max(0, p.targetSpeed));
    }
    
    // Off-road penalty
    if (offRoad && p.speed > p.offRoadMaxSpeed) {
        p.speed -= p.offRoadDecel * dt;
    }
    
    // Clamp speed
    p.speed = Math.max(-30, Math.min(p.speed, targetMaxSpeed));
    
    // Movement
    p.z += p.speed * dt * 18;
    
    // Steering effect (more at higher speeds)
    const speedFactor = Math.abs(p.speed) / p.maxSpeed;
    const steerEffect = p.steering * speedFactor * dt * 2.5;
    p.x += steerEffect;
    
    // Centrifugal force from curves
    p.x += segment.curve * speedFactor * p.centrifugal * dt;
    
    // Clamp position
    p.x = Math.max(-2.2, Math.min(2.2, p.x));
    
    // Boost timer
    if (p.boosted) {
        p.boostTime -= dt * 1000;
        if (p.boostTime <= 0) {
            p.boosted = false;
            p.invincible = false;
        }
    }
    
    // Lap check
    if (p.z >= Game.road.length) {
        p.z -= Game.road.length;
        Game.lapTimes.push(Game.raceTime);
        p.lap++;
        document.getElementById('current-lap').textContent = p.lap;
        if (p.lap > track.laps) { finishRace(); return; }
    }
    
    updateOpponents(dt);
    updateItems(dt);
    checkCollisions();
    checkItemBoxes();
    calculatePosition();
}

function updateOpponents(dt) {
    const track = Game.tracks[Game.selectedTrack];
    const p = Game.player;
    
    Game.opponents.forEach(opp => {
        if (opp.finished) return;
        
        // Reduce hit timer
        if (opp.hitTimer > 0) opp.hitTimer -= dt * 1000;
        
        const oppSegment = Math.floor(opp.z / Game.road.segmentLength) % track.segments.length;
        const segment = track.segments[oppSegment];
        
        // AI steering - follow road with some variation
        const targetX = -segment.curve * 0.25 + (Math.sin(opp.z * 0.001) * 0.3);
        opp.x = lerp(opp.x, targetX, dt * 1.5);
        opp.x = Math.max(-1.3, Math.min(1.3, opp.x));
        
        // Speed with gradual changes
        const targetSpeed = opp.maxSpeed * (0.9 + Math.sin(opp.z * 0.002) * 0.1);
        opp.speed = lerp(opp.speed, targetSpeed, dt * 0.5);
        
        opp.z += opp.speed * dt * 18;
        
        // Lap check
        if (opp.z >= Game.road.length) {
            opp.z -= Game.road.length;
            opp.lap++;
            if (opp.lap > track.laps) opp.finished = true;
        }
    });
}

function checkCollisions() {
    const p = Game.player;
    
    if (p.hitTimer > 0 || p.invincible) return;
    
    // Player vs Opponents collision
    Game.opponents.forEach(opp => {
        if (opp.hitTimer > 0) return;
        
        const dz = Math.abs(p.z - opp.z);
        const dx = Math.abs(p.x - opp.x);
        
        // Collision threshold
        if (dz < 150 && dx < 0.35) {
            // Determine who hits who based on relative position
            const playerBehind = p.z < opp.z;
            
            if (playerBehind) {
                // Player rear-ends opponent - both slow down
                p.speed *= 0.6;
                opp.speed *= 0.7;
                p.x += (p.x < opp.x ? -0.3 : 0.3);
            } else {
                // Opponent rear-ends player
                p.speed *= 0.8;
                opp.speed *= 0.5;
            }
            
            p.hitTimer = 500;
            opp.hitTimer = 500;
            p.spinAngle = (Math.random() - 0.5) * 0.3;
        }
    });
}

function updateItems(dt) {
    // Rotate item boxes
    Game.itemBoxes.forEach(box => {
        box.rotation += dt * 2;
    });
    
    Game.activeItems.forEach(item => {
        if (!item.active) return;
        
        item.rotation += dt * 3;
        
        if (item.type === 'shell') {
            item.z += item.speed * dt * 18;
            
            // Shell hits opponents
            Game.opponents.forEach(opp => {
                if (opp.hitTimer > 0) return;
                if (Math.abs(item.z - opp.z) < 180 && Math.abs(item.x - opp.x) < 0.5) {
                    opp.speed *= 0.25;
                    opp.hitTimer = 1500;
                    item.active = false;
                }
            });
            
            if (item.z > Game.player.z + 15000) item.active = false;
        }
        
        if (item.type === 'banana') {
            // Player hits banana
            if (Game.player.hitTimer <= 0 && !Game.player.invincible) {
                if (Math.abs(item.z - Game.player.z) < 100 && Math.abs(item.x - Game.player.x) < 0.35) {
                    Game.player.speed *= 0.15;
                    Game.player.spinAngle = (Math.random() - 0.5) * 1.5;
                    Game.player.hitTimer = 1000;
                    item.active = false;
                }
            }
            
            // Opponents hit banana
            Game.opponents.forEach(opp => {
                if (opp.hitTimer > 0) return;
                if (Math.abs(item.z - opp.z) < 100 && Math.abs(item.x - opp.x) < 0.35) {
                    opp.speed *= 0.2;
                    opp.hitTimer = 1200;
                    item.active = false;
                }
            });
        }
    });
    
    Game.activeItems = Game.activeItems.filter(item => item.active);
    
    // Respawn item boxes
    Game.itemBoxes.forEach(box => {
        if (!box.active) {
            box.respawnTimer -= dt * 1000;
            if (box.respawnTimer <= 0) box.active = true;
        }
    });
}

function checkItemBoxes() {
    Game.itemBoxes.forEach(box => {
        if (!box.active) return;
        if (Math.abs(box.z - Game.player.z) < 120 && Math.abs(box.x - Game.player.x) < 0.45) {
            box.active = false;
            box.respawnTimer = 8000;
            collectItem();
        }
    });
}

function calculatePosition() {
    const playerProgress = Game.player.lap * Game.road.length + Game.player.z;
    let position = 1;
    Game.opponents.forEach(opp => {
        if ((opp.lap * Game.road.length + opp.z) > playerProgress) position++;
    });
    Game.player.position = position;
}

// ============================================
// RENDERING
// ============================================

function render() {
    const ctx = Game.ctx;
    const track = Game.tracks[Game.selectedTrack];
    
    ctx.clearRect(0, 0, Game.width, Game.height);
    drawSky(track);
    drawRoad(track);
    drawPlayerKart();
    drawMiniMap(track);
}

function drawSky(track) {
    const ctx = Game.ctx;
    
    // Sky gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, Game.height / 2);
    track.skyGradient.forEach((color, i) => {
        gradient.addColorStop(i / (track.skyGradient.length - 1), color);
    });
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, Game.width, Game.height / 2);
    
    // Stars with twinkle effect
    const time = Date.now() * 0.001;
    for (let i = 0; i < 60; i++) {
        const x = (i * 137 + Game.player.z * 0.008) % Game.width;
        const y = (i * 89) % (Game.height / 2);
        const twinkle = 0.5 + 0.5 * Math.sin(time * 2 + i);
        const size = ((i % 3) + 1) * twinkle;
        
        ctx.fillStyle = `rgba(255, 255, 255, ${0.4 + twinkle * 0.4})`;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
    }
}

function drawRoad(track) {
    const ctx = Game.ctx;
    const segments = track.segments;
    const baseSegment = Math.floor(Game.player.z / Game.road.segmentLength);
    const segmentPercent = (Game.player.z % Game.road.segmentLength) / Game.road.segmentLength;
    
    const roadWidth = 2000;
    const segLen = Game.road.segmentLength;
    
    const lines = [];
    let cumX = 0, cumDX = 0;
    
    for (let n = 0; n < Game.camera.drawDistance; n++) {
        const segIndex = (baseSegment + n) % segments.length;
        const seg = segments[segIndex];
        
        const z = (n - segmentPercent + 0.1) * segLen;
        if (z <= 0) { lines.push(null); continue; }
        
        const p = 1 / z * 200;
        const screenY = Game.height * 0.5 + Game.height * 0.5 * p;
        const screenW = roadWidth * p;
        const screenX = Game.width * 0.5 - Game.player.x * roadWidth * p + cumX * p;
        
        lines.push({ x: screenX, y: Math.min(screenY, Game.height), w: screenW, segIndex, z });
        
        cumDX += seg.curve * 0.5;
        cumX += cumDX;
    }
    
    // Draw road segments
    for (let n = Game.camera.drawDistance - 1; n > 0; n--) {
        const far = lines[n];
        const near = lines[n - 1];
        
        if (!far || !near) continue;
        if (far.y >= Game.height || near.y <= Game.height * 0.5 || far.y >= near.y) continue;
        
        const { x: x1, w: w1, y: y1 } = far;
        const { x: x2, w: w2, y: y2 } = near;
        
        const rumble = Math.floor(far.segIndex / Game.road.rumbleLength) % 2;
        const grassCol = rumble ? track.grassColor1 : track.grassColor2;
        const rumbleCol = rumble ? track.rumbleColor1 : track.rumbleColor2;
        
        // Grass
        ctx.fillStyle = grassCol;
        ctx.fillRect(0, y1, Game.width, y2 - y1 + 1);
        
        // Rumble with glow effect
        const r1 = w1 * 1.18, r2 = w2 * 1.18;
        
        // Rumble glow
        ctx.shadowColor = rumbleCol;
        ctx.shadowBlur = 8;
        ctx.fillStyle = rumbleCol;
        ctx.beginPath();
        ctx.moveTo(x1 - r1, y1);
        ctx.lineTo(x2 - r2, y2);
        ctx.lineTo(x2 + r2, y2);
        ctx.lineTo(x1 + r1, y1);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;
        
        // Road
        ctx.fillStyle = track.roadColor;
        ctx.beginPath();
        ctx.moveTo(x1 - w1, y1);
        ctx.lineTo(x2 - w2, y2);
        ctx.lineTo(x2 + w2, y2);
        ctx.lineTo(x1 + w1, y1);
        ctx.closePath();
        ctx.fill();
        
        // Lane markers
        if (rumble === 0) {
            const lw1 = Math.max(2, w1 * 0.015);
            const lw2 = Math.max(2, w2 * 0.015);
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.moveTo(x1 - lw1, y1);
            ctx.lineTo(x2 - lw2, y2);
            ctx.lineTo(x2 + lw2, y2);
            ctx.lineTo(x1 + lw1, y1);
            ctx.closePath();
            ctx.fill();
        }
    }
    
    // Draw sprites
    for (let n = Game.camera.drawDistance - 1; n > 0; n--) {
        const line = lines[n];
        if (!line || line.y <= Game.height * 0.5 || line.y >= Game.height) continue;
        
        const p = 1 / line.z * 200;
        const zMin = (n - 1 - segmentPercent) * segLen;
        const zMax = (n - segmentPercent) * segLen;
        
        // Item boxes
        Game.itemBoxes.forEach(box => {
            if (!box.active) return;
            const bz = box.z - Game.player.z;
            if (bz > zMin && bz <= zMax && bz > 0) {
                const bx = line.x + (box.x - Game.player.x) * roadWidth * p;
                const bs = Math.max(18, 45 * p);
                drawItemBox(ctx, bx, line.y - bs * 0.5, bs, box.rotation);
            }
        });
        
        // Active items
        Game.activeItems.forEach(item => {
            if (!item.active) return;
            const iz = item.z - Game.player.z;
            if (iz > zMin && iz <= zMax && iz > 0) {
                const ix = line.x + (item.x - Game.player.x) * roadWidth * p;
                const is = Math.max(15, 35 * p);
                
                if (item.type === 'banana') {
                    drawBanana(ctx, ix, line.y - is * 0.3, is, item.rotation);
                } else if (item.type === 'shell') {
                    drawShell(ctx, ix, line.y - is * 0.3, is, item.rotation);
                }
            }
        });
        
        // Opponents
        Game.opponents.forEach(opp => {
            const oz = opp.z - Game.player.z;
            if (oz > zMin && oz <= zMax && oz > 0) {
                const ox = line.x + (opp.x - Game.player.x) * roadWidth * p;
                const os = Math.max(22, 65 * p);
                const flash = opp.hitTimer > 0 && Math.floor(Date.now() / 100) % 2 === 0;
                drawKart(ox, line.y, os, flash ? '#ffffff' : opp.color, false);
            }
        });
    }
    
    // Fog
    const fog = ctx.createLinearGradient(0, Game.height * 0.5 - 8, 0, Game.height * 0.5 + 30);
    fog.addColorStop(0, track.fogColor);
    fog.addColorStop(1, 'transparent');
    ctx.fillStyle = fog;
    ctx.fillRect(0, Game.height * 0.5 - 8, Game.width, 38);
}

// Beautiful item box with rotation and glow
function drawItemBox(ctx, x, y, size, rotation) {
    ctx.save();
    ctx.translate(x, y);
    
    // Floating animation
    const float = Math.sin(rotation * 2) * 3;
    ctx.translate(0, float);
    
    // Glow
    ctx.shadowColor = '#ffcc00';
    ctx.shadowBlur = 15;
    
    // Box body
    const gradient = ctx.createLinearGradient(-size/2, -size/2, size/2, size/2);
    gradient.addColorStop(0, '#ffee55');
    gradient.addColorStop(0.5, '#ffcc00');
    gradient.addColorStop(1, '#ff9900');
    
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.roundRect(-size/2, -size/2, size, size, size * 0.15);
    ctx.fill();
    
    // Border
    ctx.strokeStyle = '#ff8800';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Question mark
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#8B4513';
    ctx.font = `bold ${size * 0.6}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', 0, 2);
    
    ctx.restore();
}

// Beautiful banana
function drawBanana(ctx, x, y, size, rotation) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    
    // Glow
    ctx.shadowColor = '#ffff00';
    ctx.shadowBlur = 8;
    
    // Banana shape
    ctx.fillStyle = '#ffe135';
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 0.5, size * 0.2, 0, 0, Math.PI);
    ctx.fill();
    
    ctx.fillStyle = '#e6c700';
    ctx.beginPath();
    ctx.ellipse(0, -2, size * 0.4, size * 0.12, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    
    // Tips
    ctx.fillStyle = '#8B4513';
    ctx.beginPath();
    ctx.arc(-size * 0.45, 0, size * 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(size * 0.45, 0, size * 0.08, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
}

// Beautiful shell
function drawShell(ctx, x, y, size, rotation) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    
    // Glow
    ctx.shadowColor = '#00ff00';
    ctx.shadowBlur = 10;
    
    // Shell body
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 0.5);
    gradient.addColorStop(0, '#44ff44');
    gradient.addColorStop(0.7, '#00aa00');
    gradient.addColorStop(1, '#006600');
    
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.4, 0, Math.PI * 2);
    ctx.fill();
    
    // Shell pattern
    ctx.strokeStyle = '#003300';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-size * 0.3, -size * 0.1);
    ctx.quadraticCurveTo(0, -size * 0.3, size * 0.3, -size * 0.1);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-size * 0.25, size * 0.1);
    ctx.quadraticCurveTo(0, size * 0.25, size * 0.25, size * 0.1);
    ctx.stroke();
    
    ctx.restore();
}

function drawKart(x, y, size, color, isPlayer) {
    const ctx = Game.ctx;
    
    ctx.save();
    
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(x + 3, y + 4, size * 0.42, size * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Body glow for boost
    if (isPlayer && Game.player.boosted) {
        ctx.shadowColor = Game.player.invincible ? '#ffcc00' : '#00ffcc';
        ctx.shadowBlur = 25;
    }
    
    // Main body
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y - size * 0.22, size * 0.42, size * 0.18, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Wheels
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.ellipse(x - size * 0.32, y - size * 0.08, size * 0.1, size * 0.06, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + size * 0.32, y - size * 0.08, size * 0.1, size * 0.06, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Wheel highlights
    ctx.fillStyle = '#333';
    ctx.beginPath();
    ctx.ellipse(x - size * 0.32, y - size * 0.1, size * 0.05, size * 0.03, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + size * 0.32, y - size * 0.1, size * 0.05, size * 0.03, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Driver
    ctx.fillStyle = '#ffcc99';
    ctx.beginPath();
    ctx.arc(x, y - size * 0.42, size * 0.12, 0, Math.PI * 2);
    ctx.fill();
    
    // Helmet
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y - size * 0.46, size * 0.1, Math.PI, 0);
    ctx.fill();
    
    // Visor
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.ellipse(x, y - size * 0.4, size * 0.08, size * 0.025, 0, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
}

function drawPlayerKart() {
    const ctx = Game.ctx;
    const p = Game.player;
    const x = Game.width / 2 + p.steering * 140;
    const y = Game.height - 95;
    const size = 130;
    
    ctx.save();
    
    // Apply spin-out rotation
    const totalRotation = p.steering * 0.12 + p.spinAngle;
    ctx.translate(x, y);
    ctx.rotate(totalRotation);
    ctx.translate(-x, -y);
    
    // Flash when hit
    const flash = p.hitTimer > 0 && Math.floor(Date.now() / 80) % 2 === 0;
    const color = flash ? '#ffffff' : (p.invincible ? '#ffcc00' : '#ff3366');
    
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(x + 5, y + 12, size * 0.48, size * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Boost glow
    if (p.boosted) {
        ctx.shadowColor = p.invincible ? '#ffcc00' : '#00ffcc';
        ctx.shadowBlur = 35;
    }
    
    // Body base
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - size * 0.48, y);
    ctx.lineTo(x - size * 0.38, y - size * 0.28);
    ctx.lineTo(x + size * 0.38, y - size * 0.28);
    ctx.lineTo(x + size * 0.48, y);
    ctx.closePath();
    ctx.fill();
    
    // Body top
    ctx.beginPath();
    ctx.ellipse(x, y - size * 0.24, size * 0.44, size * 0.18, 0, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.shadowBlur = 0;
    
    // Wheels
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.ellipse(x - size * 0.36, y - size * 0.04, size * 0.12, size * 0.07, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + size * 0.36, y - size * 0.04, size * 0.12, size * 0.07, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Wheel chrome
    ctx.fillStyle = '#444';
    ctx.beginPath();
    ctx.ellipse(x - size * 0.36, y - size * 0.06, size * 0.06, size * 0.035, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + size * 0.36, y - size * 0.06, size * 0.06, size * 0.035, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Cockpit
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.ellipse(x, y - size * 0.34, size * 0.24, size * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Driver body
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y - size * 0.44, size * 0.16, size * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Driver head
    ctx.fillStyle = '#ffcc99';
    ctx.beginPath();
    ctx.arc(x, y - size * 0.58, size * 0.11, 0, Math.PI * 2);
    ctx.fill();
    
    // Helmet
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y - size * 0.62, size * 0.09, Math.PI, 0);
    ctx.fill();
    
    // Visor
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.ellipse(x, y - size * 0.56, size * 0.075, size * 0.025, 0, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
    
    // Speed lines when boosted
    if (p.boosted) {
        ctx.save();
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.3 + Math.random() * 0.3})`;
        ctx.lineWidth = 2 + Math.random() * 2;
        for (let i = 0; i < 12; i++) {
            const lx = x - 180 + Math.random() * 360;
            const ly = y - 30 - Math.random() * 90;
            const len = 25 + Math.random() * 45;
            ctx.beginPath();
            ctx.moveTo(lx, ly);
            ctx.lineTo(lx, ly + len);
            ctx.stroke();
        }
        ctx.restore();
    }
}

function drawMiniMap(track) {
    const ctx = Game.mapCtx;
    ctx.fillStyle = 'rgba(0,0,0,0.85)';
    ctx.fillRect(0, 0, 150, 150);
    
    // Track outline with glow
    ctx.shadowColor = track.rumbleColor1;
    ctx.shadowBlur = 5;
    ctx.strokeStyle = track.roadColor;
    ctx.lineWidth = 4;
    ctx.beginPath();
    
    let mx = 75, my = 130, angle = -Math.PI / 2;
    const segments = track.segments;
    const step = Math.max(1, Math.floor(segments.length / 100));
    
    ctx.moveTo(mx, my);
    for (let i = 0; i < segments.length; i += step) {
        angle += segments[i].curve * 0.0018;
        mx += Math.cos(angle) * 1.4;
        my += Math.sin(angle) * 1.4;
        ctx.lineTo(mx, my);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;
    
    // Player position
    mx = 75; my = 130; angle = -Math.PI / 2;
    const playerSeg = Math.floor(Game.player.z / Game.road.segmentLength);
    for (let i = 0; i < playerSeg && i < segments.length; i += step) {
        angle += segments[i].curve * 0.0018;
        mx += Math.cos(angle) * 1.4;
        my += Math.sin(angle) * 1.4;
    }
    
    ctx.fillStyle = '#ff3366';
    ctx.shadowColor = '#ff3366';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(mx, my, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    
    // Opponents
    Game.opponents.forEach(opp => {
        let ox = 75, oy = 130, oa = -Math.PI / 2;
        const oppSeg = Math.floor(opp.z / Game.road.segmentLength);
        for (let i = 0; i < oppSeg && i < segments.length; i += step) {
            oa += segments[i].curve * 0.0018;
            ox += Math.cos(oa) * 1.4;
            oy += Math.sin(oa) * 1.4;
        }
        ctx.fillStyle = opp.color;
        ctx.beginPath();
        ctx.arc(ox, oy, 4, 0, Math.PI * 2);
        ctx.fill();
    });
}

function updateHUD() {
    const speed = Math.abs(Math.round(Game.player.speed * 2));
    document.getElementById('speed-value').textContent = speed;
    document.getElementById('speed-bar').style.width = Math.min(100, (Math.abs(Game.player.speed) / Game.player.maxSpeed) * 100) + '%';
    document.getElementById('current-position').textContent = Game.player.position;
    const suffixes = ['ST', 'ND', 'RD', 'TH', 'TH', 'TH', 'TH', 'TH'];
    document.querySelector('.position-suffix').textContent = suffixes[Game.player.position - 1] || 'TH';
}

// ============================================
// START
// ============================================

window.addEventListener('load', init);
window.startRace = startRace;
window.togglePause = togglePause;
window.quitToMenu = quitToMenu;
