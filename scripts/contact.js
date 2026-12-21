/**
 * Initializes the contact page.
 * 
 * @returns {Promise<void>}
 */
async function initContacts() {
  await init();
  sortContacts();
  renderContactList();
  //openDialog("contactDialog");
  let dialogRef = document.getElementById('contactDialog');
  dialogRef.addEventListener("cancel", (event) => closeDialogAnimatedOnCancel(event));
  document.addEventListener("click", closeMenuOnOutsideClick);
  document.addEventListener("click", closeContactDetailsOnOutsideClick);
  document.addEventListener("click", (event) => closeDialogOnOutsideClick(event, 'contactDialog'));
}

/**
 * Sorts the contacts array by name.
 * 
 * @returns {void}
 */
function sortContacts() {
  contacts.sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
}

/**
 * Renders the contact list into the html element.
 * 
 * @returns {void}
 */
function renderContactList() {
  let contactList = document.getElementById("contactList");
  let htmlText = "";
  htmlText += getCreateBtn();
  htmlText += getContactList();
  contactList.innerHTML = htmlText;
}

/**
 * Returns the HTML of the whole contact list.
 * 
 * @returns {string}
 */
function getContactList() {
  let htmlText = "";
  let previousFirstCharacter = "";
  for (const contact of contacts) {
    let firstCharacter = getFirstCharacterAsUpperCase(contact.name);
    if (firstCharacter !== previousFirstCharacter) {
      htmlText += getContactSeparator(firstCharacter);
    }
    htmlText += getContactPreview(getInitials(contact.name), contact);
    previousFirstCharacter = firstCharacter;
  }
  return htmlText;
}

/**
 * Opens the contact details. Prevents event bubbling.
 * 
 * @param {MouseEvent} event 
 * @param {string} contactId - Id of the contact to show.
 * @returns {void}
 */
function openContactDetailView(event, contactId) {
  let sectionRef = document.getElementById("contactDetailView");
  let contactDetailRef = document.getElementById("contactDetail");
  let contactOptionsRef = document.getElementById("contactOptions");
  let contact = getElementWithId(contacts, contactId);
  let initials = getInitials(contact.name);
  let phonenumberDetails = contact.phonenumber !== undefined ? getPhonenumberDetails(contact): "";
  contactDetailRef.innerHTML = getDetailedContactView(contact, initials, phonenumberDetails);
  contactOptionsRef.innerHTML = getContactMobileDropdownControls(contact);
  sectionRef.classList.add("open");
  event.stopPropagation();
}

/**
 * Closes the contact details.
 * 
 * @returns {void}
 */
function closeContactDetailView() {
  let sectionRef = document.getElementById("contactDetailView");
  let contactDetailRef = document.getElementById("contactDetail");
  contactDetailRef.innerHTML = "";
  sectionRef.classList.remove("open");
}

/**
 * Toggles the dropdown menu for the contact. Prevents event bubbling.
 * 
 * @param {MouseEvent} event
 * @returns {void}
 */
function toggleContactOptions(event) {
  let menuRef = document.getElementById("contactOptions");
  menuRef.classList.toggle("open");
  event.stopPropagation();
}

/**
 * Closes the dropdown menu for the contact.
 * 
 * @param {MouseEvent} event
 * @returns {void}
 */
function closeMenuOnOutsideClick(event) {
  const menuRef = document.getElementById("contactOptions");
  const wrapperRef = document.querySelector(".contact-dropdown-item");
  if (
    menuRef &&
    wrapperRef &&
    event.target instanceof Node &&
    !wrapperRef.contains(event.target)
  ) {
    menuRef.classList.remove("open");
  }
}

/**
 * Closes the contact details when clicking outside of them.
 * 
 * @param {MouseEvent} event
 * @returns {void}
 */
function closeContactDetailsOnOutsideClick(event) {
  const menuRef = document.getElementById("contactDetailView");
  const dialogRef = document.getElementById("contactDialog");
  if (
    menuRef &&
    event.target instanceof Node &&
    !menuRef.contains(event.target) &&
    !event.target.closest('#contactDialog')
  ) {
    closeContactDetailView();
  }
}

/**
 * Closes the dialog, when clicking on the backdrop.
 * 
 * @param {MouseEvent} event 
 * @param {string} dialogId 
 */
function closeDialogOnOutsideClick(event, dialogId) {
  const dialogRef = document.getElementById(dialogId);
  if (event.target === dialogRef)
  {
    closeAnimatedDialog(dialogId);
  }
}

/**
 * Animates the closingprogress of an HTML dialog.
 * 
 * @param {string} dialogId 
 */
function closeAnimatedDialog(dialogId) {
  let dialogRef = document.getElementById(dialogId);
  dialogRef.classList.add("close");  
  dialogRef.addEventListener("animationend", () => closeDialog(dialogId), {once: true});
}

/**
 * Closes the contact dialog animated on cancel event.
 * 
 * @param {Event} event 
 */
function closeDialogAnimatedOnCancel(event) {
  event.preventDefault();
  closeAnimatedDialog('contactDialog');
}

/**
 * Renders the content for add contact dialog and opens the dialog for it.
 */
function openAddContactDialog() {
  let dialogDescriptionRef = document.getElementById('dialogDescription');
  let contactLogoRef = document.getElementById('contactLogo');
  let formButtonsRef = document.getElementById('formButtons');
  dialogDescriptionRef.innerHTML = getAddNewContactDescription();
  contactLogoRef.innerHTML = getAddNewContactLogo();
  formButtonsRef.innerHTML = getAddNewContactFormButtons();
  openDialog('contactDialog');
}
/**
 * Renders the content for edit contact dialog and opens the dialog for it.
 * @param {string} contactId 
 */
function openEditContactDialog(contactId) {
  let contact = getElementWithId(contacts, contactId)
  let initials = getInitials(contact.name);
  let dialogDescriptionRef = document.getElementById('dialogDescription');
  let contactLogoRef = document.getElementById('contactLogo');
  let formButtonsRef = document.getElementById('formButtons');
  let inputNameRef = document.getElementById('contactName');
  let inputEmailRef = document.getElementById('contactEmail');
  let inputPhonenumberRef = document.getElementById('contactPhonenumber');
  inputNameRef.value = contact.name;
  inputEmailRef.value = contact.email;
  if (contact.phonenumber !== undefined) inputPhonenumberRef.value = contact.phonenumber;
  dialogDescriptionRef.innerHTML = getEditContactDescription();
  contactLogoRef.innerHTML = getExistingContactInitialsLogo(contact, initials);
  formButtonsRef.innerHTML = getEditContactFormButtons();
  openDialog('contactDialog');
}