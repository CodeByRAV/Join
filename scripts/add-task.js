const taskForm = document.querySelector('form');
let selectedCategory = '';

/**
 * When an onclick has this function, it opens or closes a dropwdown list.
 * It adds the "d-none" class if the dropdown list is visible and removes it if it is hidden.
 *
 * @param {string} id - The id of the dropdown list to open or close.
 */
function toggleDropdown(id) {
    document.getElementById(id).classList.toggle('d-none');
}

/**
 * Clears all text input and checkboxes inside the form
 * @param {*} form 
 * @returns 
 */

function clearForm(form) {
    var inputs = form.getElementsByTagName('input');
    for (var i = 0; i < inputs.length; i++) {
        switch (inputs[i].type) {
            // case 'hidden':
            case 'text':
                inputs[i].value = '';
                break;
            case 'radio':
            case 'checkbox':
                inputs[i].checked = false;
        }
    }
    selectedCategory = '';
    document.getElementById('category-selection').innerText = 'Select task category';
    document.getElementById('prio-medium').checked = true;
    return false
}

function validateTaskFormTitle() {
    const title = document.getElementById('task-name');
    const titleError = document.getElementById('task-name-error');
    let isValid = true
    if (title.value === "") {
        titleError.classList.remove('d-none');
        isValid = false;
    } else {
        titleError.classList.add('d-none');
    }
    return isValid
}

function validateTaskFormDate() {
    const title = document.getElementById('task-due-date');
    const titleError = document.getElementById('task-due-date-error');
    let isValid = true
    if (title.value === "") {
        titleError.classList.remove('d-none');
        isValid = false;
    } else {
        titleError.classList.add('d-none');
    }
    return isValid
}

function validateTaskFormCategory() {
    const categoryError = document.getElementById('category-selection-error');
    let isValid = true
    if (selectedCategory === "") {
        categoryError.classList.remove('d-none');
        isValid = false;
    } else {
        categoryError.classList.add('d-none');
    }
    return isValid
}


taskForm.addEventListener('submit', function (event) {
    let validTitle = validateTaskFormTitle();
    let validDate = validateTaskFormDate();
    let validCategory = validateTaskFormCategory();
    event.preventDefault();
    if (!validTitle || !validDate || !validCategory) {
        return
    } else {
        createTask();
    }
})

function getTaskFromForm() {
    const checkedPriority = document.querySelector('input[name="priority"]:checked');
    return {
        title: document.getElementById('task-name').value.trim(),
        description: document.getElementById('task-description').value.trim(),
        dueDate: document.getElementById('task-due-date').value.trim(),
        priority: checkedPriority ? checkedPriority.value : null,
        assignedTo: [],
        category: selectedCategory,
        subtasks: [],
        status: 'toDo'
    };
}

function selectCategory(value, label) {
    selectedCategory = value;
    document.getElementById('category-selection').innerText = label;
    toggleDropdown('category-content');
}

async function createTask() {
    try {
        const task = getTaskFromForm();
        await addTaskToDatabase('tasks', tasks, task);
    } catch (error) {
        console.error('Error creating task:', error);
    } finally {
        clearForm(taskForm);
    showToast('Task created successfully!');
    }
}

function showToast(message) {
    const toast = document.getElementById('toast');
    toast.innerHTML = message;
    toast.classList.add('show');
    setTimeout(stopToast, 3000);
}

function stopToast() {
    const toast = document.getElementById('toast');
    toast.classList.remove('show');
}