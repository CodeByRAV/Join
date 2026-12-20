async function initContacts() {
  await init();
  sortContacts();
  renderContactList();
  document.addEventListener("click", closeMenuOnOutsideClick);
  document.addEventListener("click", closeContactDetailsOnOutsideClick);
}

function sortContacts() {
  contacts.sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
}

function renderContactList() {
  let contactList = document.getElementById("contactList");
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
    if (firstCharacter !== previousFirstCharacter) {
      htmlText += getContactSeparator(firstCharacter);
    }
    htmlText += getContactPreview(getInitials(contact.name), contact);
    previousFirstCharacter = firstCharacter;
  }
  return htmlText;
}

function openContactDetailView(event, contactId) {
  let sectionRef = document.getElementById("contactDetailView");
  let contactDetailRef = document.getElementById("contactDetail");
  let contact = getElementWithId(contacts, contactId);
  let initials = getInitials(contact.name);
  console.log(contact.phonenumber);
  let phonenumberDetails = contact.phonenumber !== undefined ? getPhonenumberDetails(contact): "";
  contactDetailRef.innerHTML = getDetailedContactView(contact, initials, phonenumberDetails);
  sectionRef.classList.add("open");
  event.stopPropagation();
}

function closeContactDetailView() {
  let sectionRef = document.getElementById("contactDetailView");
  let contactDetailRef = document.getElementById("contactDetail");
  contactDetailRef.innerHTML = "";
  sectionRef.classList.remove("open");
}

function toggleContactOptions(event) {
  let menuRef = document.getElementById("contactOptions");
  menuRef.classList.toggle("open");
  event.stopPropagation();
}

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

function closeContactDetailsOnOutsideClick(event) {
  const menuRef = document.getElementById("contactDetailView");
  if (
    menuRef &&
    event.target instanceof Node &&
    !menuRef.contains(event.target)
  ) {
    closeContactDetailView();
  }
}