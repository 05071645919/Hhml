// Word Realms – T şekilli prototip
// Bölüm 1: T şekli
// Harfler: A, T, L, E
// Kelimeler: ALT, TEL, AL, AT

// --- LEVEL VERİSİ ---

// 3x3 grid indexleri:
// 0 1 2
// 3 4 5
// 6 7 8
// T şekli: 1,3,4,5,7 kullanılıyor

// Kelimeleri hangi hücrelere yazacağımızı net tanımlıyoruz:
const WORD_LAYOUT_T = {
  ALT: [3, 4, 7],   // dikey gibi
  TEL: [1, 4, 5],   // yatay
  AL:  [3, 4],      // kısa
  AT:  [3, 7],      // kısa
};

// İlk bölüm kelimeleri
let letters = ["A", "T", "L", "E"];
let targetWords = ["ALT", "TEL", "AL", "AT"];
let found = [];

const board = document.getElementById("board");

// T ŞEKLİ OLUŞTURMA
const shape = [
  " ", "T", " ",
  "T", "T", "T",
  " ", "T", " "
];

shape.forEach((c, i) => {
  const cell = document.createElement("div");
  cell.className = "cell";
  cell.dataset.index = i;
  if (c === " ") {
    cell.style.visibility = "hidden"; // T'nin dışındaki hücreleri gizle
  }
  board.appendChild(cell);
});

// ÇARK HARFLERİNİ YERLEŞTİR
const lettersDiv = document.getElementById("letters");
const wheelRadius = 100;

function buildWheel() {
  lettersDiv.innerHTML = "";

  const shuffled = [...letters];
  shuffled.sort(() => Math.random() - 0.5);

  shuffled.forEach((ltr, i) => {
    const angle = (i / shuffled.length) * Math.PI * 2;
    const x = Math.cos(angle) * wheelRadius + 125 - 27;
    const y = Math.sin(angle) * wheelRadius + 125 - 27;

    const el = document.createElement("div");
    el.className = "letter";
    el.innerText = ltr;
    el.style.left = x + "px";
    el.style.top = y + "px";
    lettersDiv.appendChild(el);
  });
}

buildWheel();

// Karıştır butonu
document.getElementById("shuffle-btn").addEventListener("click", () => {
  buildWheel();
  clearLines();
  selectedLetters = [];
});

// ÇİZEREK SEÇME
let selectedLetters = [];
let lineSegments = [];
let dragging = false;

function clearLines() {
  lineSegments.forEach((l) => l.remove());
  lineSegments = [];
}

function addLine(x1, y1, x2, y2) {
  const line = document.createElement("div");
  line.className = "line";

  const length = Math.hypot(x2 - x1, y2 - y1);
  const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;

  line.style.width = length + "px";
  line.style.left = x1 + "px";
  line.style.top = y1 + "px";
  line.style.transform = `rotate(${angle}deg)`;

  document.body.appendChild(line);
  lineSegments.push(line);
}

function normalizeWord(w) {
  return (w || "").toUpperCase();
}

// KUTULARA KELİME YERLEŞTİR
function fillWord(word) {
  const key = normalizeWord(word);
  const positions = WORD_LAYOUT_T[key];
  if (!positions) return;

  const cells = document.querySelectorAll(".cell");
  const chars = key.split("");

  positions.forEach((cellIndex, i) => {
    const cell = cells[cellIndex];
    if (!cell) return;
    cell.classList.add("filled");
    cell.innerText = chars[i] || "";
  });
}

// DOĞRU KELİME IŞIK / ENERJİ EFEKTİ
function flashEffect() {
  const fx = document.createElement("div");
  fx.style.position = "fixed";
  fx.style.left = "0";
  fx.style.top = "0";
  fx.style.width = "100vw";
  fx.style.height = "100vh";
  fx.style.background = "rgba(0,150,255,0.25)";
  fx.style.pointerEvents = "none";
  fx.style.transition = "0.25s";
  document.body.appendChild(fx);

  requestAnimationFrame(() => {
    fx.style.opacity = "0";
  });

  setTimeout(() => {
    fx.remove();
  }, 250);
}

// DOKUNARAK ÇİZME LOGİĞİ
document.addEventListener("touchstart", (e) => {
  dragging = true;
  clearLines();
  selectedLetters = [];
});

document.addEventListener("touchmove", (e) => {
  if (!dragging) return;
  const touch = e.touches[0];

  document.querySelectorAll(".letter").forEach((ltr) => {
    const rect = ltr.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    const dist = Math.hypot(touch.clientX - cx, touch.clientY - cy);
    if (dist < 30 && !selectedLetters.includes(ltr)) {
      if (selectedLetters.length > 0) {
        const prev = selectedLetters[selectedLetters.length - 1];
        const pr = prev.getBoundingClientRect();
        addLine(
          pr.left + pr.width / 2,
          pr.top + pr.height / 2,
          cx,
          cy
        );
      }
      selectedLetters.push(ltr);
    }
  });
});

document.addEventListener("touchend", () => {
  if (!dragging) return;
  dragging = false;

  const word = selectedLetters.map((x) => x.innerText).join("");
  const candidate = normalizeWord(word);

  if (targetWords.includes(candidate) && !found.includes(candidate)) {
    found.push(candidate);

    // DOĞRU KELİMEYİ T ŞEKLİNE YERLEŞTİR
    fillWord(candidate);

    // Efekt
    flashEffect();
  }

  selectedLetters = [];
  clearLines();
});