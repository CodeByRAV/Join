
function getContactSeparator(char) {
    return `<h2 class="contact-separator">${char}</h2>
            <hr class="separator-line">`
}

function getContactPreview(initials, contact) {
    return `<button class="contact-preview">
                <p class="contact-icon avatar-bg-${contact.avatarColor}">
                    ${initials}
                </p>
                <div class="contact-information">
                    <p class="contact-name">${contact.name}</p>
                    <p class="contact-email">${contact.email}</p>
                </div>
            </button>`
}

function getCreateBtn() {
    return `<button class="btn create-btn" onclick="openDialog('contact-dialog')"><img src="../assets/icons/person_add.svg"
            alt="add new contact"></button>`
}