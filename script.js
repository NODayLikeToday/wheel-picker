/**********************
 * CONFIG
 **********************/

const people = [
  { name: "Agata", enabled: true },
  { name: "Alana", enabled: true },
  { name: "Amy", enabled: true },
  { name: "Angie", enabled: true },
  { name: "Becky", enabled: true },
  { name: "Bridget", enabled: true },
  { name: "Dorian", enabled: true },
  { name: "Ed", enabled: true },
  { name: "Justin", enabled: true },
  { name: "Kaitlin", enabled: true },
  { name: "Kyle", enabled: true },
  { name: "Maya", enabled: true },
  { name: "Nick", enabled: true },
  { name: "Tanya", enabled: true }
];

const colors = [
  "#FF6F61",
  "#2F80ED",
  "#F2C94C",
  "#8E44AD",
  "#00A8A8",
  "#FF9F1C",
  "#E84393",
  "#27AE60",
  "#D35400",
  "#3498DB",
  "#00CEC9",
  "#C0392B",
  "#F1C40F",
  "#1ABC9C"
];

/**********************
 * CANVAS
 **********************/
const canvas = document.getElementById("wheel");
const ctx = canvas.getContext("2d");
const center = canvas.width / 2;

let spinning = false;
let rotation = 0;
let pendingWinnerName = null;
let lastWinner = null;

/**********************
 * DRAW WHEEL
 **********************/
function drawWheel() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const active = people.filter(p => p.enabled);
  if (!active.length) return;

  const slice = (2 * Math.PI) / active.length;

  active.forEach((p, i) => {
    const start = rotation + i * slice;
    const end = start + slice;

    ctx.beginPath();
    ctx.moveTo(center, center);
    ctx.arc(center, center, center - 10, start, end);
    ctx.fillStyle = colors[i % colors.length];
    ctx.fill();

    ctx.save();
    ctx.translate(center, center);
    ctx.rotate(start + slice / 2);
    ctx.textAlign = "right";
    ctx.fillStyle = "#fff";
    ctx.font = "bold 16px sans-serif";
    ctx.fillText(p.name, center - 20, 6);
    ctx.restore();
  });
}

/**********************
 * WINNER CALC
 **********************/

const TAU = Math.PI * 2;
const POINTER_ANGLE = -Math.PI / 2; // 12 o'clock in canvas radians (same as 3π/2)

function normalizeAngle(a) {
  a = a % TAU;
  return a < 0 ? a + TAU : a;
}

function getWinner() {
  const active = people.filter(p => p.enabled);
  if (!active.length) return null;

  const sliceAngle = TAU / active.length;

  // Convert pointer direction into wheel-local angle by subtracting rotation
  // This yields an angle in [0, 2π) where 0 corresponds to the slice starting at 3 o'clock.
  const localAngle = normalizeAngle(POINTER_ANGLE - rotation);

  // Pick the slice that CONTAINS the pointer ray (stable for any # of slices)
  const index = Math.floor(localAngle / sliceAngle);

  return active[index];
}


/**********************
 * SPIN
 **********************/
function spinWheel() {
  if (spinning) return;

  const activeCount = people.filter(p => p.enabled).length;
  if (activeCount < 2) return;

  spinning = true;
  let velocity = Math.random() * 0.35 + 0.45;
  const friction = 0.985;

  function animate() {
    rotation += velocity;
    velocity *= friction;

    drawWheel();

    if (velocity > 0.002) {
      requestAnimationFrame(animate);
    } else {
      spinning = false;

      const winner = getWinner();
      if (!winner) return;

      // ✅ store winner but do NOT disable yet
      pendingWinnerName = winner.name;

      // confetti
      confetti({ particleCount: 180, spread: 100, origin: { y: 0.6 } });
      setTimeout(() => {
        confetti({ particleCount: 80, spread: 120, startVelocity: 35, origin: { y: 0.5 } });
      }, 120);

      // show modal
      setTimeout(() => openModal(winner.name), 200);
    }
  }

  animate();
}

function applyPendingWinnerRemoval() {
  if (!pendingWinnerName) return;

  const person = people.find(p => p.name === pendingWinnerName);
  if (person) person.enabled = false;

  pendingWinnerName = null;
  buildNameList();
  drawWheel();
}


/**********************
 * UI LIST
 **********************/
function buildNameList() {
  const list = document.getElementById("nameList");
  list.innerHTML = "";

  people.forEach(p => {
    const row = document.createElement("div");
    row.className = "name-item";

    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = p.enabled;
    cb.onchange = () => {
      p.enabled = cb.checked;
      drawWheel();
    };

    const label = document.createElement("label");
    label.textContent = p.name;

    row.appendChild(cb);
    row.appendChild(label);
    list.appendChild(row);
  });
}

/**********************
 * MODAL
 **********************/
const modal = document.getElementById("winnerModal");
const winnerName = document.getElementById("winnerName");

function openModal(name) {
  winnerName.textContent = name;
  modal.classList.add("is-open");
}

function closeModal() {
  modal.classList.remove("is-open");
}


document.getElementById("modalOkBtn").onclick = () => {
  applyPendingWinnerRemoval();
  closeModal();
};

document.getElementById("spinAgainBtn").onclick = () => {
  applyPendingWinnerRemoval();
  closeModal();
  spinWheel();
};

// X closes without disabling (per your "one of the buttons" requirement)
document.getElementById("modalCloseBtn").onclick = closeModal;


modal.addEventListener("click", e => {
  if (e.target.dataset.close) closeModal();
});

/**********************
 * INIT
 **********************/
document.getElementById("spinBtn").onclick = spinWheel;

buildNameList();
drawWheel();