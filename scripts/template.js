function getTemplateContactDropdown(contact) {
    return `
        <button type="button">
            <span class="contact-avatar avatar-bg-${contact.avatarColor}">${getInitials(contact.name)}</span>
            ${contact.name}
        </button>
    `;
}