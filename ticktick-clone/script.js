// ========================================
// TickTick Clone — Interactive Logic
// ========================================

document.addEventListener('DOMContentLoaded', () => {

  // --- Task Data ---
  const tasks = {
    '1': { title: 'Prepare Q1 presentation slides', list: 'Work', date: 'Feb 10', priority: false, description: '' },
    '2': { title: 'Review design mockups with team', list: 'Work', date: 'Feb 11', priority: false, description: '' },
    '3': { title: 'Schedule dentist appointment', list: 'Personal', date: 'Feb 12', priority: false, description: '' },
    '4': { title: 'Buy groceries for the week', list: 'Shopping', date: 'Feb 11', priority: false, description: '' },
    '5': { title: 'Send weekly status report', list: 'Work', date: 'Feb 13', priority: false, description: '' },
    '6': { title: 'Update project documentation', list: 'Work', date: '', priority: false, description: '' },
    '7': { title: 'Call insurance company', list: 'Personal', date: '', priority: false, description: '' },
    '8': { title: 'Plan weekend hiking trip', list: 'Health & Fitness', date: 'Feb 15', priority: false, description: '' },
  };

  // --- Elements ---
  const addTaskField = document.getElementById('addTaskField');
  const taskItemsContainer = document.getElementById('taskItems');
  const completedToggle = document.getElementById('completedToggle');
  const completedItems = document.getElementById('completedItems');
  const detailTitle = document.getElementById('detailTitle');
  const detailCheckbox = document.getElementById('detailCheckbox');

  let selectedTaskId = '3'; // Default selected

  // --- Sidebar Navigation ---
  document.querySelectorAll('.sidebar-item[data-view], .sidebar-item[data-list]').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      // Remove active from all sidebar items
      document.querySelectorAll('.sidebar-item').forEach(i => i.classList.remove('active'));
      item.classList.add('active');

      // Update header
      const label = item.querySelector('.sidebar-label').textContent;
      const headerTitle = document.querySelector('.list-title');
      headerTitle.textContent = label;

      // Update header icon based on view
      const headerIcon = document.querySelector('.header-icon');
      const view = item.dataset.view || item.dataset.list;
      const iconMap = {
        'today': 'today',
        'next7': 'date_range',
        'inbox': 'inbox',
        'completed': 'check_circle',
        'trash': 'delete',
      };
      headerIcon.textContent = iconMap[view] || 'list';
    });
  });

  // --- Task Row Selection ---
  function bindTaskRow(row) {
    row.addEventListener('click', (e) => {
      if (e.target.closest('.task-checkbox')) return; // handled by checkbox
      selectTask(row);
    });
  }

  function selectTask(row) {
    // Deselect all
    document.querySelectorAll('.task-row').forEach(r => r.classList.remove('selected'));
    row.classList.add('selected');

    const taskId = row.dataset.task;
    selectedTaskId = taskId;
    const task = tasks[taskId];

    // Update detail panel
    if (task) {
      detailTitle.textContent = task.title;
      
      // Update date button
      const dateBtn = document.querySelector('.detail-action-btn .action-label');
      dateBtn.textContent = task.date || 'Set date';

      // Update list meta tag
      const metaLabel = document.querySelector('.meta-label');
      metaLabel.textContent = task.list;

      // Update detail checkbox
      const isCompleted = row.classList.contains('completed');
      detailCheckbox.classList.toggle('checked', isCompleted);
    }
  }

  document.querySelectorAll('.task-row').forEach(bindTaskRow);

  // --- Checkbox Toggle ---
  function bindCheckbox(checkbox) {
    checkbox.addEventListener('click', (e) => {
      e.stopPropagation();
      const row = checkbox.closest('.task-row');
      const isCompleted = checkbox.classList.contains('checked');

      if (!isCompleted) {
        // Complete the task
        checkbox.classList.add('checked');
        row.classList.add('completed');

        setTimeout(() => {
          completedItems.appendChild(row);
          updateCompletedCount();
        }, 200);
      } else {
        // Uncomplete the task
        checkbox.classList.remove('checked');
        row.classList.remove('completed');
        taskItemsContainer.appendChild(row);
        updateCompletedCount();
      }

      // Sync detail panel if this is the selected task
      if (row.dataset.task === selectedTaskId) {
        detailCheckbox.classList.toggle('checked', !isCompleted);
      }
    });
  }

  document.querySelectorAll('.task-checkbox').forEach(bindCheckbox);

  // --- Detail Checkbox ---
  detailCheckbox.addEventListener('click', () => {
    const selectedRow = document.querySelector(`.task-row[data-task="${selectedTaskId}"]`);
    if (!selectedRow) return;
    const rowCheckbox = selectedRow.querySelector('.task-checkbox');
    rowCheckbox.click();
  });

  // --- Detail Title Sync ---
  detailTitle.addEventListener('input', () => {
    if (!selectedTaskId || !tasks[selectedTaskId]) return;
    const newTitle = detailTitle.textContent.trim();
    tasks[selectedTaskId].title = newTitle;
    const selectedRow = document.querySelector(`.task-row[data-task="${selectedTaskId}"]`);
    if (selectedRow) {
      selectedRow.querySelector('.task-title').textContent = newTitle;
    }
  });

  // --- Add Task ---
  addTaskField.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const title = addTaskField.value.trim();
      if (!title) return;

      const newId = 'new-' + Date.now();
      tasks[newId] = { title, list: 'Inbox', date: '', priority: false, description: '' };

      const row = document.createElement('div');
      row.className = 'task-row';
      row.dataset.task = newId;
      row.innerHTML = `
        <button class="task-checkbox" aria-label="Complete task">
          <span class="material-symbols-outlined check-icon">check</span>
        </button>
        <span class="task-title">${escapeHtml(title)}</span>
      `;

      taskItemsContainer.appendChild(row);
      bindTaskRow(row);
      bindCheckbox(row.querySelector('.task-checkbox'));

      addTaskField.value = '';
    }
  });

  // --- Completed Toggle ---
  completedToggle.addEventListener('click', () => {
    completedToggle.classList.toggle('collapsed');
    completedItems.classList.toggle('collapsed');
  });

  // --- Update Completed Count ---
  function updateCompletedCount() {
    const count = completedItems.querySelectorAll('.task-row').length;
    document.querySelector('.completed-count').textContent = count;
  }

  // --- Utility ---
  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
});
