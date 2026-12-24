/**
 * Pattern for an email with allowed characters before the single @ and a
 * domain ending of at least two letters.
 * @type {RegExp}
 */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[a-zA-Z]{2,}$/;

/**
 * Initializes shared layout components, user initials, and header events.
 * @returns {Promise<void>}
 */
async function init() {
  await includeHTML();
  setActiveNavLink();
  initHeaderEvents();
  await loadCurrentUser();
  renderUserInitials();
  await loadBoardDataFromDatabase();
}

/**
 * Restores the logged-in user from the stored id and sets the global `currentUser`.
 * @async
 * @returns {Promise<void>}
 */
async function loadCurrentUser() {
  currentUser = undefined;
  const storedUserId = localStorage.getItem("userId");
  if (!storedUserId) return;
  try {
    await loadUsers();
  } catch {
    return;
  }
  currentUser = users.find((user) => user.id === storedUserId);
}

/**
 * Renders the initials of the logged-in user inside the header user button.
 * @returns {void}
 */
function renderUserInitials() {
  const userButton = document.getElementById("user-btn");
  if (!userButton || !currentUser) return;
  userButton.textContent = getInitials(currentUser.name);
}

/**
 *
 *Returns initials of a full name. Use first letter of first name and last name.
 *Single names return one letter.
 *@param {string} name
 *@returns {string}
 */
function getInitials(name) {
  let splittedName = name.split(" ");
  let initials = "";
  initials += splittedName[0].toUpperCase().slice(0, 1);
  if (splittedName.length > 1) {
    initials += splittedName[splittedName.length - 1].toUpperCase().slice(0, 1);
  }
  return initials;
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
 * Toggles visibility of the user dropdown menu.
 * @param {MouseEvent} event - Click event from the user button.
 * @returns {void}
 */
function toggleUserMenu(event) {
  event.stopPropagation();
  const menu = document.getElementById("user-dropdown");
  if (menu) {
    menu.classList.toggle("display-none");
  }
}

/**
 * Closes the user dropdown menu when clicking outside its wrapper.
 * @param {MouseEvent} event - Document click event.
 * @returns {void}
 */
function closeMenuOnOutsideClick(event) {
  const menu = document.getElementById("user-dropdown");
  const wrapper = document.querySelector(".user-menu-wrapper");
  if (
    menu &&
    wrapper &&
    event.target instanceof Node &&
    !wrapper.contains(event.target)
  ) {
    menu.classList.add("display-none");
  }
}

/**
 * Clears session state from localStorage and redirects to the login page.
 * @returns {void}
 */
function handleLogout() {
  localStorage.removeItem("userId");
  localStorage.removeItem("isGuest");
  currentUser = undefined;
  window.location.href = "/index.html";
}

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
 * Validates the email field.
 * @param {string} emailAddress - Trimmed, lowercased email address.
 * @returns {boolean}
 */
function validateEmailField(emailAddress) {
  return applyFieldResult(
    "email-wrapper",
    isValidEmailAddress(emailAddress),
    "Please enter a valid email address.",
  );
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
 * Marks an input wrapper as invalid and shows the error message below it.
 * @param {string} wrapperId - ID of the input wrapper.
 * @param {string} errorMessage - Message shown below the input.
 * @returns {void}
 */
function setErrorMessage(wrapperId, errorMessage) {
  const wrapperElement = document.getElementById(wrapperId);
  if (!wrapperElement) return;
  wrapperElement.classList.add("invalid-input");
  wrapperElement.setAttribute("data-error", errorMessage);
  const inputElement = wrapperElement.querySelector("input");
  if (inputElement) inputElement.setAttribute("aria-invalid", "true");
}

/**
 * Removes the invalid state and the error message of an input wrapper.
 * @param {string} wrapperId - ID of the input wrapper.
 * @returns {void}
 */
function removeErrorMessage(wrapperId) {
  const wrapperElement = document.getElementById(wrapperId);
  if (!wrapperElement) return;
  wrapperElement.classList.remove("invalid-input");
  wrapperElement.removeAttribute("data-error");
  const inputElement = wrapperElement.querySelector("input");
  if (inputElement) inputElement.removeAttribute("aria-invalid");
}

/**
 * Shows or clears the error of an input wrapper and returns the validation result.
 * @param {string} wrapperId - ID of the input wrapper.
 * @param {boolean} isValid - Result of the check for this field.
 * @param {string} errorMessage - Message shown when the check fails.
 * @returns {boolean}
 */
function applyFieldResult(wrapperId, isValid, errorMessage) {
  if (isValid) {
    removeErrorMessage(wrapperId);
  } else {
    setErrorMessage(wrapperId, errorMessage);
  }
  return isValid;
}
