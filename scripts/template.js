
/**
 * Returns the HTML for the contact list separator.
 *
 * @param {string} char - First letter of the contacts in this section.
 * @returns {string}
 */
function getContactSeparator(char) {
    return `<h2 class="contact-separator">${char}</h2>
            <hr class="separator-line">`
}

/**
 * Returns the HTML of a contact preview in the contact list.
 *
 * @param {string} initials - Initials of the contact.
 * @param {Object} contact - Object with all contact information.
 * @returns {string}
 */
function getContactPreview(initials, contact) {
    return `<button class="contact-preview" onclick="openContactDetailView(event, '${contact.id}')">
                <p class="initials-small-icon initials-icon avatar-bg-${contact.avatarColor}">
                    ${initials}
                </p>
                <div class="contact-information">
                    <p class="contact-name">${contact.name}</p>
                    <p class="contact-email">${contact.email}</p>
                </div>
            </button>`
}

/**
 * Returns the HTML of the detailed contact view.
 *
 * @param {Object} contact - Object with all contact information.
 * @param {string} initials - Initials of the contact.
 * @param {string} phonenumberDetails - HTML of the phonenumber or an empty string.
 * @returns {string}
 */
function getDetailedContactView(contact, initials, phonenumberDetails) {
    return `<section class="contact-detail">
                <div class="contact-detail-header">
                    <p class="initials-icon initials-medium-icon avatar-bg-${contact.avatarColor}">${initials}
                    </p>
                    <div class="name-styling-wrapper">
                        <p class="contact-detail-name">${contact.name}</p>
                        <ul class="desktop-options">
                            <li>
                                <button onclick="openEditContactDialog('${contact.id}')" class="desktop-options-btn"><img src="../assets/icons/edit.svg"
                                        alt="">Edit</button>
                            </li>
                            <li>
                                <button onclick="deleteContact('${contact.id}')" class="desktop-options-btn delete-button"><img src="../assets/icons/delete.svg"
                                        alt="">Delete</button>
                            </li>
                        </ul>
                    </div>
                </div>
                <p class="contact-detail-title">Contact Information</p>
                <div class="contact-detail-item">
                    <p class="contact-detail-label">Email</p>
                    <p class="contact-detail-email">${contact.email}</p>
                </div>
                ${phonenumberDetails}
            </section>
            `
}

/**
 * Returns the HTML of the phone number details.
 *
 * @param {Object} contact - Object with all contact information.
 * @returns {string}
 */
function getPhonenumberDetails(contact) {
    return `<div class="contact-detail-item">
                <p class="contact-detail-label">Phone</p>
                <p class="contact-detail-number">${contact.phonenumber}</p>
            </div>`
}

/**
 * Returns the HTML of the button for creating new contacts.
 *
 * @returns {string}
 */
function getCreateBtn() {
    return `<button class="contacts-mobile-btn" onclick="openAddContactDialog()" aria-label="Add new contact"><span class="create-btn-text">Add new contact</span><img src="../assets/icons/person_add.svg"
            alt=""></button>`
}

/**
 * Returns the HTML of the mobile dropdown controls (edit and delete) for a contact.
 *
 * @param {Object} contact - Object with all contact information.
 * @returns {string}
 */
function getContactMobileDropdownControls(contact) {
    return `<li>
                <button class="contact-dropdown-item" onclick="openEditContactDialog('${contact.id}')"><img src="../assets/icons/edit.svg"
                        alt="">Edit</button>
            </li>
            <li>
                <button class="contact-dropdown-item delete-button" onclick="deleteContact('${contact.id}')"><img src="../assets/icons/delete.svg"
                        alt="">Delete</button>
            </li>`
}

/**
 * Returns the HTML (SVG icon) of the logo in the add contact dialog.
 *
 * @returns {string}
 */
function getAddNewContactLogo() {
    return `<svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                    d="M8 8C6.9 8 5.95833 7.60833 5.175 6.825C4.39167 6.04167 4 5.1 4 4C4 2.9 4.39167 1.95833 5.175 1.175C5.95833 0.391667 6.9 0 8 0C9.1 0 10.0417 0.391667 10.825 1.175C11.6083 1.95833 12 2.9 12 4C12 5.1 11.6083 6.04167 10.825 6.825C10.0417 7.60833 9.1 8 8 8ZM14 16H2C1.45 16 0.979167 15.8042 0.5875 15.4125C0.195833 15.0208 0 14.55 0 14V13.2C0 12.6333 0.145833 12.1125 0.4375 11.6375C0.729167 11.1625 1.11667 10.8 1.6 10.55C2.63333 10.0333 3.68333 9.64583 4.75 9.3875C5.81667 9.12917 6.9 9 8 9C9.1 9 10.1833 9.12917 11.25 9.3875C12.3167 9.64583 13.3667 10.0333 14.4 10.55C14.8833 10.8 15.2708 11.1625 15.5625 11.6375C15.8542 12.1125 16 12.6333 16 13.2V14C16 14.55 15.8042 15.0208 15.4125 15.4125C15.0208 15.8042 14.55 16 14 16ZM2 14H14V13.2C14 13.0167 13.9542 12.85 13.8625 12.7C13.7708 12.55 13.65 12.4333 13.5 12.35C12.6 11.9 11.6917 11.5625 10.775 11.3375C9.85833 11.1125 8.93333 11 8 11C7.06667 11 6.14167 11.1125 5.225 11.3375C4.30833 11.5625 3.4 11.9 2.5 12.35C2.35 12.4333 2.22917 12.55 2.1375 12.7C2.04583 12.85 2 13.0167 2 13.2V14ZM8 6C8.55 6 9.02083 5.80417 9.4125 5.4125C9.80417 5.02083 10 4.55 10 4C10 3.45 9.80417 2.97917 9.4125 2.5875C9.02083 2.19583 8.55 2 8 2C7.45 2 6.97917 2.19583 6.5875 2.5875C6.19583 2.97917 6 3.45 6 4C6 4.55 6.19583 5.02083 6.5875 5.4125C6.97917 5.80417 7.45 6 8 6Z"
                    fill="currentColor" />
            </svg>`
}

/**
 * Returns the HTML of the initials logo for an existing contact in the edit dialog.
 *
 * @param {Object} contact - Object with all contact information.
 * @param {string} initials - Initials of the contact.
 * @returns {string}
 */
function getExistingContactInitialsLogo(contact, initials) {
    return `<span class="avatar-bg-${contact.avatarColor}">
                    ${initials}
                </span>`
}

/**
 * Returns the HTML of the header description in the add contact dialog.
 *
 * @returns {string}
 */
function getAddNewContactDescription() {
    return `<img src="../assets/icons/main-logo-inverted.svg" alt="">
            <h2 id="dialogTitle">Add contact</h2>
            <p>Tasks are better with a team!</p>
            <hr class="dialog-decorative-line">`
}

/**
 * Returns the HTML of the header description in the edit contact dialog.
 *
 * @returns {string}
 */
function getEditContactDescription() {
    return `<img src="../assets/icons/main-logo-inverted.svg" alt="">
            <h2 id="dialogTitle">Edit Contact</h2>
            <hr class="dialog-decorative-line">
    `
}

/**
 * Returns the HTML of the form buttons (cancel and create) in the add contact dialog.
 *
 * @returns {string}
 */
function getAddNewContactFormButtons() {
    return `<button class="form-button form-secondary-button cancel-btn" type="button" onclick="closeAnimatedDialog('contactDialog');">
                <span>Cancel</span>
                <img src="../assets/icons/close-dark.svg" alt="">
            </button>
            <button class="form-button form-primary-button" onclick="addNewContact(event)" type="button">
                <span>Create Contact</span>
                <img src="../assets/icons/check.svg" alt="">
            </button>
    `
}

/**
 * Returns the HTML of the form buttons (delete and save) in the edit contact dialog.
 *
 * @param {Object} contact - Object with all contact information.
 * @returns {string}
 */
function getEditContactFormButtons(contact) {
    return `<button onclick="deleteContact('${contact.id}')" class="form-button form-secondary-button" type="button">
                <span>Delete</span>
            </button>
            <button onclick="editExistingContactListEntry('${contact.id}')" class="form-button form-primary-button" type="button">
                <span>Save</span>
                <img src="../assets/icons/check.svg" alt="">
            </button>
    `
}
