/**
 * Loads all component files marked with a data-include attribute.
 * @returns {Promise<void>}
 */
async function includeHTML() {
  const containers = document.querySelectorAll("[data-include]");
  for (const container of containers) {
    if (container instanceof HTMLElement) {
      await loadComponent(container).catch(showComponentError(container));
    }
  }
}

/**
 * Fetches a component file and places its body content into the container.
 * @param {HTMLElement} container - Element with a data-include path.
 * @returns {Promise<void>}
 */
async function loadComponent(container) {
  const componentPath = container.getAttribute("data-include");
  if (!componentPath) return;
  const response = await fetch(componentPath);
  if (!response.ok) {
    throw new Error(`Failed to load ${componentPath}: ${response.status}`);
  }
  const componentDocumentHtml = await response.text();
  container.innerHTML = extractBodyHtml(componentDocumentHtml);
}

/**
 * Creates an error handler that shows a message inside the failing container.
 * @param {HTMLElement} container - Element whose component failed to load.
 * @returns {(error: unknown) => void}
 */
function showComponentError(container) {
  return (error) => {
    const message = error instanceof Error ? error.message : String(error);
    container.textContent = message;
  };
}

/**
 * Returns the inner markup of the body element of a complete HTML document.
 * @param {string} componentDocumentHtml - Full HTML text of a component file.
 * @returns {string}
 */
function extractBodyHtml(componentDocumentHtml) {
  const parsedDocument = new DOMParser().parseFromString(componentDocumentHtml, "text/html");
  return parsedDocument.body.innerHTML;
}

/**
 * Highlights navigation links matching the current page filename.
 * @returns {void}
 */
function setActiveNavLink() {
  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  const navLinks = document.querySelectorAll(".nav-item, .sidebar-legal a, .dropdown-item");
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
 * Toggles visibility of the user dropdown menu.
 * @param {MouseEvent} event - Click event from the user button.
 * @returns {void}
 */
function toggleUserMenu(event) {
  event.stopPropagation();
  const menu = document.getElementById("user-dropdown");
  if (!menu) return;
  if (menu.classList.contains("display-none")) {
    openUserMenu(menu);
  } else {
    closeUserMenuAnimated(menu);
  }
}

/**
 * Shows the user dropdown and removes a pending closing state.
 * @param {HTMLElement} menu - The dropdown element.
 * @returns {void}
 */
function openUserMenu(menu) {
  menu.classList.remove("closing");
  menu.classList.remove("display-none");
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
    closeUserMenuAnimated(menu);
  }
}

/**
 * Hides the user dropdown with a slide-out animation.
 * @param {HTMLElement} menu - The dropdown element.
 * @returns {void}
 */
function closeUserMenuAnimated(menu) {
  if (menu.classList.contains("display-none") || menu.classList.contains("closing")) return;
  menu.classList.add("closing");
  menu.addEventListener(
    "animationend",
    () => {
      menu.classList.remove("closing");
      menu.classList.add("display-none");
    },
    { once: true },
  );
}
