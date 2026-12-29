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
  localStorage.removeItem("userInitials");
  localStorage.removeItem("isGuest");
  window.location.href = "index.html";
}

/**
 *
 * Returns initials of a full name. Use first letter of first name and last name.
 * Single names return one letter.
 * @param {string} name
 * @returns {string}
 * */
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

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.innerHTML = message;
  toast.classList.add("show");
  setTimeout(stopToast, 3000);
}

function stopToast() {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.classList.remove("show");
}
