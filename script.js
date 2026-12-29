/**
 * Initializes shared layout components, user initials, and header events.
 * @returns {Promise<void>}
 */
async function init() {
  await includeHTML();
  setActiveNavLink();
  renderUserInitials();
  initHeaderEvents();
  await loadBoardDataFromDatabase();
}

/**
 * Renders stored user initials inside the header user button.
 * @returns {void}
 */
function renderUserInitials() {
  const userBtn = document.getElementById("user-btn");
  const initials = localStorage.getItem("userInitials");
  if (userBtn && initials) {
    userBtn.textContent = initials;
  }
}

/**
 * Registers click listeners for the user dropdown and logout action.
 * @returns {void}
 */
function initHeaderEvents() {
  const userBtn = document.getElementById("user-btn");
  const logoutBtn = document.getElementById("logout-btn");
  if (userBtn) userBtn.addEventListener("click", toggleUserMenu);
  if (logoutBtn) logoutBtn.addEventListener("click", handleLogout);
  document.addEventListener("click", closeMenuOnOutsideClick);
}

/**
 * Clears session state from localStorage and redirects to the login page.
 * @returns {void}
 */
function handleLogout() {
  localStorage.removeItem("userInitials");
  localStorage.removeItem("isGuest");
  window.location.href = "index.html";
}
