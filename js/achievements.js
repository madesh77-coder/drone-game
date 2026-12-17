(() => {
  const { state, saveProgress } = window.DroneGame;

  const ACHIEVEMENTS = [
    { id: "first_flight", title: "First Delivery", desc: "Complete your first flight phase." },
    { id: "streak_5", title: "Precision Pilot", desc: "Clear 5 checkpoints in a row without collision." },
    { id: "collector_10", title: "Cell Hunter", desc: "Collect 10 energy data-cells." },
    { id: "sector_1_clear", title: "Neo City Graduate", desc: "Complete all 6 phases of Level 1." },
    { id: "campaign_complete", title: "Master Courier", desc: "Complete all 30 phases." }
  ];

  function showToast(achievement) {
    const toast = document.createElement("div");
    toast.className = "achievement-toast";
    toast.setAttribute("role", "status");
    toast.innerHTML = `<strong>🏆 ${achievement.title}</strong><span>${achievement.desc}</span>`;
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add("visible"), 20);
    setTimeout(() => {
      toast.classList.remove("visible");
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  }

  function unlock(id) {
    if (!Array.isArray(state.achievements)) state.achievements = [];
    if (state.achievements.includes(id)) return;
    const item = ACHIEVEMENTS.find((a) => a.id === id);
    if (!item) return;
    state.achievements.push(id);
    saveProgress();
    showToast(item);
  }

  function checkAchievements() {
    if (state.completed.length >= 1) unlock("first_flight");
    if (state.streak >= 5) unlock("streak_5");
    if (state.collectiblesCollected >= 10) unlock("collector_10");
    if (state.completed.includes(6)) unlock("sector_1_clear");
    if (state.completed.length >= 30) unlock("campaign_complete");
  }

  window.DroneGame.achievements = {
    ACHIEVEMENTS,
    unlock,
    checkAchievements
  };
})();
