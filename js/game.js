const { levels, phases } = window.DroneGameData;
const { $, STORAGE_KEY, elements, state, setStatus, loadProgress, saveProgress } = window.DroneGame;

const canvas = $("#flight-canvas");
const context = canvas.getContext("2d");

function updatePhaseGrid() {
  const selectedLevel = levels[state.selectedLevel - 1] || levels[0];
  state.selectedLevel = selectedLevel.number;
  updateLevelHeader(selectedLevel);

  elements.levelGrid.replaceChildren();
  levels.forEach((level) => {
    const unlocked = level.firstPhase <= state.unlocked;
    const button = document.createElement("button");
    button.type = "button";
    button.className = `level-tab${unlocked ? " unlocked" : ""}${level.number === selectedLevel.number ? " selected" : ""}`;
    button.textContent = `L${String(level.number).padStart(2, "0")}`;
    button.setAttribute("aria-label", `Level ${level.number}: ${level.title}${unlocked ? "" : ", locked"}`);
    button.disabled = !unlocked;
    if (unlocked) {
      button.addEventListener("click", () => {
        state.selectedLevel = level.number;
        updatePhaseGrid();
        updateHud();
      });
    }
    elements.levelGrid.append(button);
  });

  const unlockedInLevel = Math.max(0, Math.min(6, state.unlocked - selectedLevel.firstPhase + 1));
  elements.selectedLevelName.textContent = `LEVEL ${String(selectedLevel.number).padStart(2, "0")} · ${selectedLevel.title.toUpperCase()}`;
  elements.selectedLevelProgress.textContent = `${unlockedInLevel} / 6 AVAILABLE`;
  elements.grid.replaceChildren();
  phases.filter((phase) => phase.level === selectedLevel.number).forEach((phase) => {
    const button = document.createElement("button");
    const unlocked = phase.number <= state.unlocked;
    const completed = state.completed.includes(phase.number);
    button.type = "button";
    button.className = `phase-button${unlocked ? " unlocked" : ""}${completed ? " completed" : ""}${state.phase?.number === phase.number ? " current" : ""}`;
    button.textContent = String(phase.levelPhase).padStart(2, "0");
    button.setAttribute("aria-label", `Level ${phase.level}, phase ${phase.levelPhase}, global phase ${phase.number}${completed ? ", completed" : ""}${unlocked ? "" : ", locked"}`);
    button.disabled = !unlocked;
    if (unlocked) button.addEventListener("click", () => startPhase(phase.number));
    elements.grid.append(button);
  });
}

function updateLevelHeader(level) {
  const words = level.title.split(" ");
  const highlight = words.pop();
  const accent = document.createElement("span");
  accent.textContent = highlight;
  elements.levelTitle.replaceChildren(document.createTextNode(`${words.join(" ")} `), accent);
  elements.levelIndicator.textContent = `LEVEL ${String(level.number).padStart(2, "0")} / 05 · PHASES ${String(level.firstPhase).padStart(2, "0")}–${String(level.lastPhase).padStart(2, "0")}`;
  elements.levelBadge.textContent = String(level.number).padStart(2, "0");
  elements.footerLevel.textContent = String(level.number).padStart(2, "0");
}

function updateHud() {
  const phase = state.phase;
  const level = phase ? levels[phase.level - 1] : levels[state.selectedLevel - 1];
  elements.score.textContent = String(state.score).padStart(6, "0");
  elements.timer.textContent = formatTime(state.elapsed);
  elements.lives.textContent = `${"♥ ".repeat(Math.max(0, state.lives)).trim()}${state.lives ? "" : "—"}`;
  elements.phase.textContent = `L${String(level.number).padStart(2, "0")} · ${phase ? String(phase.levelPhase).padStart(2, "0") : "—"}/06`;

  if (phase) {
    const cleared = state.screen === "won" ? phase.checkpoints.length : state.checkpointIndex;
    elements.progress.textContent = `${cleared} / ${phase.checkpoints.length}`;
    elements.progressBar.style.width = `${Math.round(cleared / phase.checkpoints.length * 100)}%`;
  } else {
    elements.progress.textContent = "—";
    elements.progressBar.style.width = "0%";
  }
  if (elements.hudAltitude) elements.hudAltitude.textContent = state.altitude ? state.altitude.toUpperCase() : "—";
  if (elements.hudRoute) elements.hudRoute.textContent = state.route ? state.route.toUpperCase() : "—";
  if (elements.hudStreak) elements.hudStreak.textContent = String(state.streak || 0);
  if (elements.hudEnergy) elements.hudEnergy.textContent = `${Math.max(0, Math.round(state.energy))}%`;
}

function formatTime(seconds) {
  const total = Math.floor(seconds);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

function startPhase(number) {
  const phase = phases[number - 1];
  if (!phase || number > state.unlocked) return;
  state.phase = phase;
  state.selectedLevel = phase.level;
  state.screen = "playing";
  state.checkpointIndex = 0;
  state.altitude = null;
  state.route = null;
  state.lives = phase.lives;
  state.energy = 100;
  state.streak = 0;
  state.elapsed = 0;
  state.flightProgress = 0;
  state.collisionFlash = 0;
  $("#phase-picker").hidden = true;
  elements.controls.hidden = false;
  elements.results.hidden = true;
  elements.pause.hidden = false;
  elements.restart.hidden = false;
  elements.title.textContent = phase.title;
  elements.controlTitle.textContent = `${phase.difficulty} · ${phase.checkpoints.length} CHECKPOINTS`;
  elements.sceneLabel.textContent = `NEO CITY / L${phase.level} P${phase.levelPhase} · ${number}/30`;
  elements.overlay.replaceChildren();
  resetSelection();
  setStatus(`Level ${phase.level}, phase ${phase.levelPhase} of 6 (global phase ${number} of 30): systems ready.`);
  updateHud();
  updatePhaseGrid();
}

function resetSelection() {
  state.altitude = null;
  state.route = null;
  document.querySelectorAll(".choice-button").forEach((button) => button.classList.remove("selected"));
  elements.fly.disabled = true;
  updateInstruction();
}

function updateInstruction() {
  if (!state.phase) return;
  const checkpoint = state.phase.checkpoints[state.checkpointIndex];
  if (!checkpoint) return;
  elements.instruction.textContent = `CHECKPOINT ${checkpoint.index} / ${state.phase.checkpoints.length} — ${checkpoint.hint}`;
  elements.fly.querySelector("span").textContent = state.altitude && state.route ? "FLY CHECKPOINT" : "SELECT ROUTE";
}

function choose(kind, value) {
  if (state.screen !== "playing") return;
  state[kind] = value;
  document.querySelectorAll(`.choice-button[data-choice="${kind}"]`).forEach((button) => {
    button.classList.toggle("selected", button.dataset.value === value);
  });
  elements.fly.disabled = !state.altitude || !state.route;
  updateInstruction();
}

function flyCheckpoint() {
  if (state.screen !== "playing" || !state.altitude || !state.route) return;
  const checkpoint = state.phase.checkpoints[state.checkpointIndex];
  if (!checkpoint) return;

  const altMatch = state.altitude === checkpoint.altitude;
  const routeMatch = state.route === checkpoint.route;
  const safe = altMatch && routeMatch;
  if (safe) {
    state.streak += 1;
    state.collectiblesCollected += 1;
    state.energy = Math.min(100, state.energy - 10 + 8);
    let recoveredLife = false;
    if (state.streak > 0 && state.streak % 3 === 0 && state.lives < state.phase.lives) {
      state.lives += 1;
      recoveredLife = true;
    }
    const streakBonus = state.streak > 1 ? (state.streak - 1) * 25 : 0;
    const collectibleBonus = 50;
    const bonus = Math.max(80, 320 - Math.floor(state.elapsed * 2)) + streakBonus + collectibleBonus;
    state.score += bonus;
    state.flightProgress = 1;
    state.screen = "flying";
    if (state.dronePos.initialized) {
      spawnParticles(state.dronePos.x, state.dronePos.y, "#38bdf8", 14);
      spawnParticles(state.dronePos.x, state.dronePos.y, "#facc15", 8);
    }
    if (window.DroneGame.achievements) window.DroneGame.achievements.checkAchievements();
    setStatus(`Clear air — ${checkpoint.obstacle} avoided & cell collected! +${bonus} pts.${recoveredLife ? " +1 Battery Life recovered!" : ""}`);
    playTone(680, .09);
  } else {
    state.streak = 0;
    state.lives -= 1;
    state.energy = Math.max(0, state.energy - 15);
    state.collisionFlash = 1;
    if (state.dronePos.initialized) {
      spawnParticles(state.dronePos.x, state.dronePos.y, "#ff5c7a", 16);
    }
    if (elements.lives) {
      elements.lives.classList.remove("damage-flash");
      void elements.lives.offsetWidth;
      elements.lives.classList.add("damage-flash");
    }
    state.flightProgress = 1;
    state.screen = "impact";
    const reason = !altMatch && !routeMatch ? "Altitude & route" : !altMatch ? "Altitude" : "Route";
    setStatus(`${reason} collision with ${checkpoint.obstacle}. Safe path: ${checkpoint.altitude.toUpperCase()} / ${checkpoint.route.toUpperCase()}.`);
    playTone(150, .18);
  }
  elements.controls.hidden = true;
  updateHud();
}

function advanceFlight() {
  if (state.screen !== "flying" && state.screen !== "impact") return;
  if (state.screen === "impact" && state.lives <= 0) {
    showResult("lost");
    return;
  }
  state.checkpointIndex += 1;
  if (state.checkpointIndex >= state.phase.checkpoints.length) {
    showResult("won");
    return;
  }
  state.screen = "playing";
  state.flightProgress = 0;
  resetSelection();
  elements.controls.hidden = false;
  const next = state.phase.checkpoints[state.checkpointIndex];
  setStatus(`Checkpoint ${next.index} ahead — obstacle: ${next.obstacle}.`);
  updateHud();
}

function showResult(result) {
  state.screen = result;
  elements.controls.hidden = true;
  elements.pause.hidden = true;
  elements.results.hidden = false;
  elements.results.replaceChildren();
  if (result === "won") {
    const isFinalPhase = state.phase.number === phases.length;
    const timeBonus = Math.max(0, 1200 - Math.floor(state.elapsed * 8));
    const lifeBonus = state.lives * 250;
    state.score += timeBonus + lifeBonus;
    state.completed = Array.from(new Set([...state.completed, state.phase.number]));
    state.bestScores[state.phase.number] = Math.max(state.bestScores[state.phase.number] || 0, state.score);
    state.unlocked = Math.max(state.unlocked, Math.min(30, state.phase.number + 1));
    state.selectedLevel = isFinalPhase ? 5 : phases[state.phase.number].level;
    saveProgress();
    if (isFinalPhase) {
      setStatus("Campaign complete! All five levels and 30 phases delivered.");
      elements.results.append(
        makeOverlay("CAMPAIGN COMPLETE", `All 30 phases across five levels are complete. +${timeBonus + lifeBonus} bonus awarded.`, "Delivery network complete")
      );
      elements.results.append(
        createButton("REPLAY FROM LEVEL 1", "primary-button", () => startPhase(1)),
        createButton("PHASE SELECT", "secondary-button", showPhaseSelect)
      );
    } else {
      setStatus(`Level ${state.phase.level}, phase ${state.phase.levelPhase} complete. Delivery confirmed.`);
      elements.results.append(
        makeOverlay("DELIVERY CONFIRMED", "Package delivered safely. Flight bonus awarded.", `+${timeBonus + lifeBonus} BONUS`)
      );
      const nextPhase = phases[state.phase.number];
      const nextLabel = nextPhase.level !== state.phase.level
        ? `NEXT LEVEL ${String(nextPhase.level).padStart(2, "0")} · PHASE 01`
        : `NEXT PHASE · ${String(nextPhase.levelPhase).padStart(2, "0")} / 06`;
      elements.results.append(
        createButton(nextLabel, "primary-button", () => startPhase(nextPhase.number)),
        createButton("PHASE SELECT", "secondary-button", showPhaseSelect)
      );
    }
    playTone(880, .13);
  } else {
    setStatus("Flight failed. Restart this phase to make another delivery attempt.");
    elements.results.append(makeOverlay("FLIGHT FAILED", "The drone has no lives remaining. Retry this phase and learn the safe route.", "MISSION INTERRUPTED"));
    elements.results.append(
      createButton("RETRY PHASE", "primary-button", () => startPhase(state.phase.number)),
      createButton("PHASE SELECT", "secondary-button", showPhaseSelect)
    );
  }
  updateHud();
  updatePhaseGrid();
}

function makeOverlay(tag, message, title) {
  const card = document.createElement("div");
  card.className = "overlay-card";
  const label = document.createElement("div");
  label.className = "overlay-tag";
  label.textContent = tag;
  const heading = document.createElement("h3");
  heading.textContent = title;
  const detail = document.createElement("p");
  detail.textContent = message;
  card.append(label, heading, detail);
  elements.overlay.replaceChildren(card);
  return card;
}

function createButton(label, className, action) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  button.addEventListener("click", action);
  return button;
}

function showPhaseSelect() {
  state.screen = "select";
  state.phase = null;
  elements.controls.hidden = true;
  elements.results.hidden = true;
  elements.pause.hidden = true;
  elements.restart.hidden = true;
  elements.picker.hidden = false;
  elements.title.textContent = "Flight manifest";
  elements.controlTitle.textContent = "Choose a phase";
  elements.overlay.replaceChildren();
  elements.sceneLabel.textContent = "NEO CITY / 5 LEVELS · 30 PHASES";
  setStatus("Select an unlocked level and phase to begin your flight.");
  updateHud();
  updatePhaseGrid();
}

function togglePause() {
  if (state.screen === "playing") {
    state.screen = "paused";
    elements.controls.hidden = true;
    elements.pause.textContent = "▶";
    elements.pause.setAttribute("aria-label", "Resume flight");
    makeOverlay("FLIGHT PAUSED", "Take a moment. Resume when you are ready.", "Holding position");
    elements.results.innerHTML = `
      <button class="primary-button" id="pause-resume-btn" type="button"><span>RESUME FLIGHT</span><b>▶</b></button>
      <button class="secondary-button" id="pause-restart-btn" type="button">RESTART PHASE</button>
      <button class="secondary-button" id="pause-menu-btn" type="button">RETURN TO MENU</button>
    `;
    elements.results.hidden = false;
    $("#pause-resume-btn")?.addEventListener("click", togglePause);
    $("#pause-restart-btn")?.addEventListener("click", setRestart);
    $("#pause-menu-btn")?.addEventListener("click", () => {
      state.screen = "select";
      elements.results.hidden = true;
      elements.pause.hidden = true;
      elements.restart.hidden = true;
      elements.picker.hidden = false;
      elements.overlay.replaceChildren();
      updatePhaseGrid();
      updateHud();
      setStatus("Returned to flight manifest.");
    });
    setStatus("Flight paused. Press Escape or resume to continue.");
  } else if (state.screen === "paused") {
    state.screen = "playing";
    elements.overlay.replaceChildren();
    elements.results.hidden = true;
    elements.controls.hidden = false;
    elements.pause.textContent = "Ⅱ";
    elements.pause.setAttribute("aria-label", "Pause flight");
    setStatus("Flight resumed. Check the route and continue.");
  }
}

function setRestart() {
  if (state.phase) startPhase(state.phase.number);
}

function playTone(frequency, duration) {
  if (!state.soundEnabled) return;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    state.audio = state.audio || new AudioContext();
    const oscillator = state.audio.createOscillator();
    const gain = state.audio.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(.035, state.audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, state.audio.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(state.audio.destination);
    oscillator.start();
    oscillator.stop(state.audio.currentTime + duration);
  } catch (error) {
    console.warn("Could not play flight sound.", error);
  }
}

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(bounds.width * pixelRatio);
  canvas.height = Math.round(bounds.height * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

function drawCity(time) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return;
  const levelThemes = [
    ["#10273d", "#0b2031", "#071522", "rgba(36,143,168,.2)"],
    ["#17233f", "#111b33", "#091020", "rgba(99,102,241,.22)"],
    ["#251e2e", "#191523", "#0e0c16", "rgba(245,158,11,.18)"],
    ["#132238", "#0d182b", "#070e1a", "rgba(56,189,248,.22)"],
    ["#0f292e", "#0b1e26", "#061218", "rgba(52,211,153,.22)"]
  ];
  const theme = levelThemes[(state.selectedLevel - 1) % levelThemes.length] || levelThemes[0];

  const sky = context.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, theme[0]);
  sky.addColorStop(.58, theme[1]);
  sky.addColorStop(1, theme[2]);
  context.fillStyle = sky;
  context.fillRect(0, 0, width, height);

  const glow = context.createRadialGradient(width * .72, height * .32, 4, width * .72, height * .32, height * .7);
  glow.addColorStop(0, theme[3]);
  glow.addColorStop(1, "rgba(36,143,168,0)");
  context.fillStyle = glow;
  context.fillRect(0, 0, width, height);

  // Subtle altitude corridor guide lines
  context.strokeStyle = "rgba(112, 168, 255, 0.08)";
  context.setLineDash([6, 8]);
  context.beginPath();
  context.moveTo(0, height * 0.4);
  context.lineTo(width, height * 0.4);
  context.moveTo(0, height * 0.62);
  context.lineTo(width, height * 0.62);
  context.stroke();
  context.setLineDash([]);

  for (let i = 0; i < 50; i += 1) {
    const x = (i * 97.31 + (time * .06) % width) % width;
    const y = 16 + (i * 53.7) % (height * .47);
    context.fillStyle = `rgba(150,218,236,${.13 + .15 * Math.sin(time * .001 + i)})`;
    context.fillRect(x, y, 1, 1);
  }

  drawBuildingLayer(width, height, time, .15, "#10283b", 31, .48);
  drawBuildingLayer(width, height, time, .34, "#0c2133", 47, .61);
  drawBuildingLayer(width, height, time, .62, "#091a2a", 68, .75);
  drawTrafficDrones(width, height, time);

  const roadY = height * .78;
  const road = context.createLinearGradient(0, roadY, 0, height);
  road.addColorStop(0, "rgba(21,57,76,.66)");
  road.addColorStop(1, "rgba(6,17,29,.92)");
  context.fillStyle = road;
  context.fillRect(0, roadY, width, height - roadY);
  context.strokeStyle = "rgba(72,201,220,.15)";
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(0, roadY);
  context.lineTo(width, roadY);
  context.stroke();
  for (let i = 0; i < 10; i += 1) {
    const x = ((i * 119 + time * .09) % (width + 60)) - 30;
    const y = roadY + 9 + (i % 3) * 11;
    context.fillStyle = `rgba(70,206,222,${.08 + (i % 2) * .06})`;
    context.fillRect(x, y, 18 + (i % 3) * 9, 1);
  }
}

function drawBuildingLayer(width, height, time, speed, color, seed, baseRatio) {
  const blockWidth = 62;
  const offset = (time * speed * .025) % blockWidth;
  context.fillStyle = color;
  for (let i = -1; i < Math.ceil(width / blockWidth) + 1; i += 1) {
    const x = i * blockWidth - offset;
    const variation = ((i * 31 + seed) % 7 + 7) % 7;
    const buildingWidth = blockWidth - 5 - variation;
    const buildingHeight = height * (.15 + (((i * 19 + seed) % 11 + 11) % 11) * .022);
    const y = height * baseRatio - buildingHeight;
    context.fillRect(x, y, buildingWidth, buildingHeight);
    context.fillStyle = "rgba(57,134,157,.12)";
    context.fillRect(x + 4, y + 5, 1, buildingHeight - 5);
    context.fillStyle = color;
    if (speed > .3) {
      for (let row = 0; row < Math.floor(buildingHeight / 13); row += 1) {
        for (let col = 0; col < Math.floor(buildingWidth / 13); col += 1) {
          if ((row * 3 + col * 7 + i + seed) % 5 === 0) continue;
          context.fillStyle = "rgba(80,205,224,.13)";
          context.fillRect(x + 8 + col * 13, y + 9 + row * 13, 3, 4);
        }
      }
      context.fillStyle = color;
    }
  }
}

function drawTrafficDrones(width, height, time) {
  const patrolCount = Math.min(4, 1 + Math.floor(state.selectedLevel / 2));
  for (let i = 0; i < patrolCount; i += 1) {
    const speed = 0.035 + i * 0.012;
    const x = ((time * speed + i * 190) % (width + 60)) - 30;
    const y = height * (0.22 + (i % 3) * 0.14) + Math.sin(time * 0.002 + i) * 6;
    context.save();
    context.translate(x, y);
    context.fillStyle = "rgba(148, 163, 184, 0.55)";
    context.fillRect(-7, -2, 14, 4);
    context.fillStyle = i % 2 === 0 ? "#38bdf8" : "#f59e0b";
    context.beginPath();
    context.arc(6, 0, 1.5, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }
}

function drawDrone(x, y, time, scale) {
  context.save();
  const hoverOffset = Math.sin(time * 0.003) * 3;
  const tilt = state.screen === "animating" ? (state.route === "right" ? 0.08 : -0.05) : 0;
  context.translate(x, y + hoverOffset);
  context.rotate(tilt);
  context.scale(scale, scale);

  // Subtle thruster downwash glow
  const washGrad = context.createRadialGradient(0, 12, 2, 0, 16, 22);
  washGrad.addColorStop(0, "rgba(69, 217, 237, 0.28)");
  washGrad.addColorStop(1, "rgba(69, 217, 237, 0)");
  context.fillStyle = washGrad;
  context.beginPath();
  context.arc(0, 14, 22, 0, Math.PI * 2);
  context.fill();

  context.shadowColor = "rgba(69,217,237,.55)";
  context.shadowBlur = 18;
  context.strokeStyle = "#69d8e8";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(-26, -7);
  context.lineTo(-12, 0);
  context.lineTo(12, 0);
  context.lineTo(26, -7);
  context.stroke();
  context.shadowBlur = 0;

  // Animated spinning rotors
  const bladeSpin = Math.abs(Math.cos(time * 0.035));
  [-25, 25].forEach((rotorX, idx) => {
    context.fillStyle = "rgba(16, 42, 59, 0.85)";
    context.strokeStyle = "#9df2fb";
    context.lineWidth = 1.5;
    context.beginPath();
    context.ellipse(rotorX, -9, 3 + 7 * bladeSpin, 3, 0, 0, Math.PI * 2);
    context.fill();
    context.stroke();
    context.fillStyle = "#55d9e8";
    context.beginPath();
    context.arc(rotorX, -9, 2, 0, Math.PI * 2);
    context.fill();

    // Navigation strobe lights
    const strobeOn = Math.sin(time * 0.01 + idx * Math.PI) > 0.2;
    context.fillStyle = strobeOn ? (idx === 0 ? "#ff5c7a" : "#4ade80") : "rgba(255,255,255,0.2)";
    context.beginPath();
    context.arc(rotorX, -5, 1.6, 0, Math.PI * 2);
    context.fill();
  });

  context.fillStyle = "#d9faff";
  context.strokeStyle = "#4dcfe0";
  context.lineWidth = 1.5;
  context.beginPath();
  context.moveTo(-13, -2);
  context.lineTo(-8, -11);
  context.lineTo(8, -11);
  context.lineTo(14, -2);
  context.lineTo(8, 5);
  context.lineTo(-8, 5);
  context.closePath();
  context.fill();
  context.stroke();
  context.fillStyle = "#0a3445";
  context.fillRect(-3, 5, 6, 8);
  context.fillStyle = "#63eeff";
  context.beginPath();
  context.arc(0, 1, 2, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawDeliveryTarget(width, height, time) {
  const x = width * .89;
  const y = height * .47;
  const pulse = .65 + Math.sin(time * .003) * .18;
  context.save();
  context.translate(x, y);
  context.strokeStyle = `rgba(80,224,237,${pulse})`;
  context.fillStyle = "rgba(12,39,53,.86)";
  context.lineWidth = 1.5;
  context.shadowColor = "rgba(69,217,237,.7)";
  context.shadowBlur = 17;
  context.beginPath();
  context.roundRect(-15, -19, 30, 38, 6);
  context.fill();
  context.stroke();
  context.shadowBlur = 0;
  context.fillStyle = "#b5f9ff";
  context.beginPath();
  context.arc(0, -5, 4, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "rgba(87,221,236,.55)";
  context.beginPath();
  context.moveTo(0, -30);
  context.lineTo(0, -23);
  context.moveTo(0, 23);
  context.lineTo(0, 30);
  context.moveTo(-25, 0);
  context.lineTo(-18, 0);
  context.moveTo(18, 0);
  context.lineTo(25, 0);
  context.stroke();
  context.fillStyle = "rgba(154,210,224,.8)";
  context.font = '8px Consolas, monospace';
  context.textAlign = "center";
  context.fillText("DELIVERY", 0, 39);
  context.restore();
}

function drawObstacle(width, height, time) {
  if (!state.phase || state.screen === "select") return;
  const checkpoint = state.phase.checkpoints[state.checkpointIndex];
  if (!checkpoint) return;
  const approaching = ["playing", "paused"].includes(state.screen);
  const progress = approaching ? (time * .00018) % 1 : Math.max(0, 1 - state.flightProgress);
  const obstacleX = width * (.64 - progress * .24);
  const centerY = height * .48 + (checkpoint.altitude === "high" ? -height * .13 : height * .12);
  const size = 20 + progress * 27;
  context.save();
  context.translate(obstacleX, centerY);
  context.strokeStyle = "rgba(124,155,177,.65)";
  context.fillStyle = "rgba(17,42,59,.94)";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(-size, -size * .72);
  context.lineTo(size, -size * .72);
  context.lineTo(size * .7, size * .72);
  context.lineTo(-size * .7, size * .72);
  context.closePath();
  context.fill();
  context.stroke();
  context.strokeStyle = "rgba(90,214,228,.26)";
  context.beginPath();
  context.moveTo(-size * .55, -size * .35);
  context.lineTo(size * .55, size * .35);
  context.moveTo(size * .55, -size * .35);
  context.lineTo(-size * .55, size * .35);
  context.stroke();
  context.fillStyle = "rgba(140,173,194,.82)";
  context.font = `500 ${Math.max(7, Math.min(9, width / 70))}px "DM Mono", monospace`;
  context.textAlign = "center";
  context.fillText(checkpoint.obstacle.toUpperCase(), 0, size + 17);
  context.restore();

  // Draw collectible data-cell in the safe altitude lane
  if (state.screen === "playing" && checkpoint) {
    const cellX = width * 0.56;
    const cellY = height * (checkpoint.altitude === "high" ? 0.38 : 0.62) + Math.sin(time * 0.005) * 4;
    context.save();
    context.fillStyle = "#facc15";
    context.shadowColor = "rgba(250, 204, 21, 0.7)";
    context.shadowBlur = 12;
    context.beginPath();
    context.arc(cellX, cellY, 5.5, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  const targetX = width * .28 + (state.screen === "flying" ? width * .26 * (1 - state.flightProgress) : 0);
  const targetY = height * .52 + (state.altitude === "high" ? -height * .12 : state.altitude === "low" ? height * .1 : 0);
  if (!state.dronePos.initialized) {
    state.dronePos.x = targetX;
    state.dronePos.y = targetY;
    state.dronePos.initialized = true;
  } else {
    const stiffness = 0.16;
    const damping = 0.72;
    state.dronePos.vx = (state.dronePos.vx + (targetX - state.dronePos.x) * stiffness) * damping;
    state.dronePos.vy = (state.dronePos.vy + (targetY - state.dronePos.y) * stiffness) * damping;
    state.dronePos.x += state.dronePos.vx;
    state.dronePos.y += state.dronePos.vy;
  }
  drawDrone(state.dronePos.x, state.dronePos.y, time, Math.max(.72, width / 650));

  if (state.screen === "impact" || state.collisionFlash > 0) {
    const alpha = Math.max(0, state.collisionFlash);
    context.fillStyle = `rgba(245,80,103,${alpha * .12})`;
    context.fillRect(0, 0, width, height);
  }
}

const particles = [];

function spawnParticles(x, y, color, count = 12) {
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 30 + Math.random() * 90;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.5 + Math.random() * 0.35,
      maxLife: 0.85,
      color
    });
  }
}

function updateAndDrawParticles(delta) {
  for (let i = particles.length - 1; i >= 0; i -= 1) {
    const p = particles[i];
    p.life -= delta;
    if (p.life <= 0) {
      particles.splice(i, 1);
      continue;
    }
    p.x += p.vx * delta;
    p.y += p.vy * delta;
    context.save();
    context.globalAlpha = Math.max(0, p.life / p.maxLife);
    context.fillStyle = p.color;
    context.beginPath();
    context.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }
}

function render(timestamp) {
  const delta = state.lastFrame ? Math.min((timestamp - state.lastFrame) / 1000, .05) : 0;
  state.lastFrame = timestamp;
  state.animationTime = timestamp;
  if (state.screen === "playing") {
    state.elapsed += delta;
    updateHud();
  }
  if (state.screen === "flying" || state.screen === "impact") {
    state.elapsed += delta;
    updateHud();
  }
  if (state.screen === "flying" || state.screen === "impact") {
    const diffMult = window.DroneGame.progression ? window.DroneGame.progression.getDifficultyMultiplier(state.selectedLevel) : 1;
    state.flightProgress += delta * 1.3 * diffMult;
    state.collisionFlash = Math.max(0, state.collisionFlash - delta * 1.5);
    if (state.screen === "impact") state.camera.shake = Math.max(state.camera.shake, state.collisionFlash * 6);
    if (state.flightProgress >= 1) advanceFlight();
  }
  state.camera.shake = Math.max(0, state.camera.shake - delta * 18);
  const targetCamX = state.screen === "flying" ? -state.flightProgress * 12 : 0;
  const targetCamY = state.altitude === "high" ? 6 : state.altitude === "low" ? -6 : 0;
  state.camera.x += (targetCamX - state.camera.x) * 0.1;
  state.camera.y += (targetCamY - state.camera.y) * 0.1;
  const shakeX = state.camera.shake ? (Math.random() - 0.5) * state.camera.shake : 0;
  const shakeY = state.camera.shake ? (Math.random() - 0.5) * state.camera.shake : 0;

  context.save();
  context.translate(state.camera.x + shakeX, state.camera.y + shakeY);
  drawCity(timestamp);
  drawDeliveryTarget(canvas.clientWidth, canvas.clientHeight, timestamp);
  drawObstacle(canvas.clientWidth, canvas.clientHeight, timestamp);
  updateAndDrawParticles(delta);
  context.restore();
  requestAnimationFrame(render);
}

document.querySelectorAll(".choice-button").forEach((button) => {
  button.addEventListener("click", () => choose(button.dataset.choice, button.dataset.value));
});
elements.fly.addEventListener("click", flyCheckpoint);
elements.pause.addEventListener("click", togglePause);
elements.restart.addEventListener("click", setRestart);
elements.sound.addEventListener("click", () => {
  state.soundEnabled = !state.soundEnabled;
  elements.sound.setAttribute("aria-pressed", String(state.soundEnabled));
  elements.sound.setAttribute("aria-label", state.soundEnabled ? "Mute sound effects" : "Enable sound effects");
});
window.addEventListener("resize", resizeCanvas);

// Mouse & Touch controls on canvas
let touchStart = null;
canvas.addEventListener("click", (event) => {
  if (state.screen !== "playing") return;
  const rect = canvas.getBoundingClientRect();
  const relX = (event.clientX - rect.left) / rect.width;
  const relY = (event.clientY - rect.top) / rect.height;
  choose("altitude", relY < 0.5 ? "high" : "low");
  choose("route", relX < 0.5 ? "left" : "right");
});
canvas.addEventListener("dblclick", () => {
  if (state.screen === "playing" && state.altitude && state.route) flyCheckpoint();
});
canvas.addEventListener("touchstart", (event) => {
  if (state.screen !== "playing" || !event.touches[0]) return;
  touchStart = { x: event.touches[0].clientX, y: event.touches[0].clientY };
}, { passive: true });
canvas.addEventListener("touchend", (event) => {
  if (state.screen !== "playing" || !touchStart || !event.changedTouches[0]) return;
  const dx = event.changedTouches[0].clientX - touchStart.x;
  const dy = event.changedTouches[0].clientY - touchStart.y;
  touchStart = null;
  if (Math.abs(dx) < 24 && Math.abs(dy) < 24) return;
  if (Math.abs(dy) >= Math.abs(dx)) {
    choose("altitude", dy < 0 ? "high" : "low");
  } else {
    choose("route", dx < 0 ? "left" : "right");
  }
}, { passive: true });
window.addEventListener("keydown", (event) => {
  if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
  const key = event.key.toLowerCase();
  if (key === "m") {
    if (elements.sound) elements.sound.click();
    return;
  }
  if (event.key === "Escape") {
    if (state.screen === "playing" || state.screen === "paused") togglePause();
    return;
  }
  if (key === "r" && (state.screen === "playing" || state.screen === "paused")) {
    if (state.phase) startPhase(state.phase.number);
    return;
  }
  if (state.screen !== "playing") return;
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) {
    event.preventDefault();
  }
  if (event.key === "1" || key === "l" || event.key === "ArrowDown" || key === "s") choose("altitude", "low");
  else if (event.key === "2" || key === "h" || event.key === "ArrowUp" || key === "w") choose("altitude", "high");
  else if (event.key === "ArrowLeft" || key === "a") choose("route", "left");
  else if (event.key === "ArrowRight" || key === "d") choose("route", "right");
  else if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    flyCheckpoint();
  }
});

loadProgress();
updatePhaseGrid();
updateHud();
resizeCanvas();
requestAnimationFrame(render);
