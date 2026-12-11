/**
 * 
 * This functino marks the clicked button from the priority section as selected.
 * It removes the "active" class from all priority buttons first. This way, only one priority can be selected
 * at a time. The CSS uses the "active" class to change the colours and swap the icons.
 *
 * @param {HTMLButtonElement} button - The priority button that was clicked.
 */
function selectPriority(button) {
    document.querySelectorAll('.prio-btn').forEach(btn => btn.classList.remove('active'));
    button.classList.add('active');
}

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

function resetForm(form) {
    var inputs = form.getElementsByTagName('input');
    for (var i = 0; i<inputs.length; i++) {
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
    return false
}