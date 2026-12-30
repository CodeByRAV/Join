// @ts-nocheck
showMobileAnimationAfterLogin();

async function initSummary() {
  await init();
  currentUser = { id: "dummy", name: "Max Mustermann", email: "max@test.de", password: "test" }; // TODO: Dummy entfernen
  getGreeting();
  renderTaskAmounts();
}

function renderTaskAmounts() {
  revealText("amountOfToDo", getAmountOfTasksInStatus("todo"));
  revealText("amountOfDone", getAmountOfTasksInStatus("done"));
  revealText("amountOfInProgress", getAmountOfTasksInStatus("inprogress"));
  revealText("amountOfAwaitingFeedback", getAmountOfTasksInStatus("awaitingfeedback"));
  revealText("amountOfTotalTasks", tasks.length.toString());
  revealText("amountOfUrgentTasks", getAmountOfTasksInPriority("urgent"));
  revealText("deadlineDate", getNextDeadline());
}

function revealText(elementId, text) {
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
  const deadlineText = nextDeadlineInMs !== Infinity ? getDeadlineAsText(nextDeadlineInMs) : "None";
  return deadlineText;
}

function getDeadlineAsText(nextDeadlineInMs) {
  const deadline = new Date(nextDeadlineInMs);
  const deadlineText = deadline.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
  return deadlineText;
}

function getGreeting() {
  let greetingRef = document.getElementById("greeting");
  if (!greetingRef) return;
  let greeting = "";
  let html = "";
  greeting += getGreetingForDaytime();
  if (currentUser === undefined) {
    greeting += "!";
  } else {
    greeting += ",";
  }
  html += getGreetingPhrase(greeting);
  if (currentUser?.name) html += getUsernameForGreeting(currentUser.name);
  greetingRef.innerHTML = html;
  greetingRef.classList.add("loaded");
}

function getGreetingForDaytime() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 18) return "Good afternoon";
  if (hour < 5 || hour >= 18) return "Good evening";
  return "Welcome back";
}

function showMobileAnimationAfterLogin() {
  if (localStorage.getItem("showGreeting")) {
    localStorage.removeItem("showGreeting");
    const greetingRef = document.getElementById("greeting");
    document.documentElement.classList.add("from-login");
  }
}