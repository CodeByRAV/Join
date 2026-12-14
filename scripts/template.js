
function getContactSeparator(char) {
    return `<h2 class="contact-separator">${char}</h2>`
}

function getContactPreview(initials, contact, color) {
    return `<button class="contact-preview">
                <p class="contact-icon .${color}">
                    ${initials}
                </p>
                <div class="contact-information">
                    <p class="contact-name">${contact.name}</p>
                    <p class="contact-email">${contact.email}</p>
                </div>
            </button>`
}

function getCreateBtn() {
    return `<button class="create-btn" onclick="openDialog('contact-dialog')"><img src="../assets/icons/person_add.svg"
            alt="simplified logo of an person with an plus symbol"></button>`
}