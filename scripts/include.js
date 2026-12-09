/**
 * Loads all HTML fragments marked with a data-include attribute.
 * @returns {Promise<void>}
 */
async function includeHTML() {
  const elements = document.querySelectorAll("[data-include]");
  for (const element of elements) {
    if (element instanceof HTMLElement) await loadElement(element);
  }
}

/**
 * Fetches an HTML fragment and injects its markup into the target element.
 * @param {HTMLElement} element - Target container with data-include attribute.
 * @returns {Promise<void>}
 */
async function loadElement(element) {
  const filePath = element.getAttribute("data-include");
  if (!filePath) return;
  try {
    const response = await fetch(filePath);
    if (!response.ok) throw new Error(`Failed to load ${filePath}`);
    element.innerHTML = await response.text();
  } catch (error) {
    console.error(error);
  }
}

/**
 * Highlights navigation links matching the current page filename.
 * @returns {void}
 */
function setActiveNavLink() {
  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  const navLinks = document.querySelectorAll(
    ".nav-item, .sidebar-legal a, .dropdown-item",
  );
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
