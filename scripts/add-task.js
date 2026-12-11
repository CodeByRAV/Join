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