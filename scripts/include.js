async function includeHTML() {
  const elements = document.querySelectorAll("[data-include]");
  for (const element of elements) {
    await loadElement(element);
  }
}

async function loadElement(element) {
  const filePath = element.getAttribute("data-include");
  try {
    const response = await fetch(filePath);
    if (!response.ok) throw new Error(`Fehler beim Laden von ${filePath}`);
    element.innerHTML = await response.text();
  } catch (error) {
    console.error(error);
  }
}

function setActiveNavLink() {
  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  const navLinks = document.querySelectorAll(".nav-item");
  navLinks.forEach((link) => toggleActiveClass(link, currentPage));
}

function toggleActiveClass(link, currentPage) {
  if (link.getAttribute("href") === currentPage) {
    link.classList.add("active");
  }
}
