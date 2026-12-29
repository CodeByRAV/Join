// @ts-nocheck
async function initSummary() {
  await init();

  renderTaskAmounts();
}

function renderTaskAmounts() {
  setInnerText("amountOfToDo", getAmountOfTasksInStatus("todo"));
  setInnerText("amountOfDone", getAmountOfTasksInStatus("done"));
  setInnerText("amountOfInProgress", getAmountOfTasksInStatus("inprogress"));
  setInnerText("amountOfAwaitingFeedback", getAmountOfTasksInStatus("awaitingfeedback"));
  setInnerText("amountOfTotalTasks", tasks.length.toString());
  setInnerText("amountOfUrgentTasks", getAmountOfTasksInPriority("urgent"));
}

function setInnerText(elementId, text) {
  const element = document.getElementById(elementId);
  element.classList.add("loaded");
  if (element) element.innerText = text;
}

function getAmountOfTasksInStatus(statusName) {
  let taskCounter = 0;
  for (const task of tasks) {
    if (task.status.toLowerCase() === statusName) {
      taskCounter += 1;
    }
  }
  return taskCounter.toString();
}

function getAmountOfTasksInPriority(priorityName) {
  let priorityCounter = 0;
  for (const task of tasks) {
    if (task.priority.toLowerCase() === priorityName) {
      priorityCounter += 1;
    }
  }
  return priorityCounter.toString();
}
