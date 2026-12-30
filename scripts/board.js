// @ts-nocheck

async function initBoard() {
  await init();
  await loadBoardDataFromDatabase();
  renderTasksToBoard();
  bindBoradPageEventListeners();
}

function bindBoradPageEventListeners() {
  const dialogRef = document.getElementById("taskDialog");
  if (!(dialogRef instanceof HTMLDialogElement)) return;
  document.addEventListener("click", (event) => closeDialogOnOutsideClick(event, "taskDialog"));
  dialogRef.addEventListener("cancel", (event) => closeDialogAnimatedOnCancel(event, "taskDialog"));
}

function renderTaskPreviews(renderTasks) {
  for (const task of renderTasks) {
    let listRef = document.getElementById(getTaskStatusId(task.status));
    listRef.innerHTML += getTaskPreview(task);
  }
}

function renderTasksToBoard() {
  clearAllLists();
  const searchbarRef = document.getElementById("searchbar");
  const searchValue = searchbarRef.value.trim().toLowerCase();
  if (searchValue === "") {
    renderTaskPreviews(tasks);
  } else {
    const matchingTasks = getMatchingTasks(searchValue);
    renderTaskPreviews(matchingTasks);
  }
  addPlaceholderForEmptySections();
}

function getMatchingTasks(searchValue) {
  let matchingTasks = [];
  for (const task of tasks) {
    if (task.description.toLowerCase().includes(searchValue) || task.title.toLowerCase().includes(searchValue)) {
      matchingTasks.push(task);
    }
  }
  return matchingTasks;
}

function clearAllLists() {
  document.getElementById("toDo").replaceChildren();
  document.getElementById("inProgress").replaceChildren();
  document.getElementById("awaitFeedback").replaceChildren();
  document.getElementById("done").replaceChildren();
}

function addPlaceholderForEmptySections() {
  const toDoListRef = document.getElementById("toDo");
  const inProgressListRef = document.getElementById("inProgress");
  const awaitFeedbackListRef = document.getElementById("awaitFeedback");
  const doneListRef = document.getElementById("done");
  if (!toDoListRef.hasChildNodes()) toDoListRef.innerHTML += getEmptySectionPlaceholder("To do");
  if (!inProgressListRef.hasChildNodes()) inProgressListRef.innerHTML += getEmptySectionPlaceholder("in progress");
  if (!awaitFeedbackListRef.hasChildNodes()) awaitFeedbackListRef.innerHTML += getEmptySectionPlaceholder("in await feedback");
  if (!doneListRef.hasChildNodes()) doneListRef.innerHTML += getEmptySectionPlaceholder("done");
}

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
  }
}

function getTaskPreview(task) {
  let taskHtml = "";
  taskHtml += getTaskStartHtml(task.id);
  taskHtml += getStyledTaskCategory(task);
  taskHtml += getStyledTaskText(task);
  taskHtml += getStyledSubtaskProgress(task);
  taskHtml += getStyledAdditionalTaskInformation(task);
  return taskHtml;
}

function getStyledTaskCategory(task) {
  switch (task.category) {
    case "technicalTask":
      return getTaskCategory("Technical Task", "cyan");
    case "userStory":
      return getTaskCategory("User Story", "blue");
    default:
      return categoryHtml;
  }
}

function getStyledTaskText(task) {
  let textHtml = "";
  let title = getTaskTitle(task);
  let description = "";
  if (task.description ?? false) description = getTaskDescription(task);
  return getTaskText(title, description);
}

function getStyledSubtaskProgress(task) {
  let totalSubtasks = task.subtasks.length;
  if (totalSubtasks > 0) {
    const completedTasks = getAmountOfCompletedSubtasks(task.subtasks);
    return getSubtaskProgress(completedTasks, totalSubtasks);
  }
  return "";
}

function getAmountOfCompletedSubtasks(subtasks) {
  let amountOfCompletedSubtasks = 0;
  for (const subtask of subtasks) {
    if (subtask.isDone) amountOfCompletedSubtasks += 1;
  }
  return amountOfCompletedSubtasks;
}

function getAssigendContactLogos(task) {
  let listOfContactSymbols = "";
  listOfContactSymbols = getContactSymbolsSelection(task);
  if (task.assignedTo.length > 5) listOfContactSymbols += addExtraIconForHighAssignedCounter(task);
  return listOfContactSymbols;
}

function getStyledAdditionalTaskInformation(task) {
  const contactSymbols = getAssigendContactLogos(task);

  return getAdditionalTaskInformation(contactSymbols, task.priority);
}

function addExtraIconForHighAssignedCounter(task) {
  const overamount = task.assignedTo.length - 5;
  const icontext = overamount > 9 ? "9+" : `+${overamount}`;
  return getSmallTaskUserIcon(icontext, "grey", `${overamount} more contacts`);
}

function getContactSymbolsSelection(task) {
  let listOfContactSymbols = "";
  for (const contactId of task.assignedTo.slice(0, 5)) {
    const contact = getElementWithId(contacts, contactId);
    const initials = getInitials(contact.name);
    listOfContactSymbols += getSmallTaskUserIcon(initials, contact.avatarColor, contact.name);
  }
  return listOfContactSymbols;
}

function renderTaskOverviewDialog(task) {
  let dialogHtml = "";
  dialogHtml += getDialogCloseBtn();
  dialogHtml += getTaskOverviewStartHtml();
  dialogHtml += getTaskOverviewContent(task);
  dialogHtml += getTaskOverviewEndHtml();
  dialogHtml += getOverviewControlButtons(task.id);
  return dialogHtml;
}

function getTaskOverviewContent(task) {
  let taskContent = "";
  taskContent += getStyledTaskCategory(task);
  taskContent += getOverviewTaskTitle(task.title);
  if (task.description ?? false) taskContent += getOverviewTaskDescription(task.description);
  taskContent += getOverviewDueDate(task.dueDate);
  taskContent += getOverviewPriority(task.priority, capitalizeWord(task.priority));
  if (task.assignedTo.length > 0) taskContent += getOverviewAssignedContactList(task);
  if (task.subtasks.length > 0) taskContent += getOverviewSubtaskList(task);
  return taskContent;
}

function getOverviewAssignedContactList(task) {
  const assignedContacts = getAllAssingedContactsForTaskOverview(task);
  return getOverviewAssignedTo(assignedContacts);
}

function getAllAssingedContactsForTaskOverview(task) {
  let listOfAssignedContacts = "";
  for (const contactId of task.assignedTo) {
    const contact = getElementWithId(contacts, contactId);
    const initials = getInitials(contact.name);
    listOfAssignedContacts += getOverviewAssignedEntry(initials, contact);
  }
  return listOfAssignedContacts;
}

function getOverviewSubtaskList(task) {
  const subtaskList = getStyledOverviewSubtasks(task);
  return getOverviewSubtasks(subtaskList);
}

function getStyledOverviewSubtasks(task) {
  let styledSubtasks = "";
  for (let subtaskIndex = 0; subtaskIndex < task.subtasks.length; subtaskIndex++) {
    const checkedstatus = task.subtasks[subtaskIndex].isDone === true ? "checked" : "";
    styledSubtasks += getOverviewSubtask(task, checkedstatus, subtaskIndex);
  }
  return styledSubtasks;
}

function openTaskOverview(taskId) {
  const task = getElementWithId(tasks, taskId);
  let dialogRef = document.getElementById("taskDialog");
  if (!(dialogRef instanceof HTMLDialogElement)) return;
  dialogRef.innerHTML = renderTaskOverviewDialog(task);
  openDialog("taskDialog");
}

function changeSubtaskStatus(id, subtaskIndex) {
  const task = structuredClone(getElementWithId(tasks, id));
  let subtaskStatus = task.subtasks[subtaskIndex]?.isDone;
  if (subtaskStatus === undefined) return;
  task.subtasks[subtaskIndex].isDone = subtaskStatus === true ? false : true;
  return task;
}

function revetSubtaskStatuschangeOnUpdateError(subtaskIndex) {
  const subtaskInputs = document.querySelectorAll(".overview-subtask-checkbox");
  const subtaskStatus = subtaskInputs[subtaskIndex];
  subtaskStatus.checked = !subtaskStatus.checked;
}

async function updateSubtaskStatus(id, subtaskIndex) {
  const changedTask = changeSubtaskStatus(id, subtaskIndex);
  try {
    await updateTaskInDatabase("tasks", tasks, changedTask);
    renderTasksToBoard();
  } catch (error) {
    revetSubtaskStatuschangeOnUpdateError(subtaskIndex);
    showToast("Something went wrong. Please try again later.");
  }
}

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

function openTaskWithKeyboard(event, taskId) {
  if (event.key === "Enter" || event.key === " "){
    event.preventDefault();
    openTaskOverview(taskId)
  }
}