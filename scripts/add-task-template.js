function getTemplateContactDropdown(contact) {
  return ` 
    <label class="contact-option checkbox">
        <span class="contact-avatar avatar-bg-${contact.avatarColor}">${getInitials(contact.name)}</span>
            ${contact.name}
        <input type="checkbox" name="assigned-to" value="${contact.id}">
    </label>
    `;
}

function getTemplateSubtask(subtask, i) {
  return `
    <li>
      - ${subtask.name}
      <button type="button" class="subtask-edit-btn">
        <img src="../assets/icons/edit.svg" alt="Edit subtask">
      </button>
      <div class="subtask-separator"></div>
      <button type="button" class="subtask-delete-btn" onclick="removeSubtask(${i})">
        <img src="../assets/icons/delete.svg" alt="Delete subtask">
      </button>
    </li>
    `;
}
