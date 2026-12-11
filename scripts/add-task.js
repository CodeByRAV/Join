function selectPriority(button) {
    document.querySelectorAll('.prio-btn').forEach(btn => btn.classList.remove('active'));
    button.classList.add('active');
}