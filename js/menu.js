(() => {
  const { $ } = window.DroneGame;

  const modal = $("#menu-modal");
  const modalTitle = $("#menu-modal-title");
  const modalBody = $("#menu-modal-body");
  const closeBtn = $("#menu-modal-close");

  const navButtons = {
    play: $("#nav-play"),
    instructions: $("#nav-instructions"),
    settings: $("#nav-settings"),
    credits: $("#nav-credits")
  };

  function setActiveNav(key) {
    Object.entries(navButtons).forEach(([name, btn]) => {
      if (btn) btn.classList.toggle("active", name === key);
    });
  }

  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    setActiveNav("play");
  }

  function openModal(key, title, html) {
    if (!modal || !modalTitle || !modalBody) return;
    modalTitle.textContent = title;
    modalBody.innerHTML = html;
    modal.hidden = false;
    setActiveNav(key);
    if (closeBtn) closeBtn.focus();
  }

  if (navButtons.play) {
    navButtons.play.addEventListener("click", () => {
      closeModal();
      const picker = $("#phase-picker");
      if (picker) picker.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  if (navButtons.instructions) {
    navButtons.instructions.addEventListener("click", () => {
      openModal(
        "instructions",
        "Flight Instructions",
        `<p>Navigate your delivery drone through 5 Neo City sectors (30 phases total).</p>
         <ul class="menu-list">
           <li><strong>1. Read the Hazard:</strong> Check each checkpoint's obstacle hint before launching.</li>
           <li><strong>2. Set Altitude:</strong> Choose <strong>LOW</strong> or <strong>HIGH</strong> (<kbd>↑</kbd>/<kbd>↓</kbd> or <kbd>1</kbd>/<kbd>2</kbd>).</li>
           <li><strong>3. Set Route:</strong> Choose <strong>LEFT</strong> or <strong>RIGHT</strong> (<kbd>←</kbd>/<kbd>→</kbd>).</li>
           <li><strong>4. Launch:</strong> Press <strong>FLY CHECKPOINT</strong> (<kbd>Enter</kbd> or <kbd>Space</kbd>) to execute.</li>
         </ul>`
      );
    });
  }

  if (navButtons.settings) {
    navButtons.settings.addEventListener("click", () => {
      openModal(
        "settings",
        "System Settings",
        `<p>Configure your flight deck preferences. Audio and gameplay options are saved automatically.</p>
         <div id="settings-panel-slot"></div>`
      );
      window.dispatchEvent(new CustomEvent("drone:render-settings"));
    });
  }

  if (navButtons.credits) {
    navButtons.credits.addEventListener("click", () => {
      openModal(
        "credits",
        "Program Credits",
        `<p><strong>G0268 — Delivery Drone</strong></p>
         <p>An interactive Neo City flight-path training simulation built with HTML5 Canvas, CSS, and modular JavaScript.</p>
         <p class="menu-muted">Developed for precision navigation, hazard avoidance, and progressive mission mastery.</p>`
      );
    });
  }

  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (modal) {
    modal.addEventListener("click", (event) => {
      if (event.target === modal) closeModal();
    });
  }
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal && !modal.hidden) closeModal();
  });

  window.DroneGame.menu = { openModal, closeModal };
})();
