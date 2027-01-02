/**
 * Pattern for an email with allowed characters before the single @ and a
 * domain ending of at least two letters.
 * @type {RegExp}
 */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[a-zA-Z]{2,}$/;

/**
 * Pattern for a phone number. Starts with + followed by 1-9, or with 0, then 6 to 14 digits.
 * @type {RegExp}
 */
const PHONENUMBER_PATTERN = /^(\+[1-9]|0)\d{6,14}$/;

/**
 * Message shown when the database cannot be reached.
 * @type {string}
 */
const NETWORK_ERROR_MESSAGE = "The server could not be reached. Please try again.";

/**
 * Initializes shared layout components, user data and header events.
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
 * Marks the navigation link whose href matches the current page as active.
 * @returns {void}
 */
function setActiveNavLink() {
  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  const navLinks = document.querySelectorAll(".nav-item, .dropdown-item");
  navLinks.forEach((link) => {
    if (link instanceof HTMLAnchorElement) toggleActiveClass(link, currentPage);
  });
}

/**
 * Adds the active class when a link href matches the current page.
 * @param {HTMLAnchorElement} link - Navigation link element.
 * @param {string} currentPage - Current page filename.
 * @returns {void}
 */
function toggleActiveClass(link, currentPage) {
  if (link.getAttribute("href") === currentPage) {
    link.classList.add("active");
  }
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
 * Returns the initials of a full name: first letter of the first and the last name part.
 * A single name returns one letter.
 * @param {string} fullName - Name such as "Anton Mayer".
 * @returns {string}
 */
function getInitials(fullName) {
  const nameParts = fullName.trim().split(/\s+/);
  const firstInitial = nameParts[0].charAt(0).toUpperCase();
  if (nameParts.length === 1) return firstInitial;
  const lastInitial = nameParts[nameParts.length - 1].charAt(0).toUpperCase();
  return firstInitial + lastInitial;
}

/**
 * Registers click listeners for the user dropdown and logout action.
 * @returns {void}
 */
function initHeaderEvents() {
  const userButton = document.getElementById("user-btn");
  const logoutButton = document.getElementById("logout-btn");
  if (userButton) userButton.addEventListener("click", toggleUserMenu);
  if (logoutButton) logoutButton.addEventListener("click", handleLogout);
  document.addEventListener("click", closeMenuOnOutsideClick);
}

/**
 * Clears the session from localStorage and redirects to the login page.
 * @returns {void}
 */
function handleLogout() {
  localStorage.removeItem("userId");
  localStorage.removeItem("isGuest");
  currentUser = undefined;
  window.location.href = "../index.html";
}

/**
 * Returns the first character of a text in uppercase.
 * @param {string} text
 * @returns {string}
 */
function getFirstCharacterAsUpperCase(text) {
  return text.toUpperCase().slice(0, 1);
}

/**
 * Finds an element by its id in an array. Returns the element or undefined if nothing is found.
 * @template {{id: string}} T
 * @param {T[]} array - Array to search through.
 * @param {string} id - Id of the element to find.
 * @returns {T|undefined}
 */
function getElementWithId(array, id) {
  for (const element of array) {
    if (element.id === id) {
      return element;
    }
  }
}

/**
 * Adds the logged-in user to the contacts, if someone is logged in.
 * @returns {void}
 */
function addLoggedInUserToContacts() {
  if (currentUser) {
    const loggedInUser = getElementWithId(users, currentUser.id);
    if (loggedInUser) {
      contacts.push({ ...loggedInUser, avatarColor: "teal" });
    }
  }
}

/**
 * Returns the word with the capitalized first letter.
 * @param {string} word
 * @returns {string}
 */
function capitalizeWord(word) {
  const firstLetter = word.slice(0, 1).toUpperCase();
  return firstLetter + word.slice(1);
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
