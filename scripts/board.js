/**
 * Inits all board functions.
 *
 * @returns {Promise<void>}
 */
async function initBoard() {
  await init();
  await loadBoardDataFromDatabase();
  renderTasksToBoard();
  bindBoradPageEventListeners();
  bindBoardDragEvents();
}

/**
 * Binds eventlisteners to board page.
 *
 * @returns {void}
 */
function bindBoradPageEventListeners() {
  const dialogRef = document.getElementById("taskDialog");
  if (!(dialogRef instanceof HTMLDialogElement)) return;
  document.addEventListener("click", (event) => closeDialogOnOutsideClick(event, "taskDialog"));
  dialogRef.addEventListener("cancel", (event) => closeDialogAnimatedOnCancel(event, "taskDialog"));
}

/**
 * Renders task previews into the matching status list at the board.
 *
 * @param {Task[]} renderTasks
 * @returns {void}
 */
function renderTaskPreviews(renderTasks) {
  for (const task of renderTasks) {
    let listRef = document.getElementById(getTaskStatusId(task.status));
    if (!listRef) continue;
    listRef.innerHTML += getTaskPreview(task);
  }
}

/**
 * Renders all matching task previews. Empty columns get a placeholder.
 *
 * @returns {void}
 */
function renderTasksToBoard() {
  clearAllLists();
  const searchbarRef = document.getElementById("searchbar");
  if (!(searchbarRef instanceof HTMLInputElement)) return;
  const searchValue = searchbarRef.value.trim().toLowerCase();
  if (searchValue === "") {
    renderTaskPreviews(tasks);
  } else {
    const matchingTasks = getMatchingTasks(searchValue);
    renderTaskPreviews(matchingTasks);
  }
  addPlaceholderForEmptySections();
}

/**
 * Returns all tasks that match the search value.
 *
 * @param {string} searchValue
 * @returns {Task[]}
 */
function getMatchingTasks(searchValue) {
  let matchingTasks = [];
  for (const task of tasks) {
    if (task.description?.toLowerCase().includes(searchValue) || task.title.toLowerCase().includes(searchValue)) {
      matchingTasks.push(task);
    }
  }
  return matchingTasks;
}

/**
 * Clears all board lists.
 *
 * @returns {void}
 */
function clearAllLists() {
  document.getElementById("toDo")?.replaceChildren();
  document.getElementById("inProgress")?.replaceChildren();
  document.getElementById("awaitFeedback")?.replaceChildren();
  document.getElementById("done")?.replaceChildren();
}

/**
 * Adds a placeholder for a column, if there is no task preview inside.
 *
 * @returns {void}
 */
function addPlaceholderForEmptySections() {
  addPlaceholderIfEmpty("toDo", "To do");
  addPlaceholderIfEmpty("inProgress", "in progress");
  addPlaceholderIfEmpty("awaitFeedback", "in await feedback");
  addPlaceholderIfEmpty("done", "done");
}

/**
 * Sets an palceholder when the list is empty.
 *
 * @param {string} listId
 * @param {string} sectionName
 * @returns {void}
 */
function addPlaceholderIfEmpty(listId, sectionName) {
  const listRef = document.getElementById(listId);
  if (listRef && !listRef.hasChildNodes()) listRef.innerHTML += getEmptySectionPlaceholder(sectionName);
}

/**
 * Returns the ID for the board lists according to the task status.
 *
 * @param {string} taskStatus
 * @returns {string}
 */
function getTaskStatusId(taskStatus) {
  switch (taskStatus.toLowerCase()) {
    case "todo":
      return "toDo";
    case "inprogress":
      return "inProgress";
    case "awaitfeedback":
      return "awaitFeedback";
    case "done":
      return "done";
    default:
      return "";
  }
}

/**
 * Returns the HTML of a task preview.
 *
 * @param {Task} task
 * @returns {string}
 */
function getTaskPreview(task) {
  let taskHtml = "";
  taskHtml += getTaskStartHtml(task.id);
  taskHtml += getStyledTaskCategory(task);
  taskHtml += getStyledTaskText(task);
  taskHtml += getStyledSubtaskProgress(task);
  taskHtml += getStyledAdditionalTaskInformation(task);
  return taskHtml;
}

/**
 * Returns the styled category label of a task.
 *
 * @param {Task} task
 * @returns {string}
 */
function getStyledTaskCategory(task) {
  switch (task.category) {
    case "technicalTask":
      return getTaskCategory("Technical Task", "cyan");
    case "userStory":
      return getTaskCategory("User Story", "blue");
    default:
      return "";
  }
}

/**
 * Returns the styled text of a task.
 *
 * @param {Task} task
 * @returns {string}
 */
function getStyledTaskText(task) {
  let title = getTaskTitle(task);
  let description = "";
  if (task.description ?? false) description = getTaskDescription(task);
  return getTaskText(title, description);
}

/**
 * Returns the styled subtask progress of a task. Returns an emptystring if there are no subtasks.
 *
 * @param {Task} task
 * @returns {string}
 */
function getStyledSubtaskProgress(task) {
  let totalSubtasks = task.subtasks.length;
  if (totalSubtasks > 0) {
    const completedTasks = getAmountOfCompletedSubtasks(task.subtasks);
    return getSubtaskProgress(completedTasks, totalSubtasks);
  }
  return "";
}

/**
 * Returns the amount of completed subtasks of a task.
 *
 * @param {Subtask[]} subtasks
 * @returns {number}
 */
function getAmountOfCompletedSubtasks(subtasks) {
  let amountOfCompletedSubtasks = 0;
  for (const subtask of subtasks) {
    if (subtask.isDone) amountOfCompletedSubtasks += 1;
  }
  return amountOfCompletedSubtasks;
}

/**
 * Returns the contact logos the task is assigned to. If there are more than 5 a placeholder for the exceeding icons is set.
 *
 * @param {Task} task
 * @returns {string}
 */
function getAssigendContactLogos(task) {
  let listOfContactSymbols = "";
  listOfContactSymbols = getContactSymbolsSelection(task);
  if (task.assignedTo.length > 5) listOfContactSymbols += addExtraIconForHighAssignedCounter(task);
  return listOfContactSymbols;
}

/**
 * Returns the assigned contacts and priority as icons of a task.
 *
 * @param {Task} task
 * @returns {string}
 */
function getStyledAdditionalTaskInformation(task) {
  const contactSymbols = getAssigendContactLogos(task);

  return getAdditionalTaskInformation(contactSymbols, task.priority);
}

/**
 * Returns an icon as placeholder for the overamount of contact that cannot be dispalyed.
 *
 * @param {Task} task
 * @returns {string}
 */
function addExtraIconForHighAssignedCounter(task) {
  const overamount = task.assignedTo.length - 5;
  const icontext = overamount > 9 ? "9+" : `+${overamount}`;
  return getSmallTaskUserIcon(icontext, "grey", `${overamount} more contacts`);
}

/**
 * Returns the contact symbols of a maximun of 5 contacts.
 *
 * @param {Task} task
 * @returns {string}
 */
function getContactSymbolsSelection(task) {
  let listOfContactSymbols = "";
  for (const contactId of task.assignedTo.slice(0, 5)) {
    const contact = getElementWithId(contacts, contactId);
    if (!contact) continue;
    const initials = getInitials(contact.name);
    listOfContactSymbols += getSmallTaskUserIcon(initials, contact.avatarColor, contact.name);
  }
  return listOfContactSymbols;
}

/**
 * Returns the HTML of the task overview dialog.
 *
 * @param {Task} task
 * @returns {string}
 */
function renderTaskOverviewDialog(task) {
  let dialogHtml = "";
  dialogHtml += getDialogCloseBtn();
  dialogHtml += getTaskOverviewStartHtml();
  dialogHtml += getTaskOverviewContent(task);
  dialogHtml += getTaskOverviewEndHtml();
  dialogHtml += getOverviewControlButtons(task.id);
  return dialogHtml;
}

/**
 * Returns the task content for the overview dialog. If something doenst exist it will not be palced into the dialog.
 *
 * @param {Task} task
 * @returns {string}
 */
function getTaskOverviewContent(task) {
  let taskContent = "";
  taskContent += getStyledTaskCategory(task);
  taskContent += getOverviewTaskTitle(task.title);
  if (task.description ?? false) taskContent += getOverviewTaskDescription(task.description);
  taskContent += getOverviewDueDate(task.dueDate);
  if (task.priority) taskContent += getOverviewPriority(task.priority, capitalizeWord(task.priority));
  if (task.assignedTo.length > 0) taskContent += getOverviewAssignedContactList(task);
  if (task.subtasks.length > 0) taskContent += getOverviewSubtaskList(task);
  return taskContent;
}

/**
 * Returns the styled assigned to list for the task overview dialog.
 *
 * @param {Task} task
 * @returns {string}
 */
function getOverviewAssignedContactList(task) {
  const assignedContacts = getAllAssingedContactsForTaskOverview(task);
  return getOverviewAssignedTo(assignedContacts);
}

/**
 * Returns all assigned contacts with icon and name to the dialog.
 *
 * @param {Task} task
 * @returns {string}
 */
function getAllAssingedContactsForTaskOverview(task) {
  let listOfAssignedContacts = "";
  for (const contactId of task.assignedTo) {
    const contact = getElementWithId(contacts, contactId);
    if (!contact) continue;
    const initials = getInitials(contact.name);
    listOfAssignedContacts += getOverviewAssignedEntry(initials, contact);
  }
  return listOfAssignedContacts;
}

/**
 * Returns the styled list with all subtasks.
 *
 * @param {Task} task
 * @returns {string}
 */
function getOverviewSubtaskList(task) {
  const subtaskList = getStyledOverviewSubtasks(task);
  return getOverviewSubtasks(subtaskList);
}

/**
 * Returns all subtasks with its status.
 *
 * @param {Task} task
 * @returns {string}
 */
function getStyledOverviewSubtasks(task) {
  let styledSubtasks = "";
  for (let subtaskIndex = 0; subtaskIndex < task.subtasks.length; subtaskIndex++) {
    const checkedstatus = task.subtasks[subtaskIndex].isDone === true ? "checked" : "";
    styledSubtasks += getOverviewSubtask(task, checkedstatus, subtaskIndex);
  }
  return styledSubtasks;
}

/**
 * Opens the task overview dialog.
 *
 * @param {string} taskId
 * @returns {void}
 */
function openTaskOverview(taskId) {
  const task = getElementWithId(tasks, taskId);
  let dialogRef = document.getElementById("taskDialog");
  if (!(dialogRef instanceof HTMLDialogElement) || !task) return;
  dialogRef.innerHTML = renderTaskOverviewDialog(task);
  openDialog("taskDialog");
}

/**
 * Returns an copy of the task with the inverted subtask status of the chosen subtask if the subtask exists.
 *
 *
 * @param {string} id
 * @param {number} subtaskIndex
 * @returns {Task|undefined}
 */
function changeSubtaskStatus(id, subtaskIndex) {
  const task = structuredClone(getElementWithId(tasks, id));
  if (!task) return;
  let subtaskStatus = task.subtasks[subtaskIndex]?.isDone;
  if (subtaskStatus === undefined) return;
  task.subtasks[subtaskIndex].isDone = subtaskStatus === true ? false : true;
  return task;
}

/**
 * Reverts the subtaskstatuschange in the HTML.
 *
 * @param {number} subtaskIndex
 * @returns {void}
 */
function revetSubtaskStatuschangeOnUpdateError(subtaskIndex) {
  const subtaskInputs = document.querySelectorAll(".overview-subtask-checkbox");
  const subtaskStatus = subtaskInputs[subtaskIndex];
  if (!(subtaskStatus instanceof HTMLInputElement)) return;
  subtaskStatus.checked = !subtaskStatus.checked;
}

/**
 * Updates the subtask status in the db and the local array. If it fails it resets the checkbox change and sohws an error toast.
 *
 * @param {string} id
 * @param {number} subtaskIndex
 * @returns {Promise<void>}
 */
async function updateSubtaskStatus(id, subtaskIndex) {
  const changedTask = changeSubtaskStatus(id, subtaskIndex);
  if(!changedTask) return;
  try {
    await updateTaskInDatabase("tasks", tasks, changedTask);
    renderTasksToBoard();
  } catch (error) {
    revetSubtaskStatuschangeOnUpdateError(subtaskIndex);
    showToast("Something went wrong. Please try again later.");
  }
}

/**
 * Deletes the task from the board, the db and the local array.
 * When it fails it shows a toast and enables the button.
 *
 * @param {string} taskId
 * @returns {Promise<void>}
 */
async function delteTaskFromBoard(taskId) {
  const task = getElementWithId(tasks, taskId);
  if (!task) throw new Error("Task cannot be found");
  try {
    setButtonsDisabledStatus(true, ".task-options-btn");
    await deleteEntryFromDatabase("tasks", tasks, task);
    closeAnimatedDialog("taskDialog");
    renderTasksToBoard();
    showToast("Task successfully deleted!");
  } catch (error) {
    showToast("Something went wrong. Please try again later.");
    setButtonsDisabledStatus(false, ".task-options-btn");
  }
}

/**
 * Sets disabled status of buttons.
 *
 * @param {boolean} disabledStatus
 * @param {string} querySelector
 * @returns {void}
 */
function setButtonsDisabledStatus(disabledStatus, querySelector) {
  const buttons = document.querySelectorAll(querySelector);
  for (const btn of buttons) {
    if (btn instanceof HTMLButtonElement) btn.disabled = disabledStatus;
  }
}

/**
 * Opens the Taskdialog with enter and space.
 *
 * @param {KeyboardEvent} event
 * @param {string} taskId
 * @returns {void}
 */
function openTaskWithKeyboard(event, taskId) {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    openTaskOverview(taskId);
  }
}

/**
 * Closes the dialog, when clicking on the backdrop.
 *
 * @param {MouseEvent} event
 * @param {string} dialogId
 * @returns {void}
 */
function closeDialogOnOutsideClick(event, dialogId) {
  const dialogRef = document.getElementById(dialogId);
  if (event.target === dialogRef) closeAnimatedDialog(dialogId);
}

/**
 * Animates the closing progress of an HTML dialog.
 *
 * @param {string} dialogId
 * @returns {void}
 */
function closeAnimatedDialog(dialogId) {
  const dialogRef = document.getElementById(dialogId);
  if (dialogRef instanceof HTMLDialogElement && dialogRef.open) {
    dialogRef.classList.add("close");
    dialogRef.addEventListener("animationend", () => closeDialog(dialogId), { once: true });
  }
}

/**
 * Closes the dialog animated on cancel event.
 *
 * @param {Event} event
 * @param {string} dialogId
 * @returns {void}
 */
function closeDialogAnimatedOnCancel(event, dialogId) {
  event.preventDefault();
  closeAnimatedDialog(dialogId);
}
