(() => {
  const { state } = window.DroneGame;

  function getMissionForPhase(phase) {
    if (!phase) return null;
    const isBoss = phase.number % 6 === 0;
    return {
      id: `mission-${phase.number}`,
      title: isBoss ? `Sector ${phase.level} Finale` : `Delivery Run ${String(phase.number).padStart(2, "0")}`,
      objective: isBoss
        ? `Clear all ${phase.checkpoints.length} hazards with at least 2 lives remaining`
        : `Deliver cargo through ${phase.checkpoints.length} checkpoints`,
      bonusObjective: `Complete under ${phase.checkpoints.length * 8}s for Speed Bonus`,
      completed: state.completed.includes(phase.number)
    };
  }

  function evaluateMission(phase, elapsed, livesRemaining) {
    if (!phase) return { passed: false, speedBonus: false, flawless: false };
    const speedBonus = elapsed <= phase.checkpoints.length * 8;
    const flawless = livesRemaining >= phase.lives;
    return { passed: true, speedBonus, flawless };
  }

  window.DroneGame.missions = {
    getMissionForPhase,
    evaluateMission
  };
})();
