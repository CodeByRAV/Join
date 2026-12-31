// @ts-nocheck

/**
 * State of the current pointer interaction on a task card.
 * @typedef {Object} ActiveDrag
 * @property {string} taskId - Id of the pressed task.
 * @property {HTMLElement} card - The pressed task card.
 * @property {number} pointerId - Id of the pointer that pressed the card.
 * @property {string} pointerType - Type of the pointer: mouse, touch or pen.
 * @property {number} startX - Horizontal pointer position at press.
 * @property {number} startY - Vertical pointer position at press.
 * @property {boolean} isDragging - True once the drag has started.
 * @property {number|undefined} pressTimer - Timer for the long press on touch.
 */

/** @type {ActiveDrag|null} */
let activeDrag = null;
let isClickSuppressed = false;
const DRAG_START_DISTANCE_PX = 8;
const LONG_PRESS_MS = 180;

/**
 * Inits all board functions.
 *
 * @returns {*}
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
 * @returns {*}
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
 * @param {*} renderTasks
 * @returns {*}
 */
function renderTaskPreviews(renderTasks) {
  for (const task of renderTasks) {
    let listRef = document.getElementById(getTaskStatusId(task.status));
    listRef.innerHTML += getTaskPreview(task);
  }
}

/**
 * Renders all matching task previews. Empty columns get a placeholder.
 *
 * @returns {*}
 */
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

/**
 * Returns all tasks that match the search value.
 *
 * @param {*} searchValue
 * @returns {*}
 */
function getMatchingTasks(searchValue) {
  let matchingTasks = [];
  for (const task of tasks) {
    if (task.description.toLowerCase().includes(searchValue) || task.title.toLowerCase().includes(searchValue)) {
      matchingTasks.push(task);
    }
  }
  return matchingTasks;
}

/**
 * Clears all board lists.
 *
 * @returns {*}
 */
function clearAllLists() {
  document.getElementById("toDo").replaceChildren();
  document.getElementById("inProgress").replaceChildren();
  document.getElementById("awaitFeedback").replaceChildren();
  document.getElementById("done").replaceChildren();
}

/**
 * Adds a placeholder for a column, if there is no task preview inside.
 *
 * @returns {*}
 */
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

/**
 * Returns the ID for the board lists according to the task status.
 *
 * @param {*} taskStatus
 * @returns {*}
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
  }
}

/**
 * Returns the HTML of a task preview.
 *
 * @param {*} task
 * @returns {*}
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
 * @param {*} task
 * @returns {*}
 */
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

/**
 * Returns the styled text of a task.
 *
 * @param {*} task
 * @returns {*}
 */
function getStyledTaskText(task) {
  let textHtml = "";
  let title = getTaskTitle(task);
  let description = "";
  if (task.description ?? false) description = getTaskDescription(task);
  return getTaskText(title, description);
}

/**
 * Returns the styled subtask progress of a task. Returns an emptystring if there are no subtasks.
 *
 * @param {*} task
 * @returns {*}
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
 * @param {*} subtasks
 * @returns {*}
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
 * @param {*} task
 * @returns {*}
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
 * @param {*} task
 * @returns {*}
 */
function getStyledAdditionalTaskInformation(task) {
  const contactSymbols = getAssigendContactLogos(task);

  return getAdditionalTaskInformation(contactSymbols, task.priority);
}

/**
 * Returns an icon as placeholder for the overamount of contact that cannot be dispalyed.
 *
 * @param {*} task
 * @returns {*}
 */
function addExtraIconForHighAssignedCounter(task) {
  const overamount = task.assignedTo.length - 5;
  const icontext = overamount > 9 ? "9+" : `+${overamount}`;
  return getSmallTaskUserIcon(icontext, "grey", `${overamount} more contacts`);
}

/**
 * Returns the contact symbols of a maximun of 5 contacts.
 *
 * @param {*} task
 * @returns {*}
 */
function getContactSymbolsSelection(task) {
  let listOfContactSymbols = "";
  for (const contactId of task.assignedTo.slice(0, 5)) {
    const contact = getElementWithId(contacts, contactId);
    const initials = getInitials(contact.name);
    listOfContactSymbols += getSmallTaskUserIcon(initials, contact.avatarColor, contact.name);
  }
  return listOfContactSymbols;
}

/**
 * Returns the HTML of the task overview dialog.
 *
 * @param {*} task
 * @returns {*}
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
 * @param {*} task
 * @returns {*}
 */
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

/**
 * Returns the styled assigned to list for the task overview dialog.
 *
 * @param {*} task
 * @returns {*}
 */
function getOverviewAssignedContactList(task) {
  const assignedContacts = getAllAssingedContactsForTaskOverview(task);
  return getOverviewAssignedTo(assignedContacts);
}

/**
 * Returns all assigned contacts with icon and name to the dialog.
 *
 * @param {*} task
 * @returns {*}
 */
function getAllAssingedContactsForTaskOverview(task) {
  let listOfAssignedContacts = "";
  for (const contactId of task.assignedTo) {
    const contact = getElementWithId(contacts, contactId);
    const initials = getInitials(contact.name);
    listOfAssignedContacts += getOverviewAssignedEntry(initials, contact);
  }
  return listOfAssignedContacts;
}

/**
 * Returns the styled list with all subtasks.
 *
 * @param {*} task
 * @returns {*}
 */
function getOverviewSubtaskList(task) {
  const subtaskList = getStyledOverviewSubtasks(task);
  return getOverviewSubtasks(subtaskList);
}

/**
 * Returns all subtasks with its status.
 *
 * @param {*} task
 * @returns {*}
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
 * @param {*} taskId
 * @returns {*}
 */
function openTaskOverview(taskId) {
  const task = getElementWithId(tasks, taskId);
  let dialogRef = document.getElementById("taskDialog");
  if (!(dialogRef instanceof HTMLDialogElement)) return;
  dialogRef.innerHTML = renderTaskOverviewDialog(task);
  openDialog("taskDialog");
}

/**
 * Returns an copy of the task with the inverted subtask status of the chosen subtask if the subtask exists.
 *
 *
 * @param {*} id
 * @param {*} subtaskIndex
 * @returns {*}
 */
function changeSubtaskStatus(id, subtaskIndex) {
  const task = structuredClone(getElementWithId(tasks, id));
  let subtaskStatus = task.subtasks[subtaskIndex]?.isDone;
  if (subtaskStatus === undefined) return;
  task.subtasks[subtaskIndex].isDone = subtaskStatus === true ? false : true;
  return task;
}

/**
 * Reverts the subtaskstatuschange in the HTML.
 *
 * @param {*} subtaskIndex
 * @returns {*}
 */
function revetSubtaskStatuschangeOnUpdateError(subtaskIndex) {
  const subtaskInputs = document.querySelectorAll(".overview-subtask-checkbox");
  const subtaskStatus = subtaskInputs[subtaskIndex];
  subtaskStatus.checked = !subtaskStatus.checked;
}

/**
 * Updates the subtask status in the db and the local array. If it fails it resets the checkbox change and sohws an error toast.
 *
 * @param {*} id
 * @param {*} subtaskIndex
 * @returns {*}
 */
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

/**
 * Deletes the task from the board, the db and the local array.
 * When it fails it shows a toast and enables the button.
 *
 * @param {*} taskId
 * @returns {*}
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
 * @param {*} event
 * @param {*} taskId
 * @returns {*}
 */
function openTaskWithKeyboard(event, taskId) {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    openTaskOverview(taskId);
  }
}

/**
 * Registers the pointer listeners that drive drag and drop of task cards.
 * @returns {void}
 */
function bindBoardDragEvents() {
  const taskListRef = document.getElementById("taskList");
  if (taskListRef) taskListRef.addEventListener("pointerdown", startTaskPress);
  document.addEventListener("pointermove", moveTaskDrag);
  document.addEventListener("pointerup", endTaskDrag);
  document.addEventListener("pointercancel", resetDragState);
  document.addEventListener("click", suppressClickAfterDrag, true);
}

/**
 * Finds the task card that contains the event target.
 * @param {PointerEvent} event - Pointer down event inside the task list.
 * @returns {HTMLElement|null}
 */
function getPressedTaskCard(event) {
  const target = event.target;
  const card = target instanceof Element ? target.closest("[data-task-id]") : null;
  return card instanceof HTMLElement ? card : null;
}

/**
 * Creates the state object for a pressed task card.
 * @param {PointerEvent} event - Pointer down event.
 * @param {HTMLElement} card - The pressed task card.
 * @returns {ActiveDrag}
 */
function createActiveDrag(event, card) {
  return {
    taskId: card.dataset.taskId ?? "",
    card,
    pointerId: event.pointerId,
    pointerType: event.pointerType,
    startX: event.clientX,
    startY: event.clientY,
    isDragging: false,
    pressTimer: undefined,
  };
}

/**
 * Remembers the pressed task card. On touch, the drag starts after a short hold.
 * @param {PointerEvent} event - Pointer down event inside the task list.
 * @returns {void}
 */
function startTaskPress(event) {
  const card = getPressedTaskCard(event);
  if (!card || event.button > 0) return;
  isClickSuppressed = false;
  activeDrag = createActiveDrag(event, card);
  if (event.pointerType === "touch") {
    activeDrag.pressTimer = window.setTimeout(beginTaskDrag, LONG_PRESS_MS);
  }
}

/**
 * Switches the pressed card into drag mode and stops page scrolling on touch devices.
 * @returns {void}
 */
function beginTaskDrag() {
  const drag = activeDrag;
  if (!drag) return;
  drag.isDragging = true;
  drag.card.setPointerCapture(drag.pointerId);
  drag.card.classList.add("dragging");
  document.addEventListener("touchmove", blockScrollDuringDrag, { passive: false });
}

/**
 * Prevents the page from scrolling while a card is dragged.
 * @param {TouchEvent} event - Touch move event.
 * @returns {void}
 */
function blockScrollDuringDrag(event) {
  if (event.cancelable) event.preventDefault();
}

/**
 * Moves the dragged card with the pointer and highlights the column below it.
 * @param {PointerEvent} event - Pointer move event.
 * @returns {void}
 */
function moveTaskDrag(event) {
  const drag = activeDrag;
  if (!drag) return;
  const distanceX = event.clientX - drag.startX;
  const distanceY = event.clientY - drag.startY;
  if (!drag.isDragging && Math.hypot(distanceX, distanceY) < DRAG_START_DISTANCE_PX) return;
  if (!drag.isDragging && drag.pointerType === "touch") return resetDragState();
  if (!drag.isDragging) beginTaskDrag();
  drag.card.style.transform = `translate(${distanceX}px, ${distanceY}px) rotate(3deg)`;
  highlightDropTarget(event.clientX, event.clientY);
}

/**
 * Ends the interaction: moves the task into the column under the pointer, or resets a plain press.
 * @param {PointerEvent} event - Pointer up event.
 * @returns {Promise<void>}
 */
async function endTaskDrag(event) {
  const drag = activeDrag;
  if (!drag) return;
  const targetStatus = drag.isDragging ? getStatusUnderPointer(event.clientX, event.clientY) : null;
  resetDragState();
  if (!drag.isDragging) return;
  isClickSuppressed = true;
  window.setTimeout(() => {
    isClickSuppressed = false;
  }, 0);
  await moveTaskToStatus(drag.taskId, targetStatus);
}

/**
 * Moves the task to the new status: shows the change at once and reverts it if saving fails.
 * @async
 * @param {string} taskId - Id of the dragged task.
 * @param {string|null} targetStatus - Status of the column the task was dropped on.
 * @returns {Promise<void>}
 */
async function moveTaskToStatus(taskId, targetStatus) {
  const task = getElementWithId(tasks, taskId);
  if (!task || !targetStatus || task.status === targetStatus) {
    renderTasksToBoard();
    return;
  }
  const previousStatus = task.status;
  task.status = targetStatus;
  renderTasksToBoard();
  try {
    await updateTaskInDatabase("tasks", tasks, task);
  } catch (error) {
    task.status = previousStatus;
    renderTasksToBoard();
    showToast("Something went wrong. Please try again later.");
  }
}

/**
 * Returns the status of the board column under the given viewport position.
 * @param {number} pointerX - Horizontal viewport position.
 * @param {number} pointerY - Vertical viewport position.
 * @returns {string|null}
 */
function getStatusUnderPointer(pointerX, pointerY) {
  const element = document.elementFromPoint(pointerX, pointerY);
  const column = element?.closest(".board-column");
  return column instanceof HTMLElement ? (column.dataset.status ?? null) : null;
}

/**
 * Marks the column under the pointer as drop target and clears all other columns.
 * @param {number} pointerX - Horizontal viewport position.
 * @param {number} pointerY - Vertical viewport position.
 * @returns {void}
 */
function highlightDropTarget(pointerX, pointerY) {
  const targetStatus = getStatusUnderPointer(pointerX, pointerY);
  for (const column of document.querySelectorAll(".board-column")) {
    if (column instanceof HTMLElement) {
      column.classList.toggle("drop-target", column.dataset.status === targetStatus);
    }
  }
}

/**
 * Removes the drop target highlight from all columns.
 * @returns {void}
 */
function clearDropTargets() {
  for (const column of document.querySelectorAll(".drop-target")) {
    column.classList.remove("drop-target");
  }
}

/**
 * Resets the drag state, the dragged card and all column highlights.
 * @returns {void}
 */
function resetDragState() {
  const drag = activeDrag;
  activeDrag = null;
  clearDropTargets();
  document.removeEventListener("touchmove", blockScrollDuringDrag);
  if (!drag) return;
  window.clearTimeout(drag.pressTimer);
  drag.card.style.transform = "";
  drag.card.classList.remove("dragging");
}

/**
 * Swallows the click that follows a completed drag, so the task overview does not open.
 * @param {MouseEvent} event - Click event in the capture phase.
 * @returns {void}
 */
function suppressClickAfterDrag(event) {
  if (!isClickSuppressed) return;
  isClickSuppressed = false;
  event.stopPropagation();
  event.preventDefault();
}
