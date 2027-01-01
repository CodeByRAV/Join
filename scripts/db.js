const BASE_URL = "https://join3333-development-database-default-rtdb.europe-west1.firebasedatabase.app/";

/** @type {User|undefined} */
let currentUser = undefined;

/**
 * A contact as stored in the local array.
 * @typedef {Object} Contact
 * @property {string} id - Firebase ID of the entry.
 * @property {string} name - Full name of the contact.
 * @property {string} email - Lowercased email address.
 * @property {string} [phonenumber] - Optional phone number, absent when not set.
 * @property {string} avatarColor - Color name of the avatar, e.g. "teal".
 */
/** @type {Contact[]} */
let contacts = [];

/**
 * A subtask of a task.
 * @typedef {Object} Subtask
 * @property {string} name - Text of the subtask.
 * @property {boolean} isDone - Whether the subtask is completed.
 */

/**
 * A task as stored in the local array.
 * @typedef {Object} Task
 * @property {string} id - Firebase ID of the entry.
 * @property {string} title - Title of the task.
 * @property {string} status - Board status of the task, e.g. "todo" or "inProgress".
 * @property {string|null} description - Description, null when unset.
 * @property {Subtask[]} subtasks - Subtasks, empty array when unset.
 * @property {string[]} assignedTo - Assigned contact IDs, empty array when unset.
 * @property {string|null} priority - Priority, null when unset.
 * @property {string} category - Category, e.g. "userStory".
 * @property {string} status - Board status, e.g. "inProgress".
 * @property {string} dueDate - Due date, e.g. "2029-05-12".
 */
/** @type {Task[]} */
let tasks = [];

/**
 * A registered user as stored in the database.
 * @typedef {Object} User
 * @property {string} id - Firebase ID of the entry.
 * @property {string} name - Full name of the user.
 * @property {string} email - Lowercased email address.
 * @property {string} password - Password as stored.
 * @property {string} [phonenumber] - Optional phone number, absent when not set.
 */
/** @type {User[]} */
let users = [];

/**
 * Reads the data at the given path from Database.
 *
 * @async
 * @param {string} path - The database path to read from, e.g. "tasks".
 * @returns {Promise<*>} The parsed JSON data at the given path, or `null` if no data exists there.
 */
async function getDataFromDatabase(path = "") {
  let response = await fetch(BASE_URL + path + ".json");
  if (!response.ok) throw new Error(`Response Error ${response.status}`);
  let responseToJson = await response.json();
  return responseToJson;
}

/**
 * Adds a new entry under the given path in the Database.
 *
 * @async
 * @param {string} path - The database path to add the entry to, e.g. "tasks".
 * @param {Object} data - The data of the new entry.
 * @returns {Promise<{name: string}>} The Firebase response; `name` contains the generated ID.
 */
async function postDataToDatabase(path, data) {
  let response = await fetch(BASE_URL + path + ".json", {
    headers: {
      "Content-Type": "application/json",
    },
    method: "POST",
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(`Response Error ${response.status}`);
  return await response.json();
}

/**
 * Updates an existing entry at the given path in the Database.
 *
 * @async
 * @param {string} path - The path of the existing entry, e.g. "tasks/-P8Bv2SKnK5w4bKT4unx".
 * @param {Object} data - The complete new data of the entry.
 * @returns {Promise<void>} Resolves when the request has finished.
 */
async function putDataToDatabase(path, data) {
  let response = await fetch(BASE_URL + path + ".json", {
    headers: {
      "Content-Type": "application/json",
    },
    method: "PUT",
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(`Response Error ${response.status}`);
}

/**
 * Deletes the data at the given path from the Database.
 *
 * @async
 * @param {string} path - The database path to delete an entry, e.g. "tasks/-P8Bv2SKnK5w4bKT4unx".
 * @returns {Promise<void>} Resolves when the request has finished.
 */
async function deleteDataFromDatabase(path) {
  let response = await fetch(BASE_URL + path + ".json", {
    method: "DELETE",
  });
  if (!response.ok) throw new Error(`Response Error ${response.status}`);
}

/**
 * Loads all entries of the given table and returns them as an array.
 * The Firebase ID of each entry is added to it as `id`.
 *
 * @template T
 * @async
 * @param {string} tablename - Name of the table in the database to read from, e.g. "contacts".
 * @returns {Promise<any[]>} All entries with their Firebase `id`, or an empty array if there is no data.
 */
async function getDatabaseElementsWithFirebaseIdsAsArray(tablename) {
  let data = await getDataFromDatabase(tablename);
  let array = Object.entries(data || {}).map(([id, entry]) => ({ id, ...entry }));
  return array;
}

/**
 * Loads all tasks of the given table and converts them into the local format.
 * Add a placeholder for unset elements.
 *
 * @async
 * @param {string} tablename - Name of the table in the database that holds the tasks, e.g. "tasks".
 * @returns {Promise<Task[]>} All tasks with their Firebase `id`
 */
async function getTasksFromDatabaseAsArray(tablename) {
  let array = await getDatabaseElementsWithFirebaseIdsAsArray(tablename);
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
 * @returns {string} The path to the entry, e.g. "tasks/-P8Bv2SKnK5w4bKT4unx".
 */
function createPathForDataManipulation(tablename, id) {
  return `${tablename}/${id}`;
}

/**
 * Delete entry from database and from the local array.
 *
 * @async
 * @param {string} tablename - name of the targettable in the database.
 * @param {{id: string}[]} arrayname - The local array to remove the entry from, e.g. `contacts`.
 * @param {{id: string}} entry - The entry to delete, including its Firebase `id`.
 * @returns {Promise<void>} Resolves when the entry has been deleted.
 */
async function deleteEntryFromDatabase(tablename, arrayname, entry) {
  const { id, ...entryData } = entry;
  let combinedPath = createPathForDataManipulation(tablename, id);
  await deleteDataFromDatabase(combinedPath);
  deleteEntryFromArray(arrayname, id);
}

/**
 * Delete entry from local array.
 *
 * @param {{id: string}[]} arrayname - The local array to remove the entry from, e.g. `contacts`.
 * @param {string} entryId - The Firebase `id` of the entry to remove.
 * @returns {void}
 */
function deleteEntryFromArray(arrayname, entryId) {
  let indexOfElementWithEntryId = arrayname.findIndex((element) => element.id === entryId);
  if (indexOfElementWithEntryId !== -1) {
    arrayname.splice(indexOfElementWithEntryId, 1);
  }
}

/**
 * Converts a task into the database format and updates it in the database.
 *
 * @async
 * @param {string} tablename - name of the targettable in the database.
 * @param {{id: string}[]} array - The local array the entry is replaced in.
 * @param {{id: string, description: string|null, subtasks: Object[], assignedTo: string[]}} task - The local task including its Firebase `id`.
 * @returns {Promise<void>} Resolves when the task has been updated.
 */
async function updateTaskInDatabase(tablename, array, task) {
  let databaseEntry = {
    ...task,
    description: task.description !== "" ? task.description : null,
    subtasks: task.subtasks.length !== 0 ? JSON.stringify(task.subtasks) : null,
    assignedTo: task.assignedTo.length !== 0 ? JSON.stringify(task.assignedTo) : null,
  };
  await putEntryInDatabase(tablename, databaseEntry);
  updateEntryInArray(array, task);
}

/**
 * Updates an existing entry in the database: removes the local `id` and writes
 * the remaining data with PUT to the path built from `tablename` and the entry's `id`.
 *
 * @async
 * @param {string} tablename - name of the targettable in the database.
 * @param {{id: string}[]} array - The local array the entry is replaced in.
 * @param {{id: string}} entry - The local entry including its Firebase `id`.
 * @returns {Promise<void>} Resolves when the entry has been written.
 */
async function updateEntryInDatabase(tablename, array, entry) {
  await putEntryInDatabase(tablename, entry);
  updateEntryInArray(array, entry);
}

/**
 * Update the entry in the given database.
 *
 * @async
 * @param {string} tablename - name of the targettable in the database.
 * @param {{id: string}} entry - The local entry including its Firebase `id`.
 * @returns {Promise<void>} Resolves when the entry has been written.
 */
async function putEntryInDatabase(tablename, entry) {
  const { id, ...entryData } = entry;
  let combinedPath = createPathForDataManipulation(tablename, id);
  await putDataToDatabase(combinedPath, entryData);
}

/**
 * Updates the value in the array
 *
 * @param {{id: string}[]} array - The local array the entry is replaced in.
 * @param {{id: string}} entry - The local entry including its Firebase `id`.
 * @returns {void}
 */
function updateEntryInArray(array, entry) {
  let indexOfElementWithEntryId = array.findIndex((element) => element.id === entry.id);
  if (indexOfElementWithEntryId !== -1) {
    array[indexOfElementWithEntryId] = entry;
  }
}

/**
 * Adds a new task to the database and to the local array.
 *
 * @async
 * @param {string} tablename - The name of the target collection in the database, e.g. "tasks".
 * @param {Task[]} array - The local array the new task is added to.
 * @param {Omit<Task, "id">} task - The new task without `id`.
 * @returns {Promise<void>} Resolves when the task has been stored and added to the array.
 */
async function addTaskToDatabase(tablename, array, task) {
  const databaseEntry = {
    ...task,
    description: task.description !== "" ? task.description : null,
    subtasks: task.subtasks.length !== 0 ? JSON.stringify(task.subtasks) : null,
    assignedTo: task.assignedTo.length !== 0 ? JSON.stringify(task.assignedTo) : null,
  };
  const entryId = await postDataToDatabase(tablename, databaseEntry);
  array.push({ ...task, id: entryId.name });
}

/**
 * Adds a new entry to the database and to the local array.
 *
 * @template {Object} T
 * @async
 * @param {string} tablename - The name of the target collection in the database, e.g. "contacts".
 * @param {(T & {id: string})[]} array - The local array the new entry is added to.
 * @param {T} entry - The new entry without `id`.
 * @returns {Promise<void>} Resolves when the entry has been stored and added to the array.
 */
async function addDataToDatabase(tablename, array, entry) {
  const entryId = await postDataToDatabase(tablename, entry);
  array.push({ ...entry, id: entryId.name });
}

/**
 * Loads all contacts, users and tasks from the database
 * and stores them in the global `contacts`, `users` and `tasks` arrays.
 *
 * @async
 * @returns {Promise<void>} Resolves when both arrays have been filled.
 */
async function loadBoardDataFromDatabase() {
  contacts = await getDatabaseElementsWithFirebaseIdsAsArray("contacts");
  tasks = await getTasksFromDatabaseAsArray("tasks");
  users = await getDatabaseElementsWithFirebaseIdsAsArray("users");
}

/**
 * Loads all registered users from the database into the global `users` array.
 * @async
 * @returns {Promise<void>}
 */
async function loadUsers() {
  users = await getDatabaseElementsWithFirebaseIdsAsArray("users");
}
