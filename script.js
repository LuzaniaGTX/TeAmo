/* =====================================================
   CONFIGURACIÓN: aquí cambias todo lo que quieras
   ===================================================== */
const CONFIG = {
  // Lista de canciones (súbelas a la carpeta assets/ junto con el proyecto).
  // Agrega o quita las que quieras: suenan en orden y al terminar la última
  // vuelve a empezar la primera. "title" es lo que se muestra en pantalla.
  // Si la lista queda vacía ([]) no habrá música.
  songs: [
    { title: "Heartbeat - BTS", src: "Heartbeat_BTS.mp3" },
    { title: "Butterfly - BTS", src: "Butterfly_BTS.mp3" },
    { title: "Make It Right - BTS", src: "Make It Right_BTS.mp3" },
    { title: "Serendipity - BTS", src: "Serendipity_BTS.mp3" },
    { title: "The Truth Untold - BTS", src: "The Truth Untold_BTS.mp3" }
    // { title: "Nombre de otra canción", src: "assets/otra_cancion.mp3" },
    // { title: "Y otra más", src: "assets/tercera.mp3" },
  ],
  musicVolume: 0.5,

  // Fotos de ustedes (en assets/). Agrega o quita las que quieras:
  // van pasando en orden y, al llegar a la última, vuelven a la primera.
  // Puedes escribirlas con o sin extensión: si "1.jpeg" no existe, la página
  // prueba solita con .jpg, .JPG, .JPEG, .png, .webp...
  photos: [
    "1.jpeg",
    "2.jpeg",
    "3.jpeg",
    "4.jpeg",
    "5.jpeg",
    "6.jpeg",
    "7.jpeg"
  ],
  photoIntervalMs: 3000, // tiempo entre fotos (3000 = 3 segundos)

  hint: "Tengo algo para ti",
  question: "¿Quieres leer mi carta?",

  // Mensajitos que salen cada vez que intenta darle a "No"
  noMessages: [
    "Ups, se escapó.",
    "Ah, intentaste darle que no de nuevo?",
    "¿Segura? Mira que está bonita la carta.",
    "Ese botón no coopera.",
    "Ya, di que sí.",
    "Solo hay una respuesta correcta.",
    "Ya me enojé fundillito"
  ],

  letter: {
    title: "Para ti, mi amor",
    paragraphs: [
      "Hoy cumplimos un mes, espero esta carta te llene de felicidad como la tuya lo hizo conmigo. Te amo.",
      "En este tiempo me has enseñado que las cosas sencillas son las que más se quedan: tu risa, tus mensajes, las tardes en las que el tiempo se va sin que me dé cuenta.",
      "Te amo con todo mi corazón. Gracias por elegirme y por hacerme sentir tan especial, espero que este sea solo el primero de muchos meses a tu lado, y que podamos seguir construyendo recuerdos juntos. Te amo por ser quien eres y amo que seas tu, amo tu forma de ser, tu risa, tu mirada, tu forma de hacerme sentir. Gracias por todo lo que me das y por todo lo que eres. Quiero que seas mi presente y mi futuro, quiero ser parte de tu vida, tu esposo, tu compañero, tu mejor amigo, padre de tus hijos, y siempre le dare gracias a Dios por ponerte en mi camino y cumplirme aquel deseo del 6 de septiembre. TE AMO. ",
      "Gracias por estar. Un mes parece poco, pero a mí ya me parece que te conozco de toda la vida."
    ],
    signature: "Con todo mi amor, Kevin",
    photoCaption: "Por mas momentos juntos, por mas recuerdos, por mas risas y por mas amor."
  }
};

/* =====================================================
   LÓGICA 
   ===================================================== */
const $ = (id) => document.getElementById(id);

const hint = $("hint");
const envelope = $("envelope");
const modal = $("modal");
const modalNote = $("modalNote");
const yesBtn = $("yesBtn");
const noBtn = $("noBtn");
const letterWrap = $("letterWrap");
const letter = $("letter");
const bgm = $("bgm");
const player = $("player");
const trackTitle = $("trackTitle");
const playBtn = $("playBtn");
const prevBtn = $("prevBtn");
const nextBtn = $("nextBtn");

let envelopeUsed = false;
let noAttempts = 0;

/* ---------- Texto inicial ---------- */
hint.textContent = CONFIG.hint;
$("modalTitle").textContent = CONFIG.question;

$("letterTitle").textContent = CONFIG.letter.title;
$("letterSign").textContent = CONFIG.letter.signature;
$("photoCaption").textContent = CONFIG.letter.photoCaption;
CONFIG.letter.paragraphs.forEach((text) => {
  const p = document.createElement("p");
  p.textContent = text;
  $("letterBody").appendChild(p);
});

/* ---------- Fotos en ciclo ----------
   Cada foto prueba varias extensiones (.jpeg, .jpg, .JPG...) hasta que una
   carga. Si ninguna existe, esa foto se descarta (no sale el ícono roto). */
const photoFrame = $("photoFrame");
const allSlides = [];
let slideTimer = null;
const EXTENSIONS = [".jpeg", ".jpg", ".JPG", ".JPEG", ".png", ".PNG", ".webp"];

function photoCandidates(src) {
  const base = src.replace(/\.[^./\\]+$/, "");
  const list = [src];
  EXTENSIONS.forEach((ext) => {
    const c = base + ext;
    if (!list.includes(c)) list.push(c);
  });
  return list;
}

CONFIG.photos.forEach((src) => {
  const candidates = photoCandidates(src);
  let tryIndex = 0;

  const img = document.createElement("img");
  img.className = "photo-slide";
  img.alt = "Foto de nosotros dos";
  img.decoding = "async";

  img.addEventListener("load", () => {
    photoFrame.classList.add("has-photo");
    // La primera que cargue queda visible desde el inicio
    if (!photoFrame.querySelector(".is-active")) img.classList.add("is-active");
  });
  img.addEventListener("error", () => {
    tryIndex++;
    if (tryIndex < candidates.length) {
      img.src = candidates[tryIndex];
    } else {
      console.warn("No se pudo cargar la foto:", src);
      img.remove();
    }
  });

  img.src = candidates[0];
  allSlides.push(img);
  photoFrame.appendChild(img);
});

function nextSlide() {
  // Solo cuentan las fotos que sí cargaron
  const list = allSlides.filter((i) => i.isConnected && i.complete && i.naturalWidth > 0);
  if (list.length < 2) return;
  const current = list.findIndex((i) => i.classList.contains("is-active"));
  list.forEach((i) => i.classList.remove("is-active"));
  list[(current + 1) % list.length].classList.add("is-active");
}

function startSlideshow() {
  if (!slideTimer) slideTimer = setInterval(nextSlide, CONFIG.photoIntervalMs);
}

/* ---------- Música: lista de canciones ---------- */
const songs = CONFIG.songs || [];
let trackIndex = 0;
let failedInRow = 0;

function setPlayUI() {
  const playing = !bgm.paused;
  player.classList.toggle("is-playing", playing);
  playBtn.setAttribute("aria-label", playing ? "Pausar" : "Reproducir");
}

function loadTrack(i) {
  trackIndex = (i + songs.length) % songs.length;
  bgm.src = songs[trackIndex].src;
  trackTitle.textContent = songs[trackIndex].title;
}

function playCurrent() {
  bgm.play().catch(() => { /* el navegador la bloqueó: queda el botón ▶ */ });
}

function goTo(i) {
  const wasPlaying = !bgm.paused;
  loadTrack(i);
  if (wasPlaying || arguments[1]) playCurrent();
}

if (songs.length) {
  bgm.volume = CONFIG.musicVolume;
  loadTrack(0);
  if (songs.length < 2) player.classList.add("is-single");

  playBtn.addEventListener("click", () => {
    if (bgm.paused) playCurrent(); else bgm.pause();
  });
  prevBtn.addEventListener("click", () => goTo(trackIndex - 1, true));
  nextBtn.addEventListener("click", () => goTo(trackIndex + 1, true));

  // Al terminar una canción pasa sola a la siguiente (y de la última a la primera)
  bgm.addEventListener("ended", () => goTo(trackIndex + 1, true));

  // Si una canción no se encuentra, salta a la siguiente
  bgm.addEventListener("error", () => {
    console.warn("No se pudo cargar la canción:", songs[trackIndex].src);
    failedInRow++;
    if (failedInRow >= songs.length) { player.hidden = true; return; }
    goTo(trackIndex + 1, true);
  });
  bgm.addEventListener("playing", () => { failedInRow = 0; });

  bgm.addEventListener("play", setPlayUI);
  bgm.addEventListener("pause", setPlayUI);
}

function startMusic() {
  if (!songs.length) return;
  player.hidden = false;
  playCurrent(); // el navegador solo permite audio después de un toque del usuario
  setPlayUI();
}

/* ---------- Corazoncitos al tocar cualquier botón ---------- */
function heartBurst(x, y, count = 14) {
  for (let n = 0; n < count; n++) {
    const h = document.createElement("span");
    h.className = "heart";
    h.textContent = "♥";
    h.setAttribute("aria-hidden", "true");
    h.style.left = x + "px";
    h.style.top = y + "px";
    h.style.fontSize = 9 + Math.random() * 10 + "px";
    h.style.setProperty("--dx", (Math.random() * 140 - 70).toFixed(0) + "px");
    h.style.setProperty("--dy", (-(40 + Math.random() * 110)).toFixed(0) + "px");
    h.style.setProperty("--rot", (Math.random() * 60 - 30).toFixed(0) + "deg");
    h.style.animationDuration = (0.9 + Math.random() * 0.8).toFixed(2) + "s";
    h.style.animationDelay = (Math.random() * 0.12).toFixed(2) + "s";
    h.addEventListener("animationend", () => h.remove());
    document.body.appendChild(h);
  }
}

function burstFromElement(el, e) {
  const r = el.getBoundingClientRect();
  // Con teclado (Enter/Espacio) no hay posición de puntero: usamos el centro del botón
  const useCenter = !e || e.detail === 0 || (e.clientX === 0 && e.clientY === 0);
  heartBurst(useCenter ? r.left + r.width / 2 : e.clientX,
             useCenter ? r.top + r.height / 2 : e.clientY);
}

document.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (btn) burstFromElement(btn, e);
});

/* ---------- 1) Tocar el sobre -> aparece el mensaje rosa ---------- */
envelope.addEventListener("click", () => {
  if (envelopeUsed) return;
  envelopeUsed = true;
  startMusic();
  modal.hidden = false;
  yesBtn.focus();
});

/* ---------- 2) El botón "No" se escapa ---------- */
function overlaps(x, y, w, h, rect) {
  return x < rect.right + 16 && x + w > rect.left - 16 &&
         y < rect.bottom + 16 && y + h > rect.top - 16;
}

function runAway() {
  if (!noBtn.classList.contains("is-running")) {
    // Lo volvemos "fixed" desde donde está, para que el salto sea suave
    const r = noBtn.getBoundingClientRect();
    noBtn.style.left = r.left + "px";
    noBtn.style.top = r.top + "px";
    noBtn.classList.add("is-running");
    void noBtn.offsetWidth; // fuerza el reflow antes de moverlo
  }

  const pad = 12;
  const w = noBtn.offsetWidth;
  const h = noBtn.offsetHeight;
  const maxX = Math.max(pad, window.innerWidth - w - pad);
  const maxY = Math.max(pad, window.innerHeight - h - pad);
  const cur = noBtn.getBoundingClientRect();
  const yes = yesBtn.getBoundingClientRect();

  // Corazoncitos desde donde estaba el botón antes de escapar
  heartBurst(cur.left + cur.width / 2, cur.top + cur.height / 2, 10);

  let x, y, tries = 0;
  do {
    x = pad + Math.random() * (maxX - pad);
    y = pad + Math.random() * (maxY - pad);
    tries++;
  } while (
    tries < 40 &&
    (Math.hypot(x - cur.left, y - cur.top) < 140 || overlaps(x, y, w, h, yes))
  );

  noBtn.style.left = x + "px";
  noBtn.style.top = y + "px";

  const msgs = CONFIG.noMessages;
  modalNote.textContent = noAttempts < msgs.length
    ? msgs[noAttempts]
    : msgs[Math.floor(Math.random() * msgs.length)];
  noAttempts++;
}

noBtn.addEventListener("pointerenter", runAway); // mouse y dedo
noBtn.addEventListener("click", (e) => {         // teclado (Enter / Espacio)
  e.preventDefault();
  runAway();
});

// Si giran el celular o cambian el tamaño, lo traemos de vuelta a la pantalla
window.addEventListener("resize", () => {
  if (!noBtn.classList.contains("is-running")) return;
  const w = noBtn.offsetWidth, h = noBtn.offsetHeight;
  const x = Math.min(parseFloat(noBtn.style.left), window.innerWidth - w - 12);
  const y = Math.min(parseFloat(noBtn.style.top), window.innerHeight - h - 12);
  noBtn.style.left = Math.max(12, x) + "px";
  noBtn.style.top = Math.max(12, y) + "px";
});

/* ---------- 3) "Sí" -> se abre el sobre y sale la carta ---------- */
yesBtn.addEventListener("click", () => {
  modal.hidden = true;
  hint.classList.add("is-hidden");
  envelope.classList.add("is-open");

  setTimeout(() => {
    envelope.classList.add("is-gone");
    letterWrap.hidden = false;
    letter.focus({ preventScroll: true });
    startSlideshow();
  }, 1500);
});
