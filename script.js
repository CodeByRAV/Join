async function init() {
  // await includeHTML();
  // setActiveNavLink();
  // initHeaderEvents();
  getDataFromDatabase("apple")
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

async function getDataFromDatabase(path) {
  let response = await fetch(BASE_URL + path + ".json");
  let responseToJson = await response.json();
  return responseToJson;
}

async function postDataToDatabase(path="", data) {
  let response = await fetch(BASE_URL + path + ".json", {
    headers: {
      "Content-Type": "application/json"
    },
    method: "POST",
    body: JSON.stringify(data),
  });
  return await response.json();
}

async function putDataToDatabase(path = "", data) {
  let response = await fetch(BASE_URL + path + ".json", {
    headers: {
      "Content-Type": "application/json"
    },
    method: "PUT",
    body: JSON.stringify(data),
  });
}

async function deleteDataFromDatabase(path="") {
  let response = await fetch(BASE_URL + path + ".json", {
    method: "DELETE"
  });
}