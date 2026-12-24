// Temporary test data, remove before submission
const testTask = {
    id: "-P9OfrhoyS60TpWXS--j",
    title: "Project Dokumentation",
    description: "Write the technical documentation for the Join project, including the data structure and all database functions.",
    category: "userStory",
    status: "todo",
    priority: "urgent",
    dueDate: "2029-05-12",
    assignedTo: ["-P8Bv2TvHmIzsGz9j8Zw", "-P8Bv2UTYWThH8Pgua18", "-P8Bv2V-qc4-Io_p0XVK", "-P8Bv2VXFA_PfGXpjNi2"],
    subtasks: [
        { name: "Plan the project", isDone: true },
        { name: "Describe the data structure", isDone: false },
    ],
};

async function initBoard() {
    await init();
    let style = "";
    style += getStyledTaskCategory(testTask);
    style += getStyledTaskText(testTask);
    style += getStyledSubtaskProgress(testTask);
    style += getStyledAdditionalTaskInformation(testTask);
    document.getElementById("taskList").innerHTML = style;
}

function renderTaskPreview(task) {
    let taskHtml = "";
    taskHtml += getTaskCategory(task);
    taskHtml += getStyledTaskText(task);
}

function getStyledTaskCategory(task) {
    let categoryHtml = "";
    switch (task.category) {
        case "technicalTask":
            categoryHtml = getTaskCategory("Technical Task", "cyan");
            break;
        case "userStory":
            categoryHtml = getTaskCategory("User Story", "blue");
            break;
        default:
            break;
        }
        return categoryHtml;
}

function getStyledTaskText(task) {
    let textHtml = "";
    let title = getTaskTitle(task);
    let description = "";
    if (task.description ?? false) description = getTaskDescription(task);
    let dummy = getTaskText(title, description);
    console.log(dummy);
    return dummy
}

function getStyledSubtaskProgress(task) {
    let totalSubtasks = task.subtasks.length;
    if (totalSubtasks > 0){
        const completedTasks = getAmountOfCompletedSubtasks(task.subtasks);
        return getSubtaskProgress(completedTasks, totalSubtasks);
    }
    return "";
}

function getAmountOfCompletedSubtasks(subtasks) {
    let amountOfCompletedSubtasks = 0;
    for (const subtask of subtasks) {
        if (subtask.isDone) amountOfCompletedSubtasks += 1;
    }
    return amountOfCompletedSubtasks;
}

function getAssigendContactLogos(task) {
    let listOfContactSymbols = "";
    for (const contactId of task.assignedTo) {
        console.log(contactId);
        const contact = getElementWithId(contacts, contactId);
        console.log(contact.name);
        const initials = getInitials(contact.name);
        console.log(initials);

        listOfContactSymbols += getSmallTaskUserIcon(initials, contact.avatarColor);
    }
    return listOfContactSymbols;
}

function getStyledAdditionalTaskInformation(task) {
    const contactSymbols = getAssigendContactLogos(task)
    console.log(getAdditionalTaskInformation(contactSymbols, task.priority));

    return getAdditionalTaskInformation(contactSymbols, task.priority);
}
