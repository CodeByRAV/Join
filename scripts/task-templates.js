// @ts-nocheck

function getTaskStartHtml(taskId) {
  return `<article class="task" data-task-id="${taskId}" tabindex="0" role="button" onclick="openTaskOverview('${taskId}')" onkeydown="openTaskWithKeyboard(event, '${taskId}')">`;
}

function getTaskEndHtml() {
  return `</article>`;
}

function getBoardTask(task) {
  return `
    <div class="task-text">
                <h3 class="task-title">Kochwelt Page & Recipe Recommender</h3>
                <p class="task-description">Create reusable HTML base templates for every developer to have the same function for general purposes</p>
    </div>`;
}

function getTaskCategory(taskName, backgroundColor) {
  return `<span class="task-category taskcategory-bg-${backgroundColor}">${taskName}</span>`;
}

function getTaskText(titleHtml, descriptionHtml) {
  return `<div class="task-text">
            ${titleHtml}
            ${descriptionHtml}
            </div>`;
}

function getTaskTitle(task) {
  return `<h3 class="task-title">${task.title}</h3>`;
}

function getTaskDescription(task) {
  return `<p class="task-description">${task.description}</p>`;
}

function getSubtaskProgress(completedTasks, totalTasks) {
  return `<label class="subtask-progress">
                <progress value="${completedTasks}" max="${totalTasks}"></progress>
                <span>${completedTasks} / ${totalTasks} Subtasks</span>
            </label>`;
}

function getSmallTaskUserIcon(initials, backgroundcolor, label) {
  return `<li class="small-initials-icon avatar-bg-${backgroundcolor}">
                <p role="img" aria-label="${label}">${initials}</p>
            </li>`;
}

function getAdditionalTaskInformation(icons, taskPriority) {
  return `<section class="task-additional-information">
                <ul id="assignedIcons" class="assigned-icons">
                    ${icons}
                </ul>
                <img class="priority-icon" src="../assets/icons/prio_${taskPriority}.svg" alt="${taskPriority} priority" />
            </section>`;
}

function getTaskOverviewStartHtml() {
  return `<div class="dialog-content-wrapper">
              <article class="task-overview">`;
}

function getTaskOverviewEndHtml() {
  return `</article></div>`;
}

function getDialogCloseBtn() {
  return `<button onclick="closeAnimatedDialog('taskDialog')" class="close-btn" aria-label="Close dialog">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                      d="M6.575 7.975L1.675 12.875C1.49167 13.0583 1.25833 13.15 0.975 13.15C0.691667 13.15 0.458333 13.0583 0.275 12.875C0.0916667 12.6917 0 12.4583 0 12.175C0 11.8917 0.0916667 11.6583 0.275 11.475L5.175 6.575L0.275 1.675C0.0916667 1.49167 0 1.25833 0 0.975C0 0.691667 0.0916667 0.458333 0.275 0.275C0.458333 0.0916667 0.691667 0 0.975 0C1.25833 0 1.49167 0.0916667 1.675 0.275L6.575 5.175L11.475 0.275C11.6583 0.0916667 11.8917 0 12.175 0C12.4583 0 12.6917 0.0916667 12.875 0.275C13.0583 0.458333 13.15 0.691667 13.15 0.975C13.15 1.25833 13.0583 1.49167 12.875 1.675L7.975 6.575L12.875 11.475C13.0583 11.6583 13.15 11.8917 13.15 12.175C13.15 12.4583 13.0583 12.6917 12.875 12.875C12.6917 13.0583 12.4583 13.15 12.175 13.15C11.8917 13.15 11.6583 13.0583 11.475 12.875L6.575 7.975Z"
                      fill="currentColor"
                  />
              </svg>
          </button>`;
}

function getOverviewTaskTitle(title) {
  return `<h3 class="overview-title" id="taskDialogTitle">${title}</h3>`;
}

function getOverviewTaskDescription(description) {
  return `<p class="overview-description">${description}</p>`;
}

function getOverviewDueDate(dueDate) {
  return `<div class="property-wrapper-horizontal">
              <span class="property-heading">Due Date:</span>
              <span>${dueDate}</span>
          </div>`;
}

function getOverviewPriority(priority, priorityName) {
  return `<div class="property-wrapper-horizontal">
              <span class="property-heading">Priority:</span>
              <div class="overview-status-wrapper">
                  <span>${priorityName}</span>
                  <img src="../assets/icons/prio_${priority}.svg" alt="" />
              </div>
          </div>`;
}

function getOverviewAssignedEntry(initials, contact) {
  return `<li class="overview-assigned-contact">
              <span class="medium-initials-icon avatar-bg-${contact.avatarColor}" aria-hidden="true">${initials}</span>
              <span class="overview-contact-name">${contact.name}</span>
          </li>`;
}

function getOverviewAssignedTo(assignedContacts) {
  return `<div class="overview-assigned-to">
              <span class="property-heading" id="assignedTitle">Assigned To:</span>
              <ul class="overview-assigned-contact-list" aria-labelledby="assignedTitle">${assignedContacts}</ul>
          </div>`;
}

function getOverviewSubtasks(subtaskentries) {
  return `<div>
            <span class="property-heading" id="subtaskTitle">Subtasks</span>
            <ul class="overview-subtasks-list" aria-labelledby="subtaskTitle">
                ${subtaskentries}
            </ul>
        </div>`;
}

function getOverviewSubtask(task, checkedstatus, subtaskIndex) {
  return `<li>
              <label class="overview-subtask checkbox" onchange="updateSubtaskStatus('${task.id}', ${subtaskIndex})">
                  <input type="checkbox" ${checkedstatus} class="overview-subtask-checkbox"/>
                  <span>${task.subtasks[subtaskIndex].name}</span>
              </label>
          </li>`;
}

function getOverviewControlButtons(taskId) {
  return `<ul class="task-options">
            <li>
                <button class="task-options-btn" onclick="delteTaskFromBoard('${taskId}')">
                    <img src="../assets/icons/delete.svg" alt="" />Delete
                </button>
            </li>
            <li>
                <button class="task-options-btn">
                    <img src="../assets/icons/edit.svg" alt="" />Edit
                </button>
            </li>
        </ul>`;
}

function getEmptySectionPlaceholder(sectionName) {
  return `<div class="empty-section">
              <p>No tasks ${sectionName}</p>
          </div>`;
}
