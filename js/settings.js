(() => {
  const { $, state } = window.DroneGame;
  const SETTINGS_KEY = "g0268-drone-settings";

  const settings = {
    soundEnabled: false,
    sfxVolume: 0.25,
    musicVolume: 0.12,
    reducedMotion: false
  };

  function loadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}");
      Object.assign(settings, {
        soundEnabled: Boolean(saved.soundEnabled),
        sfxVolume: typeof saved.sfxVolume === "number" ? saved.sfxVolume : 0.25,
        musicVolume: typeof saved.musicVolume === "number" ? saved.musicVolume : 0.12,
        reducedMotion: Boolean(saved.reducedMotion)
      });
    } catch {
      // Ignore storage errors
    }
    applySettings();
  }

  function saveSettings() {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage errors
    }
  }

  function applySettings() {
    state.soundEnabled = settings.soundEnabled;
    if (window.DroneGame.sfx) {
      window.DroneGame.sfx.setSfxVolume(settings.sfxVolume);
      window.DroneGame.sfx.setMusicVolume(settings.musicVolume);
      if (settings.soundEnabled) window.DroneGame.sfx.startMusic();
      else window.DroneGame.sfx.stopMusic();
    }
    document.body.classList.toggle("reduced-motion", settings.reducedMotion);
  }

  function renderSettingsPanel() {
    const slot = $("#settings-panel-slot");
    if (!slot) return;
    slot.innerHTML = `
      <div class="settings-grid">
        <label class="setting-row">
          <span>Sound & Music</span>
          <input type="checkbox" id="set-sound" ${settings.soundEnabled ? "checked" : ""}>
        </label>
        <label class="setting-row">
          <span>SFX Volume</span>
          <input type="range" id="set-sfx" min="0" max="1" step="0.05" value="${settings.sfxVolume}">
        </label>
        <label class="setting-row">
          <span>Music Volume</span>
          <input type="range" id="set-music" min="0" max="1" step="0.05" value="${settings.musicVolume}">
        </label>
        <label class="setting-row">
          <span>Reduced Motion</span>
          <input type="checkbox" id="set-motion" ${settings.reducedMotion ? "checked" : ""}>
        </label>
      </div>
    `;
    $("#set-sound")?.addEventListener("change", (e) => {
      settings.soundEnabled = e.target.checked;
      applySettings();
      saveSettings();
    });
    $("#set-sfx")?.addEventListener("input", (e) => {
      settings.sfxVolume = Number(e.target.value);
      applySettings();
      saveSettings();
    });
    $("#set-music")?.addEventListener("input", (e) => {
      settings.musicVolume = Number(e.target.value);
      applySettings();
      saveSettings();
    });
    $("#set-motion")?.addEventListener("change", (e) => {
      settings.reducedMotion = e.target.checked;
      applySettings();
      saveSettings();
    });
  }

  window.addEventListener("drone:render-settings", renderSettingsPanel);
  loadSettings();

  window.DroneGame.settings = { settings, loadSettings, saveSettings, applySettings };
})();
