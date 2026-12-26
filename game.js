
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreText = document.getElementById("score");
const gameOverBox = document.getElementById("gameOver");
const finalScore = document.getElementById("finalScore");

const road = {
  x: 50,
  width: 300
};

const player = {
  x: 175,
  y: 480,
  width: 50,
  height: 85,
  speed: 6
};

let enemies = [];
let score = 0;
let roadLine = 0;
let spawnTimer = 0;
let lastTime = 0;
let gameRunning = true;
let keys = {};

document.addEventListener("keydown", (e) => {
  if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
    e.preventDefault();
  }
  keys[e.key] = true;
});

document.addEventListener("keyup", (e) => {
  keys[e.key] = false;
});

function drawCar(x, y, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x + 5, y + 10, 40, 65);

  // Car roof
  ctx.fillStyle = "#222";
  ctx.fillRect(x + 11, y + 23, 28, 35);

  // Windows
  ctx.fillStyle = "#7dd3fc";
  ctx.fillRect(x + 13, y + 26, 24, 12);
  ctx.fillRect(x + 13, y + 43, 24, 10);

  // Wheels
  ctx.fillStyle = "#111";
  ctx.fillRect(x, y + 18, 8, 20);
  ctx.fillRect(x + 42, y + 18, 8, 20);
  ctx.fillRect(x, y + 55, 8, 20);
  ctx.fillRect(x + 42, y + 55, 8, 20);

  // Lights
  ctx.fillStyle = "#fff176";
  ctx.fillRect(x + 7, y + 10, 9, 5);
  ctx.fillRect(x + 34, y + 10, 9, 5);
}

function drawRoad() {
  ctx.fillStyle = "#238b45";
  ctx.fillRect(0, 0, 400, 600);

  ctx.fillStyle = "#404040";
  ctx.fillRect(road.x, 0, road.width, 600);

  // Road borders
  ctx.fillStyle = "white";
  ctx.fillRect(road.x, 0, 5, 600);
  ctx.fillRect(road.x + road.width - 5, 0, 5, 600);

  // Lane lines
  ctx.strokeStyle = "white";
  ctx.lineWidth = 4;
  ctx.setLineDash([35, 30]);

  roadLine += 5;
  ctx.lineDashOffset = -roadLine;

  ctx.beginPath();
  ctx.moveTo(150, 0);
  ctx.lineTo(150, 600);
  ctx.moveTo(250, 0);
  ctx.lineTo(250, 600);
  ctx.stroke();

  ctx.setLineDash([]);
}

function spawnEnemy() {
  const lanes = [75, 175, 275];
  const lane = lanes[Math.floor(Math.random() * lanes.length)];

  enemies.push({
    x: lane,
    y: -100,
    width: 50,
    height: 85,
    speed: 3 + Math.min(score / 150, 5),
    color: ["#ff4444", "#ff9800", "#ab47bc"][
      Math.floor(Math.random() * 3)
    ]
  });
}

function collision(a, b) {
  return (
    a.x + 5 < b.x + b.width - 5 &&
    a.x + a.width - 5 > b.x + 5 &&
    a.y + 10 < b.y + b.height - 10 &&
    a.y + a.height - 10 > b.y + 10
  );
}

function update(delta) {
  if (keys["ArrowLeft"] || keys["a"] || keys["A"]) {
    player.x -= player.speed * delta / 16.67;
  }

  if (keys["ArrowRight"] || keys["d"] || keys["D"]) {
    player.x += player.speed * delta / 16.67;
  }

  player.x = Math.max(
    road.x + 5,
    Math.min(player.x, road.x + road.width - player.width - 5)
  );

  spawnTimer += delta;

  if (spawnTimer > 1200) {
    spawnEnemy();
    spawnTimer = 0;
  }

  enemies.forEach(enemy => {
    enemy.y += enemy.speed * delta / 16.67;

    if (collision(player, enemy)) {
      endGame();
    }
  });

  const oldLength = enemies.length;
  enemies = enemies.filter(enemy => enemy.y < 650);

  score += oldLength - enemies.length;
  scoreText.textContent = score;
}

function draw() {
  drawRoad();

  enemies.forEach(enemy => {
    drawCar(enemy.x, enemy.y, enemy.color);
  });

  drawCar(player.x, player.y, "#00d4ff");
}

function endGame() {
  gameRunning = false;
  finalScore.textContent = score;
  gameOverBox.style.display = "block";
}

function gameLoop(time) {
  if (!gameRunning) return;

  const delta = Math.min(time - (lastTime || time), 50);
  lastTime = time;

  update(delta);
  draw();

  requestAnimationFrame(gameLoop);
}

function restartGame() {
  player.x = 175;
  enemies = [];
  score = 0;
  roadLine = 0;
  spawnTimer = 0;
  lastTime = 0;
  gameRunning = true;

  scoreText.textContent = "0";
  gameOverBox.style.display = "none";

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
