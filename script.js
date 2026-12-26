const API_URL = "https://api.balldontlie.io/v1/players";
const samples = [
  { first_name: "LeBron", last_name: "James", position: "F", jersey_number: "23", college: null,
    team: { full_name: "Los Angeles Lakers", abbreviation: "LAL", conference: "West" } },
  { first_name: "Stephen", last_name: "Curry", position: "G", jersey_number: "30", college: "Davidson",
    team: { full_name: "Golden State Warriors", abbreviation: "GSW", conference: "West" } },
  { first_name: "Kevin", last_name: "Durant", position: "F", jersey_number: "35", college: "Texas",
    team: { full_name: "Phoenix Suns", abbreviation: "PHX", conference: "West" } },
];
let searchId = 0;

const nbaForm = document.getElementById("nba-form");
const nameInput = document.getElementById("player-name");
const resultsElement = document.getElementById("results");
const errorElement = document.getElementById("error-message");
const statusElement = document.getElementById("status-message");
const clearButton = document.getElementById("clear-btn");
const quickPlayerButtons = document.querySelectorAll(".quick-player");
const live = Boolean(window.configReady);
if (!live) {
  document.querySelector(".demo-label").textContent = "Course project · Offline demo";
  document.querySelector(".live-dot").textContent = "Sample data";
  document.querySelector(".intro").textContent = "Try James, Curry or Durant. This demo uses three sample profiles from the 2024–25 season.";
}

nbaForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const current = ++searchId;
  clearFeedback();

  const query = nameInput.value.trim();

  if (!query) {
    showError("Please enter a player name.");
    return;
  }

  if (!live) {
    const matches = samples.filter(p => `${p.first_name} ${p.last_name}`.toLowerCase().includes(query.toLowerCase()));
    if (!matches.length) return showError("No sample players found. Try James, Curry or Durant.");
    renderPlayers(matches);
    statusElement.textContent = "Sample results · 2024–25 season";
    return;
  }

  await window.configReady;
  if (current !== searchId) return;
  const apiKey = window.APP_CONFIG?.BALLDONTLIE_API_KEY?.trim();
  if (!apiKey || apiKey === "YOUR_API_KEY_HERE") {
    showError("API key is not configured. Follow the setup steps in README.md.");
    return;
  }

  statusElement.textContent = "Searching...";

  try {
    const response = await fetch(`${API_URL}?search=${encodeURIComponent(query)}`, {
      headers: { Authorization: apiKey },
    });

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const payload = await response.json();
    if (current !== searchId) return;
    const players = Array.isArray(payload.data) ? payload.data : [];

    if (players.length === 0) {
      showError("No players found.");
      return;
    }

    renderPlayers(players);
    statusElement.textContent = `${players.length} player${players.length === 1 ? "" : "s"} found.`;
  } catch (error) {
    if (current !== searchId) return;
    console.error("Player search failed", error);
    showError("Failed to fetch player data. Please try again.");
  }
});

clearButton.addEventListener("click", () => {
  searchId++;
  nameInput.value = "";
  clearFeedback();
  statusElement.textContent = "Enter a name above to begin.";
  nameInput.focus();
});

quickPlayerButtons.forEach((button) => {
  button.addEventListener("click", () => {
    nameInput.value = button.dataset.player;
    nbaForm.requestSubmit();
  });
});

function renderPlayers(players) {
  players.forEach((player) => {
    const team = player.team || {};
    const fullName = `${player.first_name || ""} ${player.last_name || ""}`.trim() || "Not available";
    const initials = `${player.first_name?.[0] || ""}${player.last_name?.[0] || ""}` || "NBA";
    const card = document.createElement("article");
    card.className = "player-card";

    const monogram = document.createElement("div");
    monogram.className = "player-monogram";
    monogram.setAttribute("aria-hidden", "true");
    monogram.textContent = initials;

    const content = document.createElement("div");
    const header = document.createElement("div");
    header.className = "player-header";
    const name = document.createElement("h3");
    name.className = "player-name";
    name.textContent = fullName;
    const teamCode = document.createElement("span");
    teamCode.className = "team-code";
    teamCode.textContent = team.abbreviation || "NBA";
    header.append(name, teamCode);

    const teamName = document.createElement("p");
    teamName.className = "team-name";
    teamName.textContent = team.full_name || "Team not available";

    const metadata = document.createElement("dl");
    metadata.className = "player-meta";
    [
      ["Position", player.position || "N/A"],
      ["Jersey", player.jersey_number ? `#${player.jersey_number}` : "N/A"],
      ["Conference", team.conference || "N/A"],
      ["College", player.college || "Not available"],
    ].forEach(([label, value]) => {
      const wrapper = document.createElement("div");
      const term = document.createElement("dt");
      const description = document.createElement("dd");
      term.textContent = label;
      description.textContent = value;
      description.title = value;
      wrapper.append(term, description);
      metadata.appendChild(wrapper);
    });

    content.append(header, teamName, metadata);
    card.append(monogram, content);
    resultsElement.appendChild(card);
  });
}

function showError(message) {
  resultsElement.replaceChildren();
  statusElement.textContent = "";
  errorElement.textContent = message;
  errorElement.style.display = "block";
}

function clearFeedback() {
  resultsElement.replaceChildren();
  statusElement.textContent = "";
  errorElement.textContent = "";
  errorElement.style.display = "none";
}
