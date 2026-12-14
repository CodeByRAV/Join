// TODO: temporary dummy data – replace with data loaded from the database
let contacts = [
  { id: "c8", name: "Tatjana Wolf", email: "wolf@gmail.com", phone: "+49 8888 888 88 8", color: "#FF4646" },
  { id: "c5", name: "Eva Fischer", email: "eva@gmail.com", phone: "+49 5555 555 55 5", color: "#FFBB2B" },
  { id: "c2", name: "Anja Schulz", email: "schulz@hotmail.com", phone: "+49 2222 222 22 2", color: "#9327FF" },
  { id: "c10", name: "Lukas Klein", email: "lukas.klein@gmail.com", phone: "+49 1010 101 01 0", color: "#FF5EB3" },
  { id: "c3", name: "Benedikt Ziegler", email: "benedikt@gmail.com", phone: "+49 3333 333 33 3", color: "#6E52FF" },
  { id: "c9", name: "Sofia Müller", email: "sofiam@gmail.com", phone: "+49 9999 999 99 9", color: "#00BEE8" },
  { id: "c1", name: "Anton Mayer", email: "anton@gmail.com", phone: "+49 1111 111 11 1", color: "#FF7A00" },
  { id: "c7", name: "Marcel Bauer", email: "bauer@gmail.com", phone: "+49 7777 777 77 7", color: "#462F8A" },
  { id: "c4", name: "David Eisenberg", email: "davidberg@gmail.com", phone: "+49 4444 444 44 4", color: "#FC71FF" },
  { id: "c6", name: "Emmanuel Mauer", email: "emmanuelma@gmail.com", phone: "+49 6666 666 66 6", color: "#1FD7C1" },
];

/**
 * Initializes shared layout components, user initials, and header events.
 * @returns {Promise<void>}
 */
async function init() {
  await includeHTML();
  setActiveNavLink();
  renderUserInitials();
  initHeaderEvents();
  sortContacts();
  renderContactList();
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

function sortContacts() {
  contacts.sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
}

function renderContactList() {
  let contactList = document.getElementById("mainContent");
  let htmlText = "";
  htmlText += getCreateBtn();
  htmlText += getContactList();
  contactList.innerHTML = htmlText;
}

function getContactList() {
  let htmlText = "";
  let previousFirstCharacter = "";
  for (const contact of contacts) {
    let firstCharacter = getFirstCharacter(contact.name);
    if (firstCharacter !== previousFirstCharacter){
      htmlText += getContactSeparator(firstCharacter);
    }
    htmlText += getContactPreview(getInitials(contact.name), contact, ".blue");
    previousFirstCharacter = firstCharacter;
  }
  return htmlText;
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

function openDialog() {
  let dialogRef = document.getElementById("contact-dialog");
  dialogRef.showModal();
}

function closeDialog() {
  let dialogRef = document.getElementById("contact-dialog");
  dialogRef.close();
}