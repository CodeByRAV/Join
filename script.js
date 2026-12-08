async function init() {
  await includeHTML();
  setActiveNavLink();
  initHeaderEvents();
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
 * Updates an existing entry at the given path in the Database.
 * 
 * @async
 * @param {string} [path=""] - The path of the existing entry, e.g. "/tasks/-P8Bv2SKnK5w4bKT4unx".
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
 * @param {string} [path=""] - The database path to delete an entry, e.g. "/tasks/-P8Bv2SKnK5w4bKT4unx".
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
 * Add a placeholder for unset elements.
 *
 * @async
 * @param {string} path - The database path of the tasks, e.g. "/tasks".
 * @returns {Promise<Object[]>} All tasks with their Firebase `id`
 */
async function getTasksFromDatabaseAsArray(path) {
  let array = await getDatabaseElementsWithFirebaseIdsAsArray(path);
  for (let taskindex = 0; taskindex < array.length; taskindex++) {
    array[taskindex].description = array[taskindex].description === undefined ? null : array[taskindex].description;
    array[taskindex].subtasks = array[taskindex].subtasks === undefined ? [] : JSON.parse(array[taskindex].subtasks);
    array[taskindex].assignedTo = array[taskindex].assignedTo === undefined ? [] : JSON.parse(array[taskindex].assignedTo);
    array[taskindex].priority = array[taskindex].priority === undefined ? null : array[taskindex].priority;
  }
  return array;
}

/**
 * Create the path to the target entry.
 * 
 * @param {string} tablename - name of the targettable in the database. 
 * @param {string} id - Id of the target entry.
 * @returns {string} The path to the entry, e.g. "/tasks/-P8Bv2SKnK5w4bKT4unx".
 */
function createPathForDataManipulation(tablename, id) {
  return `/${tablename}/${id}`;
}

/**
 * Delete entry from database and from the local array.
 *
 * @async
 * @param {string} tablename - name of the targettable in the database.
 * @param {Object[]} arrayname - The local array to remove the entry from, e.g. `contacts`.
 * @param {Object} entry - The entry to delete, including its Firebase `id`.
 * @returns {Promise<void>} Resolves when the entry has been deleted.
 */
async function deleteEntryFromDatabase(tablename, arrayname, entry) {
  const { id, ...entryData } = entry;
  let combinedPath = createPathForDataManipulation(tablename, id);
  await deleteDataFromDatabase(combinedPath);
  deleteEntryFromArray(arrayname, id)
}

/**
 * Delete entry from local array.
 *
 * @param {Object[]} arrayname - The local array to remove the entry from, e.g. `contacts`.
 * @param {string} entryId - The Firebase `id` of the entry to remove.
 * @returns {void}
 */
function deleteEntryFromArray(arrayname, entryId) {
  let indexOfElementWithEntryId = arrayname.findIndex(element => element.id === entryId);
  if (indexOfElementWithEntryId !== -1) {
    arrayname.splice(indexOfElementWithEntryId, 1);
  }
}

/**
 * Converts a task into the database format and updates it in the database.
 *
 * @async
 * @param {string} tablename - name of the targettable in the database. 
 * @param {Object} task - The local task including its Firebase `id`.
 * @returns {Promise<void>} Resolves when the task has been updated.
 */
async function updateTaskInDatabase(tablename, task) {
  let databaseEntry = {...task,
  "description": (task.description != "") ? task.description : null,
  "subtasks": (task.subtasks.length != 0) ? JSON.stringify(task.subtasks) : null,
  "assignedTo":(task.assignedTo.length != 0) ? JSON.stringify(task.assignedTo) : null
}
  await updateEntryInDatabase(tablename, databaseEntry);
}

/**
 * Updates an existing entry in the database: removes the local `id` and writes
 * the remaining data with PUT to the path built from `tablename` and the entry's `id`.
 *
 * @async
 * @param {string} tablename - name of the targettable in the database. 
 * @param {Object} entry - The local entry including its Firebase `id`.
 * @returns {Promise<void>} Resolves when the entry has been written.
 */
async function updateEntryInDatabase(tablename, entry) {
  const { id, ...entryData } = entry;
  let combinedPath = createPathForDataManipulation(tablename, id);
  await putDataToDatabase(combinedPath, entryData);
}

/**
 * Adds a new task to the database and to the local array.
 *
 * @async
 * @param {string} tablename - The name of the target collection in the database, e.g. "tasks".
 * @param {Object[]} array - The local array the new task is added to, e.g. `tasks`.
 * @param {Object} task - The new task without `id`.
 * @returns {Promise<void>} Resolves when the task has been stored and added to the array.
 */
async function addTaskToDatabase(tablename, array, task) {
  let databaseEntry = {...task,
  "description": (task.description != "") ? task.description : null,  
  "subtasks": (task.subtasks.length != 0) ? JSON.stringify(task.subtasks) : null,
  "assignedTo": (task.assignedTo.length != 0) ? JSON.stringify(task.assignedTo) : null
  }
  let entryId = await postDataToDatabase(tablename, databaseEntry);
  task.id = entryId.name;
  array.push(task);
}

/**
 * Adds a new entry to the database and to the local array.
 *
 * @async
 * @param {string} tablename - The name of the target collection in the database, e.g. "contacts".
 * @param {Object[]} array - The local array the new entry is added to, e.g. `contacts`.
 * @param {Object} entry - The new entry without `id`.
 * @returns {Promise<void>} Resolves when the entry has been stored and added to the array.
 */
async function addDataToDatabase(tablename, array, entry) {
  let entryId = await postDataToDatabase(tablename, entry);
  entry.id = entryId.name;
  array.push(entry);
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
  tasks = await getTasksFromDatabaseAsArray("/tasks");
}

