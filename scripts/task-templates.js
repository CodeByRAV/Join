// @ts-nocheck

function getTaskStartHtml() {
  return `<article class="task" tabindex="0" role="button">`;
}

function getTaskEndHtml() {
  return `</article>`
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

function getSmallTaskUserIcon(initials, backgroundcolor) {
  return `<li class="small-initials-icon avatar-bg-${backgroundcolor}">
                <p>${initials}</p>
            </li>`;
}

function getAdditionalTaskInformation(icons, taskPriority) {
  return `<section class="task-additional-information">
                <ul id="assignedIcons" class="assigned-icons">
                    ${icons}
                </ul>
                <img class="priority-icon" src="../assets/icons/prio_${taskPriority}.svg" alt="" />
            </section>`;
}
