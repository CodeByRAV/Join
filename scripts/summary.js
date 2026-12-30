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
  setTaskCounter("deadlineDate", getNextDeadline());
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

function getCurrentDateInMs() {
  let currentDate = new Date();
  let DateInMs = Date.UTC(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());
  return DateInMs;
}

function getNextDeadline() {
  const currentDate = getCurrentDateInMs();
  let nextDeadlineInMs = Infinity;
  for (const task of tasks) {
    if (!(currentDate - Date.parse(task.dueDate) <= 0)) continue;
    if (nextDeadlineInMs > Date.parse(task.dueDate)) {
      nextDeadlineInMs = Date.parse(task.dueDate);
    }
  }
  const deadlineText = (nextDeadlineInMs !== Infinity) ? getDeadlineAsText(nextDeadlineInMs) : "None";
  return deadlineText;
}

function getDeadlineAsText(nextDeadlineInMs) {
  const deadline = new Date(nextDeadlineInMs);
  const deadlineText = deadline.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
  return deadlineText;
}
