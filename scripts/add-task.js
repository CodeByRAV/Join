const taskForm = document.querySelector("form");
const dropdowns = document.querySelectorAll(".dropdown");
let selectedCategory = "";
let allSubtasks = [];

/**
 * Loads the data and fills the contact dropdown when the page opens.
 * @returns {Promise<void>}
 */
async function initAddTask() {
  await init();
  populateContactDropdown();
}

/**
 * When an onclick has this function, it opens or closes a dropdown list.
 * It adds the "d-none" class if the dropdown list is visible and removes it if it is hidden.
 *
 * @param {string} id - The id of the dropdown list to open or close.
 */
function toggleDropdown(id) {
  document.getElementById(id).classList.toggle("d-none");
}

/**
 * When this function is called, it resets all user modified contents of the form. 
 * @param {HTMLFormElement} form - The form to be reset
 * @returns {boolean} Always false, to stop the browser's own reset.
 */
function clearForm(form) {
  clearInputs(form);
  selectedCategory = "";
  document.getElementById("category-selection").innerText =
    "Select task category";
  document.getElementById("prio-medium").checked = true;
  allSubtasks = [];
  renderSubtasks();
  renderSelectedContacts();
  showSubtaskBtn();
  return false;
}

/**
 * Empties text, date and textarea input fields, it also unchecks radio buttons and checkboxes.
 * @param {HTMLFormElement} form - The form to be reset
 */
function clearInputs(form) {
  const inputs = form.querySelectorAll("input, textarea");
  for (const input of inputs) {
    if (
      input.type === "text" ||
      input.type === "date" ||
      input.type === "textarea"
    ) {
      input.value = "";
    } else if (input.type === "radio" || input.type === "checkbox") {
      input.checked = false;
    }
  }
}

/**
 * Checks if the title is filled in and shows or hides its error message.
 * @returns {boolean} - If the title is valid returns true, if not, then false.
 */
function validateTaskFormTitle() {
  const title = document.getElementById("task-name");
  const titleError = document.getElementById("task-name-error");
  let isValid = true;
  if (title.value.trim() === "") {
    titleError.classList.remove("hidden");
    isValid = false;
  } else {
    titleError.classList.add("hidden");
  }
  return isValid;
}

/**
 * Checks if the date is filled in and shows or hides its error message.
 * @returns {boolean} - If the date is valid returns true, if not, then false. 
 */
function validateTaskFormDate() {
  const title = document.getElementById("task-due-date");
  const titleError = document.getElementById("task-due-date-error");
  let isValid = true;
  if (title.value === "") {
    titleError.classList.remove("hidden");
    isValid = false;
  } else {
    titleError.classList.add("hidden");
  }
  return isValid;
}

/**
 * Checks if the category is selected and shows or hides its error message.
 * @returns {boolean} - If the category is valid returns true, if not, then false. 
 */
function validateTaskFormCategory() {
  const categoryError = document.getElementById("category-selection-error");
  let isValid = true;
  if (selectedCategory === "") {
    categoryError.classList.remove("hidden");
    isValid = false;
  } else {
    categoryError.classList.add("hidden");
  }
  return isValid;
}

/**
* It stops the browser's submit. When clicked, it checks if all required parts of the form have been filled, if yes, the task is created. 
* @param {SubmitEvent} event - The submit event of the form.
*/
taskForm.addEventListener("submit", function (event) {
  let validTitle = validateTaskFormTitle();
  let validDate = validateTaskFormDate();
  let validCategory = validateTaskFormCategory();
  event.preventDefault();
  if (!validTitle || !validDate || !validCategory) {
    return;
  } else {
    createTask();
  }
});

/**
 * Creates an object with all the data submitted to the form, including texts, date, radiobuttons and checkboxes.
 * @returns {Object} Data from the form
 */
function getTaskFromForm() {
  return {
    title: document.getElementById("task-name").value.trim(),
    description: document.getElementById("task-description").value.trim(),
    dueDate: document.getElementById("task-due-date").value.trim(),
    priority: document.querySelector('input[name="priority"]:checked').value,
    assignedTo: getSelectedContactIds(),
    category: selectedCategory,
    subtasks: allSubtasks,
    status: "toDo",
  };
}

/**
 * Fills the assigned to dropdown with the contacts.
 */
function populateContactDropdown() {
  const dropdown = document.getElementById("assigned-to-dropdown-content");
  dropdown.innerHTML = "";

  for (const contact of contacts) {
    dropdown.innerHTML += getTemplateContactDropdown(contact);
  }
}

/**
 * Saves and Shows the selected category dropdown option and closes the dropdown.
 * @param {string} value - what gets sent to the database
 * @param {string} label - what appears in the text on the category dropdown
 */
function selectCategory(value, label) {
  selectedCategory = value;
  document.getElementById("category-selection").innerText = label;
  toggleDropdown("category-content");
}

/**
 * Saves the task from the form to the database and disables the submit button.
 * Shows an error message if the task could not be saved.
 * After its done, it re-enables the submit button
 */
async function createTask() {
  try {
    document.getElementById("create-task-btn").disabled = true;
    const task = getTaskFromForm();
    await addTaskToDatabase("tasks", tasks, task);
    finishTask();
  } catch (error) {
    showToast("Task could not be saved");
    console.error("Error creating task:", error);
  } finally {
    document.getElementById("create-task-btn").disabled = false;
  }
}

/**
 * Sends user to the board page
 */
function loadBoard() {
  window.location.href = "/html/board.html";
}

/**
 * Shows the toast message, clears the form and sends the user to the board page.
 */
function finishTask() {
  showToast("Task created successfully!");
  clearForm(taskForm);
  setTimeout(loadBoard, 1500);
}

/**
 * Collects all contact ids of the checked contacts in assigned to dropdown.
 * @returns {Array} the ids of the selected contacts
 */
function getSelectedContactIds() {
  const checkedBoxes = document.querySelectorAll(
    'input[name="assigned-to"]:checked',
  );  
  const selectedContacts = [];
  checkedBoxes.forEach((element) => {
    selectedContacts.push(element.value);
  });
  return selectedContacts;
}

/**
 * Closes the open dropdown when clicking outside of the dropdown
 * @param {MouseEvent} event - The click on the document
 */
function closeDropdowns(event) {
  for (const dropdown of dropdowns) {
    const list = dropdown.querySelector(".content");
    const clickedInside = dropdown.contains(event.target);

    if (clickedInside === false) {
      list.classList.add("d-none");
    }
  }
}

document.addEventListener("click", closeDropdowns);

/**
 * Adds the entered subtask to the list and shows it, unless the input is empty.
 */
function addSubtask() {
  let input = document.getElementById("task-subtasks");
  const subtask = input.value.trim();
  if (subtask === "") {
    return;
  } else {
    allSubtasks.push({ name: subtask, isDone: false });
    input.value = "";
    showSubtaskBtn();
  }
  renderSubtasks();
}

/**
 * Clears the subtask input field and hides its buttons
 */
function clearSubtask() {
  document.getElementById("task-subtasks").value = "";
  showSubtaskBtn();
}

/**
 * Shows subtask buttons when the input is filled, else hides them
 */
function showSubtaskBtn() {
  if (document.getElementById("task-subtasks").value !== "") {
    document.querySelector(".subtask-add-actions").classList.remove("d-none");
  } else {
    document.querySelector(".subtask-add-actions").classList.add("d-none");
  }
}

/**
 * Displays the subtasks that are in the allSubtasks array.
 */
function renderSubtasks() {
  const list = document.getElementById("subtask-list");
  list.innerHTML = "";

  for (let i = 0; i < allSubtasks.length; i++) {
    const subtask = allSubtasks[i];
    list.innerHTML += getTemplateSubtask(subtask, i);
  }
}

/**
 * Removes subtask from the allSubtasks array
 * @param {number} index - The index of the subtask
 */
function removeSubtask(index) {
  allSubtasks.splice(index, 1);
  renderSubtasks();
}

/**
 * Turns the subtask into an input field so it can be edited.
 * @param {number} index - The index of the subtask
 */
function editSubtask(index) {
  const items = document.querySelectorAll(".subtask-list li");
  const subtask = allSubtasks[index];
  items[index].innerHTML = getTemplateEditSubtask(index, subtask);
}

/**
 * Replaces the previous subtask.name with the edited text from the input into the same position of the array, unless its empty
 * @param {number} index - The index of the subtask
 */
function replaceSubtask(index) {
  const subtaskInput = document.getElementById(`subtask${index}`);
  const subtask = subtaskInput.value.trim();
  if (subtask === "") {
    return;
  } else {
    allSubtasks[index].name = subtask;
  }
  renderSubtasks();
}

/**
 * Prevents the form from being submitted and adds the subtask instead.
 * @param {KeyboardEvent} event - The key press in the input field
 */
function addSubtaskWhenPressingEnter(event) {
  if (event.key === "Enter") {
    event.preventDefault();
    addSubtask();
  }
}

/**
 * Prevents the form from being submitted when pressing enter
 * @param {KeyboardEvent} event - The key press in the input field 
 */
function preventSubmitOnEnter(event) {
  if (event.key === "Enter") {
    event.preventDefault();
  }
}

/**
 * Replaces the subtask when pressing the enter key instead of submitting the form
 * @param {KeyboardEvent} event - The key press in the input field
 * @param {number} index - The index of the subtask
 */
function replaceSubtaskWhenPressingEnter(event, index) {
  if (event.key === "Enter") {
    event.preventDefault();
    replaceSubtask(index);
  }
}

/**
 * Renders selected contacts avatars under the dropdown 
 */
function renderSelectedContacts() {
  const container = document.getElementById("selected-contacts");
  const selectedIds = getSelectedContactIds();
  container.innerHTML = "";

  for (const contact of contacts) {
    if (selectedIds.includes(contact.id)) {
      container.innerHTML += getTemplateContactAvatar(contact);
    }
  }
}
