// Canvas settings
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
canvas.width = 800;
canvas.height = 600;

// Game variables
const gameState = {
    score: 0,
    fuel: 100,
    gameRunning: true,
    keys: {}
};

// Airplane
const airplane = {
    x: canvas.width / 2,
    y: canvas.height - 100,
    width: 60,
    height: 40,
    speed: 5
};

// Bullets
const bullets = [];

// Viruses
const viruses = [];
const virusSpawnRate = 60; // Spawn a virus every 60 frames
let virusFrameCount = 0;

// Fuel pumps
const fuelPumps = [];
const fuelPumpSpawnRate = 300; // Spawn a fuel pump every 300 frames
let fuelPumpFrameCount = 0;
let fuelDepletionRate = 0.1; // Fuel depletion per frame

// Keyboard management
document.addEventListener('keydown', (e) => {
    gameState.keys[e.key] = true;
});

document.addEventListener('keyup', (e) => {
    gameState.keys[e.key] = false;
});

// Draw airplane function
function drawAirplane(x, y) {
    ctx.fillStyle = '#2c3e50';
    
    // Airplane body
    ctx.beginPath();
    ctx.ellipse(x, y, 25, 15, 0, 0, 2 * Math.PI);
    ctx.fill();
    
    // Tail
    ctx.beginPath();
    ctx.moveTo(x - 15, y);
    ctx.lineTo(x - 25, y - 10);
    ctx.lineTo(x - 20, y);
    ctx.lineTo(x - 25, y + 10);
    ctx.closePath();
    ctx.fill();
    
    // Wings
    ctx.fillStyle = '#34495e';
    ctx.fillRect(x - 10, y - 20, 40, 8);
    ctx.fillRect(x - 10, y + 12, 40, 8);
    
    // Cockpit
    ctx.fillStyle = '#3498db';
    ctx.beginPath();
    ctx.arc(x + 10, y, 8, 0, 2 * Math.PI);
    ctx.fill();
}

// Draw bullet function
function drawBullet(bullet) {
    ctx.fillStyle = '#e74c3c';
    ctx.beginPath();
    ctx.arc(bullet.x, bullet.y, 4, 0, 2 * Math.PI);
    ctx.fill();
    
    // Bullet glow
    ctx.fillStyle = '#f39c12';
    ctx.beginPath();
    ctx.arc(bullet.x, bullet.y, 2, 0, 2 * Math.PI);
    ctx.fill();
}

// Draw virus function
function drawVirus(virus) {
    ctx.fillStyle = '#8e44ad';
    
    // Main virus body
    ctx.beginPath();
    ctx.arc(virus.x, virus.y, virus.radius, 0, 2 * Math.PI);
    ctx.fill();
    
    // Eyes
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(virus.x - 8, virus.y - 5, 5, 0, 2 * Math.PI);
    ctx.arc(virus.x + 8, virus.y - 5, 5, 0, 2 * Math.PI);
    ctx.fill();
    
    // Eye pupils
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(virus.x - 8, virus.y - 5, 2, 0, 2 * Math.PI);
    ctx.arc(virus.x + 8, virus.y - 5, 2, 0, 2 * Math.PI);
    ctx.fill();
    
    // Mouth
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(virus.x, virus.y + 5, 8, 0, Math.PI);
    ctx.stroke();
    
    // Spikes
    ctx.fillStyle = '#8e44ad';
    ctx.beginPath();
    ctx.arc(virus.x - 15, virus.y - 15, 5, 0, 2 * Math.PI);
    ctx.arc(virus.x + 15, virus.y - 15, 5, 0, 2 * Math.PI);
    ctx.arc(virus.x - 15, virus.y + 15, 5, 0, 2 * Math.PI);
    ctx.arc(virus.x + 15, virus.y + 15, 5, 0, 2 * Math.PI);
    ctx.fill();
}

// Draw fuel pump function
function drawFuelPump(pump) {
    // Pump body
    ctx.fillStyle = '#e74c3c';
    ctx.fillRect(pump.x - 15, pump.y - 10, 30, 20);
    
    // Cap
    ctx.fillStyle = '#2c3e50';
    ctx.beginPath();
    ctx.arc(pump.x, pump.y - 10, 15, 0, Math.PI);
    ctx.fill();
    
    // Hose
    ctx.strokeStyle = '#34495e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(pump.x, pump.y + 10);
    ctx.lineTo(pump.x, pump.y + 20);
    ctx.stroke();
    
    // Label
    ctx.fillStyle = '#ffffff';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('FUEL', pump.x, pump.y + 5);
}

// Update airplane function
function updateAirplane() {
    // Keyboard movement
    if (gameState.keys['ArrowRight'] || gameState.keys['d'] || gameState.keys['D']) {
        airplane.x += airplane.speed;
    }
    if (gameState.keys['ArrowLeft'] || gameState.keys['a'] || gameState.keys['A']) {
        airplane.x -= airplane.speed;
    }
    if (gameState.keys['ArrowUp'] || gameState.keys['w'] || gameState.keys['W']) {
        airplane.y -= airplane.speed;
    }
    if (gameState.keys['ArrowDown'] || gameState.keys['s'] || gameState.keys['S']) {
        airplane.y += airplane.speed;
    }
    
    // Constrain to canvas
    airplane.x = Math.max(airplane.width / 2, Math.min(canvas.width - airplane.width / 2, airplane.x));
    airplane.y = Math.max(airplane.height / 2, Math.min(canvas.height - airplane.height / 2, airplane.y));
}

// Shoot bullet function
function shoot() {
    bullets.push({
        x: airplane.x,
        y: airplane.y - 20,
        speed: 8
    });
}

// Update bullets function
function updateBullets() {
    for (let i = bullets.length - 1; i >= 0; i--) {
        bullets[i].y -= bullets[i].speed;
        
        // Remove bullets outside screen
        if (bullets[i].y < 0) {
            bullets.splice(i, 1);
        }
    }
}

// Spawn virus function
function spawnVirus() {
    viruses.push({
        x: Math.random() * canvas.width,
        y: -20,
        radius: 20 + Math.random() * 10,
        speed: 2 + Math.random() * 2
    });
}

// Update viruses function
function updateViruses() {
    virusFrameCount++;
    if (virusFrameCount >= virusSpawnRate) {
        spawnVirus();
        virusFrameCount = 0;
    }
    
    for (let i = viruses.length - 1; i >= 0; i--) {
        viruses[i].y += viruses[i].speed;
        
        // Remove viruses outside screen
        if (viruses[i].y > canvas.height + 30) {
            viruses.splice(i, 1);
        }
    }
}

// Spawn fuel pump function
function spawnFuelPump() {
    fuelPumps.push({
        x: Math.random() * canvas.width,
        y: -30,
        speed: 3
    });
}

// Update fuel pumps function
function updateFuelPumps() {
    fuelPumpFrameCount++;
    if (fuelPumpFrameCount >= fuelPumpSpawnRate) {
        spawnFuelPump();
        fuelPumpFrameCount = 0;
    }
    
    for (let i = fuelPumps.length - 1; i >= 0; i--) {
        fuelPumps[i].y += fuelPumps[i].speed;
        
        // Remove fuel pumps outside screen
        if (fuelPumps[i].y > canvas.height + 30) {
            fuelPumps.splice(i, 1);
        }
    }
}

// Update fuel function
function updateFuel() {
    gameState.fuel -= fuelDepletionRate;
    
    if (gameState.fuel <= 0) {
        gameState.fuel = 0;
        endGame();
    }
}

// Collision detection function
function checkCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

// Circle-rectangle collision detection function
function checkCircleRectCollision(circle, rect) {
    const closestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.width));
    const closestY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.height));
    
    const distanceX = circle.x - closestX;
    const distanceY = circle.y - closestY;
    
    return (distanceX * distanceX + distanceY * distanceY) < (circle.radius * circle.radius);
}

// Bullet-virus collision function
function checkBulletVirusCollisions() {
    for (let i = bullets.length - 1; i >= 0; i--) {
        for (let j = viruses.length - 1; j >= 0; j--) {
            const bullet = bullets[i];
            const virus = viruses[j];
            
            const distance = Math.sqrt(
                Math.pow(bullet.x - virus.x, 2) + 
                Math.pow(bullet.y - virus.y, 2)
            );
            
            if (distance < virus.radius + 4) {
                // Collision!
                bullets.splice(i, 1);
                viruses.splice(j, 1);
                gameState.score += 10;
                break;
            }
        }
    }
}

// Airplane-virus collision function
function checkAirplaneVirusCollisions() {
    const airplaneRect = {
        x: airplane.x - airplane.width / 2,
        y: airplane.y - airplane.height / 2,
        width: airplane.width,
        height: airplane.height
    };
    
    for (let i = viruses.length - 1; i >= 0; i--) {
        const virus = viruses[i];
        
        if (checkCircleRectCollision(virus, airplaneRect)) {
            // Collision! Game over
            endGame();
            break;
        }
    }
}

// Airplane-fuel pump collision function
function checkAirplaneFuelPumpCollisions() {
    const airplaneRect = {
        x: airplane.x - airplane.width / 2,
        y: airplane.y - airplane.height / 2,
        width: airplane.width,
        height: airplane.height
    };
    
    for (let i = fuelPumps.length - 1; i >= 0; i--) {
        const pump = fuelPumps[i];
        const pumpRect = {
            x: pump.x - 15,
            y: pump.y - 10,
            width: 30,
            height: 20
        };
        
        if (checkCollision(airplaneRect, pumpRect)) {
            // Collect fuel
            gameState.fuel = Math.min(100, gameState.fuel + 30);
            fuelPumps.splice(i, 1);
        }
    }
}

// End game function
function endGame() {
    gameState.gameRunning = false;
    document.getElementById('finalScore').textContent = gameState.score;
    document.getElementById('gameOver').classList.remove('hidden');
}

// Draw function
function draw() {
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw clouds (background)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    for (let i = 0; i < 5; i++) {
        const cloudX = (Date.now() * 0.01 + i * 200) % (canvas.width + 100) - 50;
        const cloudY = 50 + i * 100;
        ctx.beginPath();
        ctx.arc(cloudX, cloudY, 20, 0, 2 * Math.PI);
        ctx.arc(cloudX + 25, cloudY, 25, 0, 2 * Math.PI);
        ctx.arc(cloudX + 50, cloudY, 20, 0, 2 * Math.PI);
        ctx.fill();
    }
    
    // Draw bullets
    bullets.forEach(drawBullet);
    
    // Draw viruses
    viruses.forEach(drawVirus);
    
    // Draw fuel pumps
    fuelPumps.forEach(drawFuelPump);
    
    // Draw airplane
    drawAirplane(airplane.x, airplane.y);
}

// Update function
function update() {
    if (!gameState.gameRunning) return;
    
    updateAirplane();
    updateBullets();
    updateViruses();
    updateFuelPumps();
    updateFuel();
    
    checkBulletVirusCollisions();
    checkAirplaneVirusCollisions();
    checkAirplaneFuelPumpCollisions();
    
    // Update UI
    document.getElementById('score').textContent = gameState.score;
    document.getElementById('fuel').textContent = Math.max(0, Math.floor(gameState.fuel));
}

// Main game loop
function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// Auto shooting
setInterval(() => {
    if (gameState.gameRunning) {
        shoot();
    }
}, 200); // Shoot every 200 milliseconds

// Restart button
document.getElementById('restartBtn').addEventListener('click', () => {
    // Reset game
    gameState.score = 0;
    gameState.fuel = 100;
    gameState.gameRunning = true;
    
    airplane.x = canvas.width / 2;
    airplane.y = canvas.height - 100;
    
    bullets.length = 0;
    viruses.length = 0;
    fuelPumps.length = 0;
    
    virusFrameCount = 0;
    fuelPumpFrameCount = 0;
    
    document.getElementById('gameOver').classList.add('hidden');
});

// Start game
gameLoop();

