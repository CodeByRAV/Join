// @ts-nocheck

async function initBoard() {
  await init();
  await loadBoardDataFromDatabase();
  renderAllTasks();
  // document.getElementById("taskDialog").showModal();
}

function renderAllTasks() {
  // let taskListRef = document.getElementById("taskList");
  // taskListRef.innerHTML += "";
  clearAllLists();
  for (const task of tasks) {
    let listRef = document.getElementById(task.status);
    console.log();

    listRef.innerHTML += renderTaskPreview(task);
  }
}

function clearAllLists() {
  document.getElementById("todo").replaceChildren();
  document.getElementById("inProgress").replaceChildren();
  document.getElementById("awaitFeedback").replaceChildren();
  document.getElementById("done").replaceChildren();
}

function renderTaskPreview(task) {
  let taskHtml = "";
  taskHtml += getTaskStartHtml();
  taskHtml += getStyledTaskCategory(task);
  taskHtml += getStyledTaskText(task);
  taskHtml += getStyledSubtaskProgress(task);
  taskHtml += getStyledAdditionalTaskInformation(task);
  return taskHtml;

}

function getStyledTaskCategory(task) {
  let categoryHtml = "";
  switch (task.category) {
    case "technicalTask":
      categoryHtml = getTaskCategory("Technical Task", "cyan");
      break;
    case "userStory":
      categoryHtml = getTaskCategory("User Story", "blue");
      break;
  }
  return categoryHtml;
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
  let listOfContactSymbols = ""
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
  const icontext = overamount > 9 ? "9+" : `+${overamount}` ;
  return getSmallTaskUserIcon(icontext, "grey")
}

function getContactSymbolsSelection(task) {
  let listOfContactSymbols = "";
  for (const contactId of task.assignedTo.slice(0, 5)) {
    const contact = getElementWithId(contacts, contactId);
    const initials = getInitials(contact.name);
    listOfContactSymbols += getSmallTaskUserIcon(initials, contact.avatarColor);
  }
  return listOfContactSymbols;
}
