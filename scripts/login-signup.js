/**
 * Starts the logic of the login and sign-up pages.
 * @returns {void}
 */
function initLoginSignupPages() {
  bindLoginPageEvents();
  bindSignUpPageEvents();
}

/**
 * Connects the login form and the guest button to their handlers.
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
 * Connects the sign-up form to its submit handler.
 * @returns {void}
 */
function bindSignUpPageEvents() {
  const signUpForm = document.getElementById("signup-form");
  if (signUpForm) signUpForm.addEventListener("submit", handleSignUpSubmit);
}

/**
 * Pattern for an email with allowed characters before the single @ and a
 * domain ending of at least two letters.
 * @type {RegExp}
 */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[a-zA-Z]{2,}$/;

/**
 * Delay in milliseconds before the sign-up success message redirects to the login page.
 * @type {number}
 */
const SIGN_UP_REDIRECT_DELAY_MS = 2000;

/**
 * Message shown when the database cannot be reached.
 * @type {string}
 */
const NETWORK_ERROR_MESSAGE =
  "The server could not be reached. Please try again.";

/**
 * Reads the raw value of a named form control.
 * @param {HTMLFormElement} form - The form that contains the control.
 * @param {string} fieldName - The name attribute of the control.
 * @returns {string} The value, or an empty string when the control does not exist.
 */
function readInputValue(form, fieldName) {
  const control = form.elements.namedItem(fieldName);
  if (!(control instanceof HTMLInputElement)) return "";
  return control.value;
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
 * Removes whitespace at the start and end of a raw input value.
 * @param {string} rawValue - Value as typed by the user.
 * @returns {string}
 */
function trimInputValue(rawValue) {
  return rawValue.trim();
}

/**
 * Converts an email address to lowercase before it is compared or stored.
 * @param {string} emailAddress - Trimmed email address.
 * @returns {string}
 */
function toStorableEmail(emailAddress) {
  return emailAddress.toLowerCase();
}

/**
 * Reads the email field and returns it trimmed and lowercased.
 * @param {HTMLFormElement} form - The form that contains the email field.
 * @returns {string}
 */
function readEmailValue(form) {
  return toStorableEmail(trimInputValue(readInputValue(form, "email")));
}

/**
 * Checks whether the given email address matches the allowed format.
 * @param {string} emailAddress - Trimmed, lowercased email address.
 * @returns {boolean}
 */
function isValidEmailAddress(emailAddress) {
  return EMAIL_PATTERN.test(emailAddress);
}

/**
 * Writes an error message into the element with the given ID, an empty string clears it.
 * @param {string} fieldId - ID of the error element below the field.
 * @param {string} errorMessage - Message to display.
 * @returns {void}
 */
function renderFieldError(fieldId, errorMessage) {
  const errorElement = document.getElementById(fieldId);
  if (errorElement) errorElement.textContent = errorMessage;
}

/**
 * Renders the error message for a field and returns the validation result.
 * @param {string} fieldId - ID of the error element below the field.
 * @param {boolean} isValid - Result of the check for this field.
 * @param {string} errorMessage - Message shown when the check fails.
 * @returns {boolean}
 */
function applyFieldResult(fieldId, isValid, errorMessage) {
  renderFieldError(fieldId, isValid ? "" : errorMessage);
  return isValid;
}

/**
 * Validates the email field.
 * @param {string} emailAddress - Trimmed, lowercased email address.
 * @returns {boolean}
 */
function validateEmailField(emailAddress) {
  return applyFieldResult(
    "email-error",
    isValidEmailAddress(emailAddress),
    "Please enter a valid email address.",
  );
}

/**
 * Validates the name field.
 * @param {string} name - Trimmed name.
 * @returns {boolean}
 */
function validateNameField(name) {
  return applyFieldResult("name-error", name !== "", "Please enter your name.");
}

/**
 * Validates the password field. Only non-empty input is required for now.
 * @param {string} password - Password as typed.
 * @returns {boolean}
 */
function validatePasswordField(password) {
  return applyFieldResult(
    "password-error",
    password !== "",
    "Please enter a password.",
  );
}

/**
 * Validates that the confirmation matches the password.
 * @param {string} password - Password as typed.
 * @param {string} confirmPassword - Repeated password as typed.
 * @returns {boolean}
 */
function validateConfirmPasswordField(password, confirmPassword) {
  return applyFieldResult(
    "confirm-password-error",
    password === confirmPassword,
    "The passwords do not match.",
  );
}

/**
 * Validates that the privacy policy checkbox is checked.
 * @param {boolean} privacyAccepted - Checked state of the checkbox.
 * @returns {boolean}
 */
function validatePrivacyField(privacyAccepted) {
  return applyFieldResult(
    "privacy-error",
    privacyAccepted,
    "Please accept the privacy policy.",
  );
}

/**
 * Loads all registered users from the database into the global `users` array.
 * @async
 * @returns {Promise<void>}
 */
async function loadUsers() {
  users = await getDatabaseElementsWithFirebaseIdsAsArray("users");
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
 * Finds the registered user whose email and password both match.
 * @param {string} emailAddress - Lowercased email address.
 * @param {string} password - Password as typed.
 * @returns {User|undefined}
 */
function findUserByCredentials(emailAddress, password) {
  return users.find(
    (user) => user.email === emailAddress && user.password === password,
  );
}

/**
 * Stores the name of the logged-in user and opens the summary page.
 * @param {User} user - The matching user from the database.
 * @returns {void}
 */
function startUserSession(user) {
  localStorage.removeItem("isGuest");
  localStorage.setItem("userName", user.name);
  window.location.href = "html/summary.html";
}

/**
 * Starts a guest session without a user name and opens the summary page.
 * @returns {void}
 */
function startGuestSession() {
  localStorage.removeItem("userName");
  localStorage.setItem("isGuest", "true");
  window.location.href = "html/summary.html";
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
 * Validates the login form, locks the submit button while the request runs and reports network errors.
 * @async
 * @param {SubmitEvent} event - Submit event of the login form.
 * @returns {Promise<void>}
 */
async function handleLoginSubmit(event) {
  event.preventDefault();
  const form = getSubmittedForm(event);
  if (!form) return;
  const values = collectLoginValues(form);
  if (!validateEmailField(values.emailAddress)) return;
  setSubmitButtonDisabled(form, true);
  try {
    await checkLoginAttempt(values);
  } catch {
    renderFieldError("login-error", NETWORK_ERROR_MESSAGE);
  } finally {
    setSubmitButtonDisabled(form, false);
  }
}

/**
 * Reads all sign-up fields and normalizes the email address.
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
  setSubmitButtonDisabled(form, true);
  try {
    const isRegistered = await attemptSignUp(values);
    if (!isRegistered) setSubmitButtonDisabled(form, false);
  } catch {
    renderFieldError("signup-error", NETWORK_ERROR_MESSAGE);
    setSubmitButtonDisabled(form, false);
  }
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
    renderFieldError(
      "email-error",
      "This email address is already registered.",
    );
    return false;
  }
  await addDataToDatabase("users", users, buildUserEntry(values));
  return true;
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
