import { NTFY_TOPIC, RESTAURANT_NAME, COLLECTION, firebaseConfig, reservationHours, maxGuestsOnline, maxDaysAhead, isConfigured } from "./firebase-config.js";

const SDK = "https://www.gstatic.com/firebasejs/10.12.2/";
const form = document.getElementById("reservation-form");
const card = document.getElementById("reservation-card");
const dateEl = document.getElementById("r-date");
const timeEl = document.getElementById("r-time");
const guestsEl = document.getElementById("r-guests");
const errorBox = document.getElementById("r-error");
const submitBtn = document.getElementById("r-submit");

const pad = (n) => String(n).padStart(2, "0");
const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const toMin = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };

// ---------- Felder vorbereiten ----------
const today = new Date();
const maxDate = new Date(); maxDate.setDate(maxDate.getDate() + maxDaysAhead);
dateEl.min = isoDate(today);
dateEl.max = isoDate(maxDate);

guestsEl.max = String(maxGuestsOnline);
document.querySelectorAll(".max-guests").forEach((el) => { el.textContent = String(maxGuestsOnline); });
const groupHint = document.getElementById("group-hint");
function showGroupHint(show) {
  if (!groupHint || groupHint.hidden === !show) return;
  groupHint.hidden = !show;
  if (show) { groupHint.classList.remove("pop"); void groupHint.offsetWidth; groupHint.classList.add("pop"); }
}
guestsEl.addEventListener("input", () => {
  const n = parseInt(guestsEl.value, 10) || 0;
  showGroupHint(n > maxGuestsOnline);
});
document.querySelectorAll(".stepper [data-step]").forEach((b) => b.addEventListener("click", () => {
  const n = (parseInt(guestsEl.value, 10) || 0) + Number(b.dataset.step);
  showGroupHint(n > maxGuestsOnline);
  guestsEl.value = String(Math.min(maxGuestsOnline, Math.max(1, n)));
  guestsEl.classList.remove("bump"); void guestsEl.offsetWidth; guestsEl.classList.add("bump");
  guestsEl.dispatchEvent(new Event("change"));
}));

function fillTimes() {
  const prev = timeEl.value;
  timeEl.innerHTML = "";
  if (!dateEl.value) {
    timeEl.innerHTML = '<option value="">Erst Datum wählen</option>';
    return;
  }
  const d = new Date(dateEl.value + "T12:00:00");
  const hours = reservationHours[d.getDay()];
  if (!hours) {
    timeEl.innerHTML = '<option value="">An diesem Tag geschlossen</option>';
    return;
  }
  let start = toMin(hours[0]);
  const end = toMin(hours[1]);
  if (dateEl.value === isoDate(new Date())) {
    const now = new Date();
    const earliest = now.getHours() * 60 + now.getMinutes() + 30; // mind. 30 Min. Vorlauf
    start = Math.max(start, Math.ceil(earliest / 15) * 15);
  }
  const opts = ['<option value="">Bitte wählen</option>'];
  for (let m = start; m <= end; m += 15) {
    const t = `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
    opts.push(`<option value="${t}">${t} Uhr</option>`);
  }
  if (opts.length === 1) {
    timeEl.innerHTML = '<option value="">Heute keine Zeiten mehr frei – bitte anrufen</option>';
    return;
  }
  timeEl.innerHTML = opts.join("");
  if ([...timeEl.options].some((o) => o.value === prev)) timeEl.value = prev;
}
dateEl.addEventListener("change", fillTimes);
fillTimes();

// ---------- Validierung ----------
function setError(input, msg) {
  const field = input.closest(".field");
  field.classList.toggle("invalid", !!msg);
  const err = field.querySelector(".err");
  if (err) err.textContent = msg || "";
}

function validate() {
  let ok = true;
  const v = (id) => document.getElementById(id).value.trim();
  const check = (id, cond, msg) => {
    const el = document.getElementById(id);
    setError(el, cond ? "" : msg);
    if (!cond) ok = false;
  };
  check("r-name", v("r-name").length >= 2, "Bitte geben Sie Ihren Namen an.");
  check("r-phone", /^[+\d][\d\s\/()-]{5,}$/.test(v("r-phone")), "Bitte eine gültige Telefonnummer angeben.");
  const email = v("r-email");
  check("r-email", !email || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email), "Bitte eine gültige E-Mail-Adresse angeben (oder Feld leer lassen).");
  const date = v("r-date");
  check("r-date", !!date && date >= dateEl.min && date <= dateEl.max, "Bitte ein Datum zwischen heute und in " + maxDaysAhead + " Tagen wählen.");
  check("r-time", !!v("r-time"), "Bitte eine Uhrzeit wählen.");
  const g = Number(v("r-guests"));
  check("r-guests", Number.isInteger(g) && g >= 1 && g <= maxGuestsOnline,
    `Bitte 1 bis ${maxGuestsOnline} Personen angeben – größere Gruppen bitte telefonisch.`);
  return ok;
}

form.querySelectorAll("input, select").forEach((el) =>
  el.addEventListener("change", () => el.closest(".field")?.classList.contains("invalid") && validate()));
guestsEl.addEventListener("input", () => guestsEl.closest(".field").classList.contains("invalid") && validate());

// ---------- Firebase (wird erst beim Absenden geladen) ----------
let dbPromise;
function getDb() {
  if (!dbPromise) {
    dbPromise = (async () => {
      const { initializeApp } = await import(SDK + "firebase-app.js");
      const fs = await import(SDK + "firebase-firestore.js");
      const app = initializeApp(firebaseConfig);
      return { db: fs.getFirestore(app), fs };
    })();
  }
  return dbPromise;
}

function showError(msg) {
  errorBox.innerHTML = msg;
  errorBox.hidden = false;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  errorBox.hidden = true;
  if (!validate()) {
    form.querySelectorAll(".field.invalid").forEach((f) => {
      f.classList.remove("shake"); void f.offsetWidth; f.classList.add("shake");
    });
    form.querySelector(".invalid input, .invalid select")?.focus();
    return;
  }
  // Spam-Schutz (Honeypot)
  if (document.getElementById("r-website").value) return;

  if (!isConfigured) {
    showError('Die Online-Reservierung ist noch nicht eingerichtet. Bitte reservieren Sie telefonisch unter <a href="tel:+499314605330">0931 460 53 30</a>.');
    return;
  }

  const data = new FormData(form);
  const reservation = {
    name: data.get("name").trim(),
    phone: data.get("phone").trim(),
    email: (data.get("email") || "").trim(),
    date: data.get("date"),
    time: data.get("time"),
    guests: Number(data.get("guests")),
    notes: (data.get("notes") || "").trim(),
    status: "neu"
  };

  submitBtn.disabled = true;
  submitBtn.classList.add("loading");
  submitBtn.querySelector(".label").textContent = "Wird gesendet";
  try {
    const { db, fs } = await getDb();
    await fs.addDoc(fs.collection(db, COLLECTION), { ...reservation, createdAt: fs.serverTimestamp() });
    notifyRestaurant(reservation);
    const dateLabel = new Date(reservation.date + "T12:00:00").toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    card.innerHTML = `
      <div class="success" role="status">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M7 12.5l3 3 7-7"/></svg>
        <h3>Grazie, ${esc(reservation.name)}!</h3>
        <p class="confirm-note">Wir melden uns in Kürze ${reservation.email ? "per E-Mail oder SMS" : "per SMS"} bei Ihnen, ob Ihr Wunschtermin möglich ist.</p>
        <p>Ihre Reservierungsanfrage für <strong>${reservation.guests} ${reservation.guests > 1 ? "Personen" : "Person"}</strong><br>
        am <strong>${dateLabel}</strong> um <strong>${reservation.time} Uhr</strong> ist bei uns eingegangen.</p>
        <p><a href="index.html#reservieren">Weitere Reservierung</a></p>
      </div>`;
    card.scrollIntoView({ behavior: "smooth", block: "center" });
    burst(card);
  } catch (err) {
    console.error(err);
    showError('Leider konnte Ihre Anfrage nicht gesendet werden. Bitte versuchen Sie es erneut oder rufen Sie uns an: <a href="tel:+499314605330">0931 460 53 30</a>.');
    submitBtn.disabled = false;
    submitBtn.classList.remove("loading");
    submitBtn.querySelector(".label").textContent = "Jetzt reservieren";
  }
});

// ---------- Kleine Funken-Explosion nach erfolgreicher Reservierung ----------
function burst(host) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const colors = ["#7d1f2b", "#c8963e", "#1a1a1a", "#e7c27a", "#a8242d"];
  const layer = document.createElement("div");
  layer.className = "confetti";
  for (let i = 0; i < 60; i++) {
    const p = document.createElement("i");
    const angle = Math.random() * Math.PI * 2;
    const dist = 90 + Math.random() * 200;
    p.style.setProperty("--x", `${Math.cos(angle) * dist}px`);
    p.style.setProperty("--y", `${Math.sin(angle) * dist - 60}px`);
    p.style.setProperty("--r", `${Math.random() * 720 - 360}deg`);
    p.style.setProperty("--d", `${Math.random() * 0.15}s`);
    p.style.background = colors[i % colors.length];
    layer.appendChild(p);
  }
  host.style.position = "relative";
  host.appendChild(layer);
  setTimeout(() => layer.remove(), 2200);
}

// ---------- Push-Benachrichtigung ans Restaurant (ntfy) ----------
// Bewusst ohne Namen, Telefon, E-Mail oder Notizen – nur Personen, Datum, Uhrzeit.
function notifyRestaurant(r) {
  if (!NTFY_TOPIC) return;
  try {
    const d = new Date(r.date + "T12:00:00");
    const day = d.toLocaleDateString("de-DE", { weekday: "short" }).replace(/\.$/, "");
    const date = d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" });
    fetch("https://ntfy.sh/", {
      method: "POST",
      body: JSON.stringify({
        topic: NTFY_TOPIC,
        title: `Neue Reservierung – ${RESTAURANT_NAME}`,
        message: `${r.guests} ${r.guests > 1 ? "Personen" : "Person"} · ${day}, ${date} · ${r.time} Uhr`,
        tags: ["fork_and_knife"],
        priority: 4,
        click: new URL("admin.html", location.href).href
      }),
      keepalive: true
    }).catch(() => {});
  } catch (_) { /* Benachrichtigung darf die Reservierung nie stören */ }
}
