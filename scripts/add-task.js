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
