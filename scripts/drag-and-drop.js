/**
 * Distance in pixels from the top or bottom viewport edge that starts auto-scrolling.
 * @type {number}
 */
const AUTO_SCROLL_EDGE_PX = 60;

/**
 * Distance in pixels the page scrolls per animation frame while the pointer is near an edge.
 * @type {number}
 */
const AUTO_SCROLL_STEP_PX = 12;

/**
 * Id of the animation frame that runs the auto-scroll loop, or null when the loop is stopped.
 * @type {number|null}
 */
let autoScrollFrameId = null;

/**
 * Last known vertical viewport position of the pointer during a drag.
 * @type {number}
 */
let lastPointerY = 0;

/**
 * State of the current pointer interaction on a task card.
 * @typedef {Object} ActiveDrag
 * @property {string} taskId - Id of the pressed task.
 * @property {HTMLElement} card - The pressed task card.
 * @property {number} pointerId - Id of the pointer that pressed the card.
 * @property {string} pointerType - Type of the pointer: mouse, touch or pen.
 * @property {number} startX - Horizontal pointer position at press.
 * @property {number} startY - Vertical pointer position at press.
 * @property {boolean} isDragging - True once the drag has started.
 * @property {number|undefined} pressTimer - Timer for the long press on touch.
 * @property {HTMLElement|null} ghost - Floating copy of the card that follows the pointer.
 */

/** @type {ActiveDrag|null} */
let activeDrag = null;
let isClickSuppressed = false;
const DRAG_START_DISTANCE_PX = 8;
const LONG_PRESS_MS = 180;

/**
 * Registers the pointer listeners that drive drag and drop of task cards.
 * @returns {void}
 */
function bindBoardDragEvents() {
  const taskListRef = document.getElementById("taskList");
  if (taskListRef) taskListRef.addEventListener("pointerdown", startTaskPress);
  document.addEventListener("pointermove", moveTaskDrag);
  document.addEventListener("pointerup", endTaskDrag);
  document.addEventListener("pointercancel", resetDragState);
  document.addEventListener("click", suppressClickAfterDrag, true);
}

/**
 * Finds the task card that contains the event target.
 * @param {PointerEvent} event - Pointer down event inside the task list.
 * @returns {HTMLElement|null}
 */
function getPressedTaskCard(event) {
  const target = event.target;
  const card = target instanceof Element ? target.closest("[data-task-id]") : null;
  return card instanceof HTMLElement ? card : null;
}

/**
 * Creates the state object for a pressed task card.
 * @param {PointerEvent} event - Pointer down event.
 * @param {HTMLElement} card - The pressed task card.
 * @returns {ActiveDrag}
 */
function createActiveDrag(event, card) {
  return {
    taskId: card.dataset.taskId ?? "",
    card,
    pointerId: event.pointerId,
    pointerType: event.pointerType,
    startX: event.clientX,
    startY: event.clientY,
    isDragging: false,
    pressTimer: undefined,
  };
}

/**
 * Remembers the pressed task card. On touch, the drag starts after a short hold.
 * @param {PointerEvent} event - Pointer down event inside the task list.
 * @returns {void}
 */
function startTaskPress(event) {
  const card = getPressedTaskCard(event);
  if (!card || event.button > 0) return;
  isClickSuppressed = false;
  activeDrag = createActiveDrag(event, card);
  if (event.pointerType === "touch") {
    activeDrag.pressTimer = window.setTimeout(beginTaskDrag, LONG_PRESS_MS);
  }
}

/**
 * Switches the pressed card into drag mode and stops page scrolling on touch devices.
 * @returns {void}
 */
function beginTaskDrag() {
  const drag = activeDrag;
  if (!drag) return;
  drag.isDragging = true;
  drag.ghost = createDragGhost(drag.card);
  drag.card.setPointerCapture(drag.pointerId);
  document.addEventListener("touchmove", blockScrollDuringDrag, { passive: false });
  if (autoScrollFrameId === null) {
    autoScrollFrameId = requestAnimationFrame(runAutoScrollLoop);
  }
}
/**
 * Prevents the page from scrolling while a card is dragged.
 * @param {TouchEvent} event - Touch move event.
 * @returns {void}
 */
function blockScrollDuringDrag(event) {
  if (event.cancelable) event.preventDefault();
}

/**
 * Moves the dragged card with the pointer and highlights the column below it.
 * @param {PointerEvent} event - Pointer move event.
 * @returns {void}
 */
function moveTaskDrag(event) {
  const drag = activeDrag;
  if (!drag) return;
  const distanceX = event.clientX - drag.startX;
  const distanceY = event.clientY - drag.startY;
  if (!drag.isDragging && Math.hypot(distanceX, distanceY) < DRAG_START_DISTANCE_PX) return;
  if (!drag.isDragging && drag.pointerType === "touch") {
    resetDragState();
    return;
  }
  if (!drag.isDragging) beginTaskDrag();
  drag.ghost.style.transform = `translate(${distanceX}px, ${distanceY}px) rotate(3deg)`;
  highlightDropTarget(event.clientX, event.clientY);
  lastPointerY = event.clientY;
}

/**
 * Ends the interaction: moves the task into the column under the pointer, or resets a plain press.
 * @param {PointerEvent} event - Pointer up event.
 * @returns {Promise<void>}
 */
async function endTaskDrag(event) {
  const drag = activeDrag;
  if (!drag) return;
  const targetStatus = drag.isDragging ? getStatusUnderPointer(event.clientX, event.clientY) : null;
  resetDragState();
  if (!drag.isDragging) return;
  isClickSuppressed = true;
  window.setTimeout(() => {
    isClickSuppressed = false;
  }, 0);
  await moveTaskToStatus(drag.taskId, targetStatus);
}

/**
 * Moves the task to the new status: shows the change at once and reverts it if saving fails.
 * @async
 * @param {string} taskId - Id of the dragged task.
 * @param {string|null} targetStatus - Status of the column the task was dropped on.
 * @returns {Promise<void>}
 */
async function moveTaskToStatus(taskId, targetStatus) {
  const task = getElementWithId(tasks, taskId);
  if (!task || !targetStatus || task.status === targetStatus) {
    renderTasksToBoard();
    return;
  }
  const previousStatus = task.status;
  task.status = targetStatus;
  renderTasksToBoard();
  try {
    await updateTaskInDatabase("tasks", tasks, task);
  } catch (error) {
    task.status = previousStatus;
    renderTasksToBoard();
    showToast("Something went wrong. Please try again later.");
  }
}

/**
 * Returns the status of the board column under the given viewport position.
 * @param {number} pointerX - Horizontal viewport position.
 * @param {number} pointerY - Vertical viewport position.
 * @returns {string|null}
 */
function getStatusUnderPointer(pointerX, pointerY) {
  const element = document.elementFromPoint(pointerX, pointerY);
  const column = element?.closest(".board-column");
  return column instanceof HTMLElement ? (column.dataset.status ?? null) : null;
}

/**
 * Marks the column under the pointer as drop target and clears all other columns.
 * @param {number} pointerX - Horizontal viewport position.
 * @param {number} pointerY - Vertical viewport position.
 * @returns {void}
 */
function highlightDropTarget(pointerX, pointerY) {
  const targetStatus = getStatusUnderPointer(pointerX, pointerY);
  for (const column of document.querySelectorAll(".board-column")) {
    if (column instanceof HTMLElement) {
      column.classList.toggle("drop-target", column.dataset.status === targetStatus);
    }
  }
}

/**
 * Removes the drop target highlight from all columns.
 * @returns {void}
 */
function clearDropTargets() {
  for (const column of document.querySelectorAll(".drop-target")) {
    column.classList.remove("drop-target");
  }
}

/**
 * Resets the drag state, the dragged card and all column highlights.
 * @returns {void}
 */
function resetDragState() {
  const drag = activeDrag;
  activeDrag = null;
  clearDropTargets();
  document.removeEventListener("touchmove", blockScrollDuringDrag);
  if (autoScrollFrameId !== null) {
    cancelAnimationFrame(autoScrollFrameId);
    autoScrollFrameId = null;
  }
  if (!drag) return;
  window.clearTimeout(drag.pressTimer);
  removeDragGhost(drag);
}
/**
 * Swallows the click that follows a completed drag, so the task overview does not open.
 * @param {MouseEvent} event - Click event in the capture phase.
 * @returns {void}
 */
function suppressClickAfterDrag(event) {
  if (!isClickSuppressed) return;
  isClickSuppressed = false;
  event.stopPropagation();
  event.preventDefault();
}

/**
 * Creates a floating copy of the card in the body and hides the original card.
 * @param {HTMLElement} card - The pressed task card.
 * @returns {HTMLElement} The floating copy.
 */
function createDragGhost(card) {
  const rect = card.getBoundingClientRect();
  const ghost = card.cloneNode(true);
  ghost.classList.add("drag-ghost");
  ghost.style.left = `${rect.left}px`;
  ghost.style.top = `${rect.top}px`;
  ghost.style.width = `${rect.width}px`;
  document.body.appendChild(ghost);
  card.classList.add("drag-source");
  return ghost;
}

/**
 * Removes the floating copy and shows the original card again.
 * @param {ActiveDrag} drag - The current drag state.
 * @returns {void}
 */
function removeDragGhost(drag) {
  drag.ghost?.remove();
  drag.card.classList.remove("drag-source");
}

/**
 * Scrolls the page while a dragged card is held near the top or bottom edge of the viewport.
 * @param {number} pointerY - Vertical viewport position of the pointer.
 * @returns {void}
 */
function autoScrollNearEdges(pointerY) {
  if (pointerY > window.innerHeight - AUTO_SCROLL_EDGE_PX) {
    window.scrollBy(0, AUTO_SCROLL_STEP_PX);
  } else if (pointerY < AUTO_SCROLL_EDGE_PX) {
    window.scrollBy(0, -AUTO_SCROLL_STEP_PX);
  }
}

/**
 * Keeps scrolling while the pointer stays near an edge, using the last known position.
 * @returns {void}
 */
function runAutoScrollLoop() {
  if (!activeDrag?.isDragging) {
    autoScrollFrameId = null;
    return;
  }
  autoScrollNearEdges(lastPointerY);
  autoScrollFrameId = requestAnimationFrame(runAutoScrollLoop);
}
