
function getContactSeparator(char) {
    return `<h2 class="contact-separator">${char}</h2>
            <hr class="separator-line">`
}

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

function getDetailedContactView(contact, initials, phonenumberdetails) {
    return `<section class="contact-detail">
                <div class="contact-detail-header">
                    <p class="initials-icon initials-medium-icon avatar-bg-${contact.avatarColor}">${initials}
                    </p>
                    <div class="name-styling-wrapper">
                        <p class="contact-detail-name">${contact.name}</p>
                        <ul class="desktop-options">
                            <li>
                                <button class="desktop-options-btn"><img src="../assets/icons/edit.svg"
                                        alt="">Edit</button>
                            </li>
                            <li>
                                <button class="desktop-options-btn"><img src="../assets/icons/delete.svg"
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
                ${phonenumberdetails}
            </section>
            `
}

function getPhonenumberDetails(contact) {
    return `<div class="contact-detail-item">
                <p class="contact-detail-label">Phone</p>
                <p class="contact-detail-number">${contact.phonenumber}</p>
            </div>`
}

function getCreateBtn() {
    return `<button class="contacts-mobile-btn" onclick="openDialog('contact-dialog')"><span class="create-btn-text">Add new contact</span><img src="../assets/icons/person_add.svg"
            alt="add new contact"></button>`
}

function getContactEditButton() {
    
}

function getContactDetailsCloseButton() {
    return ``
}