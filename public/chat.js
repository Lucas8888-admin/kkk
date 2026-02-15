const panels = document.querySelectorAll(".panel");
const navButtons = document.querySelectorAll(".nav button");

navButtons.forEach((button) => {
	button.addEventListener("click", () => {
		const target = button.dataset.target;
		navButtons.forEach((btn) => btn.classList.remove("active"));
		button.classList.add("active");
		panels.forEach((panel) => {
			panel.classList.toggle("active", panel.id === target);
		});
		setActiveGame(target);
	});
});

function setActiveGame(name) {
	snakeState.isActive = name === "snake";
	templeState.isActive = name === "temple";
	fruitState.isActive = name === "fruit";
}

const keyState = {
	ArrowUp: false,
	ArrowDown: false,
	ArrowLeft: false,
	ArrowRight: false,
	w: false,
	a: false,
	s: false,
	d: false,
};

window.addEventListener("keydown", (event) => {
	if (event.key in keyState) {
		keyState[event.key] = true;
	}
});

window.addEventListener("keyup", (event) => {
	if (event.key in keyState) {
		keyState[event.key] = false;
	}
});

// Snake game
const snakeCanvas = document.getElementById("snake-canvas");
const snakeCtx = snakeCanvas.getContext("2d");
const snakeScoreEl = document.getElementById("snake-score");
const snakeLevelEl = document.getElementById("snake-level");
const snakeRestartBtn = document.getElementById("snake-restart");
const snakePauseBtn = document.getElementById("snake-pause");
const difficultyModal = document.getElementById("difficulty-modal");
const difficultyGrid = document.getElementById("difficulty-grid");

const snakeState = {
	gridSize: 20,
	cell: 24,
	snake: [],
	direction: { x: 1, y: 0 },
	nextDirection: { x: 1, y: 0 },
	food: { x: 0, y: 0 },
	score: 0,
	level: 5,
	intervalId: null,
	isPaused: false,
	isActive: true,
	isAlive: true,
};

function setupDifficultyButtons() {
	for (let i = 1; i <= 10; i += 1) {
		const btn = document.createElement("button");
		btn.textContent = `难度 ${i}`;
		btn.addEventListener("click", () => {
			snakeState.level = i;
			snakeLevelEl.textContent = i;
			hideDifficultyModal();
			resetSnake();
		});
		difficultyGrid.appendChild(btn);
	}
}

function showDifficultyModal() {
	difficultyModal.classList.add("active");
}

function hideDifficultyModal() {
	difficultyModal.classList.remove("active");
}

function randomGridPosition() {
	return {
		x: Math.floor(Math.random() * snakeState.gridSize),
		y: Math.floor(Math.random() * snakeState.gridSize),
	};
}

function resetSnake() {
	snakeState.snake = [
		{ x: 5, y: 10 },
		{ x: 4, y: 10 },
		{ x: 3, y: 10 },
	];
	snakeState.direction = { x: 1, y: 0 };
	snakeState.nextDirection = { x: 1, y: 0 };
	snakeState.food = randomGridPosition();
	snakeState.score = 0;
	snakeState.isPaused = false;
	snakeState.isAlive = true;
	snakeScoreEl.textContent = "0";
	snakePauseBtn.textContent = "暂停";
	startSnakeLoop();
}

function startSnakeLoop() {
	if (snakeState.intervalId) {
		clearInterval(snakeState.intervalId);
	}
	const speed = Math.max(60, 240 - snakeState.level * 18);
	snakeState.intervalId = setInterval(() => {
		if (!snakeState.isActive || snakeState.isPaused || !snakeState.isAlive) {
			return;
		}
		snakeState.direction = { ...snakeState.nextDirection };
		const head = snakeState.snake[0];
		const newHead = {
			x: (head.x + snakeState.direction.x + snakeState.gridSize) %
				snakeState.gridSize,
			y: (head.y + snakeState.direction.y + snakeState.gridSize) %
				snakeState.gridSize,
		};
		const hitSelf = snakeState.snake.some(
			(segment) => segment.x === newHead.x && segment.y === newHead.y,
		);
		if (hitSelf) {
			snakeState.isAlive = false;
			return;
		}
		snakeState.snake.unshift(newHead);
		if (newHead.x === snakeState.food.x && newHead.y === snakeState.food.y) {
			snakeState.score += 10 * snakeState.level;
			snakeScoreEl.textContent = snakeState.score;
			let newFood = randomGridPosition();
			while (
				snakeState.snake.some(
					(segment) => segment.x === newFood.x && segment.y === newFood.y,
				)
			) {
				newFood = randomGridPosition();
			}
			snakeState.food = newFood;
		} else {
			snakeState.snake.pop();
		}
		drawSnake();
	}, speed);
}

function drawSnake() {
	snakeCtx.clearRect(0, 0, snakeCanvas.width, snakeCanvas.height);
	snakeCtx.fillStyle = "#0f1733";
	snakeCtx.fillRect(0, 0, snakeCanvas.width, snakeCanvas.height);

	const scaleX = snakeCanvas.width / snakeState.gridSize;
	const scaleY = snakeCanvas.height / snakeState.gridSize;

	snakeCtx.fillStyle = "#6cf6c7";
	snakeState.snake.forEach((segment, index) => {
		snakeCtx.fillRect(
			segment.x * scaleX,
			segment.y * scaleY,
			scaleX - 2,
			scaleY - 2,
		);
		if (index === 0) {
			snakeCtx.fillStyle = "#6aa6ff";
			snakeCtx.fillRect(
				segment.x * scaleX + 4,
				segment.y * scaleY + 4,
				scaleX - 10,
				scaleY - 10,
			);
			snakeCtx.fillStyle = "#6cf6c7";
		}
	});

	snakeCtx.fillStyle = "#ffcf5a";
	snakeCtx.beginPath();
	snakeCtx.arc(
		snakeState.food.x * scaleX + scaleX / 2,
		snakeState.food.y * scaleY + scaleY / 2,
		Math.min(scaleX, scaleY) / 3,
		0,
		Math.PI * 2,
	);
	snakeCtx.fill();

	if (!snakeState.isAlive) {
		snakeCtx.fillStyle = "rgba(0,0,0,0.6)";
		snakeCtx.fillRect(0, 0, snakeCanvas.width, snakeCanvas.height);
		snakeCtx.fillStyle = "#fff";
		snakeCtx.font = "bold 28px sans-serif";
		snakeCtx.fillText("游戏结束", 260, 220);
		snakeCtx.font = "16px sans-serif";
		snakeCtx.fillText("点击重新开始再来一局", 240, 260);
	}
}

function handleSnakeInput() {
	const direction = snakeState.direction;
	if ((keyState.ArrowUp || keyState.w) && direction.y === 0) {
		snakeState.nextDirection = { x: 0, y: -1 };
	}
	if ((keyState.ArrowDown || keyState.s) && direction.y === 0) {
		snakeState.nextDirection = { x: 0, y: 1 };
	}
	if ((keyState.ArrowLeft || keyState.a) && direction.x === 0) {
		snakeState.nextDirection = { x: -1, y: 0 };
	}
	if ((keyState.ArrowRight || keyState.d) && direction.x === 0) {
		snakeState.nextDirection = { x: 1, y: 0 };
	}
}

snakeRestartBtn.addEventListener("click", () => {
	resetSnake();
});

snakePauseBtn.addEventListener("click", () => {
	snakeState.isPaused = !snakeState.isPaused;
	snakePauseBtn.textContent = snakeState.isPaused ? "继续" : "暂停";
});

// Temple run
const templeCanvas = document.getElementById("temple-canvas");
const templeCtx = templeCanvas.getContext("2d");
const templeRestartBtn = document.getElementById("temple-restart");
const templePauseBtn = document.getElementById("temple-pause");
const templeSpeedEl = document.getElementById("temple-speed");
const templeDistanceEl = document.getElementById("temple-distance");

const templeState = {
	lane: 1,
	lanes: [templeCanvas.width * 0.25, templeCanvas.width * 0.5, templeCanvas.width * 0.75],
	obstacles: [],
	speed: 2.2,
	distance: 0,
	spawnTimer: 0,
	isPaused: false,
	isActive: false,
	isAlive: true,
};

function resetTemple() {
	templeState.lane = 1;
	templeState.obstacles = [];
	templeState.speed = 2.2;
	templeState.distance = 0;
	templeState.spawnTimer = 0;
	templeState.isPaused = false;
	templeState.isAlive = true;
	templePauseBtn.textContent = "暂停";
}

function updateTemple(delta) {
	if (!templeState.isActive || templeState.isPaused || !templeState.isAlive) {
		return;
	}
	templeState.spawnTimer += delta;
	templeState.distance += delta * templeState.speed * 0.1;
	if (templeState.spawnTimer > 900) {
		templeState.spawnTimer = 0;
		templeState.obstacles.push({
			lane: Math.floor(Math.random() * 3),
			y: -40,
		});
	}
	templeState.obstacles.forEach((obstacle) => {
		obstacle.y += templeState.speed * (delta / 16);
	});
	templeState.obstacles = templeState.obstacles.filter(
		(obstacle) => obstacle.y < templeCanvas.height + 60,
	);

	const playerX = templeState.lanes[templeState.lane];
	const playerY = templeCanvas.height - 80;
	const hit = templeState.obstacles.some((obstacle) => {
		const ox = templeState.lanes[obstacle.lane];
		return (
			Math.abs(ox - playerX) < 30 &&
			Math.abs(obstacle.y - playerY) < 40
		);
	});
	if (hit) {
		templeState.isAlive = false;
	}

	templeState.speed += delta * 0.0004;
	templeSpeedEl.textContent = `${templeState.speed.toFixed(1)}x`;
	templeDistanceEl.textContent = Math.floor(templeState.distance);
}

function drawTemple() {
	templeCtx.clearRect(0, 0, templeCanvas.width, templeCanvas.height);
	templeCtx.fillStyle = "#0a1126";
	templeCtx.fillRect(0, 0, templeCanvas.width, templeCanvas.height);

	templeCtx.strokeStyle = "#1b2a4f";
	templeCtx.lineWidth = 6;
	templeCtx.beginPath();
	templeCtx.moveTo(templeCanvas.width * 0.33, 0);
	templeCtx.lineTo(templeCanvas.width * 0.33, templeCanvas.height);
	templeCtx.moveTo(templeCanvas.width * 0.66, 0);
	templeCtx.lineTo(templeCanvas.width * 0.66, templeCanvas.height);
	templeCtx.stroke();

	const playerX = templeState.lanes[templeState.lane];
	const playerY = templeCanvas.height - 80;
	templeCtx.fillStyle = "#6cf6c7";
	templeCtx.fillRect(playerX - 20, playerY - 30, 40, 60);
	
	templeCtx.fillStyle = "#ff7b7b";
	templeState.obstacles.forEach((obstacle) => {
		const x = templeState.lanes[obstacle.lane];
		templeCtx.fillRect(x - 22, obstacle.y, 44, 44);
	});

	if (!templeState.isAlive) {
		templeCtx.fillStyle = "rgba(0,0,0,0.6)";
		templeCtx.fillRect(0, 0, templeCanvas.width, templeCanvas.height);
		templeCtx.fillStyle = "#fff";
		templeCtx.font = "bold 26px sans-serif";
		templeCtx.fillText("被障碍撞到了", 250, 220);
		templeCtx.font = "16px sans-serif";
		templeCtx.fillText("点击重新开始继续跑", 255, 255);
	}
}

window.addEventListener("keydown", (event) => {
	if (!templeState.isActive || !templeState.isAlive) return;
	if (event.key === "ArrowLeft" || event.key === "a") {
		templeState.lane = Math.max(0, templeState.lane - 1);
	}
	if (event.key === "ArrowRight" || event.key === "d") {
		templeState.lane = Math.min(2, templeState.lane + 1);
	}
});

templeRestartBtn.addEventListener("click", () => {
	resetTemple();
});

templePauseBtn.addEventListener("click", () => {
	templeState.isPaused = !templeState.isPaused;
	templePauseBtn.textContent = templeState.isPaused ? "继续" : "暂停";
});

// Fruit catch
const fruitCanvas = document.getElementById("fruit-canvas");
const fruitCtx = fruitCanvas.getContext("2d");
const fruitAutoBtn = document.getElementById("fruit-auto");
const fruitPauseBtn = document.getElementById("fruit-pause");
const fruitRestartBtn = document.getElementById("fruit-restart");
const fruitScoreEl = document.getElementById("fruit-score");
const fruitModeEl = document.getElementById("fruit-mode");

const fruitsCatalog = [
	{ name: "苹果", color: "#ff5a5a", score: 5 },
	{ name: "香蕉", color: "#ffd36a", score: 8 },
	{ name: "葡萄", color: "#b46bff", score: 12 },
	{ name: "草莓", color: "#ff7aa2", score: 15 },
	{ name: "黄金果", color: "#ffe789", score: 25 },
];

const fruitState = {
	basket: { x: fruitCanvas.width / 2, y: fruitCanvas.height - 50, width: 90, height: 30 },
	fruits: [],
	score: 0,
	auto: false,
	isPaused: false,
	isActive: false,
	spawnTimer: 0,
};

function resetFruit() {
	fruitState.fruits = [];
	fruitState.score = 0;
	fruitState.spawnTimer = 0;
	fruitState.isPaused = false;
	fruitState.auto = false;
	fruitScoreEl.textContent = "0";
	fruitModeEl.textContent = "手动";
	fruitAutoBtn.textContent = "自动接水果（离开模式）";
	fruitPauseBtn.textContent = "暂停";
}

fruitCanvas.addEventListener("mousemove", (event) => {
	if (!fruitState.isActive || fruitState.auto) return;
	const rect = fruitCanvas.getBoundingClientRect();
	const scaleX = fruitCanvas.width / rect.width;
	const x = (event.clientX - rect.left) * scaleX;
	fruitState.basket.x = x;
});

function updateFruit(delta) {
	if (!fruitState.isActive || fruitState.isPaused) return;
	fruitState.spawnTimer += delta;
	if (fruitState.spawnTimer > 600) {
		fruitState.spawnTimer = 0;
		const type = fruitsCatalog[Math.floor(Math.random() * fruitsCatalog.length)];
		fruitState.fruits.push({
			x: Math.random() * (fruitCanvas.width - 40) + 20,
			y: -30,
			speed: 2 + Math.random() * 2,
			radius: 16,
			...type,
		});
	}

	if (fruitState.auto) {
		const target = fruitState.fruits.reduce((best, current) => {
			if (!best) return current;
			return current.y > best.y ? current : best;
		}, null);
		if (target) {
			fruitState.basket.x += (target.x - fruitState.basket.x) * 0.08;
		}
	}

	fruitState.fruits.forEach((fruit) => {
		fruit.y += fruit.speed * (delta / 16);
	});

	fruitState.fruits = fruitState.fruits.filter((fruit) => fruit.y < fruitCanvas.height + 40);

	const basket = fruitState.basket;
	fruitState.fruits.forEach((fruit) => {
		const hitX = Math.abs(fruit.x - basket.x) < basket.width / 2;
		const hitY = fruit.y + fruit.radius > basket.y && fruit.y < basket.y + basket.height;
		if (hitX && hitY) {
			fruitState.score += fruit.score;
			fruitScoreEl.textContent = fruitState.score;
			fruit.y = fruitCanvas.height + 100;
		}
	});

	if (!fruitState.auto) {
		if (keyState.ArrowLeft || keyState.a) {
			basket.x -= 6;
		}
		if (keyState.ArrowRight || keyState.d) {
			basket.x += 6;
		}
	}
	basket.x = Math.max(basket.width / 2, Math.min(fruitCanvas.width - basket.width / 2, basket.x));
}

function drawFruit() {
	fruitCtx.clearRect(0, 0, fruitCanvas.width, fruitCanvas.height);
	fruitCtx.fillStyle = "#081227";
	fruitCtx.fillRect(0, 0, fruitCanvas.width, fruitCanvas.height);

	fruitCtx.fillStyle = "#2b3d6b";
	fruitCtx.fillRect(0, 0, fruitCanvas.width, 60);
	fruitCtx.fillStyle = "#5fe37f";
	fruitCtx.fillRect(0, 60, fruitCanvas.width, 6);

	fruitState.fruits.forEach((fruit) => {
		fruitCtx.fillStyle = fruit.color;
		fruitCtx.beginPath();
		fruitCtx.arc(fruit.x, fruit.y, fruit.radius, 0, Math.PI * 2);
		fruitCtx.fill();
		fruitCtx.fillStyle = "#ffffffaa";
		fruitCtx.fillRect(fruit.x - 2, fruit.y - fruit.radius - 6, 4, 8);
	});

	const basket = fruitState.basket;
	fruitCtx.fillStyle = "#f3a952";
	fruitCtx.fillRect(basket.x - basket.width / 2, basket.y, basket.width, basket.height);
	fruitCtx.fillStyle = "#0b1020";
	fruitCtx.fillRect(basket.x - basket.width / 2 + 6, basket.y + 6, basket.width - 12, basket.height - 12);
}

fruitAutoBtn.addEventListener("click", () => {
	fruitState.auto = !fruitState.auto;
	fruitModeEl.textContent = fruitState.auto ? "自动" : "手动";
	fruitAutoBtn.textContent = fruitState.auto
		? "退出自动模式"
		: "自动接水果（离开模式）";
});

fruitPauseBtn.addEventListener("click", () => {
	fruitState.isPaused = !fruitState.isPaused;
	fruitPauseBtn.textContent = fruitState.isPaused ? "继续" : "暂停";
});

fruitRestartBtn.addEventListener("click", () => {
	resetFruit();
});

// Main loop
let lastTime = 0;
function gameLoop(timestamp) {
	const delta = timestamp - lastTime;
	lastTime = timestamp;

	handleSnakeInput();
	drawSnake();
	updateTemple(delta);
	drawTemple();
	updateFruit(delta);
	drawFruit();

	requestAnimationFrame(gameLoop);
}

setupDifficultyButtons();
showDifficultyModal();
resetSnake();
resetTemple();
resetFruit();
setActiveGame("snake");
requestAnimationFrame(gameLoop);
