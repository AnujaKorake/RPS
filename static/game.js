const ICONS = {
  rock: "✊",
  paper: "✋",
  scissors: "✌️",
};

const RESULT_COPY = {
  user: "YOU WIN!",
  ai: "AI WINS!",
  draw: "DRAW!",
};

const buttons = document.querySelectorAll(".move");
const resetBtn = document.getElementById("reset");
const userToken = document.getElementById("user-token");
const aiToken = document.getElementById("ai-token");
const userFace = document.getElementById("user-face");
const aiFace = document.getElementById("ai-face");
const banner = document.getElementById("result-banner");
const predictChip = document.getElementById("predict-chip");
const canvas = document.getElementById("burst");
const ctx = canvas.getContext("2d");

let busy = false;
let sparks = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function setScores(scores, rounds) {
  document.getElementById("score-user").textContent = scores.user;
  document.getElementById("score-ai").textContent = scores.ai;
  document.getElementById("score-draw").textContent = scores.draw;
  document.getElementById("round-count").textContent = rounds;
}

function setBusy(value) {
  busy = value;
  buttons.forEach((btn) => {
    btn.disabled = value;
  });
}

function spawnBurst(kind) {
  const colors =
    kind === "user"
      ? ["#c8ff3d", "#ff8a1a", "#ffffff"]
      : kind === "ai"
        ? ["#2de2e6", "#ff3d9a", "#8b5cff"]
        : ["#2de2e6", "#c8ff3d", "#ffffff"];

  for (let i = 0; i < 70; i += 1) {
    sparks.push({
      x: canvas.width / 2,
      y: canvas.height * 0.42,
      vx: (Math.random() - 0.5) * 14,
      vy: Math.random() * -12 - 2,
      size: Math.random() * 8 + 3,
      color: colors[i % colors.length],
      life: 70 + Math.random() * 20,
    });
  }
}

function tickSparks() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  sparks.forEach((spark) => {
    spark.x += spark.vx;
    spark.y += spark.vy;
    spark.vy += 0.22;
    spark.life -= 1;
    ctx.fillStyle = spark.color;
    ctx.beginPath();
    ctx.arc(spark.x, spark.y, spark.size, 0, Math.PI * 2);
    ctx.fill();
  });
  sparks = sparks.filter((spark) => spark.life > 0);
  requestAnimationFrame(tickSparks);
}

tickSparks();

async function playMove(move) {
  if (busy) return;
  setBusy(true);

  userToken.classList.remove("flipped", "slam");
  aiToken.classList.remove("flipped", "slam");
  banner.textContent = "SHOOT!";
  banner.className = "boom";

  const response = await fetch("/api/play", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ move }),
  });
  const data = await response.json();

  if (!response.ok) {
    predictChip.textContent = data.error || "Something went wrong";
    setBusy(false);
    return;
  }

  userFace.textContent = ICONS[data.user_move];
  aiFace.textContent = ICONS[data.ai_move];

  window.setTimeout(() => {
    userToken.classList.add("flipped", "slam");
    aiToken.classList.add("flipped", "slam");
    banner.textContent = RESULT_COPY[data.result];
    banner.className = `boom ${data.result === "user" ? "win" : data.result === "ai" ? "lose" : "draw"}`;
    setScores(data.scores, data.rounds);
    spawnBurst(data.result);

    if (!data.learning) {
      predictChip.textContent = "AI is still collecting examples... keep a pattern going!";
    } else {
      predictChip.textContent = `AI predicted you would play ${data.prediction.toUpperCase()} — so it chose ${data.ai_move.toUpperCase()}`;
    }
    setBusy(false);
  }, 280);
}

buttons.forEach((btn) => {
  btn.addEventListener("click", () => playMove(btn.dataset.move));
});

resetBtn.addEventListener("click", async () => {
  const response = await fetch("/api/reset", { method: "POST" });
  const data = await response.json();
  setScores(data.scores, data.rounds);
  userToken.classList.remove("flipped", "slam");
  aiToken.classList.remove("flipped", "slam");
  banner.textContent = "CHOOSE!";
  banner.className = "boom";
  predictChip.textContent = "Fresh match — teach the bot a new pattern";
});
