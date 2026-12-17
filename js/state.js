(() => {
  const $ = (selector) => document.querySelector(selector);

  const STORAGE_KEY = "g0268-first-flight-progress";

  const elements = {
    status: $("#status-message"),
    overlay: $("#flight-overlay"),
    title: $("#phase-title"),
    levelTitle: $("#mission-title"),
    levelIndicator: $("#level-indicator"),
    levelBadge: $("#level-badge"),
    footerLevel: $("#footer-level"),
    score: $("#score-value"),
    timer: $("#timer-value"),
    lives: $("#lives-value"),
    phase: $("#phase-value"),
    progress: $("#progress-value"),
    progressBar: $("#progress-bar"),
    levelGrid: $("#level-grid"),
    selectedLevelName: $("#selected-level-name"),
    selectedLevelProgress: $("#selected-level-progress"),
    grid: $("#phase-grid"),
    picker: $("#phase-picker"),
    controls: $("#flight-controls"),
    results: $("#result-controls"),
    instruction: $("#control-instruction"),
    controlTitle: $("#control-title"),
    fly: $("#fly-button"),
    pause: $("#pause-button"),
    restart: $("#restart-button"),
    announcer: $("#announcer"),
    sceneLabel: $("#scene-label"),
    sound: $("#sound-toggle"),
    hudAltitude: $("#hud-altitude"),
    hudRoute: $("#hud-route"),
    hudStreak: $("#hud-streak"),
    hudEnergy: $("#hud-energy")
  };

  const state = {
    screen: "select",
    phase: null,
    selectedLevel: 1,
    checkpointIndex: 0,
    altitude: null,
    route: null,
    lives: 3,
    score: 0,
    elapsed: 0,
    unlocked: 1,
    completed: [],
    bestScores: {},
    animationTime: 0,
    flightProgress: 0,
    collisionFlash: 0,
    lastFrame: 0,
    soundEnabled: false,
    audio: null,
    streak: 0,
    dronePos: { x: 0, y: 0, vx: 0, vy: 0, initialized: false },
    camera: { x: 0, y: 0, shake: 0 },
    collectiblesCollected: 0,
    energy: 100
  };

  function setStatus(message) {
    if (elements.status) elements.status.textContent = message;
    if (elements.announcer) elements.announcer.textContent = message;
  }

  function loadProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      state.unlocked = Math.max(1, Math.min(30, Number(saved.unlocked) || 1));
      state.completed = Array.isArray(saved.completed)
        ? saved.completed.filter((number) => Number.isInteger(number) && number >= 1 && number <= 30)
        : [];
      state.bestScores = saved.bestScores && typeof saved.bestScores === "object" ? saved.bestScores : {};
      state.collectiblesCollected = Math.max(0, Number(saved.collectiblesCollected) || 0);
      state.achievements = Array.isArray(saved.achievements) ? saved.achievements : [];
      state.selectedLevel = Math.ceil(state.unlocked / 6);
    } catch (error) {
      console.warn("Could not load saved flight progress.", error);
      state.unlocked = 1;
      state.completed = [];
      state.bestScores = {};
      state.collectiblesCollected = 0;
      state.achievements = [];
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        unlocked: state.unlocked,
        completed: state.completed,
        bestScores: state.bestScores,
        collectiblesCollected: state.collectiblesCollected,
        achievements: state.achievements || []
      }));
    } catch (error) {
      console.warn("Could not save flight progress.", error);
      setStatus("Progress could not be saved on this device.");
    }
  }

  function resetProgress() {
    state.unlocked = 1;
    state.completed = [];
    state.bestScores = {};
    state.collectiblesCollected = 0;
    state.achievements = [];
    state.selectedLevel = 1;
    saveProgress();
  }

  window.DroneGame = window.DroneGame || {};
  Object.assign(window.DroneGame, {
    $,
    STORAGE_KEY,
    elements,
    state,
    setStatus,
    loadProgress,
    saveProgress,
    resetProgress
  });
})();
