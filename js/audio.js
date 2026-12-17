(() => {
  const { state } = window.DroneGame;

  let sfxVolume = 0.25;
  let musicVolume = 0.12;
  let musicInterval = null;
  const chordNotes = [220, 261.63, 329.63, 392.0];
  let chordStep = 0;

  function ensureContext() {
    if (!state.audio) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) state.audio = new AudioCtx();
    }
    if (state.audio && state.audio.state === "suspended") {
      state.audio.resume().catch(() => {});
    }
    return state.audio;
  }

  function playSfx(freq, duration = 0.1, type = "sine", gainScale = 1) {
    if (!state.soundEnabled) return;
    const ctx = ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(sfxVolume * gainScale, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  function playClick() { playSfx(520, 0.05, "triangle", 0.6); }
  function playSuccess() {
    playSfx(587.33, 0.09, "sine", 0.9);
    setTimeout(() => playSfx(880, 0.14, "sine", 0.9), 70);
  }
  function playCollision() { playSfx(140, 0.22, "sawtooth", 0.8); }
  function setSfxVolume(val) { sfxVolume = Math.max(0, Math.min(1, Number(val) || 0)); }
  function getSfxVolume() { return sfxVolume; }
  function setMusicVolume(val) { musicVolume = Math.max(0, Math.min(1, Number(val) || 0)); }
  function getMusicVolume() { return musicVolume; }

  function startMusic() {
    if (musicInterval || !state.soundEnabled) return;
    musicInterval = setInterval(() => {
      if (!state.soundEnabled) return;
      const ctx = ensureContext();
      if (!ctx) return;
      const freq = chordNotes[chordStep % chordNotes.length];
      chordStep += 1;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(musicVolume * 0.5, now + 0.4);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.8);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.9);
    }, 2000);
  }

  function stopMusic() {
    if (musicInterval) {
      clearInterval(musicInterval);
      musicInterval = null;
    }
  }

  window.DroneGame.sfx = {
    ensureContext,
    playSfx,
    playClick,
    playSuccess,
    playCollision,
    setSfxVolume,
    getSfxVolume,
    setMusicVolume,
    getMusicVolume,
    startMusic,
    stopMusic
  };
})();
