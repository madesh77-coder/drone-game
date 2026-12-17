(() => {
  const { levels } = window.DroneGameData;
  const { state, setStatus } = window.DroneGame;

  function getLevelSummary(levelNumber) {
    const level = levels[levelNumber - 1];
    if (!level) return null;
    let completedCount = 0;
    for (let p = level.firstPhase; p <= level.lastPhase; p += 1) {
      if (state.completed.includes(p)) completedCount += 1;
    }
    return {
      level,
      completedCount,
      totalPhases: 6,
      isComplete: completedCount === 6
    };
  }

  function checkLevelUnlock(completedPhaseNumber) {
    if (completedPhaseNumber % 6 === 0 && completedPhaseNumber < 30) {
      const nextLevel = levels[Math.floor(completedPhaseNumber / 6)];
      if (nextLevel) {
        setStatus(`Sector ${nextLevel.number - 1} cleared! Unlocked Level ${nextLevel.number}: ${nextLevel.title}.`);
      }
    }
  }

  function getDifficultyMultiplier(levelNumber) {
    return 1 + (Math.max(1, levelNumber) - 1) * 0.15;
  }

  window.DroneGame.progression = {
    getLevelSummary,
    checkLevelUnlock,
    getDifficultyMultiplier
  };
})();
