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
  let dialogRef = document.getElementById("contactDialog");
  dialogRef.addEventListener("cancel", (event) => closeDialogAnimatedOnCancel(event));
  document.addEventListener("click", closeMenuOnOutsideClick);
  document.addEventListener("click", closeContactDetailsOnOutsideClick);
  document.addEventListener("click", (event) => closeDialogOnOutsideClick(event, "contactDialog"));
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
  let phonenumberDetails = contact.phonenumber !== undefined ? getPhonenumberDetails(contact) : "";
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
  if (menuRef && wrapperRef && event.target instanceof Node && !wrapperRef.contains(event.target)) {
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
  if (menuRef && event.target instanceof Node && !menuRef.contains(event.target) && !event.target.closest("#contactDialog")) {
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
  if (event.target === dialogRef) {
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
  if (dialogRef.open) {
    dialogRef.classList.add("close");
    dialogRef.addEventListener("animationend", () => closeDialog(dialogId), { once: true });
  }
}

/**
 * Closes the contact dialog animated on cancel event.
 *
 * @param {Event} event
 */
function closeDialogAnimatedOnCancel(event) {
  event.preventDefault();
  closeAnimatedDialog("contactDialog");
}

/**
 * Renders the content for add contact dialog and opens the dialog for it.
 */
function openAddContactDialog() {
  let dialogDescriptionRef = document.getElementById("dialogDescription");
  let contactLogoRef = document.getElementById("contactLogo");
  let formButtonsRef = document.getElementById("formButtons");
  dialogDescriptionRef.innerHTML = getAddNewContactDescription();
  contactLogoRef.innerHTML = getAddNewContactLogo();
  formButtonsRef.innerHTML = getAddNewContactFormButtons();
  openDialog("contactDialog");
}

/**
 * Renders the content for edit contact dialog and opens the dialog for it.
 * @param {string} contactId
 */
function openEditContactDialog(contactId) {
  let contact = getElementWithId(contacts, contactId);
  let initials = getInitials(contact.name);
  let dialogDescriptionRef = document.getElementById("dialogDescription");
  let contactLogoRef = document.getElementById("contactLogo");
  let formButtonsRef = document.getElementById("formButtons");
  let inputNameRef = document.getElementById("contactName");
  let inputEmailRef = document.getElementById("contactEmail");
  let inputPhonenumberRef = document.getElementById("contactPhonenumber");
  inputNameRef.value = contact.name;
  inputEmailRef.value = contact.email;
  if (contact.phonenumber !== undefined) inputPhonenumberRef.value = contact.phonenumber;
  dialogDescriptionRef.innerHTML = getEditContactDescription();
  contactLogoRef.innerHTML = getExistingContactInitialsLogo(contact, initials);
  formButtonsRef.innerHTML = getEditContactFormButtons(contact);
  openDialog("contactDialog");
}

/**
 * Gets the information in which table and array the entry should be deleted.
 *
 * @param {string} entryId - Id of the contact or user to delete.
 * @returns {{targettable: string, targetarray: Object[], contact: (Object|undefined)}} The database table, the local array and the entry to delete.
 */
function getDeleteContactInformation(entryId) {
  let targettable = "contacts";
  let targetarray = contacts;
  if (entryId === currentUser.id) {
    targettable = "users";
    targetarray = users;
  }
  let contact = getElementWithId(targetarray, entryId);
  return { targettable, targetarray, contact };
}

/**
 * Deletes contact from database, local arrays and from tasks where the contact was assigned to.
 * Also logs out the user if you delete the user contact.
 *
 * @async
 * @param {string} entryId - Id of the contact or user to delete.
 * @returns {Promise<void>} Resolves when the entry has been deleted everywhere.
 */
async function deleteContact(entryId) {
  let { targettable, targetarray, contact } = getDeleteContactInformation(entryId);
  try {
    await deleteContactFromTasks(entryId);
    await deleteEntryFromDatabase(targettable, targetarray, contact);
    if (entryId === currentUser.id) deleteEntryFromArray(contacts, entryId);
    renderContactList();
    closeContactDetailView();
    closeAnimatedDialog("contactDialog");
    if (entryId === currentUser.id) handleLogout();
  } catch (error) {
    console.log(`Something went wrong ${error}`);
  }
}

/**
 * Removes the contact from all tasks it was assigned to.
 *
 * @async
 * @param {string} entryId - Id of the contact to remove from the tasks.
 * @returns {Promise<void>} Resolves when tasks have been updated.
 */
async function deleteContactFromTasks(entryId) {
  for (let taskIndex = 0; taskIndex < tasks.length; taskIndex++) {
    let foundIndex = tasks[taskIndex].assignedTo.indexOf(entryId);
    if (foundIndex > -1) {
      let entry = structuredClone(tasks[taskIndex]);
      entry.assignedTo.splice(foundIndex, 1);
      await updateTaskInDatabase("tasks", tasks, entry);
    }
  }
}
