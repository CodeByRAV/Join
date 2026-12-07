async function init() {
  // await includeHTML();
  // setActiveNavLink();
  // initHeaderEvents();
  await loadBoardDataFromDatabase();
}

function initHeaderEvents() {
  const userBtn = document.querySelector(".user-icon");
  if (userBtn) {
    userBtn.addEventListener("click", toggleUserMenu);
  }
}

function toggleUserMenu() {
  const menu = document.getElementById("user-dropdown");
  if (menu) {
    menu.classList.toggle("d-none");
  }
}

/**
 * Reads the data at the given path from Database.
 *
 * @async
 * @param {string} path - The database path to read from, e.g. "/tasks".
 * @returns {Promise<*>} The parsed JSON data at the given path, or `null` if no data exists there.
 */
async function getDataFromDatabase(path="") {
  let response = await fetch(BASE_URL + path + ".json");
  let responseToJson = await response.json();
  return responseToJson;
}

/**
 * Adds a new entry under the given path in the Database.
 * Firebase generates a unique ID for the new entry.
 *
 * @async
 * @param {string} [path=""] - The database path to add the entry to, e.g. "/tasks".
 * @param {Object} data - The data of the new entry.
 * @returns {Promise<{name: string}>} The Firebase response; `name` contains the generated ID.
 */
async function postDataToDatabase(path="", data) {
  let response = await fetch(BASE_URL + path + ".json", {
    headers: {
      "Content-Type": "application/json",
    },
    method: "POST",
    body: JSON.stringify(data),
  });
  return await response.json();
}

/**
 * Updates an existing entry at the given path in the Database
 * by completely replacing its data.
 * @async
 * @param {string} [path=""] - The path of the existing entry, e.g. "/tasks/-P8Bv2SKnK5w4bKT4unx".
 *   An empty path targets the database root and overwrites the whole database.
 * @param {Object} data - The complete new data of the entry.
 * @returns {Promise<void>} Resolves when the request has finished.
 */
async function putDataToDatabase(path="", data) {
  let response = await fetch(BASE_URL + path + ".json", {
    headers: {
      "Content-Type": "application/json",
    },
    method: "PUT",
    body: JSON.stringify(data),
  });
}

/**
 * Deletes the data at the given path from the Database.
 *
 * @async
 * @param {string} [path=""] - The database path to delete, e.g. "/tasks/-P8Bv2SKnK5w4bKT4unx".
 *   An empty path targets the database root and deletes the whole database.
 * @returns {Promise<void>} Resolves when the request has finished.
 */
async function deleteDataFromDatabase(path="") {
  let response = await fetch(BASE_URL + path + ".json", {
    method: "DELETE",
  });
}

/**
 * Loads all entries at the given path and returns them as an array.
 * The Firebase ID of each entry is added to it as `id`.
 *
 * @async
 * @param {string} path - The database path to read from, e.g. "/contacts".
 * @returns {Promise<Object[]>} All entries with their Firebase `id`, or an empty array if there is no data.
 */
async function getDatabaseElementsWithFirebaseIdsAsArray(path) {
  let data = await getDataFromDatabase(path);
  let array = Object.entries(data || {}).map(([id, data]) => ({ id, ...data }));
  return array;
}

/**
 * Loads all tasks at the given path and converts them into the local format.
 * `subtasks` and `assignedTo` are stored as JSON strings and are parsed into arrays;
 * fields that Firebase did not store (empty or `null`) are set to default values,
 * so that every task has all fields.
 *
 * @async
 * @param {string} path - The database path of the tasks, e.g. "/tasks".
 * @returns {Promise<Object[]>} All tasks with their Firebase `id`, `subtasks` and `assignedTo` as arrays
 *   and `priority` set to `null` if no priority was stored.
 */
async function getTasksFromDatabaseAsArray(path) {
  let array = await getDatabaseElementsWithFirebaseIdsAsArray(path);
  for (let taskindex = 0; taskindex < array.length; taskindex++) {
    array[taskindex].subtasks = array[taskindex].subtasks === undefined ? [] : JSON.parse(array[taskindex].subtasks);
    array[taskindex].assignedTo = array[taskindex].assignedTo === undefined ? [] : JSON.parse(array[taskindex].assignedTo);
    array[taskindex].priority = array[taskindex].priority === undefined ? [] : null;
  }
  return array;
}

/**
 * Converts a task into the database format and updates it in the database:
 * `subtasks` and `assignedTo` are turned into JSON strings, then the task is
 * written with `updateEntryInDatabase`.
 * Note: the given task object itself is changed, so afterwards its `subtasks`
 * and `assignedTo` are strings, also in the local `tasks` array.
 * The update is started but not awaited.
 *
 * @param {string} path - The parent path including a trailing slash, e.g. "/tasks/".
 * @param {Object} task - The local task including its Firebase `id`.
 * @returns {void}
 */
function prepareTaskForUpdateInDatabase(path, task) {
  task.subtasks = JSON.stringify(task.subtasks);
  task.assignedTo = JSON.stringify(task.assignedTo);
  updateEntryInDatabase(path, task);
}

/**
 * Updates an existing task in the database: removes the local `id` and writes
 * the remaining data with PUT to the path built from `path` and the task's `id`.
 * Only for tasks that already exist in the database and therefore have an `id`.
 *
 * @async
 * @param {string} path - The parent path including a trailing slash, e.g. "/tasks/".
 * @param {Object} task - The local task including its Firebase `id`.
 * @returns {Promise<void>} Resolves when the task has been written.
 */
async function updateEntryInDatabase(path, entry) {
  const { id, ...entryData } = entry;
  await putDataToDatabase(path + id, entryData);
}

/**
 * Loads all contacts and tasks from the database
 * and stores them in the global `contacts` and `tasks` arrays.
 *
 * @async
 * @returns {Promise<void>} Resolves when both arrays have been filled.
 */
async function loadBoardDataFromDatabase() {
  contacts = await getDatabaseElementsWithFirebaseIdsAsArray("/contacts");
  users = await getDatabaseElementsWithFirebaseIdsAsArray("/users");
  tasks = await getTasksFromDatabaseAsArray("/tasks");
  log();
}

function log() {
  console.log(contacts);
  console.log(tasks);
  console.log(users);
}
