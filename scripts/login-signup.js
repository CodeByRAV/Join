/**
 * Starts the logic of the login and sign-up pages.
 * @returns {void}
 */
function initAuthentication() {
  bindLoginPageEvents();
}

/**
 * Stores the guest flag and opens the summary page.
 * @returns {void}
 */
function startGuestSession() {
  localStorage.setItem("isGuest", "true");
  window.location.href = "summary.html";
}

/**
 * Prevents the default form submission and handles the login attempt.
 * @param {SubmitEvent} event - Submit event of the login form.
 * @returns {void}
 */
function handleLoginSubmit(event) {
  event.preventDefault();
  localStorage.removeItem("isGuest");
  window.location.href = "summary.html";
}

/**
 * Connects the login page controls to their handlers.
 * @returns {void}
 */
function bindLoginPageEvents() {
  const loginForm = document.getElementById("login-form");
  const guestLoginButton = document.getElementById("guest-login-btn");
  if (loginForm) loginForm.addEventListener("submit", handleLoginSubmit);
  if (guestLoginButton)
    guestLoginButton.addEventListener("click", startGuestSession);
}
