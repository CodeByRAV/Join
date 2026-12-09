async function init() {
  await includeHTML();
  setActiveNavLink();
  initHeaderEvents();
  await loadBoardDataFromDatabase();
}

function initHeaderEvents() {
  const userBtn = document.querySelector(".user-icon");
  if (userBtn) {
    userBtn.addEventListener("click", toggleUserMenu);
  }
}

function toggleUserMenu() {
  const menu = document.getElementById("user-dropdown");
  if (menu) {
    menu.classList.toggle("d-none");
  }
}


