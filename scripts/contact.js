/**
 * Initializes the contact page.
 *
 * @async
 * @returns {Promise<void>}
 */
async function initContacts() {
  await init();
  sortContacts();
  renderContactList();
  bindContactPageEventListeners();
}

/**
 * Registers the event listeners of the contact page.
 *
 * @returns {void}
 */
function bindContactPageEventListeners() {
  const dialogRef = document.getElementById("contactDialog");
  if (!(dialogRef instanceof HTMLDialogElement)) return;
  dialogRef.addEventListener("cancel", (event) => closeDialogAnimatedOnCancel(event, "contactDialog"));
  document.addEventListener("click", closeContactOptionsOnOutsideClick);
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
  const contactList = document.getElementById("contactList");
  if (!contactList) return;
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
    const firstCharacter = getFirstCharacterAsUpperCase(contact.name);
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
 * @param {Event} event
 * @param {string} contactId - Id of the contact to show.
 * @returns {void}
 */
function openContactDetailView(event, contactId) {
  event.stopPropagation();
  const contactDetailRef = document.getElementById("contactDetail");
  const contactOptionsRef = document.getElementById("contactOptions");
  const contact = getElementWithId(contacts, contactId);
  if (!contactDetailRef || !contactOptionsRef || !contact) return;
  const initials = getInitials(contact.name);
  const phonenumberDetails = contact.phonenumber !== undefined ? getPhonenumberDetails(contact) : "";
  contactDetailRef.innerHTML = getDetailedContactView(contact, initials, phonenumberDetails);
  contactOptionsRef.innerHTML = getContactMobileDropdownControls(contact);
  setClassForOpenedDetailView(contact);
  document.getElementById("contactDetailView")?.classList.add("open");
}

/**
 * Highlghts the selected contact in the contact list
 *
 * @param {Contact} contact
 * @returns
 */
function setClassForOpenedDetailView(contact) {
  const indexOfId = contacts.indexOf(contact);
  console.log(indexOfId);
  if (indexOfId === undefined) return;
  const selectedContactPreview = document.querySelector(".selected-contact");
  selectedContactPreview?.classList.remove("selected-contact");
  const contactPreviewRef = document.querySelectorAll(".contact-preview");
  contactPreviewRef[indexOfId].classList.add("selected-contact");
}

/**
 * Closes the contact details.
 *
 * @returns {void}
 */
function closeContactDetailView() {
  document.getElementById("contactDetailView")?.classList.remove("open");
  document.getElementById("contactDetail")?.replaceChildren();
  const selectedContactPreview = document.querySelector(".selected-contact");
  selectedContactPreview?.classList.remove("selected-contact");
}

/**
 * Toggles the dropdown menu for the contact. Prevents event bubbling.
 *
 * @param {MouseEvent} event
 * @returns {void}
 */
function toggleContactOptions(event) {
  event.stopPropagation();
  const isMenuVisible = document.getElementById("contactOptions")?.classList.toggle("open");
  if (isMenuVisible === undefined) return;
  document.getElementById("mobileOptionsBtn")?.setAttribute("aria-expanded", isMenuVisible.toString());
}

/**
 * Closes the dropdown menu for the contact.
 *
 * @param {MouseEvent} event
 * @returns {void}
 */
function closeContactOptionsOnOutsideClick(event) {
  const menuRef = document.getElementById("contactOptions");
  const wrapperRef = document.querySelector(".contact-dropdown-item");
  if (menuRef && wrapperRef && event.target instanceof Node && !wrapperRef.contains(event.target)) {
    menuRef.classList.remove("open");
    document.getElementById("mobileOptionsBtn")?.setAttribute("aria-expanded", "false");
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
  if (menuRef && event.target instanceof Element && !menuRef.contains(event.target) && !event.target.closest("#contactDialog")) {
    closeContactDetailView();
  }
}

/**
 * Closes the dialog, when clicking on the backdrop.
 *
 * @param {MouseEvent} event
 * @param {string} dialogId
 * @returns {void}
 */
function closeDialogOnOutsideClick(event, dialogId) {
  const dialogRef = document.getElementById(dialogId);
  if (event.target === dialogRef) {
    closeAnimatedDialog(dialogId);
  }
}

/**
 * Animates the closing progress of an HTML dialog.
 *
 * @param {string} dialogId
 * @returns {void}
 */
function closeAnimatedDialog(dialogId) {
  const dialogRef = document.getElementById(dialogId);
  resetInputFormErrorMessages();
  if (dialogRef instanceof HTMLDialogElement && dialogRef.open) {
    dialogRef.classList.add("close");
    dialogRef.addEventListener("animationend", () => closeDialog(dialogId), { once: true });
  }
}

/**
 * Closes the dialog animated on cancel event.
 *
 * @param {Event} event
 * @param {string} dialogId
 * @returns {void}
 */
function closeDialogAnimatedOnCancel(event, dialogId) {
  event.preventDefault();
  closeAnimatedDialog(dialogId);
}

/**
 * Renders the content for add contact dialog and opens the dialog for it.
 *
 * @returns {void}
 */
function openAddContactDialog() {
  const formRef = document.getElementById("dialogContactDetails");
  if (!(formRef instanceof HTMLFormElement)) return;
  formRef.onsubmit = addNewContact;
  formRef.reset();
  setInnerHtml("dialogDescription", getAddNewContactDescription());
  setInnerHtml("contactLogo", getAddNewContactLogo());
  setInnerHtml("formButtons", getAddNewContactFormButtons());
  openDialog("contactDialog");
}

/**
 * Renders the content for edit contact dialog and opens the dialog for it.
 *
 * @param {string} contactId
 * @returns {void}
 */
function openEditContactDialog(contactId) {
  const contact = getElementWithId(contacts, contactId);
  if (!contact) return;
  const initials = getInitials(contact.name);
  setInnerHtml("dialogDescription", getEditContactDescription());
  setInnerHtml("contactLogo", getExistingContactInitialsLogo(contact, initials));
  setInnerHtml("formButtons", getEditContactFormButtons(contact));
  setInputValue("contactName", contact.name);
  setInputValue("contactEmail", contact.email);
  setInputValue("contactPhonenumber", contact.phonenumber ?? "");
  const dialogDetailsRef = document.getElementById("dialogContactDetails");
  if (!(dialogDetailsRef instanceof HTMLFormElement)) return;
  dialogDetailsRef.onsubmit = (event) => editExistingContactListEntry(event, contactId);
  openDialog("contactDialog");
}

/**
 * Sets the inner HTML of an element, if it exists.
 *
 * @param {string} elementId
 * @param {string} html
 * @returns {void}
 */
function setInnerHtml(elementId, html) {
  const element = document.getElementById(elementId);
  if (element) element.innerHTML = html;
}

/**
 * Sets the value of an input field, if it exists.
 *
 * @param {string} inputId
 * @param {string} value
 * @returns {void}
 */
function setInputValue(inputId, value) {
  const inputRef = document.getElementById(inputId);
  if (inputRef instanceof HTMLInputElement) inputRef.value = value;
}

/**
 * Gets the information in which table and array the entry should be deleted.
 *
 *
 * @param {string} entryId - Id of the contact or user to delete.
 * @returns {{targetTable: string, targetArray: {id: string}[], contact: ({id: string}|undefined)}} The database table, the local array and the entry to delete.
 */
function getDeleteContactInformation(entryId) {
  let targetTable = "contacts";
  /** @type {{id: string}[]} */
  let targetArray = contacts;
  if (entryId === currentUser?.id) {
    targetTable = "users";
    targetArray = users;
  }
  const contact = getElementWithId(targetArray, entryId);
  return { targetTable, targetArray, contact };
}

/**
 * Deletes contact from database, local arrays and from tasks where the contact was assigned to.
 * Also logs out the user if you delete the user contact.
 *
 * @async
 * @param {string} entryId - Id of the contact or user to delete.
 * @returns {Promise<void>} Resolves when the deletion has finished or failed.
 */
async function deleteContact(entryId) {
  try {
    setButtonsDisabledStatus(true, ".delete-button");
    await deleteContactDataEverywhere(entryId);
    updateContactListAfterChange();
    closeContactDetailView();
    closeAnimatedDialog("contactDialog");
    showToast("Contact deleted successfully!");
    if (entryId === currentUser?.id) handleLogout();
  } catch (error) {
    showToast("Something went wrong. Please try again later.");
    setButtonsDisabledStatus(false, ".delete-button");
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
    const foundIndex = tasks[taskIndex].assignedTo.indexOf(entryId);
    if (foundIndex > -1) {
      const entry = structuredClone(tasks[taskIndex]);
      entry.assignedTo.splice(foundIndex, 1);
      await updateTaskInDatabase("tasks", tasks, entry);
    }
  }
}

/**
 * Deletes the contact data from the db and the local arrays.
 * Also removes contact from all tasks.
 *
 * @async
 * @param {string} entryId
 * @returns {Promise<void>}
 */
async function deleteContactDataEverywhere(entryId) {
  const { targetTable, targetArray, contact } = getDeleteContactInformation(entryId);
  if (!contact) throw new Error("Contact not found");
  await deleteContactFromTasks(entryId);
  await deleteEntryFromDatabase(targetTable, targetArray, contact);
  if (entryId === currentUser?.id) deleteEntryFromArray(contacts, entryId);
}

/**
 * Sorts and renders the updated contact list after a change.
 *
 * @returns {void}
 */
function updateContactListAfterChange() {
  sortContacts();
  renderContactList();
}

/**
 * Adds new contact to the database and local arrays, when the inputs are valid.
 * Closes the dialog and shows the new contact after successful add.
 *
 * @async
 * @param {SubmitEvent} event
 * @returns {Promise<void>}
 */
async function addNewContact(event) {
  event.preventDefault();
  if (!isContactDataValid()) return;
  setButtonsDisabledStatus(true, ".form-button");
  try {
    const newContact = getContactInformation();
    await addDataToDatabase("contacts", contacts, newContact);
    updateContactListAfterChange();
    if (newContact.id) openContactDetailView(event, newContact.id);
    closeAnimatedDialog("contactDialog");
    showToast("Contact added successfully!");
  } catch (error) {
    showToast("Something went wrong. Please try again later.");
    setButtonsDisabledStatus(false, ".form-button");
  }
}

/**
 * Edits a contact in the database and local arrays, when the inputs are valid.
 * Closes the dialog and updates the contact list after successful edit.
 *
 * @async
 * @param {SubmitEvent} event
 * @param {string} entryId
 * @returns {Promise<void>}
 */
async function editExistingContactListEntry(event, entryId) {
  event.preventDefault();
  if (!isContactDataValid()) return;
  setButtonsDisabledStatus(true, ".form-button");
  try {
    await editExistingContactDataEverywhere(entryId);
    updateContactListAfterChange();
    openContactDetailView(event, entryId);
    closeAnimatedDialog("contactDialog");
    showToast("Contact edited successfully!");
  } catch (error) {
    showToast("Something went wrong. Please try again later.");
    setButtonsDisabledStatus(false, ".form-button");
  }
}

/**
 * Updates the contact data everywhere it exists.
 *
 * @async
 * @param {string} entryId
 * @returns {Promise<void>}
 */
async function editExistingContactDataEverywhere(entryId) {
  const entry = structuredClone(getElementWithId(contacts, entryId));
  const editedEntry = { ...getContactInformation(entry), id: entryId };
  if (entryId !== currentUser?.id) {
    await updateEntryInDatabase("contacts", contacts, editedEntry);
  } else {
    await updateEntryInDatabase("users", users, editedEntry);
    updateEntryInArray(contacts, editedEntry);
  }
}

/**
 * Reads the contact information from the form.
 * Adds an avatar color if its unset.
 *
 * @param {Partial<Contact>} [entry={}]
 * @returns {Partial<Contact>}
 */
function getContactInformation(entry = {}) {
  entry.name = getInputValue("contactName")?.trim();
  entry.email = getInputValue("contactEmail")?.trim()?.toLowerCase();
  const phonenumber = getInputValue("contactPhonenumber")?.trim();
  entry.phonenumber = phonenumber ? formatPhonenumber(phonenumber) : undefined;
  entry.avatarColor ??= getRandomAvatarColor();
  return entry;
}

/**
 * Returns the value of an input field. Returns undefined if the input field doesn't exist.
 *
 * @param {string} inputId - Id of the input field.
 * @returns {string|undefined}
 */
function getInputValue(inputId) {
  const inputRef = document.getElementById(inputId);
  if (inputRef instanceof HTMLInputElement) return inputRef.value;
}

/**
 * Returns a random color for an avatar.
 *
 * @returns {string}
 */
function getRandomAvatarColor() {
  const colors = ["orange", "purple", "pink", "teal", "yellow", "coral"];
  const randomIndex = Math.floor(Math.random() * colors.length);
  return colors[randomIndex];
}

/**
 * Resets error messages on the input fields.
 *
 * @returns {void}
 */
function resetInputFormErrorMessages() {
  const inputFieldsWrapper = document.querySelectorAll(".input-wrapper");
  for (const wrapper of inputFieldsWrapper) {
    removeErrorMessage(wrapper.id);
  }
}

/**
 * Checks if all inputs of the contact form are valid.
 *
 * @returns {boolean}
 */
function isContactDataValid() {
  const numberIsValid = isPhonenumberValid();
  const nameIsValid = isNameValid();
  const emailIsValid = isEmailValid();
  return numberIsValid && nameIsValid && emailIsValid;
}

/**
 * Checks if the contact name is not empty.
 * Shows an error if the field is empty.
 *
 * @returns {boolean}
 */
function isNameValid() {
  const inputValue = getInputValue("contactName")?.trim();
  if (inputValue) {
    removeErrorMessage("contactNameWrapper");
    return true;
  }
  setErrorMessage("contactNameWrapper", "A contact name is required.");
  return false;
}

/**
 * Checks if the contact email is not empty and is valid.
 * Shows an error if the field is empty or the input invalid.
 *
 * @returns {boolean}
 */
function isEmailValid() {
  const inputValue = getInputValue("contactEmail")?.trim()?.toLowerCase();
  if (inputValue && isValidEmailAddress(inputValue)) {
    removeErrorMessage("contactEmailWrapper");
    return true;
  }
  setErrorMessage("contactEmailWrapper", "A valid email address is required.");
  return false;
}

/**
 * Checks the phonenumber if the input field is not empty. Empty inputs are valid.
 * Shows an error if the field has an invalid input.
 *
 * @returns {boolean}
 */
function isPhonenumberValid() {
  let inputValue = getInputValue("contactPhonenumber")?.trim();
  inputValue = inputValue?.replace(/\s/g, "");
  removeErrorMessage("contactPhonenumberWrapper");
  if (!inputValue || PHONENUMBER_PATTERN.test(inputValue)) {
    return true;
  }
  setErrorMessage("contactPhonenumberWrapper", "A number must be valid or empty.");
  return false;
}

/**
 * Formats the number for better readabilty in blocks of 3.
 * @param {string} phonenumber
 * @returns
 */
function formatPhonenumber(phonenumber) {
  if (!phonenumber) return;
  const trimmedNumber = phonenumber.replace(/\s/g, "");
  const splittedNumber = trimmedNumber.match(/.{1,3}/g);
  return splittedNumber?.join(" ");
}

/**
 * Sets disabled status of buttons.
 *
 * @param {boolean} disabledStatus
 * @param {string} querySelector
 * @returns {void}
 */
function setButtonsDisabledStatus(disabledStatus, querySelector) {
  const buttons = document.querySelectorAll(querySelector);
  for (const btn of buttons) {
    if (btn instanceof HTMLButtonElement) btn.disabled = disabledStatus;
  }
}
