showMobileAnimationAfterLogin();

/**
 * Inits the summary page
 *
 * @returns {Promise<void>}
 */
async function initSummary() {
  await init();
  renderGreeting();
  renderTaskAmounts();
}

/**
 * Renders the amount of tasks for all dashboard sections.
 */
function renderTaskAmounts() {
  revealText("amountOfToDo", getAmountOfTasksInStatus("todo"));
  revealText("amountOfDone", getAmountOfTasksInStatus("done"));
  revealText("amountOfInProgress", getAmountOfTasksInStatus("inprogress"));
  revealText("amountOfAwaitingFeedback", getAmountOfTasksInStatus("awaitfeedback"));
  revealText("amountOfTotalTasks", tasks.length.toString());
  revealText("amountOfUrgentTasks", getAmountOfTasksInPriority("urgent"));
  revealText("deadlineDate", getNextDeadline());
}

/**
 * Sets and reveals the text of an section.
 * @param {string} elementId
 * @param {string} text
 */
function revealText(elementId, text) {
  const element = document.getElementById(elementId);
  if (!element) return;
  element.classList.add("loaded");
  element.innerText = text;
}

/**
 * Returns the amount of tasks in a status.
 *
 * @param {string} statusName
 * @returns {string}
 */
function getAmountOfTasksInStatus(statusName) {
  let taskCounter = 0;
  for (const task of tasks) {
    if (task.status.toLowerCase() === statusName) {
      taskCounter += 1;
    }
  }
  return taskCounter.toString();
}

/**
 * Returns the amount of task with given priority.
 * @param {string} priorityName
 * @returns {string}
 */
function getAmountOfTasksInPriority(priorityName) {
  let priorityCounter = 0;
  for (const task of tasks) {
    if (task.priority?.toLowerCase() === priorityName) {
      priorityCounter += 1;
    }
  }
  return priorityCounter.toString();
}

/**
 * Returns current date in miliseconds
 * @returns {number}
 */
function getCurrentDateInMs() {
  let currentDate = new Date();
  let dateInMs = Date.UTC(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());
  return dateInMs;
}

/**
 * Returns the next deadline.
 * @returns {string}
 */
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

/**
 * Returns the deadline as text converted from miliseconds.
 * @param {number} nextDeadlineInMs
 * @returns {string}
 */
function getDeadlineAsText(nextDeadlineInMs) {
  const deadline = new Date(nextDeadlineInMs);
  const deadlineText = deadline.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
  return deadlineText;
}

/**
 * Renders the greeting phrase and user name if someone is logged in.
 */
function renderGreeting() {
  let greetingRef = document.getElementById("greeting");
  if (!greetingRef) return;
  greetingRef.innerHTML = getGreetingHtml();
  removeLoginAnimationOnAnimationEnd(greetingRef);
  greetingRef.classList.add("loaded");
}

/**
 * Returns greeting phrase matching to local time.
 *
 * @returns {string}
 */
function getGreetingForDaytime() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 18) return "Good afternoon";
  if (hour < 5 || hour >= 18) return "Good evening";
  return "Welcome back";
}

/**
 * Shows login animation on mobile view.
 */
function showMobileAnimationAfterLogin() {
  if (localStorage.getItem("showGreeting")) {
    localStorage.removeItem("showGreeting");
    if (window.matchMedia("(max-width: 1023px)").matches) {
      document.documentElement.classList.add("from-login");
    }
  }
}

/**
 * Removes class for animation after login on mobile view.
 *
 * @param {HTMLElement} greetingRef
 */
function removeLoginAnimationOnAnimationEnd(greetingRef) {
  greetingRef.addEventListener("animationend", (event) => {
    if (event.animationName !== "fadeGreetingOnMobile") return;
    document.documentElement.classList.remove("from-login");
  });
}

/**
 * Returns the html for the greeting.
 *
 * @returns {string}
 */
function getGreetingHtml() {
  let greeting = "";
  let html = "";
  greeting += getGreetingForDaytime();
  greeting += currentUser === undefined ? "!" : ",";
  html += getGreetingPhrase(greeting);
  if (currentUser?.name) html += getUsernameForGreeting(currentUser.name);
  return html;
}
