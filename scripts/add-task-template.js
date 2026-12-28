function getTemplateContactDropdown(contact) {
  return ` 
    <label class="contact-option">
        <span class="contact-avatar avatar-bg-${contact.avatarColor}">${getInitials(contact.name)}</span>
            ${contact.name}
        <input type="checkbox" name="assigned-to" value="${contact.id}">
    </label>
    `;
}

function getTemplateSubtask(subtask) {
  return `<li>${subtask.name}</li>`;
}
