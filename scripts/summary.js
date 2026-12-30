// @ts-nocheck
async function initSummary() {
  await init();

  renderTaskAmounts();
}

function renderTaskAmounts() {
  setTaskCounter("amountOfToDo", getAmountOfTasksInStatus("todo"));
  setTaskCounter("amountOfDone", getAmountOfTasksInStatus("done"));
  setTaskCounter("amountOfInProgress", getAmountOfTasksInStatus("inprogress"));
  setTaskCounter("amountOfAwaitingFeedback", getAmountOfTasksInStatus("awaitingfeedback"));
  setTaskCounter("amountOfTotalTasks", tasks.length.toString());
  setTaskCounter("amountOfUrgentTasks", getAmountOfTasksInPriority("urgent"));
}

function setTaskCounter(elementId, text) {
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
