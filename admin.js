const DEFAULT_GAMES = [
  { name: "NEON JUMP", description: "Supera todos los obstáculos.", status: "Activo" },
  { name: "TURBO ARENA", description: "Compite en carreras.", status: "Activo" },
  { name: "BALLOON CHALLENGE", description: "Un desafío de globos.", status: "Activo" },
  { name: "DARK MYSTERY", description: "Próximamente.", status: "Próximamente" },
  { name: "PROBALLS", description: "Próximamente.", status: "Próximamente" }
];

const STORAGE_PREFIX = "tikpro_admin_";

function escapeAttr(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function isSafeHttpUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function getData(key, fallback) {
  try {
    const saved = localStorage.getItem(STORAGE_PREFIX + key);
    return saved !== null ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function saveData(key, data) {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(data));
  } catch (err) {
    console.error("No se pudo guardar en localStorage:", err);
  }

  if (typeof window.tikproAdminHook === "function") {
    window.tikproAdminHook(key, data);
  }
}

function normalizeStatus(rawStatus) {
  const clean = String(rawStatus ?? "").trim().toLowerCase();
  if (clean === "próximamente" || clean === "proximamente") {
    return "Próximamente";
  }
  return "Activo";
}

function showSection(section) {
  const workspace = document.getElementById("workspace");
  if (!workspace) return;

  if (section === "games") {
    renderGames();
    return;
  }

  if (section === "users") {
    workspace.innerHTML = `
      <h2>👥 Usuarios</h2>
      <p>La gestión de usuarios todavía no está conectada a una base de datos.</p>
      <p>No se pueden consultar todas las cuentas desde este panel todavía.</p>
    `;
    return;
  }

  if (section === "plans") {
    const proVal = escapeAttr(getData("pro", "10.99"));
    const premiumVal = escapeAttr(getData("premium", "14.99"));
    workspace.innerHTML = `
      <h2>💎 Suscripciones</h2>
      <label for="proPrice">Precio PRO mensual (€)</label>
      <input id="proPrice" type="number" step="0.01" min="0" value="${proVal}">
      <label for="premiumPrice">Precio PREMIUM mensual (€)</label>
      <input id="premiumPrice" type="number" step="0.01" min="0" value="${premiumVal}">
      <button type="button" id="savePlansBtn">Guardar precios</button>
      <p id="planMessage" class="notice"></p>
      <p>Estos precios se guardan en este navegador; todavía no cambian la página pública.</p>
    `;
    document.getElementById("savePlansBtn").addEventListener("click", savePlans);
    return;
  }

  if (section === "news") {
    renderNews();
    return;
  }

  if (section === "activity") {
    const daysVal = escapeAttr(getData("days", ""));
    const hoursVal = escapeAttr(getData("hours", ""));
    workspace.innerHTML = `
      <h2>📅 Actividad y horarios</h2>
      <label for="activityDays">Días de actividad</label>
      <input id="activityDays" placeholder="Ej. Lunes, miércoles y viernes" value="${daysVal}">
      <label for="activityHours">Horario</label>
      <input id="activityHours" placeholder="Ej. 18:00 - 22:00" value="${hoursVal}">
      <button type="button" id="saveActivityBtn">Guardar horarios</button>
      <p id="activityMessage" class="notice"></p>
    `;
    document.getElementById("saveActivityBtn").addEventListener("click", saveActivity);
    return;
  }

  if (section === "images") {
    workspace.innerHTML = `
      <h2>🖼️ Imágenes</h2>
      <label for="imageGame">Nombre del juego</label>
      <input id="imageGame" placeholder="Ej. NEON JUMP">
      <label for="imageUrl">Dirección web de la imagen</label>
      <input id="imageUrl" placeholder="https://...">
      <button type="button" id="saveImageBtn">Guardar imagen</button>
      <p id="imageMessage" class="notice"></p>
      <div id="imageList"></div>
    `;
    document.getElementById("saveImageBtn").addEventListener("click", saveImage);
    renderImages();
  }
}

function renderGames() {
  const games = getData("games", DEFAULT_GAMES);
  const workspace = document.getElementById("workspace");

  workspace.innerHTML = `
    <h2>🎮 Gestión de juegos</h2>
    <p>Añade juegos o modifica sus descripciones.</p>
    <label for="newGameName">Nombre del nuevo juego</label>
    <input id="newGameName" placeholder="Nombre del juego">
    <label for="newGameDescription">Descripción</label>
    <textarea id="newGameDescription" placeholder="Descripción del juego"></textarea>
    <label for="newGameStatus">Estado inicial</label>
    <select id="newGameStatus">
      <option value="Activo">Activo</option>
      <option value="Próximamente">Próximamente</option>
    </select>
    <button type="button" id="addGameBtn">Añadir juego</button>
    <button type="button" class="secondary" id="resetGamesBtn">Restablecer lista</button>
    <div id="gameList"></div>
  `;

  document.getElementById("addGameBtn").addEventListener("click", addGame);
  document.getElementById("resetGamesBtn").addEventListener("click", resetGames);

  const list = document.getElementById("gameList");
  list.innerHTML = "";

  games.forEach((game, index) => {
    const item = document.createElement("div");
    item.className = "item";

    const title = document.createElement("h3");
    title.textContent = game.name;

    const description = document.createElement("p");
    description.textContent = game.description;

    const status = document.createElement("p");
    status.textContent = "Estado: " + game.status;

    const edit = document.createElement("button");
    edit.type = "button";
    edit.textContent = "Editar";
    edit.addEventListener("click", () => editGame(index));

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Eliminar";
    remove.className = "secondary";
    remove.addEventListener("click", () => deleteGame(index));

    item.append(title, description, status, edit, remove);
    list.appendChild(item);
  });
}

function addGame() {
  const name = document.getElementById("newGameName").value.trim();
  const description = document.getElementById("newGameDescription").value.trim();
  const status = normalizeStatus(document.getElementById("newGameStatus").value);

  if (!name) {
    alert("Escribe el nombre del juego.");
    return;
  }

  const games = getData("games", DEFAULT_GAMES);
  games.push({ name, description, status });
  saveData("games", games);
  renderGames();
}

function editGame(index) {
  const games = getData("games", DEFAULT_GAMES);
  const current = games[index];
  if (!current) return;

  const name = prompt("Nombre del juego:", current.name);
  if (name === null) return;

  const description = prompt("Descripción:", current.description);
  if (description === null) return;

  const statusInput = prompt("Estado (Activo / Próximamente):", current.status);
  if (statusInput === null) return;

  games[index] = {
    name: name.trim() || current.name,
    description: description.trim(),
    status: normalizeStatus(statusInput)
  };

  saveData("games", games);
  renderGames();
}

function deleteGame(index) {
  if (!confirm("¿Quieres eliminar este juego de la lista de administración?")) return;

  const games = getData("games", DEFAULT_GAMES);
  games.splice(index, 1);
  saveData("games", games);
  renderGames();
}

function resetGames() {
  if (!confirm("¿Restablecer los juegos por defecto?")) return;
  saveData("games", DEFAULT_GAMES);
  renderGames();
}

function savePlans() {
  const proValue = document.getElementById("proPrice").value;
  const premiumValue = document.getElementById("premiumPrice").value;
  saveData("pro", proValue);
  saveData("premium", premiumValue);
  document.getElementById("planMessage").textContent =
    "Precios guardados en este navegador.";
}

function renderNews() {
  const workspace = document.getElementById("workspace");

  workspace.innerHTML = `
    <h2>📰 Noticias</h2>
    <label for="newsTitle">Título</label>
    <input id="newsTitle" placeholder="Título de la noticia">
    <label for="newsContent">Contenido</label>
    <textarea id="newsContent" placeholder="Escribe la noticia"></textarea>
    <button type="button" id="addNewsBtn">Publicar en la lista de prueba</button>
    <div id="newsList"></div>
  `;

  document.getElementById("addNewsBtn").addEventListener("click", addNews);

  const news = getData("news", []);
  const list = document.getElementById("newsList");
  list.innerHTML = "";

  news.forEach((itemData, index) => {
    const card = document.createElement("div");
    card.className = "item";

    const title = document.createElement("h3");
    title.textContent = itemData.title;

    const content = document.createElement("p");
    content.textContent = itemData.content;

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "secondary";
    remove.textContent = "Eliminar";
    remove.addEventListener("click", () => {
      const updated = getData("news", []);
      updated.splice(index, 1);
      saveData("news", updated);
      renderNews();
    });

    card.append(title, content, remove);
    list.appendChild(card);
  });
}

function addNews() {
  const title = document.getElementById("newsTitle").value.trim();
  const content = document.getElementById("newsContent").value.trim();

  if (!title || !content) {
    alert("Completa el título y el contenido.");
    return;
  }

  const news = getData("news", []);
  news.push({ title, content });
  saveData("news", news);
  renderNews();
}

function saveActivity() {
  saveData("days", document.getElementById("activityDays").value);
  saveData("hours", document.getElementById("activityHours").value);
  document.getElementById("activityMessage").textContent =
    "Horarios guardados en este navegador.";
}

function saveImage() {
  const game = document.getElementById("imageGame").value.trim();
  const url = document.getElementById("imageUrl").value.trim();

  if (!game || !url || !isSafeHttpUrl(url)) {
    alert("Escribe el juego y una dirección de imagen válida que empiece por http:// o https://.");
    return;
  }

  const images = getData("images", []);
  images.push({ game, url });
  saveData("images", images);

  document.getElementById("imageGame").value = "";
  document.getElementById("imageUrl").value = "";
  renderImages();
  document.getElementById("imageMessage").textContent =
    "Imagen guardada en este navegador.";
}

function renderImages() {
  const list = document.getElementById("imageList");
  if (!list) return;
  const images = getData("images", []);
  list.innerHTML = "";

  images.forEach((itemData, index) => {
    const card = document.createElement("div");
    card.className = "item";

    const title = document.createElement("h3");
    title.textContent = itemData.game;

    const link = document.createElement("p");
    link.textContent = itemData.url;

    const img = document.createElement("img");
    img.className = "preview-img";
    img.alt = "Vista previa de " + itemData.game;
    if (isSafeHttpUrl(itemData.url)) {
      img.src = itemData.url;
    }

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Eliminar";
    remove.className = "secondary";
    remove.addEventListener("click", () => {
      const updated = getData("images", []);
      updated.splice(index, 1);
      saveData("images", updated);
      renderImages();
    });

    card.append(title, link, img, remove);
    list.appendChild(card);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-section]").forEach((btn) => {
    btn.addEventListener("click", () => {
      showSection(btn.dataset.section);
    });
  });
});
