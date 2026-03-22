const MIN_ANALYZE_SWIPES = 12;
const STORAGE_KEY = "dataswipe-state-v1";
const SWIPE_API_URL = "/api/swipes";
const ENABLE_REMOTE_SYNC = ["127.0.0.1", "localhost"].includes(window.location.hostname);
const PASS_VALUE = -1;
const SHORTLIST_VALUE = 1;
const MUST_STUDY_VALUE = 2;
const SWIPE_LOCK_DISTANCE = 12;
const SWIPE_MAX_ROTATION = 16;
const SWIPE_FLICK_BOOST_MS = 140;
const TOKEN_PATTERN = /[a-z][a-z0-9']+/g;
const STOPWORDS = new Set([
  "a", "about", "above", "after", "again", "against", "all", "also", "am",
  "an", "and", "any", "are", "around", "as", "at", "be", "because", "been",
  "before", "being", "between", "both", "but", "by", "can", "contains",
  "could", "data", "database", "datasets", "dataset", "download", "each",
  "edition", "even", "few", "for", "from", "get", "had", "has", "have",
  "how", "however", "if", "in", "include", "includes", "including", "into",
  "is", "it", "its", "just", "last", "like", "many", "million", "more",
  "most", "much", "new", "not", "now", "of", "off", "often", "on", "one",
  "or", "other", "our", "out", "over", "people", "project", "provides",
  "published", "publishes", "related", "released", "report", "reports",
  "same", "since", "so", "some", "state", "states", "study", "such", "than",
  "that", "the", "their", "them", "there", "these", "they", "this", "those",
  "through", "time", "to", "two", "under", "using", "was", "were", "what",
  "when", "where", "which", "while", "who", "why", "will", "with", "world",
  "year", "years", "you", "your"
]);

const CATEGORY_RULES = {
  Geography: ["map", "maps", "geographic", "geography", "place", "places", "county", "city", "cities", "spatial", "location", "locations", "census tract", "zipcode", "zip code", "terrain", "route", "border"],
  Politics: ["election", "campaign", "campaigns", "congress", "senate", "voter", "voters", "ballot", "political", "legislative", "democracy", "president", "government spending"],
  Civic: ["government", "public", "federal", "agency", "municipal", "city hall", "civic", "open data", "administration", "policy", "bureau", "department"],
  Education: ["college", "school", "schools", "student", "students", "teacher", "teachers", "graduation", "university", "campus", "education", "classroom", "curriculum"],
  Health: ["health", "hospital", "disease", "diseases", "mortality", "illness", "medical", "medicine", "covid", "flu", "vaccination", "epidemic", "mental health"],
  Crime: ["crime", "criminal", "police", "policing", "shooting", "shootings", "arrest", "arrests", "prison", "jail", "violence", "officer", "misconduct"],
  Economics: ["economy", "economic", "inflation", "trade", "import", "export", "finance", "revenue", "expense", "cost", "salary", "income", "gdp", "prices", "tax"],
  Business: ["company", "companies", "startup", "startups", "corporate", "market", "markets", "industry", "industries", "sales", "customer", "customers", "brand", "brands"],
  Technology: ["technology", "software", "internet", "online", "github", "website", "app", "apps", "digital", "algorithm", "ai", "machine learning", "robot", "cyber"],
  Environment: ["climate", "temperature", "weather", "pollution", "emissions", "carbon", "forest", "wildfire", "rainfall", "ocean", "environment", "ecology"],
  Transport: ["transport", "transportation", "traffic", "transit", "train", "subway", "bus", "airport", "airline", "driving", "roads", "vehicle", "parking"],
  Sports: ["sports", "sport", "baseball", "basketball", "football", "soccer", "olympic", "athlete", "athletes", "ncaa", "league", "games"],
  Culture: ["museum", "art", "music", "film", "movie", "tv", "television", "books", "library", "culture", "fashion", "celebrity", "artists"],
  InternetCulture: ["reddit", "wikipedia", "youtube", "twitter", "social media", "facebook", "instagram", "streaming", "meme", "comments", "searches"],
  Demographics: ["population", "demographic", "demographics", "race", "gender", "age", "birth", "migration", "refugee", "refugees", "family", "household"],
  Housing: ["housing", "rent", "rental", "home", "homes", "property", "real estate", "mortgage", "homeless", "zoning", "eviction"],
  Labor: ["labor", "workplace", "workers", "employment", "job", "jobs", "wages", "unemployment", "hiring", "leave", "occupation"],
  Science: ["science", "scientific", "research", "astronomy", "space", "genome", "biology", "physics", "chemistry", "experiment", "laboratory"],
  History: ["historical", "history", "archive", "archives", "century", "historic", "past", "since 18", "since 19"],
  Food: ["food", "restaurant", "agriculture", "farm", "farms", "crop", "crops", "nutrition", "meals", "menus", "grocery"],
  Media: ["news", "journalism", "media", "newspaper", "article", "articles", "headline", "headlines", "podcast", "broadcast"],
  SocialIssues: ["poverty", "inequality", "racism", "disability", "justice", "abortion", "homelessness", "immigration", "gun", "guns", "sexuality"]
};

const DOM = {
  loadingState: document.getElementById("loadingState"),
  deckView: document.getElementById("deckView"),
  resultsView: document.getElementById("resultsView"),
  picksView: document.getElementById("picksView"),
  analyzeButton: document.getElementById("analyzeButton"),
  picksButton: document.getElementById("picksButton"),
  resetButton: document.getElementById("resetButton"),
  passButton: document.getElementById("passButton"),
  likeButton: document.getElementById("likeButton"),
  superButton: document.getElementById("superButton"),
  undoButton: document.getElementById("undoButton"),
  swipeCount: document.getElementById("swipeCount"),
  remainingCount: document.getElementById("remainingCount"),
  analysisCaption: document.getElementById("analysisCaption"),
  deckProgress: document.getElementById("deckProgress"),
  progressFill: document.getElementById("progressFill"),
  tasteSummary: document.getElementById("tasteSummary"),
  preferenceChips: document.getElementById("preferenceChips"),
  datasetCard: document.getElementById("datasetCard"),
  cardHeadline: document.getElementById("cardHeadline"),
  cardText: document.getElementById("cardText"),
  cardCategories: document.getElementById("cardCategories"),
  cardKeywords: document.getElementById("cardKeywords"),
  cardLinks: document.getElementById("cardLinks"),
  resultsSummary: document.getElementById("resultsSummary"),
  resultsList: document.getElementById("resultsList"),
  resultsPositiveTopics: document.getElementById("resultsPositiveTopics"),
  resultsNegativeTopics: document.getElementById("resultsNegativeTopics"),
  picksSummary: document.getElementById("picksSummary"),
  picksList: document.getElementById("picksList"),
  resetModal: document.getElementById("resetModal"),
  cancelResetButton: document.getElementById("cancelResetButton"),
  confirmResetButton: document.getElementById("confirmResetButton")
};

const state = {
  datasets: [],
  datasetMap: new Map(),
  shownIds: new Set(),
  ratings: [],
  currentId: null,
  results: [],
  view: "deck",
  resetModalOpen: false,
  drag: null,
  lastRenderedCardId: null
};

document.addEventListener("DOMContentLoaded", init);

async function init() {
  bindEvents();

  try {
    const response = await fetch("data.txt");
    const raw = await response.text();
    const rows = parseCSV(raw);
    const datasets = prepareDatasets(rows);

    state.datasets = datasets;
    state.datasetMap = new Map(datasets.map((dataset) => [dataset.id, dataset]));
    await restoreSession();

    if (!state.currentId && !state.results.length) {
      state.currentId = pickNextDatasetId();
    }

    DOM.loadingState.classList.add("hidden");
    DOM.deckView.classList.remove("hidden");
    render();
  } catch (error) {
    DOM.loadingState.innerHTML = `
      <p>Failed to load the dataset file.</p>
      <p class="small-copy">${escapeHtml(String(error))}</p>
    `;
  }
}

function bindEvents() {
  DOM.passButton.addEventListener("click", () => handleSwipe(PASS_VALUE));
  DOM.likeButton.addEventListener("click", () => handleSwipe(SHORTLIST_VALUE));
  DOM.superButton.addEventListener("click", () => handleSwipe(MUST_STUDY_VALUE));
  DOM.undoButton.addEventListener("click", undoLastSwipe);
  DOM.analyzeButton.addEventListener("click", toggleAnalysisView);
  DOM.picksButton.addEventListener("click", togglePicksView);
  DOM.resetButton.addEventListener("click", openResetModal);
  DOM.cancelResetButton.addEventListener("click", closeResetModal);
  DOM.confirmResetButton.addEventListener("click", confirmResetSession);
  DOM.resetModal.addEventListener("click", (event) => {
    if (event.target === DOM.resetModal) {
      closeResetModal();
    }
  });

  window.addEventListener("keydown", (event) => {
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
      return;
    }

    if (state.resetModalOpen) {
      if (event.key === "Escape") {
        closeResetModal();
      }
      return;
    }

    if (state.view !== "deck") {
      if (event.key === "Escape") {
        showDeckView();
      }
      return;
    }

    if (event.key === "ArrowLeft") {
      handleSwipe(PASS_VALUE);
    } else if (event.key === "ArrowRight") {
      handleSwipe(SHORTLIST_VALUE);
    } else if (event.key === "ArrowUp" || event.key.toLowerCase() === "s") {
      handleSwipe(MUST_STUDY_VALUE);
    } else if (event.key === "Backspace" || event.key.toLowerCase() === "z") {
      undoLastSwipe();
    } else if (event.key === "Enter" && state.ratings.length >= MIN_ANALYZE_SWIPES) {
      analyzeRecommendations();
    }
  });

  DOM.datasetCard.addEventListener("pointerdown", onPointerDown);
}

async function restoreSession() {
  try {
    const remote = await fetchRemoteSession();
    const local = readLocalSession();
    const saved = pickPreferredSession(remote, local);
    const validRatings = normalizeRatings(saved?.ratings || []);

    state.ratings = validRatings;
    syncShownIds();

    if (
      saved &&
      typeof saved.currentId === "number" &&
      state.datasetMap.has(saved.currentId) &&
      !state.shownIds.has(saved.currentId)
    ) {
      state.currentId = saved.currentId;
    }

    if (saved?.view === "results" && validRatings.length >= MIN_ANALYZE_SWIPES) {
      analyzeRecommendations(false);
    } else if (saved?.view === "picks" && validRatings.some((rating) => rating.value > 0)) {
      state.view = "picks";
    }
  } catch (error) {
    console.warn("Could not restore saved session", error);
  }
}

function persistSession() {
  const payload = buildSessionPayload();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  saveRemoteSession(payload);
}

function clearPersistedSession() {
  const payload = buildSessionPayload();
  localStorage.removeItem(STORAGE_KEY);
  saveRemoteSession(payload);
}

function buildSessionPayload() {
  return {
    ratings: state.ratings,
    view: state.view,
    currentId: state.currentId,
    resultIds: state.results.map((entry) => entry.dataset.id),
    updatedAt: new Date().toISOString()
  };
}

function readLocalSession() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw);
  } catch (error) {
    console.warn("Could not parse local swipe history", error);
    return null;
  }
}

function pickPreferredSession(remote, local) {
  if (remote && local) {
    const remoteCount = Array.isArray(remote.ratings) ? remote.ratings.length : 0;
    const localCount = Array.isArray(local.ratings) ? local.ratings.length : 0;
    if (remoteCount !== localCount) {
      return remoteCount > localCount ? remote : local;
    }

    const remoteTime = Date.parse(remote.updatedAt || "") || 0;
    const localTime = Date.parse(local.updatedAt || "") || 0;
    return remoteTime > localTime ? remote : local;
  }

  if (remote) {
    return remote;
  }

  return local;
}

function normalizeRatings(ratings) {
  return ratings.filter((item) => {
    return (
      item &&
      typeof item.id === "number" &&
      (item.value === SHORTLIST_VALUE || item.value === PASS_VALUE || item.value === MUST_STUDY_VALUE) &&
      state.datasetMap.has(item.id)
    );
  });
}

async function fetchRemoteSession() {
  if (!ENABLE_REMOTE_SYNC) {
    return null;
  }

  try {
    const response = await fetch(SWIPE_API_URL, { cache: "no-store" });
    if (!response.ok) {
      return null;
    }

    return await response.json();
  } catch (error) {
    console.warn("Could not fetch saved swipes from file", error);
    return null;
  }
}

function saveRemoteSession(payload) {
  if (!ENABLE_REMOTE_SYNC) {
    return;
  }

  fetch(SWIPE_API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  }).catch((error) => {
    console.warn("Could not save swipes to file", error);
  });
}

function syncShownIds() {
  state.shownIds = new Set(state.ratings.map((item) => item.id));
}

function resetSession() {
  state.ratings = [];
  syncShownIds();
  state.results = [];
  state.view = "deck";
  state.currentId = pickNextDatasetId();
  clearPersistedSession();
  resetCardTransform();
  render();
}

function openResetModal() {
  state.resetModalOpen = true;
  render();
}

function closeResetModal() {
  state.resetModalOpen = false;
  render();
}

function confirmResetSession() {
  state.resetModalOpen = false;
  resetSession();
}

function toggleAnalysisView() {
  if (state.view === "results") {
    showDeckView();
    return;
  }

  analyzeRecommendations();
}

function togglePicksView() {
  if (state.view === "picks") {
    showDeckView();
    return;
  }

  showPicksView();
}

function showDeckView() {
  state.view = "deck";
  if (!state.currentId || state.shownIds.has(state.currentId)) {
    state.currentId = pickNextDatasetId();
  }
  persistSession();
  render();
}

function showPicksView() {
  state.view = "picks";
  persistSession();
  render();
}

function handleSwipe(direction) {
  if (state.view !== "deck" || !state.currentId) {
    return;
  }

  const isMustStudy = direction === MUST_STUDY_VALUE;
  const className = direction < 0 ? "fly-left" : isMustStudy ? "fly-strong" : "fly-right";
  DOM.datasetCard.classList.add(className);
  DOM.datasetCard.classList.toggle("show-right", direction === SHORTLIST_VALUE);
  DOM.datasetCard.classList.toggle("show-left", direction === PASS_VALUE);
  DOM.datasetCard.classList.toggle("show-super", isMustStudy);

  window.setTimeout(() => {
    const dataset = state.datasetMap.get(state.currentId);
    state.ratings.push({
      id: state.currentId,
      headline: dataset?.headline || "",
      edition: dataset?.edition || "",
      value: direction,
      direction: direction === PASS_VALUE ? "left" : isMustStudy ? "up" : "right",
      decision:
        direction === PASS_VALUE ? "no" : isMustStudy ? "must-study" : "yes",
      swipedAt: new Date().toISOString()
    });
    syncShownIds();
    state.currentId = null;

    state.currentId = pickNextDatasetId();
    state.view = "deck";
    persistSession();
    resetCardTransform();
    render();
  }, 220);
}

function undoLastSwipe() {
  if (!state.ratings.length) {
    return;
  }

  const lastRating = state.ratings.pop();
  syncShownIds();
  state.results = [];
  state.currentId = lastRating.id;
  state.view = "deck";
  state.lastRenderedCardId = null;
  persistSession();
  resetCardTransform();
  render();
}

function analyzeRecommendations(shouldPersist = true) {
  const profile = buildPreferenceProfile();
  const unseen = state.datasets.filter((dataset) => !state.shownIds.has(dataset.id));
  const scored = unseen
    .map((dataset) => scoreDataset(dataset, profile))
    .filter((entry) => Number.isFinite(entry.score))
    .sort((left, right) => right.score - left.score);

  state.results = diversifyRecommendations(scored, 10);
  state.view = "results";

  if (shouldPersist) {
    persistSession();
  }

  render();
}

function pickNextDatasetId(excludedIds = new Set()) {
  const unseen = state.datasets.filter((dataset) => {
    return !state.shownIds.has(dataset.id) && !excludedIds.has(dataset.id);
  });
  if (!unseen.length) {
    return null;
  }

  if (state.ratings.length < 8) {
    return unseen[Math.floor(Math.random() * unseen.length)].id;
  }

  const profile = buildPreferenceProfile();
  const candidates = sampleArray(unseen, Math.min(40, unseen.length));
  const shownCategoryCounts = countShownCategories();

  let best = null;
  for (const dataset of candidates) {
    const prediction = scoreDataset(dataset, profile).score;
    const uncertainty = 1 / (1 + Math.abs(prediction) * 3.2);
    const novelty = dataset.categories.length
      ? dataset.categories
          .map((category) => 1 / (1 + (shownCategoryCounts.get(category) || 0)))
          .reduce((sum, value) => sum + value, 0) / dataset.categories.length
      : 0.25;
    const value = uncertainty * 0.68 + novelty * 0.27 + Math.random() * 0.05;

    if (!best || value > best.value) {
      best = { id: dataset.id, value };
    }
  }

  return best ? best.id : unseen[0].id;
}

function countShownCategories() {
  const counts = new Map();
  for (const rating of state.ratings) {
    const dataset = state.datasetMap.get(rating.id);
    if (!dataset) {
      continue;
    }

    for (const category of dataset.categories) {
      counts.set(category, (counts.get(category) || 0) + 1);
    }
  }
  return counts;
}

function buildPreferenceProfile() {
  const termWeights = new Map();
  const categoryWeights = new Map();
  const liked = [];
  const disliked = [];
  const mustStudy = [];

  for (const rating of state.ratings) {
    const dataset = state.datasetMap.get(rating.id);
    if (!dataset) {
      continue;
    }

    const sign =
      rating.value === MUST_STUDY_VALUE ? 1.7 : rating.value > 0 ? 1 : -0.72;
    const bucket = rating.value > 0 ? liked : disliked;
    bucket.push(dataset);
    if (rating.value === MUST_STUDY_VALUE) {
      mustStudy.push(dataset);
    }

    for (const [term, weight] of dataset.vector.entries()) {
      termWeights.set(term, (termWeights.get(term) || 0) + sign * weight);
    }

    const perCategory = dataset.categories.length ? 1 / dataset.categories.length : 0;
    for (const category of dataset.categories) {
      categoryWeights.set(
        category,
        (categoryWeights.get(category) || 0) + sign * (0.55 + perCategory)
      );
    }
  }

  let norm = 0;
  for (const weight of termWeights.values()) {
    norm += weight * weight;
  }

  const topPositiveTerms = [...termWeights.entries()]
    .filter(([, weight]) => weight > 0)
    .sort((left, right) => right[1] - left[1])
    .slice(0, 12)
    .map(([term]) => term);

  const topPositiveCategories = [...categoryWeights.entries()]
    .filter(([, weight]) => weight > 0)
    .sort((left, right) => right[1] - left[1])
    .slice(0, 6)
    .map(([category]) => category);

  const topNegativeCategories = [...categoryWeights.entries()]
    .filter(([, weight]) => weight < 0)
    .sort((left, right) => left[1] - right[1])
    .slice(0, 4)
    .map(([category]) => category);

  return {
    termWeights,
    categoryWeights,
    norm: Math.sqrt(norm) || 1,
    liked,
    disliked,
    mustStudy,
    topPositiveTerms,
    topPositiveCategories,
    topNegativeCategories
  };
}

function scoreDataset(dataset, profile) {
  let dot = 0;
  for (const [term, weight] of dataset.vector.entries()) {
    dot += weight * (profile.termWeights.get(term) || 0);
  }

  const cosine = dot / (dataset.norm * profile.norm || 1);
  let categorySignal = 0;

  if (dataset.categories.length) {
    for (const category of dataset.categories) {
      categorySignal += profile.categoryWeights.get(category) || 0;
    }
    categorySignal /= dataset.categories.length;
  }

  const rawScore = cosine * 0.78 + categorySignal * 0.12;

  const matchedTerms = dataset.topTerms.filter((term) => (profile.termWeights.get(term) || 0) > 0);
  const matchedCategories = dataset.categories.filter(
    (category) => (profile.categoryWeights.get(category) || 0) > 0
  );

  return {
    dataset,
    score: rawScore,
    matchedTerms: matchedTerms.slice(0, 4),
    matchedCategories: matchedCategories.slice(0, 3)
  };
}

function diversifyRecommendations(scored, limit) {
  const selected = [];
  const pool = [...scored];

  while (selected.length < limit && pool.length) {
    let bestIndex = 0;
    let bestValue = -Infinity;

    for (let index = 0; index < pool.length; index += 1) {
      const candidate = pool[index];
      let penalty = 0;

      for (const chosen of selected) {
        penalty = Math.max(penalty, similarityBetween(candidate.dataset, chosen.dataset));
      }

      const value = candidate.score - penalty * 0.18;
      if (value > bestValue) {
        bestValue = value;
        bestIndex = index;
      }
    }

    selected.push(pool.splice(bestIndex, 1)[0]);
  }

  return selected;
}

function similarityBetween(left, right) {
  const leftSet = new Set(left.categories);
  const rightSet = new Set(right.categories);
  let overlap = 0;
  for (const category of rightSet) {
    if (leftSet.has(category)) {
      overlap += 1;
    }
  }

  const categoryJaccard = overlap / (leftSet.size + rightSet.size - overlap || 1);
  let dot = 0;
  for (const [term, weight] of left.vector.entries()) {
    dot += weight * (right.vector.get(term) || 0);
  }
  const cosine = dot / (left.norm * right.norm || 1);
  return categoryJaccard * 0.55 + cosine * 0.45;
}

function render() {
  renderProgress();
  renderTasteProfile();

  const canAnalyze = state.ratings.length >= MIN_ANALYZE_SWIPES;
  const hasSavedPicks = state.ratings.some((rating) => rating.value > 0);
  DOM.analyzeButton.disabled = !canAnalyze && state.view !== "results";
  DOM.analyzeButton.textContent = state.view === "results" ? "Swipe" : "Analyze";
  DOM.analyzeButton.setAttribute("aria-pressed", state.view === "results" ? "true" : "false");
  DOM.picksButton.disabled = !hasSavedPicks && state.view !== "picks";
  DOM.picksButton.textContent = state.view === "picks" ? "Swipe" : "Picks";
  DOM.picksButton.setAttribute("aria-pressed", state.view === "picks" ? "true" : "false");
  DOM.undoButton.disabled = !state.ratings.length;
  DOM.resetModal.classList.toggle("hidden", !state.resetModalOpen);
  DOM.deckView.classList.toggle("hidden", state.view !== "deck");
  DOM.resultsView.classList.toggle("hidden", state.view !== "results");
  DOM.picksView.classList.toggle("hidden", state.view !== "picks");

  if (state.view === "deck") {
    renderCard();
  } else if (state.view === "results") {
    renderResults();
  } else {
    renderPicksView();
  }
}

function renderProgress() {
  const swipes = state.ratings.length;
  const remaining = Math.max(MIN_ANALYZE_SWIPES - swipes, 0);
  const shortlistCount = state.ratings.filter((rating) => rating.value > 0).length;
  DOM.swipeCount.textContent = String(swipes);
  DOM.remainingCount.textContent = remaining > 0 ? String(remaining) : String(shortlistCount);
  DOM.analysisCaption.textContent =
    remaining > 0 ? "to unlock analysis" : "picked so far";
  DOM.deckProgress.textContent =
    swipes < MIN_ANALYZE_SWIPES ? `${swipes} / ${MIN_ANALYZE_SWIPES}` : `${swipes} swipes`;
  DOM.progressFill.style.width = `${Math.min((swipes / MIN_ANALYZE_SWIPES) * 100, 100)}%`;
}

function renderTasteProfile() {
  const profile = buildPreferenceProfile();
  DOM.preferenceChips.innerHTML = "";

  if (!state.ratings.length) {
    DOM.tasteSummary.textContent =
      "Start swiping to reveal the topics and dataset styles you lean toward.";
    return;
  }

  const sentence = [];
  if (profile.topPositiveCategories.length) {
    sentence.push(`You are leaning toward ${profile.topPositiveCategories.slice(0, 3).join(", ")} datasets.`);
  }
  if (profile.mustStudy.length) {
    sentence.push(`${profile.mustStudy.length} marked as must-study.`);
  }
  if (profile.topNegativeCategories.length) {
    sentence.push(`You tend to pass on ${profile.topNegativeCategories.slice(0, 2).join(" and ")}.`);
  }
  DOM.tasteSummary.textContent = sentence.join(" ") || "Your signal is still forming.";

  profile.topPositiveCategories.slice(0, 4).forEach((category) => {
    DOM.preferenceChips.appendChild(createChip(category, "positive"));
  });
  profile.topPositiveTerms.slice(0, 6).forEach((term) => {
    DOM.preferenceChips.appendChild(createChip(term));
  });
}

function renderCard() {
  const dataset = state.datasetMap.get(state.currentId);
  if (!dataset) {
    state.lastRenderedCardId = null;
    DOM.cardHeadline.textContent = "You have seen every dataset.";
    DOM.cardText.textContent = "Open analysis to review your saved picks and the best unseen recommendations are already exhausted.";
    DOM.cardCategories.innerHTML = "";
    DOM.cardKeywords.innerHTML = "";
    DOM.cardLinks.innerHTML = "";
    return;
  }

  DOM.cardHeadline.textContent = dataset.headline;
  DOM.cardText.textContent = dataset.text;

  DOM.cardCategories.innerHTML = "";
  DOM.cardKeywords.innerHTML = "";
  DOM.cardLinks.innerHTML = "";

  dataset.categories.forEach((category) => {
    DOM.cardCategories.appendChild(createChip(category));
  });

  dataset.topTerms.slice(0, 6).forEach((term) => {
    DOM.cardKeywords.appendChild(createChip(term));
  });

  dataset.links.slice(0, 3).forEach((link, index) => {
    const anchor = document.createElement("a");
    anchor.href = link;
    anchor.target = "_blank";
    anchor.rel = "noreferrer";
    anchor.textContent = index === 0 ? "Open source link" : `Related link ${index + 1}`;
    DOM.cardLinks.appendChild(anchor);
  });

  if (state.currentId !== state.lastRenderedCardId) {
    state.lastRenderedCardId = state.currentId;
    DOM.datasetCard.classList.remove("card-enter");
    void DOM.datasetCard.offsetWidth;
    DOM.datasetCard.classList.add("card-enter");
    window.setTimeout(() => {
      DOM.datasetCard.classList.remove("card-enter");
    }, 420);
  }
}

function renderResults() {
  const profile = buildPreferenceProfile();
  const unseenCount = state.datasets.filter((dataset) => !state.shownIds.has(dataset.id)).length;
  const mustStudyCount = state.ratings.filter((rating) => rating.value === MUST_STUDY_VALUE).length;
  const likedCount = state.ratings.filter((rating) => rating.value === SHORTLIST_VALUE).length;
  const dislikedCount = state.ratings.filter((rating) => rating.value === PASS_VALUE).length;
  const preferred = profile.topPositiveCategories.slice(0, 3).join(", ") || "a mixed set of topics";
  const shortlistRatings = getShortlistRatings();
  if (!state.results.length) {
    DOM.resultsSummary.textContent = unseenCount
      ? `Based on ${state.ratings.length} swipes, you need a bit more signal before the recommendations sharpen. Your saved shortlist is below, and the deck will keep serving unseen datasets.`
      : `You have already gone through every unseen dataset in the archive. Your saved shortlist is below, along with the topics you leaned toward most.`;
  } else {
    const summaryParts = [
      `Based on ${state.ratings.length} swipes`,
      `${likedCount} shortlist`,
      `${mustStudyCount} must-study`,
      `${dislikedCount} passes`
    ];
    DOM.resultsSummary.textContent = `${summaryParts.join(", ")}, your strongest signals point toward ${preferred}. These ten unseen datasets are the best fit right now, and the deck will keep serving unseen datasets when you continue swiping.`;
  }
  DOM.resultsList.innerHTML = "";
  DOM.resultsPositiveTopics.innerHTML = "";
  DOM.resultsNegativeTopics.innerHTML = "";

  const positiveTopics = [
    ...profile.topPositiveCategories.slice(0, 4),
    ...profile.topPositiveTerms.slice(0, 4)
  ];
  const negativeTopics = profile.topNegativeCategories.slice(0, 4);

  positiveTopics.forEach((topic) => {
    DOM.resultsPositiveTopics.appendChild(createChip(topic, "positive"));
  });

  if (negativeTopics.length) {
    negativeTopics.forEach((topic) => {
      DOM.resultsNegativeTopics.appendChild(createChip(topic, "negative"));
    });
  } else {
    DOM.resultsNegativeTopics.appendChild(createChip("No strong pass pattern yet"));
  }

  if (shortlistRatings.length) {
    DOM.resultsList.appendChild(buildSavedPicksSection("Your shortlist so far", shortlistRatings.length));
  }

  if (state.results.length) {
    const recommendationsSection = document.createElement("section");
    recommendationsSection.className = "results-section";
    recommendationsSection.innerHTML = `
      <div class="results-section-header">
        <p class="section-label">Recommended unseen datasets</p>
        <span class="results-count">${state.results.length} picks</span>
      </div>
    `;

    const recommendationList = document.createElement("div");
    recommendationList.className = "recommendation-list";

    state.results.forEach((entry, index) => {
      const { dataset, matchedCategories, matchedTerms } = entry;
      const card = document.createElement("article");
      card.className = "result-card";
      card.style.animationDelay = `${index * 45}ms`;

      const actions = [];
      if (dataset.links[0]) {
        actions.push(
          `<a href="${escapeAttribute(dataset.links[0])}" target="_blank" rel="noreferrer">Open source link ↗</a>`
        );
      }
      actions.push(`<a href="#" data-pick="${dataset.id}">View in deck style</a>`);

      const reasons = [];
      if (matchedCategories.length) {
        reasons.push(`category fit: ${matchedCategories.join(", ")}`);
      }
      if (matchedTerms.length) {
        reasons.push(`topic overlap: ${matchedTerms.join(", ")}`);
      }

      card.innerHTML = `
        <div class="result-rank">${index + 1}</div>
        <h3>${escapeHtml(dataset.headline)}</h3>
        <p class="result-meta">${escapeHtml(summarizeText(dataset.text, 220))}</p>
        <div class="chip-wrap">${dataset.categories.map((category) => chipMarkup(category)).join("")}</div>
        <p class="reason-line"><strong>Why it fits:</strong> ${escapeHtml(reasons.join(" | ") || "broad similarity to the datasets you liked most")}</p>
        <div class="result-actions">${actions.join("")}</div>
      `;

      recommendationList.appendChild(card);
    });

    recommendationsSection.appendChild(recommendationList);
    DOM.resultsList.appendChild(recommendationsSection);
  }

  DOM.resultsList.querySelectorAll("[data-pick]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const id = Number(event.currentTarget.getAttribute("data-pick"));
      if (state.shownIds.has(id)) {
        return;
      }
      state.currentId = id;
      showDeckView();
    });
  });
}

function renderPicksView() {
  const shortlistRatings = getShortlistRatings();
  const mustStudyCount = shortlistRatings.filter((rating) => rating.value === MUST_STUDY_VALUE).length;
  const shortlistCount = shortlistRatings.length - mustStudyCount;

  if (!shortlistRatings.length) {
    DOM.picksSummary.textContent = "You have not shortlisted anything yet. Swipe right or use must-study to save datasets here.";
    DOM.picksList.innerHTML = "";
    return;
  }

  DOM.picksSummary.textContent = `You have saved ${shortlistRatings.length} datasets so far: ${shortlistCount} shortlisted and ${mustStudyCount} marked as must-study.`;
  DOM.picksList.innerHTML = "";
  DOM.picksList.appendChild(buildSavedPicksSection("All saved picks", shortlistRatings.length));
}

function getShortlistRatings() {
  return state.ratings.filter((rating) => rating.value > 0).slice().reverse();
}

function buildSavedPicksSection(title, count) {
  const shortlistSection = document.createElement("section");
  shortlistSection.className = "results-section";

  const shortlistHeader = document.createElement("div");
  shortlistHeader.className = "results-section-header";
  shortlistHeader.innerHTML = `
    <p class="section-label">${escapeHtml(title)}</p>
    <span class="results-count">${count} saved</span>
  `;
  shortlistSection.appendChild(shortlistHeader);

  const shortlistList = document.createElement("div");
  shortlistList.className = "saved-picks-list";

  getShortlistRatings().forEach((rating) => {
    const dataset = state.datasetMap.get(rating.id);
    if (!dataset) {
      return;
    }

    shortlistList.appendChild(buildSavedPickCard(dataset, rating));
  });

  shortlistSection.appendChild(shortlistList);
  return shortlistSection;
}

function buildSavedPickCard(dataset, rating) {
  const card = document.createElement("article");
  card.className = "saved-pick-card";
  const badgeClass = rating.value === MUST_STUDY_VALUE ? "positive strong" : "positive";
  const badgeText = rating.value === MUST_STUDY_VALUE ? "Must-study" : "Shortlisted";

  card.innerHTML = `
    <div class="saved-pick-header">
      <div>
        <h3>${escapeHtml(dataset.headline)}</h3>
      </div>
      <span class="chip ${badgeClass}">${badgeText}</span>
    </div>
    <p class="result-meta">${escapeHtml(summarizeText(dataset.text, 180))}</p>
    <div class="chip-wrap">${dataset.categories.map((category) => chipMarkup(category)).join("")}</div>
    <div class="result-actions">
      ${dataset.links[0] ? `<a href="${escapeAttribute(dataset.links[0])}" target="_blank" rel="noreferrer">Open source link ↗</a>` : ""}
      <span class="saved-time">${escapeHtml(formatSwipeTime(rating.swipedAt))}</span>
    </div>
  `;

  return card;
}

function onPointerDown(event) {
  if (state.view !== "deck" || !state.currentId) {
    return;
  }

  state.drag = {
    startX: event.clientX,
    startY: event.clientY,
    lastX: event.clientX,
    lastY: event.clientY,
    lastTime: event.timeStamp,
    velocityX: 0,
    velocityY: 0,
    pointerType: event.pointerType || "mouse"
  };

  DOM.datasetCard.classList.add("is-dragging");
  DOM.datasetCard.setPointerCapture(event.pointerId);
  DOM.datasetCard.addEventListener("pointermove", onPointerMove);
  DOM.datasetCard.addEventListener("pointerup", onPointerUp);
  DOM.datasetCard.addEventListener("pointercancel", onPointerUp);
}

function onPointerMove(event) {
  if (!state.drag) {
    return;
  }

  const dx = event.clientX - state.drag.startX;
  const dy = event.clientY - state.drag.startY;
  const thresholds = getSwipeThresholds();
  const dt = Math.max(event.timeStamp - state.drag.lastTime, 1);
  state.drag.velocityX = (event.clientX - state.drag.lastX) / dt;
  state.drag.velocityY = (event.clientY - state.drag.lastY) / dt;
  state.drag.lastX = event.clientX;
  state.drag.lastY = event.clientY;
  state.drag.lastTime = event.timeStamp;

  const distance = Math.hypot(dx, dy);
  const isHorizontalIntent =
    distance >= SWIPE_LOCK_DISTANCE && Math.abs(dx) >= Math.abs(dy) * 0.85;
  const rotation = Math.max(
    Math.min((dx / thresholds.cardWidth) * SWIPE_MAX_ROTATION, SWIPE_MAX_ROTATION),
    -SWIPE_MAX_ROTATION
  );

  DOM.datasetCard.style.transform = `translate(${dx}px, ${dy}px) rotate(${rotation}deg)`;
  DOM.datasetCard.classList.toggle("show-right", isHorizontalIntent && dx > thresholds.hint);
  DOM.datasetCard.classList.toggle("show-left", isHorizontalIntent && dx < -thresholds.hint);
  DOM.datasetCard.classList.remove("show-super");
}

function onPointerUp(event) {
  if (!state.drag) {
    return;
  }

  const dx = event.clientX - state.drag.startX;
  const dy = event.clientY - state.drag.startY;
  const thresholds = getSwipeThresholds();
  const isHorizontalIntent =
    Math.hypot(dx, dy) >= SWIPE_LOCK_DISTANCE && Math.abs(dx) >= Math.abs(dy) * 0.8;
  const projectedDx = dx + state.drag.velocityX * SWIPE_FLICK_BOOST_MS;
  cleanupPointer(event.pointerId);

  if (isHorizontalIntent && projectedDx > thresholds.commit) {
    handleSwipe(SHORTLIST_VALUE);
  } else if (isHorizontalIntent && projectedDx < -thresholds.commit) {
    handleSwipe(PASS_VALUE);
  } else {
    resetCardTransform();
  }
}

function getSwipeThresholds() {
  const cardWidth = DOM.datasetCard.getBoundingClientRect().width || 320;

  return {
    cardWidth,
    hint: cardWidth * 0.16,
    commit: cardWidth * 0.24
  };
}

function cleanupPointer(pointerId) {
  state.drag = null;
  DOM.datasetCard.classList.remove("is-dragging");
  if (DOM.datasetCard.hasPointerCapture(pointerId)) {
    DOM.datasetCard.releasePointerCapture(pointerId);
  }
  DOM.datasetCard.removeEventListener("pointermove", onPointerMove);
  DOM.datasetCard.removeEventListener("pointerup", onPointerUp);
  DOM.datasetCard.removeEventListener("pointercancel", onPointerUp);
}

function resetCardTransform() {
  DOM.datasetCard.style.transform = "";
  DOM.datasetCard.classList.remove(
    "fly-left",
    "fly-right",
    "fly-strong",
    "show-left",
    "show-right",
    "show-super",
    "is-dragging"
  );
}

function prepareDatasets(rows) {
  const documents = rows.map((row) => {
    const headline = cleanField(row.headline);
    const text = cleanField(row.text);
    const combined = `${headline} ${text}`.toLowerCase();
    const tokens = tokenize(combined);
    return {
      id: Number(row.rowid),
      edition: cleanField(row.edition),
      position: cleanField(row.position),
      headline,
      text,
      links: splitLinks(row.links),
      tokens,
      combined
    };
  });

  const documentFrequency = new Map();
  documents.forEach((document) => {
    const unique = new Set(document.tokens);
    unique.forEach((term) => {
      documentFrequency.set(term, (documentFrequency.get(term) || 0) + 1);
    });
  });

  const totalDocuments = documents.length;

  return documents.map((document) => {
    const counts = new Map();
    document.tokens.forEach((term) => {
      counts.set(term, (counts.get(term) || 0) + 1);
    });

    const vector = new Map();
    let norm = 0;
    for (const [term, count] of counts.entries()) {
      const df = documentFrequency.get(term) || 1;
      const idf = Math.log((totalDocuments + 1) / (df + 1)) + 1;
      const weight = (1 + Math.log(count)) * idf;
      vector.set(term, weight);
      norm += weight * weight;
    }

    norm = Math.sqrt(norm) || 1;
    for (const [term, weight] of vector.entries()) {
      vector.set(term, weight / norm);
    }

    const topTerms = [...vector.entries()]
      .sort((left, right) => right[1] - left[1])
      .slice(0, 8)
      .map(([term]) => term);

    return {
      id: document.id,
      edition: document.edition,
      position: document.position,
      headline: document.headline,
      text: document.text,
      links: document.links,
      vector,
      norm: 1,
      topTerms,
      categories: categorize(document.combined, topTerms)
    };
  });
}

function categorize(text, topTerms) {
  const scores = [];
  for (const [category, keywords] of Object.entries(CATEGORY_RULES)) {
    let score = 0;
    for (const keyword of keywords) {
      if (text.includes(keyword)) {
        score += keyword.includes(" ") ? 2 : 1;
      }
    }
    if (score > 0) {
      scores.push([category, score]);
    }
  }

  scores.sort((left, right) => right[1] - left[1]);
  const categories = scores.slice(0, 3).map(([category]) => category);

  if (!categories.length) {
    if (topTerms.some((term) => ["map", "city", "county", "place"].includes(term))) {
      categories.push("Geography");
    } else if (topTerms.some((term) => ["school", "college", "student"].includes(term))) {
      categories.push("Education");
    } else if (topTerms.some((term) => ["news", "media", "headline"].includes(term))) {
      categories.push("Media");
    } else {
      categories.push("General");
    }
  }

  return categories;
}

function tokenize(text) {
  const normalized = text
    .normalize("NFKD")
    .replace(/[“”]/g, '"')
    .replace(/[’]/g, "'")
    .replace(/[^a-z0-9'\s-]/gi, " ")
    .toLowerCase();

  const matches = normalized.match(TOKEN_PATTERN) || [];
  return matches.filter((token) => {
    return token.length > 2 && !STOPWORDS.has(token) && !/^\d+$/.test(token);
  });
}

function splitLinks(raw) {
  return cleanField(raw)
    .split(/\r?\n/)
    .map((value) => value.trim())
    .filter(Boolean);
}

function cleanField(value) {
  return String(value || "").trim();
}

function summarizeText(text, limit) {
  if (text.length <= limit) {
    return text;
  }

  const sliced = text.slice(0, limit);
  const safe = sliced.slice(0, Math.max(sliced.lastIndexOf(" "), 0));
  return `${safe || sliced}...`;
}

function formatSwipeTime(value) {
  const date = new Date(value || "");
  if (Number.isNaN(date.getTime())) {
    return "Saved in this session";
  }

  return `Saved ${date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric"
  })}`;
}

function parseCSV(content) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let index = 0; index < content.length; index += 1) {
    const char = content[index];
    const next = content[index + 1];

    if (char === '"') {
      if (inQuotes && next === '"') {
        field += '"';
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === "," && !inQuotes) {
      row.push(field);
      field = "";
      continue;
    }

    if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && next === "\n") {
        index += 1;
      }
      row.push(field);
      field = "";
      if (row.some((value) => value.length > 0)) {
        rows.push(row);
      }
      row = [];
      continue;
    }

    field += char;
  }

  if (field.length || row.length) {
    row.push(field);
    rows.push(row);
  }

  const [headers, ...dataRows] = rows;
  return dataRows.map((values) => {
    const entry = {};
    headers.forEach((header, index) => {
      entry[header] = values[index] || "";
    });
    return entry;
  });
}

function createChip(label, className = "") {
  const chip = document.createElement("span");
  chip.className = `chip ${className}`.trim();
  chip.textContent = label;
  return chip;
}

function chipMarkup(label) {
  return `<span class="chip">${escapeHtml(label)}</span>`;
}

function sampleArray(items, count) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy.slice(0, count);
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeAttribute(value) {
  return escapeHtml(value).replace(/'/g, "&#39;");
}
