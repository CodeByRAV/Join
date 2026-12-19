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
  localStorage.removeItem("userInitials");
  localStorage.removeItem("isGuest");
  window.location.href = "index.html";
}

function getFirstCharacter(string) {
  return string.toUpperCase().slice(0, 1);
}

function getInitials(name) {
  let splittedName = name.split(" ");
  let initials = "";
  initials += splittedName[0].toUpperCase().slice(0, 1);
  if (splittedName.length > 1) {
    initials += splittedName[splittedName.length - 1].toUpperCase().slice(0, 1);
  }
  return initials;
}

function getElementWithId(array, Id) {
  for(const element of array) {
    if (element.id === Id) {
      return element;
    }
  }
}

function openDialog(elementId) {
  let dialogRef = document.getElementById(elementId);
  dialogRef.showModal();
}

function closeDialog(elementId) {
  let dialogRef = document.getElementById(elementId);
  dialogRef.close();
}