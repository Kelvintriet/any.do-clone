// ========================================
// Todoist Clone — Interactive Logic
// ========================================

document.addEventListener('DOMContentLoaded', () => {
  // --- Elements ---
  const modalOverlay = document.getElementById('modalOverlay');
  const modalCancel = document.getElementById('modalCancel');
  const modalAdd = document.getElementById('modalAdd');
  const taskInput = document.getElementById('taskInput');
  const kanbanBoard = document.getElementById('kanbanBoard');

  // --- Modal ---
  function openModal() {
    modalOverlay.classList.add('active');
    setTimeout(() => taskInput.focus(), 100);
  }

  function closeModal() {
    modalOverlay.classList.remove('active');
    taskInput.value = '';
    document.getElementById('taskDesc').value = '';
  }

  // Open modal from sidebar "Add task" button
  document.querySelector('.add-task-action').addEventListener('click', openModal);

  // Open modal from column "Add task" buttons
  document.querySelectorAll('.column-add-task-btn').forEach(btn => {
    btn.addEventListener('click', openModal);
  });

  // Open modal from column header "+" buttons
  document.querySelectorAll('.column-add-btn').forEach(btn => {
    btn.addEventListener('click', openModal);
  });

  modalCancel.addEventListener('click', closeModal);

  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  // --- Add Task ---
  modalAdd.addEventListener('click', () => {
    const title = taskInput.value.trim();
    if (!title) return;

    const description = document.getElementById('taskDesc').value.trim();

    // Add task to the first column (To Do)
    const firstColumn = kanbanBoard.querySelector('.kanban-column .column-cards');
    if (firstColumn) {
      const card = document.createElement('div');
      card.className = 'task-card';
      card.draggable = true;

      let cardHTML = `
        <div class="card-top-row">
          <button class="card-checkbox priority-4" aria-label="Complete task"></button>
          <span class="card-title">${escapeHtml(title)}</span>
        </div>
      `;

      if (description) {
        cardHTML += `<p class="card-description">${escapeHtml(description)}</p>`;
      }

      card.innerHTML = cardHTML;

      firstColumn.appendChild(card);
      bindCardCheckbox(card.querySelector('.card-checkbox'));
      bindDragEvents(card);
      updateColumnCount(firstColumn.closest('.kanban-column'));
    }

    closeModal();
  });

  // --- Checkbox Toggle ---
  function bindCardCheckbox(checkbox) {
    checkbox.addEventListener('click', (e) => {
      e.stopPropagation();
      checkbox.classList.toggle('checked');
      const title = checkbox.closest('.card-top-row').querySelector('.card-title');
      title.classList.toggle('completed-text');
    });
  }

  document.querySelectorAll('.card-checkbox').forEach(bindCardCheckbox);

  // --- Sidebar Navigation ---
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
      item.classList.add('active');
    });
  });

  // --- Project Navigation ---
  document.querySelectorAll('.project-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      // Don't deactivate all if clicking the collapse chevron
      if (e.target.classList.contains('collapse-chevron')) {
        item.classList.toggle('expanded');
        return;
      }
      document.querySelectorAll('.project-item').forEach(i => i.classList.remove('active'));
      item.classList.add('active');
    });
  });

  // --- View Toggle ---
  document.querySelectorAll('.view-toggle-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.view-toggle-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // --- Drag and Drop ---
  let draggedCard = null;

  function bindDragEvents(card) {
    card.addEventListener('dragstart', (e) => {
      draggedCard = card;
      card.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
      // Need a small delay so the browser captures the card's visual before hiding it
      setTimeout(() => {
        card.style.opacity = '0.4';
      }, 0);
    });

    card.addEventListener('dragend', () => {
      card.classList.remove('dragging');
      card.style.opacity = '';
      draggedCard = null;

      // Remove all drag-over states
      document.querySelectorAll('.kanban-column').forEach(col => {
        col.classList.remove('drag-over');
      });
    });
  }

  // Bind drag events to existing cards
  document.querySelectorAll('.task-card').forEach(bindDragEvents);

  // Column drop targets
  document.querySelectorAll('.kanban-column').forEach(column => {
    const cardsContainer = column.querySelector('.column-cards');

    column.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      column.classList.add('drag-over');

      // Find the card we're hovering over for insertion point
      const afterElement = getDragAfterElement(cardsContainer, e.clientY);
      if (afterElement) {
        cardsContainer.insertBefore(draggedCard, afterElement);
      } else {
        cardsContainer.appendChild(draggedCard);
      }
    });

    column.addEventListener('dragleave', (e) => {
      // Only remove drag-over if we're leaving the column entirely
      if (!column.contains(e.relatedTarget)) {
        column.classList.remove('drag-over');
      }
    });

    column.addEventListener('drop', (e) => {
      e.preventDefault();
      column.classList.remove('drag-over');

      if (draggedCard) {
        // Update all column counts
        document.querySelectorAll('.kanban-column').forEach(updateColumnCount);
      }
    });
  });

  function getDragAfterElement(container, y) {
    const draggableElements = [...container.querySelectorAll('.task-card:not(.dragging)')];

    return draggableElements.reduce((closest, child) => {
      const box = child.getBoundingClientRect();
      const offset = y - box.top - box.height / 2;
      if (offset < 0 && offset > closest.offset) {
        return { offset: offset, element: child };
      } else {
        return closest;
      }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
  }

  function updateColumnCount(column) {
    const count = column.querySelectorAll('.task-card').length;
    const countEl = column.querySelector('.column-count');
    if (countEl) {
      countEl.textContent = count;
    }
  }

  // --- Utility ---
  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
});
