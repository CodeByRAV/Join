const taskForm = document.querySelector("form");
const dropdowns = document.querySelectorAll(".dropdown");
let selectedCategory = "";
let allSubtasks = [];

async function initAddTask() {
  await init();
  populateContactDropdown();
}

/**
 * When an onclick has this function, it opens or closes a dropwdown list.
 * It adds the "d-none" class if the dropdown list is visible and removes it if it is hidden.
 *
 * @param {string} id - The id of the dropdown list to open or close.
 */
function toggleDropdown(id) {
  document.getElementById(id).classList.toggle("d-none");
}

/**
 * Clears all text input and checkboxes inside the form
 * @param {*} form
 * @returns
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

function populateContactDropdown() {
  const dropdown = document.getElementById("assigned-to-dropdown-content");
  dropdown.innerHTML = "";

  for (const contact of contacts) {
    dropdown.innerHTML += getTemplateContactDropdown(contact);
  }
}

function selectCategory(value, label) {
  selectedCategory = value;
  document.getElementById("category-selection").innerText = label;
  toggleDropdown("category-content");
}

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

function loadBoard() {
  window.location.href = "/html/board.html";
}

function finishTask() {
  showToast("Task created successfully!");
  clearForm(taskForm);
  setTimeout(loadBoard, 1500);
}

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

function clearSubtask() {
  document.getElementById("task-subtasks").value = "";
  showSubtaskBtn();
}

function showSubtaskBtn() {
  if (document.getElementById("task-subtasks").value !== "") {
    document.querySelector(".subtask-add-actions").classList.remove("d-none");
  } else {
    document.querySelector(".subtask-add-actions").classList.add("d-none");
  }
}

function renderSubtasks() {
  const list = document.getElementById("subtask-list");
  list.innerHTML = "";

  for (let i = 0; i < allSubtasks.length; i++) {
    const subtask = allSubtasks[i];
    list.innerHTML += getTemplateSubtask(subtask, i);
  }
}

function removeSubtask(index) {
  allSubtasks.splice(index, 1);
  renderSubtasks();
}

function editSubtask(index) {
  const items = document.querySelectorAll(".subtask-list li");
  const subtask = allSubtasks[index];
  items[index].innerHTML = getTemplateEditSubtask(index, subtask);
}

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

function addSubtaskWhenPressingEnter(event) {
  if (event.key === "Enter") {
    event.preventDefault();
    addSubtask();
  }
}

function preventSubmitOnEnter(event) {
  if (event.key === "Enter") {
    event.preventDefault();
  }
}

function replaceSubtaskWhenPressingEnter(event, index) {
  if (event.key === "Enter") {
    event.preventDefault();
    replaceSubtask(index);
  }
}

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
