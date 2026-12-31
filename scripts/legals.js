/**
 * Starts the legal page: selects the matching components and loads them.
 * @async
 * @returns {Promise<void>}
 */
async function initLegalPage() {
  selectLegalComponents();
  await init();
}

/**
 * Returns true when the user has an active session, either as a registered user or as a guest.
 * @returns {boolean}
 */
function hasActiveSession() {
  return localStorage.getItem("userId") !== null || localStorage.getItem("isGuest") === "true";
}

/**
 * Points the sidebar and header placeholders to the logged-in or logged-out component.
 * @returns {void}
 */
function selectLegalComponents() {
  const suffix = hasActiveSession() ? "" : "-logged-out";
  const sidebarRef = document.querySelector('[data-include$="sidebar.html"], [data-include$="sidebar-logged-out.html"]');
  const headerRef = document.querySelector('[data-include$="header.html"], [data-include$="header-logged-out.html"]');
  if (sidebarRef) sidebarRef.setAttribute("data-include", `../html/components/sidebar${suffix}.html`);
  if (headerRef) headerRef.setAttribute("data-include", `../html/components/header${suffix}.html`);
}
