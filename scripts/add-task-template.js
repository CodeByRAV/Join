/**
 * Creates HTML template for the contact options in assigned to dropdown
 * @param {Object} contact - The contact to show
 * @returns {string} The HTML of the contact option
 */
function getTemplateContactDropdown(contact) {
  return ` 
    <label class="contact-option checkbox">
        <span class="contact-avatar avatar-bg-${contact.avatarColor}">${getInitials(contact.name)}</span>
            ${contact.name}
        <input type="checkbox" name="assigned-to" value="${contact.id}" onchange="renderSelectedContacts()">
    </label>
    `;
}

/**
 * Creates HTML template for the added subtasks
 * @param {Object} subtask - The current subtask
 * @param {number} i - The index of the subtask from the allSubtasks array
 * @returns {string} The HTML of the subtask
 */
function getTemplateSubtask(subtask, i) {
  return `
    <li>
      <span class="subtask-name" ondblclick="editSubtask(${i})">• ${subtask.name}</span>
      <div class="subtask-btn-wrapper">
      <button type="button" class="subtask-btn" onclick="editSubtask(${i})">
        <img src="../assets/icons/edit.svg" alt="Edit subtask">
      </button>
      <div class="subtask-separator"></div>
      <button type="button" class="subtask-btn" onclick="removeSubtask(${i})">
        <img src="../assets/icons/delete.svg" alt="Delete subtask">
      </button>
      </div>
    </li>
    `;
}

/**
 * Creates HTML template for editing a subtask, with an input field and buttons to delete or save.
 * @param {number} i - The index of the subtask from the allSubtasks array
 * @param {Object} subtask - The current subtask
 * @returns {string} The HTML of the edit field
 */
function getTemplateEditSubtask(i, subtask) {
    return `
      <input type='text' onkeydown="replaceSubtaskWhenPressingEnter(event, ${i})" id="subtask${i}" value="${subtask.name}">
      <div class="subtask-edit-actions">
      <button type="button" class="subtask-btn" onclick="removeSubtask(${i})">
        <img src="../assets/icons/delete.svg" alt="Delete subtask">
      </button>
      <div class="subtask-separator"></div>
      <button type="button" class="subtask-btn" onclick="replaceSubtask(${i})">
        <img src="../assets/icons/add-task/subtask-check.svg" alt="Save subtask">
      </button>
      </div>
      `;
}

/**
 * Creates HTML template for the round avatar with the initials of a contact.
 * @param {Object} contact - The contact whose avatar is shown
 * @returns {string} The HTML of the avatar
 */
function getTemplateContactAvatar(contact) {
    return `
      <span class="contact-avatar avatar-bg-${contact.avatarColor}">${getInitials(contact.name)}</span>
   `;
}
