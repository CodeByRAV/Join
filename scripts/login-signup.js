/**
 * Delay in milliseconds before the sign-up success message redirects to the login page.
 * @type {number}
 */
const SIGN_UP_REDIRECT_DELAY_MS = 2000;

/** @type {number} */
const START_HOLD_MS = 650;

/** @type {number} */
const START_REVEAL_MS = 1250;

/** @type {number} */
const START_CLEANUP_MS = 2050;

/**
 * Starts the logic of the login and sign-up pages.
 * @returns {void}
 */
function initLoginSignupPages() {
  runLoginStart();
  bindLoginPageEvents();
  bindSignUpPageEvents();
}

/**
 * Runs the entry splash animation for the login logo if DOM targets exist.
 * @returns {void}
 */
function runLoginStart() {
  if (document.body.dataset.page !== "login") return;
  const domReferences = getStartRefs();
  if (!domReferences) return;
  if (shouldSkipStart()) return cleanupStart(domReferences);
  applyStart(domReferences.logo);
  playStartAnimation(domReferences);
}

/**
 * Resolves the DOM elements needed for the start animation.
 * @returns {{body: HTMLElement, overlay: HTMLElement | null, logo: HTMLElement | SVGElement} | null}
 */
function getStartRefs() {
  const overlay = document.getElementById("start-overlay");
  const logo = document.querySelector(".login-logo");
  if (!(logo instanceof HTMLElement || logo instanceof SVGElement)) return null;
  return { body: document.body, overlay: overlay instanceof HTMLElement ? overlay : null, logo };
}

/**
 * Calculates the centered start transform relative to the logo's final box.
 * @param {HTMLElement | SVGElement} logo - Target SVG or image element.
 * @returns {string}
 */
function getStartTransform(logo) {
  const rect = logo.getBoundingClientRect();
  const scale = 2.2;
  const deltaX = window.innerWidth / 2 - (rect.width * scale) / 2 - rect.left;
  const deltaY = window.innerHeight / 2 - (rect.height * scale) / 2 - rect.top;
  return `translate3d(${deltaX}px, ${deltaY}px, 0) scale(${scale})`;
}

/**
 * Moves the logo to its centered starting transform without animating.
 * @param {HTMLElement | SVGElement} logo - Target logo element.
 * @returns {void}
 */
function applyStart(logo) {
  logo.style.transition = "none";
  logo.style.transform = getStartTransform(logo);
}

/**
 * Waits two animation frames so the start transform paints before playing.
 * @param {{body: HTMLElement, overlay: HTMLElement | null, logo: HTMLElement | SVGElement}} domReferences - DOM references.
 * @returns {void}
 */
function playStartAnimation(domReferences) {
  requestAnimationFrame(() => requestAnimationFrame(() => scheduleStartPhases(domReferences)));
}

/**
 * Runs the timed start phases: hold, reveal and cleanup.
 * @param {{body: HTMLElement, overlay: HTMLElement | null, logo: HTMLElement | SVGElement}} domReferences - DOM references.
 * @returns {void}
 */
function scheduleStartPhases(domReferences) {
  window.setTimeout(() => {
    domReferences.body.classList.add("start-play");
    domReferences.logo.style.transition = "";
    domReferences.logo.style.transform = "translate3d(0, 0, 0) scale(1)";
  }, START_HOLD_MS);
  window.setTimeout(() => domReferences.body.classList.add("start-done"), START_REVEAL_MS);
  window.setTimeout(() => cleanupStart(domReferences), START_CLEANUP_MS);
}

/**
 * Checks whether the user prefers reduced motion.
 * @returns {boolean}
 */
function shouldSkipStart() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Removes temporary start classes, inline styles, and the overlay element.
 * @param {{body: HTMLElement, overlay: HTMLElement | null, logo: HTMLElement | SVGElement} | null} domReferences - DOM references.
 * @returns {void}
 */
function cleanupStart(domReferences) {
  if (!domReferences) return;
  const { body, overlay, logo } = domReferences;
  body.classList.remove("start-active", "start-play", "start-done");
  logo.style.transform = "";
  logo.style.transition = "";
  if (overlay) overlay.remove();
}

/**
 * Connects the login form and the guest button to their handlers.
 * @returns {void}
 */
function bindLoginPageEvents() {
  const loginForm = document.getElementById("login-form");
  const guestLoginButton = document.getElementById("guest-login-btn");
  if (loginForm) loginForm.addEventListener("submit", handleLoginSubmit);
  if (guestLoginButton) guestLoginButton.addEventListener("click", startGuestSession);
}

/**
 * Connects the sign-up form to its submit handler.
 * @returns {void}
 */
function bindSignUpPageEvents() {
  const signUpForm = document.getElementById("signup-form");
  if (signUpForm) signUpForm.addEventListener("submit", handleSignUpSubmit);
}

/**
 * Validates the login form, locks the submit button while the request runs and reports network errors.
 * @async
 * @param {SubmitEvent} event - Submit event of the login form.
 * @returns {Promise<void>}
 */
async function handleLoginSubmit(event) {
  event.preventDefault();
  const form = getSubmittedForm(event);
  if (!form || !validateEmailField(collectLoginValues(form).emailAddress)) return;
  const values = collectLoginValues(form);
  setFormBusy(form, true);
  try {
    await checkLoginAttempt(values);
  } catch {
    renderFieldError("login-error", NETWORK_ERROR_MESSAGE);
  } finally {
    setFormBusy(form, false);
  }
}

/**
 * Returns the form that triggered the submit event, or null when it is not a form.
 * @param {SubmitEvent} event - Submit event of the login form.
 * @returns {HTMLFormElement|null}
 */
function getSubmittedForm(event) {
  const target = event.target;
  return target instanceof HTMLFormElement ? target : null;
}

/**
 * Reads and normalizes the email address and password from the login form.
 * @param {HTMLFormElement} form - The login form.
 * @returns {{emailAddress: string, password: string}}
 */
function collectLoginValues(form) {
  return {
    emailAddress: readEmailValue(form),
    password: readInputValue(form, "password"),
  };
}

/**
 * Checks the credentials against the database and starts a session on success.
 * @async
 * @param {{emailAddress: string, password: string}} values - Collected login values.
 * @returns {Promise<void>}
 */
async function checkLoginAttempt(values) {
  renderFieldError("login-error", "");
  const matchingUser = await findUserForLogin(values);
  if (matchingUser) {
    startUserSession(matchingUser);
    return;
  }
  renderFieldError("login-error", "Email or password is incorrect.");
}

/**
 * Loads the registered users and finds the one matching the login values.
 * @async
 * @param {{emailAddress: string, password: string}} values - Collected login values.
 * @returns {Promise<User|undefined>}
 */
async function findUserForLogin(values) {
  await loadUsers();
  return findUserByCredentials(values.emailAddress, values.password);
}

/**
 * Finds the registered user whose email and password both match.
 * @param {string} emailAddress - Lowercased email address.
 * @param {string} password - Password as typed.
 * @returns {User|undefined}
 */
function findUserByCredentials(emailAddress, password) {
  return users.find((user) => user.email === emailAddress && user.password === password);
}

/**
 * Stores the id of the logged-in user and opens the summary page.
 * @param {User} user - The matching user from the database.
 * @returns {void}
 */
function startUserSession(user) {
  localStorage.removeItem("isGuest");
  localStorage.setItem("userId", user.id);
  localStorage.setItem("showGreeting", "true");
  window.location.href = "html/summary.html";
}

/**
 * Starts a guest session without a user and opens the summary page.
 * @returns {void}
 */
function startGuestSession() {
  localStorage.removeItem("userId");
  localStorage.setItem("isGuest", "true");
  localStorage.setItem("showGreeting", "true");
  window.location.href = "html/summary.html";
}

/**
 * Validates the sign-up form, locks the submit button while the request runs and reports network errors.
 * @async
 * @param {SubmitEvent} event - Submit event of the sign-up form.
 * @returns {Promise<void>}
 */
async function handleSignUpSubmit(event) {
  event.preventDefault();
  const form = getSubmittedForm(event);
  if (!form) return;
  const values = collectSignUpValues(form);
  if (!validateSignUpValues(values)) return;
  setFormBusy(form, true);
  try {
    const isRegistered = await attemptSignUp(values);
    if (!isRegistered) setFormBusy(form, false);
  } catch {
    handleSignUpNetworkError(form);
  }
}

/**
 * Shows the network error on the sign-up form and unlocks it again.
 * @param {HTMLFormElement} form - The sign-up form.
 * @returns {void}
 */
function handleSignUpNetworkError(form) {
  renderFieldError("signup-error", NETWORK_ERROR_MESSAGE);
  setFormBusy(form, false);
}

/**
 * Reads all sign-up fields and normalizes the name.
 * @param {HTMLFormElement} form - The sign-up form.
 * @returns {{name: string, emailAddress: string, password: string, confirmPassword: string, privacyAccepted: boolean}}
 */
function collectSignUpValues(form) {
  return {
    name: readInputValue(form, "name").trim(),
    emailAddress: readEmailValue(form),
    password: readInputValue(form, "password"),
    confirmPassword: readInputValue(form, "confirmPassword"),
    privacyAccepted: readCheckboxState(form, "privacyAccepted"),
  };
}

/**
 * Runs all sign-up validations, so every field shows its message.
 * @param {{name: string, emailAddress: string, password: string, confirmPassword: string, privacyAccepted: boolean}} values - Collected sign-up values.
 * @returns {boolean}
 */
function validateSignUpValues(values) {
  const validationResults = [
    validateNameField(values.name),
    validateEmailField(values.emailAddress),
    validatePasswordField(values.password),
    validateConfirmPasswordField(values.password, values.confirmPassword),
    validatePrivacyField(values.privacyAccepted),
  ];
  return validationResults.every(Boolean);
}

/**
 * Registers the user and shows the success message when the email is free.
 * @async
 * @param {{name: string, emailAddress: string, password: string}} values - Validated sign-up values.
 * @returns {Promise<boolean>} True when the user was registered.
 */
async function attemptSignUp(values) {
  renderFieldError("signup-error", "");
  const isRegistered = await registerNewUser(values);
  if (isRegistered) showSignUpSuccess();
  return isRegistered;
}

/**
 * Stores a new user unless the email address is already registered.
 * @async
 * @param {{name: string, emailAddress: string, password: string}} values - Validated sign-up values.
 * @returns {Promise<boolean>} True when the user was stored.
 */
async function registerNewUser(values) {
  await loadUsers();
  if (findUserByEmail(values.emailAddress)) {
    setErrorMessage("email-wrapper", "This email address is already registered.");
    return false;
  }
  await addDataToDatabase("users", users, buildUserEntry(values));
  return true;
}

/**
 * Finds the registered user with the given email address.
 * @param {string} emailAddress - Lowercased email address.
 * @returns {User|undefined}
 */
function findUserByEmail(emailAddress) {
  return users.find((user) => user.email === emailAddress);
}

/**
 * Builds the database entry for a new user from the sign-up values.
 * @param {{name: string, emailAddress: string, password: string}} values - Validated sign-up values.
 * @returns {{name: string, email: string, password: string}}
 */
function buildUserEntry(values) {
  return {
    name: values.name,
    email: values.emailAddress,
    password: values.password,
  };
}

/**
 * Shows the success message and redirects to the login page after a short delay.
 * @returns {void}
 */
function showSignUpSuccess() {
  const successElement = document.getElementById("signup-success");
  if (successElement) successElement.hidden = false;
  setTimeout(() => {
    window.location.href = "/index.html";
  }, SIGN_UP_REDIRECT_DELAY_MS);
}

/**
 * Validates the name field.
 * @param {string} name - Trimmed name.
 * @returns {boolean}
 */
function validateNameField(name) {
  return applyFieldResult("name-wrapper", name !== "", "Please enter your name.");
}

/**
 * Validates the password field. Only non-empty input is required for now.
 * @param {string} password - Password as typed.
 * @returns {boolean}
 */
function validatePasswordField(password) {
  return applyFieldResult("password-wrapper", password !== "", "Please enter a password.");
}

/**
 * Validates that the confirmation matches the password.
 * @param {string} password - Password as typed.
 * @param {string} confirmPassword - Repeated password as typed.
 * @returns {boolean}
 */
function validateConfirmPasswordField(password, confirmPassword) {
  return applyFieldResult("confirm-password-wrapper", password === confirmPassword, "The passwords do not match.");
}

/**
 * Validates that the privacy policy checkbox is checked.
 * @param {boolean} privacyAccepted - Checked state of the checkbox.
 * @returns {boolean}
 */
function validatePrivacyField(privacyAccepted) {
  return applyFieldResult("privacy-wrapper", privacyAccepted, "Please accept the privacy policy.");
}

/**
 * Reads the checked state of a named checkbox.
 * @param {HTMLFormElement} form - The form that contains the checkbox.
 * @param {string} fieldName - The name attribute of the checkbox.
 * @returns {boolean} True when the checkbox exists and is checked.
 */
function readCheckboxState(form, fieldName) {
  const control = form.elements.namedItem(fieldName);
  return control instanceof HTMLInputElement && control.checked;
}

/**
 * Enables or disables the submit button of a form.
 * @param {HTMLFormElement} form - The form that contains the submit button.
 * @param {boolean} isDisabled - True while a request is running.
 * @returns {void}
 */
function setSubmitButtonDisabled(form, isDisabled) {
  const submitButton = form.querySelector('button[type="submit"]');
  if (submitButton instanceof HTMLButtonElement) {
    submitButton.disabled = isDisabled;
  }
}

/**
 * Puts a form into or out of the busy state: disables its submit button and sets aria-busy.
 * @param {HTMLFormElement} form - The form that is sent.
 * @param {boolean} isBusy - True while a request is running.
 * @returns {void}
 */
function setFormBusy(form, isBusy) {
  setSubmitButtonDisabled(form, isBusy);
  if (isBusy) {
    form.setAttribute("aria-busy", "true");
  } else {
    form.removeAttribute("aria-busy");
  }
}
