/**
 * Starts the logic of the login and sign-up pages.
 * @returns {void}
 */
function initLoginSignupPages() {
  bindLoginPageEvents();
}

/**
 * Stores the guest flag and opens the summary page.
 * @returns {void}
 */
function startGuestSession() {
  localStorage.setItem("isGuest", "true");
  window.location.href = "html/summary.html";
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

/**
 * Pattern for an email with allowed characters before the single @ and a
 * domain ending of at least two letters.
 * @type {RegExp}
 */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[a-zA-Z]{2,}$/;

/**
 * Checks whether the given email address matches the allowed format.
 * @param {string} emailAddress - Trimmed email address.
 * @returns {boolean}
 */
function isValidEmailAddress(emailAddress) {
  return EMAIL_PATTERN.test(emailAddress);
}

/**
 * Removes whitespace at the start and end of a raw input value.
 * @param {string} rawValue - Value as typed by the user.
 * @returns {string}
 */
function normalizeEmailInput(rawValue) {
  return rawValue.trim();
}

/**
 * Converts an email address to lowercase before it is stored.
 * @param {string} emailAddress - Trimmed email address.
 * @returns {string}
 */
function toStorableEmail(emailAddress) {
  return emailAddress.toLowerCase();
}

/**
 * Shows or clears the error message below the email field.
 * @param {string} errorMessage - Message to display, empty string clears it.
 * @returns {void}
 */
function renderEmailError(errorMessage) {
  const errorElement = document.getElementById("email-error");
  if (errorElement) errorElement.textContent = errorMessage;
}

/**
 * Validates the email field on submit and blocks the login when it is invalid.
 * @param {SubmitEvent} event - Submit event of the login form.
 * @returns {void}
 */
function handleLoginSubmit(event) {
  event.preventDefault();
  const emailInput = event.target.elements.email;
  const emailAddress = normalizeEmailInput(emailInput.value);
  if (!isValidEmailAddress(emailAddress)) {
    renderEmailError("Please enter a valid email address.");
    return;
  }
  renderEmailError("");
  localStorage.removeItem("isGuest");
  window.location.href = "/summary.html";
}
