const board = document.querySelector('.board')
const startButton = document.querySelector(".btn-start")
const modal = document.querySelector(".modal")
const startGameModal = document.querySelector('.start-game')
const gameOverModal = document.querySelector('.game-over')
const restartButton = document.querySelector('.btn-restart')
const scoreElement = document.querySelector('#score')
const highScoreElement = document.querySelector('#high-score')
const timeElement = document.querySelector('#time')

const blockSize = 50

// 🟢 High score load from localStorage
let highscore = Number(localStorage.getItem("highscore")) || 0;
highScoreElement.innerText = highscore;

let score = 0
let intervalId = null
let timeInterval = null
let seconds = 0

const cols = Math.floor(board.clientWidth / blockSize)
const rows = Math.floor(board.clientHeight / blockSize)

let snake = [{ x: 1, y: 3 }]
let direction = "down"

let food = {
    x: Math.floor(Math.random() * rows),
    y: Math.floor(Math.random() * cols)
}

const blocks = {}

for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
        const block = document.createElement('div')
        block.classList.add("block")
        board.appendChild(block)
        blocks[`${row}-${col}`] = block
    }
}

function render() {
    snake.forEach(seg => {
        blocks[`${seg.x}-${seg.y}`].classList.add("fill")
    })
}

function clearRender() {
    snake.forEach(seg => {
        blocks[`${seg.x}-${seg.y}`].classList.remove("fill")
    })
}

function placeFood() {
    blocks[`${food.x}-${food.y}`].classList.add("food")
}
placeFood()

// TIMER
function startTimer() {
    seconds = 0;
    timeElement.innerText = "00-00";

    timeInterval = setInterval(() => {
        seconds++;

        let mins = Math.floor(seconds / 60);
        let secs = seconds % 60;

        timeElement.innerText =
            (mins < 10 ? "0" + mins : mins) +
            "-" +
            (secs < 10 ? "0" + secs : secs);

    }, 1000);
}

function stopTimer() {
    clearInterval(timeInterval);
}

function moveSnake() {
    let head = { ...snake[0] }

    if (direction === "left") head.y--
    if (direction === "right") head.y++
    if (direction === "up") head.x--
    if (direction === "down") head.x++

    // WALL COLLISION
    if (head.x < 0 || head.x >= rows || head.y < 0 || head.y >= cols) {
        gameOver()
        return
    }

    // FOOD LOGIC
    if (head.x === food.x && head.y === food.y) {
        blocks[`${food.x}-${food.y}`].classList.remove("food")

        food = {
            x: Math.floor(Math.random() * rows),
            y: Math.floor(Math.random() * cols)
        }
        placeFood()

        snake.unshift(head)

        score += 10
        scoreElement.innerText = score

        // 🟢 Save high score in localStorage
        if (score > highscore) {
            highscore = score
            highScoreElement.innerText = highscore
            localStorage.setItem("highscore", highscore)
        }

    } else {
        clearRender()
        snake.unshift(head)
        snake.pop()
    }

    render()
}

function gameLoop() {
    intervalId = setInterval(moveSnake, 300)
}

function gameOver() {
    clearInterval(intervalId)
    stopTimer()

    modal.style.display = "flex"
    startGameModal.style.display = "none"
    gameOverModal.style.display = "flex"
}

// START
startButton.addEventListener('click', () => {
    modal.style.display = "none"
    startTimer()
    gameLoop()
})

// RESTART
restartButton.addEventListener("click", () => {
    clearInterval(intervalId)
    stopTimer()

    clearRender()
    blocks[`${food.x}-${food.y}`].classList.remove("food")

    snake = [{ x: 1, y: 3 }]
    direction = "down"

    score = 0
    scoreElement.innerText = 0

    food = {
        x: Math.floor(Math.random() * rows),
        y: Math.floor(Math.random() * cols)
    }

    placeFood()
    modal.style.display = "none"

    startTimer()
    gameLoop()
})

// CONTROLS
addEventListener("keydown", (event) => {
    if (event.key === "ArrowUp" && direction !== "down") direction = "up"
    if (event.key === "ArrowRight" && direction !== "left") direction = "right"
    if (event.key === "ArrowLeft" && direction !== "right") direction = "left"
    if (event.key === "ArrowDown" && direction !== "up") direction = "down"
})
