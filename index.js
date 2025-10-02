const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

const CANVAS_WIDTH = canvas.width;
const CANVAS_HEIGHT = canvas.height;

const player = {
    x: CANVAS_WIDTH / 2 - 25,
    y: CANVAS_HEIGHT - 70,
    width: 50,
    height: 50,
    dx: 0,
    dy: 0,
    acceleration: 0.8,
    friction: 0.92,
    color: 'red'
};

const GRAVITY = 0.3;
const MAX_FALL_SPEED = 10;
const MAX_HORIZONTAL_SPEED = 8;
const BOUNCE_FACTOR = 0.7;

let obstacles = [];

const OBSTACLE_WIDTH = 50;
const OBSTACLE_HEIGHT = 50;
const OBSTACLE_SPEED = 3;

let nextSpawnTime = 60;
const MIN_SPAWN_INTERVAL = 30;
const MAX_SPAWN_INTERVAL = 100;

let score = 0;
let gameOver = false;
let frameCount = 0;

const keys = {
    ArrowLeft: false,
    ArrowRight: false,
    ArrowUp: false,
    ArrowDown: false
};

function handleKeyDown(e) {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        keys[e.key] = true;
        e.preventDefault();
    }
    
    if (e.key === 'r' || e.key === 'R') {
        if (gameOver) {
            restartGame();
        }
    }
}

function handleKeyUp(e) {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        keys[e.key] = false;
    }
}

window.addEventListener('keydown', handleKeyDown);
window.addEventListener('keyup', handleKeyUp);

function updatePlayer() {
    if (keys.ArrowLeft) {
        player.dx -= player.acceleration;
    }
    
    if (keys.ArrowRight) {
        player.dx += player.acceleration;
    }
    
    if (keys.ArrowUp) {
        player.dy -= player.acceleration;
    }
    
    if (keys.ArrowDown) {
        player.dy += player.acceleration;
    }
    
    player.dx *= player.friction;
    
    if (player.dx > MAX_HORIZONTAL_SPEED) {
        player.dx = MAX_HORIZONTAL_SPEED;
    }
    if (player.dx < -MAX_HORIZONTAL_SPEED) {
        player.dx = -MAX_HORIZONTAL_SPEED;
    }
    
    player.dy += GRAVITY;
    
    if (player.dy > MAX_FALL_SPEED) {
        player.dy = MAX_FALL_SPEED;
    }
    
    player.x += player.dx;
    player.y += player.dy;
    
    if (player.x < 0) {
        player.x = 0;
        player.dx = -player.dx * BOUNCE_FACTOR;
    }
    
    if (player.x + player.width > CANVAS_WIDTH) {
        player.x = CANVAS_WIDTH - player.width;
        player.dx = -player.dx * BOUNCE_FACTOR;
    }
    
    if (player.y < 0) {
        player.y = 0;
        player.dy = 0;
    }
    
    if (player.y + player.height > CANVAS_HEIGHT) {
        player.y = CANVAS_HEIGHT - player.height;
        player.dy = 0;
    }
}

function spawnObstacle() {
    const x = Math.random() * (CANVAS_WIDTH - OBSTACLE_WIDTH);
    
    const obstacle = {
        x: x,
        y: -OBSTACLE_HEIGHT,
        width: OBSTACLE_WIDTH,
        height: OBSTACLE_HEIGHT,
        color: 'blue',
        scored: false  // NEW: Track if this obstacle has been scored
    };
    
    obstacles.push(obstacle);
    
    nextSpawnTime = frameCount + MIN_SPAWN_INTERVAL + 
                    Math.floor(Math.random() * (MAX_SPAWN_INTERVAL - MIN_SPAWN_INTERVAL));
}

function updateObstacles() {
    for (let i = 0; i < obstacles.length; i++) {
        obstacles[i].y += OBSTACLE_SPEED;
        
        // NEW: Check if obstacle has passed the player (been dodged)
        // Only count once per obstacle
        if (!obstacles[i].scored && obstacles[i].y > player.y + player.height) {
            score++;  // Increment score when obstacle passes player
            obstacles[i].scored = true;  // Mark as scored so we don't count it again
        }
    }
    
    obstacles = obstacles.filter(obs => obs.y < CANVAS_HEIGHT);
}

function checkCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

function checkGameOver() {
    for (let i = 0; i < obstacles.length; i++) {
        if (checkCollision(player, obstacles[i])) {
            gameOver = true;
            break;
        }
    }
}

function drawRect(x, y, width, height, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
}

function drawPlayer() {
    drawRect(player.x, player.y, player.width, player.height, player.color);
}

function drawObstacles() {
    for (let i = 0; i < obstacles.length; i++) {
        const obs = obstacles[i];
        drawRect(obs.x, obs.y, obs.width, obs.height, obs.color);
    }
}

function drawScore() {
    ctx.fillStyle = 'white';
    ctx.font = '30px Arial';
    ctx.fillText('Score ' + score, 20, 40);
}

function drawGameOver() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    ctx.fillStyle = 'white';
    ctx.font = '40px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Game Over', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 20);
    
    ctx.font = '20px Arial';
    ctx.fillText('Press R to restart', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 30);
    
    ctx.textAlign = 'left';
}

function gameLoop() {
    ctx.fillStyle = 'gray';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    if (!gameOver) {
        frameCount++;
        
        if (frameCount >= nextSpawnTime) {
            spawnObstacle();
        }
        
        updatePlayer();
        updateObstacles();
        checkGameOver();
        
        // REMOVED: Old scoring logic (every 10 frames)
        // Score is now incremented in updateObstacles() when dodging
    }
    
    drawObstacles();
    drawPlayer();
    drawScore();
    
    if (gameOver) {
        drawGameOver();
    }
    
    requestAnimationFrame(gameLoop);
}

function restartGame() {
    player.x = CANVAS_WIDTH / 2 - 25;
    player.y = CANVAS_HEIGHT - 70;
    player.dx = 0;
    player.dy = 0;
    
    obstacles = [];
    
    score = 0;
    gameOver = false;
    frameCount = 0;
    nextSpawnTime = 60;
}

gameLoop();