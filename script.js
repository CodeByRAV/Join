/**
 * Pattern for an email with allowed characters before the single @ and a
 * domain ending of at least two letters.
 * @type {RegExp}
 * */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[a-zA-Z]{2,}$/;

/**
 * Pattern for a phonenumber. Allowed startcharater is + with follwing 1-9 or 0. length.
 * @type {RegExp}
 */
const PHONENUMBER_PATTERN = /^(\+[1-9]|0)\d{6,14}$/;

/**
 * Message shown when the database cannot be reached.
 * @type {string}
 */
const NETWORK_ERROR_MESSAGE = "The server could not be reached. Please try again.";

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
  addLoggedInUserToContacts();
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
 * Returns initials of a full name. Use first letter of first name and last name.
 * Single names return one letter.
 *
 * @param {string} name
 * @returns {string}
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
  if (menu && wrapper && event.target instanceof Node && !wrapper.contains(event.target)) {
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
 * Returns the first character of a text in uppercase.
 *
 * @param {string} text
 * @returns {string}
 */
function getFirstCharacterAsUpperCase(text) {
  return text.toUpperCase().slice(0, 1);
}

/**
 * Finds an element by its id in an array. Returns the element or undefined if nothing is found.
 * @template {{id: string}} T
 * @param {T[]} array - array to search through.
 * @param {string} id - Id of element to find.
 * @returns {T|undefined} Found element or undefined.
 */
function getElementWithId(array, id) {
  for (const element of array) {
    if (element.id === id) {
      return element;
    }
  }
}

/**
 * Adds logged in user to contacts, if someone is logged in.
 *
 * @returns {void}
 */
function addLoggedInUserToContacts() {
  if (currentUser) {
    let loggedInUser = getElementWithId(users, currentUser.id);
    if (loggedInUser) {
      contacts.push({ ...loggedInUser, avatarColor: "teal" });
    }
  }
}

/**
 * Opens HTML dialog with given id.
 *
 * @param {string} elementId - Id of HTML element.
 * @returns {void}
 */
function openDialog(elementId) {
  let dialogRef = document.getElementById(elementId);
  if (!(dialogRef instanceof HTMLDialogElement)) return;
  dialogRef.showModal();
}

/**
 * Closes HTML dialog with given id. Remove class for clsoing animation.
 *
 * @param {string} elementId - Id of HTML element
 * @returns {void}
 */
function closeDialog(elementId) {
  let dialogRef = document.getElementById(elementId);
  if (!(dialogRef instanceof HTMLDialogElement)) return;
  dialogRef.close();
  dialogRef.classList.remove("close");
}

/**
 *
 * Checks whether the given email address matches the allowed format.
 * @param {string} emailAddress - Trimmed, lowercased email address.
 * @returns {boolean}
 * */
function isValidEmailAddress(emailAddress) {
  return EMAIL_PATTERN.test(emailAddress);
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
 * Reads the email field and returns it trimmed and lowercased.
 * @param {HTMLFormElement} form - The form that contains the email field.
 * @returns {string}
 */
function readEmailValue(form) {
  return readInputValue(form, "email").trim().toLowerCase();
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
  return applyFieldResult("email-wrapper", isValidEmailAddress(emailAddress), "Please enter a valid email address.");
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
 * Sets an error message below an invalid input.
 *
 * @param {string} wrapperId
 * @param {string} errormessage
 */
function setErrorMessage(wrapperId, errormessage) {
  let wrapperRef = document.getElementById(wrapperId);
  const input = wrapperRef?.querySelector("input");
  if (!wrapperRef || !input) return;
  wrapperRef.classList.add("invalid-input");
  wrapperRef.setAttribute("data-error", errormessage);
  input.setAttribute("aria-invalid", "true");
  input.setAttribute("aria-description", errormessage);
}

/**
 * Removes an error message below an valid input.
 *
 * @param {string} wrapperId
 */
function removeErrorMessage(wrapperId) {
  let wrapperRef = document.getElementById(wrapperId);
  const input = wrapperRef?.querySelector("input");
  if (!wrapperRef || !input) return;
  wrapperRef.classList.remove("invalid-input");
  wrapperRef.removeAttribute("data-error");
  input.removeAttribute("aria-invalid");
  input.removeAttribute("aria-description");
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

/**
 * Finds an element by its id in an array. Returns the element or undefined if nothing is found.
 *
 * @template {{id: string}} T
 * @param {T[]} array - array to search through.
 * @param {string} id - Id of element to find.
 * @returns {T|undefined} Found element or undefined.
 */
function getElementWithId(array, id) {
  for (const element of array) {
    if (element.id === id) {
      return element;
    }
  }
}

/**
 * Adds logged in user to contacts, if someone is logged in.
 *
 * @returns {void}
 */
function addLoggedInUserToContacts() {
  if (currentUser) {
    let loggedInUser = getElementWithId(users, currentUser.id);
    if (loggedInUser) {
      contacts.push({ ...loggedInUser, avatarColor: "teal" });
    }
  }
}

/**
 * Returns the word with the capitalized first letter.
 *
 * @param {string} word
 * @returns
 */
function capitalizeWord(word) {
  let firstLetter = word.slice(0, 1).toUpperCase();
  word = firstLetter + word.slice(1);
  return word;
}

/**
 * Opens HTML dialog with given id.
 *
 * @param {string} elementId - Id of HTML element.
 * @returns {void}
 */
function openDialog(elementId) {
  let dialogRef = document.getElementById(elementId);
  if (!(dialogRef instanceof HTMLDialogElement)) return;
  dialogRef.showModal();
}

/**
 * Closes HTML dialog with given id. Remove class for clsoing animation.
 *
 * @param {string} elementId - Id of HTML element
 * @returns {void}
 */
function closeDialog(elementId) {
  let dialogRef = document.getElementById(elementId);
  if (!(dialogRef instanceof HTMLDialogElement)) return;
  dialogRef.close();
  dialogRef.classList.remove("close");
}

/**
 * Closes the dialog, when clicking on the backdrop.
 *
 * @param {MouseEvent} event
 * @param {string} dialogId
 * @returns {void}
 */
function closeDialogOnOutsideClick(event, dialogId) {
  const dialogRef = document.getElementById(dialogId);
  if (event.target === dialogRef) {
    closeAnimatedDialog(dialogId);
  }
}

/**
 * Animates the closing progress of an HTML dialog.
 *
 * @param {string} dialogId
 * @returns {void}
 */
function closeAnimatedDialog(dialogId) {
  const dialogRef = document.getElementById(dialogId);
  // resetInputFormErrorMessages();
  if (dialogRef instanceof HTMLDialogElement && dialogRef.open) {
    dialogRef.classList.add("close");
    dialogRef.addEventListener("animationend", () => closeDialog(dialogId), { once: true });
  }
}

/**
 * Closes the dialog animated on cancel event.
 *
 * @param {Event} event
 * @param {string} dialogId
 * @returns {void}
 */
function closeDialogAnimatedOnCancel(event, dialogId) {
  event.preventDefault();
  closeAnimatedDialog(dialogId);
}

/**
 * Shows a toast message for a short time and hides it again automatically.
 * @param {string} message - Text shown in the toast element.
 * @returns {void}
 */
function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.innerHTML = message;
  toast.classList.add("show");
  setTimeout(stopToast, 3000);
}

/**
 * Hides the toast element by removing its visible class.
 * @returns {void}
 */
function stopToast() {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.classList.remove("show");
}
