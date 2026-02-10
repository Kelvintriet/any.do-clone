// ========================================
// Google Tasks Clone — Interactive Logic
// With animations, drag & drop, and full features
// ========================================

document.addEventListener('DOMContentLoaded', () => {
  // --- Elements ---
  const createBtn = document.getElementById('createBtn');
  const taskModalOverlay = document.getElementById('taskModalOverlay');
  const taskModalClose = document.getElementById('taskModalClose');
  const taskModalCancel = document.getElementById('taskModalCancel');
  const taskModalSave = document.getElementById('taskModalSave');
  const taskInput = document.getElementById('taskInput');
  const taskDetails = document.getElementById('taskDetails');
  const listSelect = document.getElementById('listSelect');

  const listModalOverlay = document.getElementById('listModalOverlay');
  const listModalClose = document.getElementById('listModalClose');
  const listModalCancel = document.getElementById('listModalCancel');
  const listModalSave = document.getElementById('listModalSave');
  const listNameInput = document.getElementById('listNameInput');

  const listsToggle = document.getElementById('listsToggle');
  const listsContainer = document.getElementById('listsContainer');
  const menuBtn = document.getElementById('menuBtn');
  const sidebar = document.getElementById('sidebar');
  const cardsContainer = document.getElementById('cardsContainer');
  const createListBtn = document.getElementById('createListBtn');
  const addCardBtn = document.getElementById('addCardBtn');

  const toast = document.getElementById('toast');
  const toastUndo = document.getElementById('toastUndo');

  let taskIdCounter = 100;
  let lastAction = null;

  // ========================================
  // Mobile Menu Toggle
  // ========================================
  if (menuBtn) {
    menuBtn.addEventListener('click', () => {
      sidebar.classList.toggle('open');
    });
  }

  // ========================================
  // Task Modal
  // ========================================
  function openTaskModal(preselectedList = null) {
    taskModalOverlay.classList.add('active');
    if (preselectedList) {
      listSelect.value = preselectedList;
    }
    setTimeout(() => taskInput.focus(), 100);
  }

  function closeTaskModal() {
    taskModalOverlay.classList.remove('active');
    taskInput.value = '';
    taskDetails.value = '';
  }

  createBtn.addEventListener('click', () => openTaskModal());
  taskModalClose.addEventListener('click', closeTaskModal);
  taskModalCancel.addEventListener('click', closeTaskModal);

  taskModalOverlay.addEventListener('click', (e) => {
    if (e.target === taskModalOverlay) closeTaskModal();
  });

  // ========================================
  // List Modal
  // ========================================
  function openListModal() {
    listModalOverlay.classList.add('active');
    setTimeout(() => listNameInput.focus(), 100);
  }

  function closeListModal() {
    listModalOverlay.classList.remove('active');
    listNameInput.value = '';
  }

  createListBtn.addEventListener('click', openListModal);
  addCardBtn.addEventListener('click', openListModal);
  listModalClose.addEventListener('click', closeListModal);
  listModalCancel.addEventListener('click', closeListModal);

  listModalOverlay.addEventListener('click', (e) => {
    if (e.target === listModalOverlay) closeListModal();
  });

  // --- Keyboard shortcuts ---
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeTaskModal();
      closeListModal();
    }
  });

  // ========================================
  // Save New Task
  // ========================================
  taskModalSave.addEventListener('click', () => {
    const title = taskInput.value.trim();
    if (!title) return;

    const selectedList = listSelect.value;
    const card = document.querySelector(`.task-card[data-list-id="${selectedList}"]`);

    if (card) {
      // Remove empty state if present
      const emptyState = card.querySelector('.empty-state');
      if (emptyState) emptyState.remove();

      // Find or create task-list
      let taskList = card.querySelector('.task-list');
      if (!taskList) {
        taskList = document.createElement('div');
        taskList.className = 'task-list';
        taskList.dataset.list = selectedList;
        const addBtn = card.querySelector('.add-task-btn');
        addBtn.after(taskList);
      }

      // Create task element
      const taskId = `task-${++taskIdCounter}`;
      const taskItem = document.createElement('div');
      taskItem.className = 'task-item';
      taskItem.draggable = true;
      taskItem.dataset.taskId = taskId;
      taskItem.innerHTML = `
        <button class="task-checkbox" aria-label="Complete task">
          <span class="material-symbols-outlined check-icon">check</span>
        </button>
        <div class="task-content">
          <span class="task-text">${escapeHtml(title)}</span>
        </div>
      `;

      taskList.appendChild(taskItem);
      bindCheckbox(taskItem.querySelector('.task-checkbox'));
      bindTaskDrag(taskItem);
      updateListCount(selectedList);

      showToast('Task added');
    }

    closeTaskModal();
  });

  // ========================================
  // Save New List
  // ========================================
  listModalSave.addEventListener('click', () => {
    const name = listNameInput.value.trim();
    if (!name) return;

    const listId = name.toLowerCase().replace(/\s+/g, '-');

    // Add to sidebar
    const listItem = document.createElement('a');
    listItem.href = '#';
    listItem.className = 'list-item';
    listItem.dataset.list = listId;
    listItem.innerHTML = `
      <span class="list-checkbox">
        <span class="material-symbols-outlined list-check-icon">check</span>
      </span>
      <span class="list-label">${escapeHtml(name)}</span>
      <span class="list-count">0</span>
    `;
    listsContainer.appendChild(listItem);
    bindListItem(listItem);

    // Add to select dropdown
    const option = document.createElement('option');
    option.value = listId;
    option.textContent = name;
    listSelect.appendChild(option);

    // Create new card
    const card = document.createElement('div');
    card.className = 'task-card';
    card.dataset.listId = listId;
    card.draggable = true;
    card.innerHTML = `
      <div class="card-header">
        <h2 class="card-title">${escapeHtml(name)}</h2>
        <button class="overflow-btn" aria-label="More options">
          <span class="material-symbols-outlined">more_vert</span>
        </button>
      </div>
      <button class="add-task-btn">
        <svg class="add-task-icon" viewBox="0 0 24 24" width="20" height="20">
          <path fill="#1A73E8" d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
          <path fill="none" stroke="#34A853" stroke-width="2" stroke-linecap="round" d="M19.5 12a7.5 7.5 0 10-7.5 7.5"/>
        </svg>
        <span>Add a task</span>
      </button>
      <div class="task-list" data-list="${listId}"></div>
      <div class="empty-state">
        <svg class="empty-illustration" viewBox="0 0 200 140" xmlns="http://www.w3.org/2000/svg">
          <circle cx="65" cy="60" r="12" fill="none" stroke="#FBBC04" stroke-width="2"/>
          <path d="M60 60l4 4 8-8" fill="none" stroke="#EA4335" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
          <line x1="90" y1="58" x2="155" y2="58" stroke="#34A853" stroke-width="4" stroke-linecap="round"/>
          <line x1="90" y1="68" x2="135" y2="68" stroke="#A8DAB5" stroke-width="4" stroke-linecap="round"/>
          <circle cx="55" cy="95" r="14" fill="#FBBC04"/>
          <path d="M80 80 L135 80 L135 125 L80 125 Z" fill="#E8F0FE" stroke="#D3E3FD" stroke-width="1"/>
          <rect x="90" y="90" width="30" height="3" rx="1.5" fill="#BDC1C6"/>
          <rect x="90" y="98" width="22" height="3" rx="1.5" fill="#BDC1C6"/>
          <rect x="90" y="106" width="35" height="3" rx="1.5" fill="#BDC1C6"/>
          <rect x="90" y="114" width="18" height="3" rx="1.5" fill="#BDC1C6"/>
        </svg>
        <h3 class="empty-heading">No tasks yet</h3>
        <p class="empty-description">Add your to-dos and keep track of them across Google Workspace</p>
      </div>
    `;

    // Insert before the add card button
    cardsContainer.insertBefore(card, addCardBtn);

    bindAddTaskBtn(card.querySelector('.add-task-btn'));
    bindCardDrag(card);
    bindTaskListDrop(card.querySelector('.task-list'));

    showToast(`List "${name}" created`);
    closeListModal();
  });

  // ========================================
  // Add Task Inline Buttons
  // ========================================
  function bindAddTaskBtn(btn) {
    btn.addEventListener('click', () => {
      const card = btn.closest('.task-card');
      const listId = card.dataset.listId;
      openTaskModal(listId);
    });
  }

  document.querySelectorAll('.add-task-btn').forEach(bindAddTaskBtn);

  // ========================================
  // Checkbox with Animation
  // ========================================
  function bindCheckbox(checkbox) {
    checkbox.addEventListener('click', (e) => {
      e.stopPropagation();
      const taskItem = checkbox.closest('.task-item');
      const isCompleted = checkbox.classList.contains('checked');

      // Add ripple effect
      checkbox.classList.add('animate-ripple');
      setTimeout(() => checkbox.classList.remove('animate-ripple'), 400);

      if (!isCompleted) {
        completeTask(taskItem, checkbox);
      } else {
        uncompleteTask(taskItem, checkbox);
      }
    });
  }

  function completeTask(taskItem, checkbox) {
    // Animate checkbox
    checkbox.classList.add('checked');
    taskItem.classList.add('completing');

    // After animation, move to completed
    setTimeout(() => {
      taskItem.classList.remove('completing');
      taskItem.classList.add('completed');

      const card = taskItem.closest('.task-card');
      const listId = card.dataset.listId;
      let completedSection = card.querySelector('.completed-section');

      if (!completedSection) {
        completedSection = document.createElement('div');
        completedSection.className = 'completed-section';
        completedSection.innerHTML = `
          <button class="completed-toggle" data-target="${listId}-completed">
            <span class="material-symbols-outlined toggle-chevron">arrow_drop_down</span>
            <span>Completed (0)</span>
          </button>
          <div class="completed-list" id="${listId}-completed"></div>
        `;
        card.appendChild(completedSection);
        bindCompletedToggle(completedSection.querySelector('.completed-toggle'));
      }

      const completedList = completedSection.querySelector('.completed-list');

      // Add completion date
      let taskMeta = taskItem.querySelector('.task-meta');
      const existingDate = taskItem.querySelector('.date-chip');

      if (!taskMeta) {
        const taskContent = taskItem.querySelector('.task-content');
        taskMeta = document.createElement('div');
        taskMeta.className = 'task-meta completed-meta';
        taskContent.appendChild(taskMeta);
      }

      taskMeta.classList.add('completed-meta');
      if (existingDate) existingDate.remove();

      const today = new Date();
      const options = { year: 'numeric', month: 'long', day: 'numeric' };
      const dateStr = today.toLocaleDateString('en-US', options);

      taskMeta.innerHTML = `<span class="completed-date">Completed: ${dateStr}</span>`;

      completedList.appendChild(taskItem);

      // Update count
      const count = completedList.querySelectorAll('.task-item').length;
      const toggleText = completedSection.querySelector('.completed-toggle span:last-child');
      toggleText.textContent = `Completed (${count})`;

      updateListCount(listId);

      // Store for undo
      lastAction = { type: 'complete', taskItem, checkbox, listId };
      showToast('Task completed', true);
    }, 300);
  }

  function uncompleteTask(taskItem, checkbox) {
    checkbox.classList.remove('checked');
    taskItem.classList.remove('completed');

    // Remove completed date
    const completedDate = taskItem.querySelector('.completed-date');
    if (completedDate) {
      const taskMeta = completedDate.closest('.task-meta');
      if (taskMeta) taskMeta.remove();
    }

    const card = taskItem.closest('.task-card');
    const listId = card.dataset.listId;
    let taskList = card.querySelector('.task-list');

    if (!taskList) {
      taskList = document.createElement('div');
      taskList.className = 'task-list';
      taskList.dataset.list = listId;
      const addBtn = card.querySelector('.add-task-btn');
      addBtn.after(taskList);
    }

    // Remove empty state if present
    const emptyState = card.querySelector('.empty-state');
    if (emptyState) emptyState.remove();

    taskList.appendChild(taskItem);

    // Update completed count
    const completedSection = card.querySelector('.completed-section');
    if (completedSection) {
      const completedList = completedSection.querySelector('.completed-list');
      const count = completedList.querySelectorAll('.task-item').length;
      const toggleText = completedSection.querySelector('.completed-toggle span:last-child');
      toggleText.textContent = `Completed (${count})`;

      if (count === 0) {
        completedSection.remove();
      }
    }

    updateListCount(listId);
  }

  document.querySelectorAll('.task-checkbox').forEach(bindCheckbox);

  // ========================================
  // Completed Section Toggle
  // ========================================
  function bindCompletedToggle(toggle) {
    toggle.addEventListener('click', () => {
      const targetId = toggle.dataset.target;
      const target = document.getElementById(targetId);
      toggle.classList.toggle('collapsed');
      target.classList.toggle('collapsed');
    });
  }

  document.querySelectorAll('.completed-toggle').forEach(bindCompletedToggle);

  // ========================================
  // Lists Section Toggle
  // ========================================
  listsToggle.addEventListener('click', () => {
    listsToggle.classList.toggle('collapsed');
    listsContainer.classList.toggle('collapsed');
  });

  // ========================================
  // Sidebar Navigation
  // ========================================
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
      item.classList.add('active');
    });
  });

  // ========================================
  // Sidebar List Items
  // ========================================
  function bindListItem(item) {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      document.querySelectorAll('.list-item').forEach(i => i.classList.remove('active'));
      item.classList.add('active');
    });
  }

  document.querySelectorAll('.list-item').forEach(bindListItem);

  // ========================================
  // Task Drag & Drop
  // ========================================
  let draggedTask = null;

  function bindTaskDrag(taskItem) {
    taskItem.addEventListener('dragstart', (e) => {
      draggedTask = taskItem;
      taskItem.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', taskItem.dataset.taskId);
    });

    taskItem.addEventListener('dragend', () => {
      taskItem.classList.remove('dragging');
      document.querySelectorAll('.task-item.drag-over').forEach(el => el.classList.remove('drag-over'));
      document.querySelectorAll('.task-list.drag-over-empty').forEach(el => el.classList.remove('drag-over-empty'));
      draggedTask = null;
    });
  }

  function bindTaskListDrop(taskList) {
    taskList.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';

      if (!draggedTask) return;

      const afterElement = getDragAfterElement(taskList, e.clientY);

      // Clear previous indicators
      document.querySelectorAll('.task-item.drag-over').forEach(el => el.classList.remove('drag-over'));

      if (taskList.children.length === 0 || (taskList.children.length === 1 && taskList.contains(draggedTask))) {
        taskList.classList.add('drag-over-empty');
      } else {
        taskList.classList.remove('drag-over-empty');
        if (afterElement) {
          afterElement.classList.add('drag-over');
        }
      }
    });

    taskList.addEventListener('dragleave', (e) => {
      if (!e.relatedTarget || !taskList.contains(e.relatedTarget)) {
        taskList.classList.remove('drag-over-empty');
      }
    });

    taskList.addEventListener('drop', (e) => {
      e.preventDefault();
      if (!draggedTask) return;

      taskList.classList.remove('drag-over-empty');
      document.querySelectorAll('.task-item.drag-over').forEach(el => el.classList.remove('drag-over'));

      const afterElement = getDragAfterElement(taskList, e.clientY);
      const sourceCard = draggedTask.closest('.task-card');
      const targetCard = taskList.closest('.task-card');

      // Remove empty state on target
      const emptyState = targetCard.querySelector('.empty-state');
      if (emptyState) emptyState.remove();

      if (afterElement) {
        taskList.insertBefore(draggedTask, afterElement);
      } else {
        taskList.appendChild(draggedTask);
      }

      // Check if source needs empty state
      checkEmptyState(sourceCard);

      // Update counts
      if (sourceCard !== targetCard) {
        updateListCount(sourceCard.dataset.listId);
        updateListCount(targetCard.dataset.listId);
        showToast('Task moved');
      }
    });
  }

  function getDragAfterElement(container, y) {
    const draggableElements = [...container.querySelectorAll('.task-item:not(.dragging)')];

    return draggableElements.reduce((closest, child) => {
      const box = child.getBoundingClientRect();
      const offset = y - box.top - box.height / 2;

      if (offset < 0 && offset > closest.offset) {
        return { offset, element: child };
      } else {
        return closest;
      }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
  }

  // Bind existing tasks
  document.querySelectorAll('.task-item[draggable="true"]').forEach(bindTaskDrag);
  document.querySelectorAll('.task-list').forEach(bindTaskListDrop);

  // ========================================
  // Card Drag & Drop (Reorder Lists)
  // ========================================
  let draggedCard = null;

  function bindCardDrag(card) {
    const header = card.querySelector('.card-header');

    header.addEventListener('mousedown', () => {
      card.draggable = true;
    });

    header.addEventListener('mouseup', () => {
      // Keep draggable for the drag operation
    });

    card.addEventListener('dragstart', (e) => {
      // Only allow drag from header
      if (!e.target.closest('.card-header') && e.target !== card) {
        e.preventDefault();
        return;
      }
      draggedCard = card;
      card.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', card.dataset.listId);
    });

    card.addEventListener('dragend', () => {
      card.classList.remove('dragging');
      document.querySelectorAll('.task-card.drag-over').forEach(el => el.classList.remove('drag-over'));
      draggedCard = null;
    });

    card.addEventListener('dragover', (e) => {
      e.preventDefault();
      if (!draggedCard || draggedCard === card) return;

      e.dataTransfer.dropEffect = 'move';
      card.classList.add('drag-over');
    });

    card.addEventListener('dragleave', () => {
      card.classList.remove('drag-over');
    });

    card.addEventListener('drop', (e) => {
      e.preventDefault();
      if (!draggedCard || draggedCard === card) return;

      card.classList.remove('drag-over');

      const allCards = [...cardsContainer.querySelectorAll('.task-card')];
      const draggedIndex = allCards.indexOf(draggedCard);
      const targetIndex = allCards.indexOf(card);

      if (draggedIndex < targetIndex) {
        card.after(draggedCard);
      } else {
        card.before(draggedCard);
      }

      showToast('List reordered');
    });
  }

  document.querySelectorAll('.task-card').forEach(bindCardDrag);

  // ========================================
  // Toast Notification
  // ========================================
  let toastTimeout;

  function showToast(message, showUndo = false) {
    const toastMessage = toast.querySelector('.toast-message');
    toastMessage.textContent = message;
    toastUndo.style.display = showUndo ? 'inline' : 'none';

    toast.classList.add('visible');

    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.classList.remove('visible');
    }, 4000);
  }

  toastUndo.addEventListener('click', () => {
    if (lastAction && lastAction.type === 'complete') {
      uncompleteTask(lastAction.taskItem, lastAction.checkbox);
      toast.classList.remove('visible');
      lastAction = null;
    }
  });

  // ========================================
  // Helper Functions
  // ========================================
  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function updateListCount(listId) {
    const card = document.querySelector(`.task-card[data-list-id="${listId}"]`);
    if (!card) return;

    const taskList = card.querySelector('.task-list');
    const count = taskList ? taskList.querySelectorAll('.task-item:not(.completed)').length : 0;

    const sidebarItem = document.querySelector(`.list-item[data-list="${listId}"]`);
    if (sidebarItem) {
      let countEl = sidebarItem.querySelector('.list-count');
      if (count > 0) {
        if (!countEl) {
          countEl = document.createElement('span');
          countEl.className = 'list-count';
          sidebarItem.appendChild(countEl);
        }
        countEl.textContent = count;
      } else if (countEl) {
        countEl.remove();
      }
    }
  }

  function checkEmptyState(card) {
    const taskList = card.querySelector('.task-list');
    const completedSection = card.querySelector('.completed-section');

    const hasActiveTasks = taskList && taskList.querySelectorAll('.task-item').length > 0;
    const hasCompletedTasks = completedSection && completedSection.querySelectorAll('.task-item').length > 0;

    if (!hasActiveTasks && !hasCompletedTasks) {
      // Add empty state
      if (!card.querySelector('.empty-state')) {
        const emptyState = document.createElement('div');
        emptyState.className = 'empty-state';
        emptyState.innerHTML = `
          <svg class="empty-illustration" viewBox="0 0 200 140" xmlns="http://www.w3.org/2000/svg">
            <circle cx="65" cy="60" r="12" fill="none" stroke="#FBBC04" stroke-width="2"/>
            <path d="M60 60l4 4 8-8" fill="none" stroke="#EA4335" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
            <line x1="90" y1="58" x2="155" y2="58" stroke="#34A853" stroke-width="4" stroke-linecap="round"/>
            <line x1="90" y1="68" x2="135" y2="68" stroke="#A8DAB5" stroke-width="4" stroke-linecap="round"/>
            <circle cx="55" cy="95" r="14" fill="#FBBC04"/>
            <path d="M80 80 L135 80 L135 125 L80 125 Z" fill="#E8F0FE" stroke="#D3E3FD" stroke-width="1"/>
            <rect x="90" y="90" width="30" height="3" rx="1.5" fill="#BDC1C6"/>
            <rect x="90" y="98" width="22" height="3" rx="1.5" fill="#BDC1C6"/>
            <rect x="90" y="106" width="35" height="3" rx="1.5" fill="#BDC1C6"/>
            <rect x="90" y="114" width="18" height="3" rx="1.5" fill="#BDC1C6"/>
          </svg>
          <h3 class="empty-heading">No tasks yet</h3>
          <p class="empty-description">Add your to-dos and keep track of them across Google Workspace</p>
        `;
        card.appendChild(emptyState);
      }
    }
  }

  // Initialize counts
  document.querySelectorAll('.task-card').forEach(card => {
    updateListCount(card.dataset.listId);
  });
});
