function getTemplateContactDropdown(contact) {
  return ` 
    <label class="contact-option checkbox">
        <span class="contact-avatar avatar-bg-${contact.avatarColor}">${getInitials(contact.name)}</span>
            ${contact.name}
        <input type="checkbox" name="assigned-to" value="${contact.id}" onchange="renderSelectedContacts()">
    </label>
    `;
}

function getTemplateSubtask(subtask, i) {
  return `
    <li>
      - ${subtask.name}
      <button type="button" class="subtask-edit-btn" onclick="editSubtask(${i})">
        <img src="../assets/icons/edit.svg" alt="Edit subtask">
      </button>
      <div class="subtask-separator"></div>
      <button type="button" class="subtask-delete-btn" onclick="removeSubtask(${i})">
        <img src="../assets/icons/delete.svg" alt="Delete subtask">
      </button>
    </li>
    `;
}

function getTemplateEditSubtask(i, subtask) {
    return `
      <input type='text' onkeydown="replaceSubtaskWhenPressingEnter(event, ${i})" id="subtask${i}" value="${subtask.name}">
      <div class="subtask-edit-actions">
      <button type="button" class="subtask-delete-btn" onclick="removeSubtask(${i})">
        <img src="../assets/icons/delete.svg" alt="Delete subtask">
      </button>
      <div class="subtask-separator"></div>
      <button type="button" class="subtask-save-btn" onclick="replaceSubtask(${i})">
        <img src="../assets/icons/add-task/subtask-check.svg" alt="Save subtask">
      </button>
      </div>
      `;
}

function getTemplateContactAvatar(contact) {
    return `
      <span class="contact-avatar avatar-bg-${contact.avatarColor}">${getInitials(contact.name)}</span>
   `;
}
