/* ============================================================
   ANY.DO CLONE — Fully Functional with localStorage
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

    // ===================================================================
    //  STORAGE KEYS
    // ===================================================================
    const KEYS = {
        tasks: 'anydo_tasks',
        lists: 'anydo_lists',
        tags: 'anydo_tags',
        view: 'anydo_active_view',
        selected: 'anydo_selected_task',
    };

    // ===================================================================
    //  DEFAULT DATA (first-run seed)
    // ===================================================================
    const DEFAULT_LISTS = [
        { id: 'list-personal', name: 'Personal' },
        { id: 'list-work', name: 'Work' },
        { id: 'list-shopping', name: 'Shopping' },
    ];

    const DEFAULT_TAGS = [
        { id: 'tag-priority', name: 'Priority', color: '#C8A415' },
        { id: 'tag-errand', name: 'Errand', color: '#7B61FF' },
    ];

    const DEFAULT_TASKS = [
        { id: uid(), title: 'Buy groceries for the week', listId: 'list-personal', section: 'today', priority: true, completed: false, notes: '', subtasks: [], tags: ['tag-priority'], attachments: [], createdAt: Date.now() },
        { id: uid(), title: 'Read chapter 5 of "Atomic Habits"', listId: 'list-personal', section: 'today', priority: false, completed: false, notes: '', subtasks: [], tags: [], attachments: [], createdAt: Date.now() },
        { id: uid(), title: 'Send project update to team', listId: 'list-work', section: 'today', priority: false, completed: false, notes: '', subtasks: [], tags: [], attachments: [], createdAt: Date.now() },
        { id: uid(), title: 'Dentist appointment at 10 AM', listId: 'list-personal', section: 'tomorrow', priority: false, completed: false, notes: '', subtasks: [], tags: [], attachments: [], createdAt: Date.now() },
        { id: uid(), title: 'Review quarterly reports', listId: 'list-work', section: 'tomorrow', priority: false, completed: false, notes: '', subtasks: [], tags: [], attachments: [], createdAt: Date.now() },
        { id: uid(), title: 'Prepare presentation slides', listId: 'list-work', section: 'upcoming', priority: false, completed: false, notes: '', subtasks: [], tags: [], attachments: [], createdAt: Date.now() },
        { id: uid(), title: 'Book flight tickets for vacation', listId: 'list-personal', section: 'upcoming', priority: false, completed: false, notes: '', subtasks: [], tags: [], attachments: [], createdAt: Date.now() },
        { id: uid(), title: 'Renew gym membership', listId: 'list-personal', section: 'upcoming', priority: false, completed: false, notes: '', subtasks: [], tags: ['tag-errand'], attachments: [], createdAt: Date.now() },
        { id: uid(), title: 'Learn to play guitar', listId: 'list-personal', section: 'someday', priority: false, completed: false, notes: '', subtasks: [], tags: [], attachments: [], createdAt: Date.now() },
        { id: uid(), title: 'Organize photo library', listId: 'list-personal', section: 'someday', priority: false, completed: false, notes: '', subtasks: [], tags: [], attachments: [], createdAt: Date.now() },
    ];

    // ===================================================================
    //  STATE
    // ===================================================================
    let state = {
        tasks: load(KEYS.tasks) || structuredClone(DEFAULT_TASKS),
        lists: load(KEYS.lists) || structuredClone(DEFAULT_LISTS),
        tags: load(KEYS.tags) || structuredClone(DEFAULT_TAGS),
        activeView: load(KEYS.view) || 'my-day',
        selectedTaskId: load(KEYS.selected) || null,
        activeListFilter: null, // when clicking a sidebar list
        activeTagFilter: null,  // when clicking a sidebar tag
    };

    // ===================================================================
    //  HELPERS
    // ===================================================================
    function uid() {
        return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
    }

    function save(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }

    function load(key) {
        try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
    }

    function persist() {
        save(KEYS.tasks, state.tasks);
        save(KEYS.lists, state.lists);
        save(KEYS.tags, state.tags);
        save(KEYS.view, state.activeView);
        save(KEYS.selected, state.selectedTaskId);
    }

    function getListName(id) {
        const l = state.lists.find(x => x.id === id);
        return l ? l.name : 'Unknown';
    }

    function getTagById(id) {
        return state.tags.find(x => x.id === id);
    }

    function getTask(id) {
        return state.tasks.find(t => t.id === id);
    }

    function showToast(msg, undoFn) {
        const toast = document.getElementById('toast');
        const toastMsg = document.getElementById('toastMsg');
        const toastUndo = document.getElementById('toastUndo');
        toastMsg.textContent = msg;
        if (undoFn) {
            toastUndo.classList.remove('hidden');
            toastUndo.onclick = () => {
                undoFn();
                toast.classList.remove('show');
            };
        } else {
            toastUndo.classList.add('hidden');
        }
        toast.classList.add('show');
        clearTimeout(toast._timer);
        toast._timer = setTimeout(() => toast.classList.remove('show'), 3500);
    }

    // ===================================================================
    //  SECTIONS / VIEW LOGIC
    // ===================================================================
    const SECTIONS = ['today', 'tomorrow', 'upcoming', 'someday'];
    const SECTION_LABELS = { today: 'Today', tomorrow: 'Tomorrow', upcoming: 'Upcoming', someday: 'Someday' };

    const VIEW_META = {
        'my-day': { icon: 'light_mode', label: 'My day', filter: t => t.section === 'today' && !t.completed },
        'next-7': { icon: 'date_range', label: 'Next 7 days', filter: t => ['today', 'tomorrow', 'upcoming'].includes(t.section) && !t.completed },
        'all-tasks': { icon: 'checklist', label: 'All my tasks', filter: () => true },
        'calendar': { icon: 'calendar_month', label: 'My Calendar', filter: () => true },
    };

    function getVisibleTasks() {
        let tasks = state.tasks;

        // Apply list or tag filter from sidebar
        if (state.activeListFilter) {
            tasks = tasks.filter(t => t.listId === state.activeListFilter);
        } else if (state.activeTagFilter) {
            tasks = tasks.filter(t => t.tags && t.tags.includes(state.activeTagFilter));
        } else {
            const viewMeta = VIEW_META[state.activeView];
            if (viewMeta) tasks = tasks.filter(viewMeta.filter);
        }

        return tasks;
    }

    // ===================================================================
    //  RENDER: SIDEBAR LISTS
    // ===================================================================
    function renderLists() {
        const container = document.getElementById('listsContainer');
        container.innerHTML = '';
        state.lists.forEach(list => {
            const count = state.tasks.filter(t => t.listId === list.id && !t.completed).length;
            const row = document.createElement('a');
            row.href = '#';
            row.className = 'list-row' + (state.activeListFilter === list.id ? ' active' : '');
            row.dataset.listId = list.id;
            row.innerHTML = `
        <span class="list-name">${esc(list.name)}</span>
        <span class="list-count">${count || ''}</span>
      `;
            row.addEventListener('click', e => {
                e.preventDefault();
                state.activeListFilter = list.id;
                state.activeTagFilter = null;
                clearNavActive();
                updateHeaderPill('description', list.name);
                renderAll();
            });
            row.addEventListener('contextmenu', e => {
                e.preventDefault();
                showContextMenu(e.clientX, e.clientY, {
                    edit: () => {
                        const newName = prompt('Rename list:', list.name);
                        if (newName && newName.trim()) {
                            list.name = newName.trim();
                            persist();
                            renderAll();
                            showToast('List renamed');
                        }
                    },
                    delete: () => {
                        if (!confirm(`Delete list "${list.name}"? Tasks will be moved to the first list.`)) return;
                        const fallback = state.lists.find(l => l.id !== list.id);
                        state.tasks.forEach(t => { if (t.listId === list.id) t.listId = fallback ? fallback.id : ''; });
                        state.lists = state.lists.filter(l => l.id !== list.id);
                        if (state.activeListFilter === list.id) state.activeListFilter = null;
                        persist();
                        renderAll();
                        showToast('List deleted');
                    }
                });
            });
            container.appendChild(row);
        });
    }

    // ===================================================================
    //  RENDER: SIDEBAR TAGS
    // ===================================================================
    function renderTags() {
        const container = document.getElementById('tagsContainer');
        container.innerHTML = '';
        state.tags.forEach(tag => {
            const row = document.createElement('a');
            row.href = '#';
            row.className = 'tag-row' + (state.activeTagFilter === tag.id ? ' active' : '');
            row.dataset.tagId = tag.id;
            row.innerHTML = `
        <span class="tag-hash" style="color:${tag.color}">#</span>
        <span class="tag-name" style="color:${tag.color}">${esc(tag.name)}</span>
      `;
            row.addEventListener('click', e => {
                e.preventDefault();
                state.activeTagFilter = tag.id;
                state.activeListFilter = null;
                clearNavActive();
                updateHeaderPill('tag', tag.name);
                renderAll();
            });
            row.addEventListener('contextmenu', e => {
                e.preventDefault();
                showContextMenu(e.clientX, e.clientY, {
                    edit: () => {
                        const newName = prompt('Rename tag:', tag.name);
                        if (newName && newName.trim()) {
                            tag.name = newName.trim();
                            persist();
                            renderAll();
                            showToast('Tag renamed');
                        }
                    },
                    delete: () => {
                        if (!confirm(`Delete tag "${tag.name}"?`)) return;
                        state.tasks.forEach(t => { t.tags = (t.tags || []).filter(id => id !== tag.id); });
                        state.tags = state.tags.filter(t => t.id !== tag.id);
                        if (state.activeTagFilter === tag.id) state.activeTagFilter = null;
                        persist();
                        renderAll();
                        showToast('Tag deleted');
                    }
                });
            });
            container.appendChild(row);
        });
    }

    // ===================================================================
    //  RENDER: NAV BADGES
    // ===================================================================
    function renderNavBadges() {
        const todayCount = state.tasks.filter(t => t.section === 'today' && !t.completed).length;
        const next7Count = state.tasks.filter(t => ['today', 'tomorrow', 'upcoming'].includes(t.section) && !t.completed).length;
        setBadge('my-day', todayCount);
        setBadge('next-7', next7Count);
    }

    function setBadge(view, count) {
        const el = document.querySelector(`.count-badge[data-count-view="${view}"]`);
        if (!el) return;
        el.textContent = count;
        el.dataset.count = count;
        el.style.display = count > 0 ? '' : 'none';
    }

    // ===================================================================
    //  RENDER: TASK LIST
    // ===================================================================
    function renderTaskList() {
        const body = document.getElementById('taskListBody');
        body.innerHTML = '';

        const visible = getVisibleTasks();

        SECTIONS.forEach(sectionKey => {
            const sectionTasks = visible.filter(t => t.section === sectionKey);

            const section = document.createElement('div');
            section.className = 'time-section';
            section.dataset.section = sectionKey;

            // Header
            const header = document.createElement('button');
            header.className = 'time-section-header';
            header.innerHTML = `
        <span class="material-symbols-outlined section-chevron">expand_more</span>
        <span class="time-section-label">${SECTION_LABELS[sectionKey]}</span>
        <span style="margin-left:auto;font-size:12px;color:var(--text-muted)">${sectionTasks.filter(t => !t.completed).length}</span>
      `;
            header.addEventListener('click', () => section.classList.toggle('collapsed'));
            section.appendChild(header);

            // Tasks container
            const tasksContainer = document.createElement('div');
            tasksContainer.className = 'time-section-tasks';

            if (sectionTasks.length === 0) {
                const empty = document.createElement('div');
                empty.className = 'section-empty';
                empty.textContent = 'No tasks';
                tasksContainer.appendChild(empty);
            }

            // Sort: incomplete first, then completed
            const sorted = [...sectionTasks].sort((a, b) => (a.completed ? 1 : 0) - (b.completed ? 1 : 0));

            sorted.forEach((task, i) => {
                const row = document.createElement('div');
                row.className = 'task-row' + (task.id === state.selectedTaskId ? ' selected' : '') + (task.completed ? ' completed' : '');
                row.dataset.taskId = task.id;
                row.style.animationDelay = `${100 + i * 30}ms`;

                row.innerHTML = `
          <button class="task-checkbox ${task.completed ? 'checked' : ''}" aria-label="Complete task"></button>
          <div class="task-body">
            <span class="task-title">${esc(task.title)}</span>
            <span class="task-sub-label">${esc(getListName(task.listId))}${task.tags.length ? ' · ' + task.tags.map(id => { const t = getTagById(id); return t ? '#' + t.name : ''; }).filter(Boolean).join(' ') : ''}</span>
          </div>
          ${task.priority ? '<span class="priority-indicator material-symbols-outlined">arrow_upward</span>' : ''}
        `;

                // Select
                row.addEventListener('click', e => {
                    if (e.target.closest('.task-checkbox')) return;
                    selectTask(task.id);
                });

                // Checkbox
                const checkbox = row.querySelector('.task-checkbox');
                checkbox.addEventListener('click', e => {
                    e.stopPropagation();
                    task.completed = !task.completed;
                    persist();
                    renderAll();
                    if (task.completed) showToast('Task completed', () => {
                        task.completed = false;
                        persist();
                        renderAll();
                    });
                });

                tasksContainer.appendChild(row);
            });

            section.appendChild(tasksContainer);
            body.appendChild(section);
        });
    }

    // ===================================================================
    //  RENDER: DETAIL PANEL
    // ===================================================================
    function renderDetail() {
        const empty = document.getElementById('detailEmpty');
        const content = document.getElementById('detailContent');
        const task = getTask(state.selectedTaskId);

        if (!task) {
            empty.classList.remove('hidden');
            content.classList.add('hidden');
            return;
        }

        empty.classList.add('hidden');
        content.classList.remove('hidden');

        // Title
        document.getElementById('detailTitle').textContent = task.title;

        // Breadcrumb
        document.getElementById('breadcrumbList').textContent = getListName(task.listId);

        // List chip
        document.getElementById('detailListChipLabel').textContent = getListName(task.listId);

        // Tags chip
        const tagNames = (task.tags || []).map(id => { const t = getTagById(id); return t ? t.name : null; }).filter(Boolean);
        document.getElementById('detailTagsChipLabel').textContent = tagNames.length ? tagNames.join(', ') : 'Tags';

        // Notes
        document.getElementById('detailNotes').value = task.notes || '';

        // Mark complete text
        document.getElementById('markCompleteBtn').textContent = task.completed ? 'Mark incomplete' : 'Mark complete';

        // Subtasks
        renderSubtasks(task);
    }

    function renderSubtasks(task) {
        const list = document.getElementById('subtasksList');
        list.innerHTML = '';
        const subs = task.subtasks || [];
        const doneCount = subs.filter(s => s.done).length;
        document.getElementById('subtaskCount').textContent = `${doneCount}/${subs.length}`;

        subs.forEach((sub, i) => {
            const item = document.createElement('div');
            item.className = 'subtask-item';
            item.innerHTML = `
        <button class="subtask-checkbox ${sub.done ? 'checked' : ''}" aria-label="Toggle subtask"></button>
        <span class="subtask-text ${sub.done ? 'done' : ''}" contenteditable="true">${esc(sub.text)}</span>
        <button class="subtask-delete" aria-label="Delete subtask"><span class="material-symbols-outlined">close</span></button>
      `;

            // Toggle
            item.querySelector('.subtask-checkbox').addEventListener('click', () => {
                sub.done = !sub.done;
                persist();
                renderSubtasks(task);
            });

            // Edit
            const textEl = item.querySelector('.subtask-text');
            textEl.addEventListener('blur', () => {
                const val = textEl.textContent.trim();
                if (val) { sub.text = val; } else { task.subtasks.splice(i, 1); }
                persist();
                renderSubtasks(task);
            });
            textEl.addEventListener('keydown', e => {
                if (e.key === 'Enter') { e.preventDefault(); textEl.blur(); }
            });

            // Delete
            item.querySelector('.subtask-delete').addEventListener('click', () => {
                task.subtasks.splice(i, 1);
                persist();
                renderSubtasks(task);
            });

            list.appendChild(item);
        });
    }

    // ===================================================================
    //  SELECT TASK
    // ===================================================================
    function selectTask(id) {
        state.selectedTaskId = id;
        persist();
        renderTaskList();
        renderDetail();
    }

    // ===================================================================
    //  RENDER ALL
    // ===================================================================
    function renderAll() {
        renderLists();
        renderTags();
        renderNavBadges();
        renderTaskList();
        renderDetail();
        populateAddTaskListSelect();
    }

    // ===================================================================
    //  HEADER PILL
    // ===================================================================
    function updateHeaderPill(icon, label) {
        document.getElementById('headerIcon').textContent = icon;
        document.getElementById('headerTitle').textContent = label;
    }

    function clearNavActive() {
        document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
        // List and tag active states handled in render
    }

    // ===================================================================
    //  SIDEBAR NAV CLICKS
    // ===================================================================
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', e => {
            e.preventDefault();
            const view = item.dataset.view;
            state.activeView = view;
            state.activeListFilter = null;
            state.activeTagFilter = null;

            document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
            item.classList.add('active');

            const meta = VIEW_META[view];
            updateHeaderPill(meta.icon, meta.label);
            persist();
            renderAll();
        });
    });

    // ===================================================================
    //  ADD LIST
    // ===================================================================
    const addListBtn = document.getElementById('addListBtn');
    const inlineAddList = document.getElementById('inlineAddList');
    const addListInput = document.getElementById('addListInput');
    const saveListBtn = document.getElementById('saveListBtn');
    const cancelListBtn = document.getElementById('cancelListBtn');

    addListBtn.addEventListener('click', () => {
        inlineAddList.classList.remove('hidden');
        addListInput.value = '';
        addListInput.focus();
    });

    function commitAddList() {
        const name = addListInput.value.trim();
        if (!name) { inlineAddList.classList.add('hidden'); return; }
        state.lists.push({ id: uid(), name });
        persist();
        inlineAddList.classList.add('hidden');
        renderAll();
        showToast(`List "${name}" created`);
    }

    saveListBtn.addEventListener('click', commitAddList);
    cancelListBtn.addEventListener('click', () => inlineAddList.classList.add('hidden'));
    addListInput.addEventListener('keydown', e => {
        if (e.key === 'Enter') commitAddList();
        if (e.key === 'Escape') inlineAddList.classList.add('hidden');
    });

    // ===================================================================
    //  ADD TAG
    // ===================================================================
    const addTagBtn = document.getElementById('addTagBtn');
    const inlineAddTag = document.getElementById('inlineAddTag');
    const addTagInput = document.getElementById('addTagInput');
    const saveTagBtn = document.getElementById('saveTagBtn');
    const cancelTagBtn = document.getElementById('cancelTagBtn');
    const colorPickerPopup = document.getElementById('colorPickerPopup');

    let pendingTagColor = '#7B61FF';

    addTagBtn.addEventListener('click', () => {
        inlineAddTag.classList.remove('hidden');
        addTagInput.value = '';
        addTagInput.focus();
    });

    function commitAddTag() {
        const name = addTagInput.value.trim();
        if (!name) { inlineAddTag.classList.add('hidden'); return; }

        // Show color picker
        const rect = inlineAddTag.getBoundingClientRect();
        colorPickerPopup.style.top = (rect.bottom + 4) + 'px';
        colorPickerPopup.style.left = rect.left + 'px';
        colorPickerPopup.classList.remove('hidden');

        // Listen for color selection
        colorPickerPopup.querySelectorAll('.color-swatch').forEach(swatch => {
            const handler = () => {
                pendingTagColor = swatch.dataset.color;
                state.tags.push({ id: uid(), name, color: pendingTagColor });
                persist();
                inlineAddTag.classList.add('hidden');
                colorPickerPopup.classList.add('hidden');
                renderAll();
                showToast(`Tag "#${name}" created`);

                // Cleanup
                colorPickerPopup.querySelectorAll('.color-swatch').forEach(s => s.removeEventListener('click', handler));
            };
            swatch.addEventListener('click', handler, { once: true });
        });
    }

    saveTagBtn.addEventListener('click', commitAddTag);
    cancelTagBtn.addEventListener('click', () => inlineAddTag.classList.add('hidden'));
    addTagInput.addEventListener('keydown', e => {
        if (e.key === 'Enter') commitAddTag();
        if (e.key === 'Escape') inlineAddTag.classList.add('hidden');
    });

    // Close color picker on outside click
    document.addEventListener('click', e => {
        if (!colorPickerPopup.contains(e.target) && !inlineAddTag.contains(e.target)) {
            colorPickerPopup.classList.add('hidden');
        }
    });

    // ===================================================================
    //  ADD TASK
    // ===================================================================
    const addTaskBtn = document.getElementById('addTaskBtn');
    const addTaskInline = document.getElementById('addTaskInline');
    const addTaskTitleInput = document.getElementById('addTaskTitleInput');
    const addTaskSection = document.getElementById('addTaskSection');
    const addTaskList = document.getElementById('addTaskList');
    const addTaskPriority = document.getElementById('addTaskPriority');
    const saveTaskBtn = document.getElementById('saveTaskBtn');
    const cancelTaskBtn = document.getElementById('cancelTaskBtn');

    let newTaskPriority = false;

    function populateAddTaskListSelect() {
        addTaskList.innerHTML = '';
        state.lists.forEach(l => {
            const opt = document.createElement('option');
            opt.value = l.id;
            opt.textContent = l.name;
            addTaskList.appendChild(opt);
        });
        // Pre-select current list filter if any
        if (state.activeListFilter) addTaskList.value = state.activeListFilter;
    }

    addTaskBtn.addEventListener('click', () => {
        addTaskInline.classList.remove('hidden');
        addTaskBtn.classList.add('hidden');
        addTaskTitleInput.value = '';
        newTaskPriority = false;
        addTaskPriority.classList.remove('active');
        // Pre-select section based on current view
        if (state.activeView === 'my-day') addTaskSection.value = 'today';
        addTaskTitleInput.focus();
    });

    addTaskPriority.addEventListener('click', () => {
        newTaskPriority = !newTaskPriority;
        addTaskPriority.classList.toggle('active', newTaskPriority);
    });

    function commitAddTask() {
        const title = addTaskTitleInput.value.trim();
        if (!title) { closeAddTask(); return; }

        const task = {
            id: uid(),
            title,
            listId: addTaskList.value || (state.lists[0] ? state.lists[0].id : ''),
            section: addTaskSection.value,
            priority: newTaskPriority,
            completed: false,
            notes: '',
            subtasks: [],
            tags: [],
            attachments: [],
            createdAt: Date.now(),
        };

        state.tasks.push(task);
        persist();
        closeAddTask();
        selectTask(task.id);
        renderAll();
        showToast('Task added');
    }

    function closeAddTask() {
        addTaskInline.classList.add('hidden');
        addTaskBtn.classList.remove('hidden');
    }

    saveTaskBtn.addEventListener('click', commitAddTask);
    cancelTaskBtn.addEventListener('click', closeAddTask);
    addTaskTitleInput.addEventListener('keydown', e => {
        if (e.key === 'Enter') commitAddTask();
        if (e.key === 'Escape') closeAddTask();
    });

    // ===================================================================
    //  DETAIL: TITLE EDITING
    // ===================================================================
    const detailTitle = document.getElementById('detailTitle');
    detailTitle.addEventListener('blur', () => {
        const task = getTask(state.selectedTaskId);
        if (!task) return;
        const val = detailTitle.textContent.trim();
        if (val && val !== task.title) {
            task.title = val;
            persist();
            renderTaskList();
        }
    });
    detailTitle.addEventListener('keydown', e => {
        if (e.key === 'Enter') { e.preventDefault(); detailTitle.blur(); }
    });

    // ===================================================================
    //  DETAIL: NOTES
    // ===================================================================
    const detailNotes = document.getElementById('detailNotes');
    detailNotes.addEventListener('input', () => {
        const task = getTask(state.selectedTaskId);
        if (!task) return;
        task.notes = detailNotes.value;
        persist();
    });

    // ===================================================================
    //  DETAIL: MARK COMPLETE
    // ===================================================================
    document.getElementById('markCompleteBtn').addEventListener('click', () => {
        const task = getTask(state.selectedTaskId);
        if (!task) return;
        task.completed = !task.completed;
        persist();
        renderAll();
        if (task.completed) showToast('Task completed', () => { task.completed = false; persist(); renderAll(); });
    });

    // ===================================================================
    //  DETAIL: DELETE TASK
    // ===================================================================
    document.getElementById('deleteTaskBtn').addEventListener('click', () => {
        const task = getTask(state.selectedTaskId);
        if (!task) return;
        const backup = { ...task, subtasks: [...task.subtasks], tags: [...task.tags], attachments: [...task.attachments] };
        const idx = state.tasks.indexOf(task);
        state.tasks.splice(idx, 1);
        state.selectedTaskId = state.tasks.length ? state.tasks[0].id : null;
        persist();
        renderAll();
        showToast('Task deleted', () => {
            state.tasks.splice(idx, 0, backup);
            state.selectedTaskId = backup.id;
            persist();
            renderAll();
        });
    });

    // ===================================================================
    //  DETAIL: SUBTASK INPUT
    // ===================================================================
    document.getElementById('subtaskInput').addEventListener('keydown', e => {
        if (e.key !== 'Enter') return;
        const input = e.target;
        const val = input.value.trim();
        if (!val) return;
        const task = getTask(state.selectedTaskId);
        if (!task) return;
        task.subtasks.push({ id: uid(), text: val, done: false });
        input.value = '';
        persist();
        renderSubtasks(task);
    });

    // ===================================================================
    //  DETAIL: LIST CHIP (change list)
    // ===================================================================
    document.getElementById('listChipBtn').addEventListener('click', () => {
        const task = getTask(state.selectedTaskId);
        if (!task) return;
        const currentIndex = state.lists.findIndex(l => l.id === task.listId);
        const nextIndex = (currentIndex + 1) % state.lists.length;
        task.listId = state.lists[nextIndex].id;
        persist();
        renderAll();
        showToast(`Moved to "${state.lists[nextIndex].name}"`);
    });

    // ===================================================================
    //  DETAIL: TAGS CHIP (cycle / add tags)
    // ===================================================================
    document.getElementById('tagsChipBtn').addEventListener('click', () => {
        const task = getTask(state.selectedTaskId);
        if (!task) return;
        if (state.tags.length === 0) return showToast('Create a tag first');

        // Simple tag picker: cycle through tags, toggling each
        // Build a quick dropdown-like list
        const existing = new Set(task.tags);
        const tagMenu = document.createElement('div');
        tagMenu.style.cssText = 'position:fixed;z-index:250;background:#fff;border-radius:8px;box-shadow:0 2px 8px rgba(0,0,0,0.12);border:1px solid var(--border-chip);padding:4px 0;min-width:160px;';
        const chipBtn = document.getElementById('tagsChipBtn');
        const rect = chipBtn.getBoundingClientRect();
        tagMenu.style.top = (rect.bottom + 4) + 'px';
        tagMenu.style.left = rect.left + 'px';

        state.tags.forEach(tag => {
            const btn = document.createElement('button');
            btn.style.cssText = 'display:flex;align-items:center;gap:8px;padding:8px 14px;width:100%;font-size:13px;border:none;background:none;cursor:pointer;font-family:inherit;';
            btn.innerHTML = `
        <span style="color:${tag.color};font-weight:700;">#</span>
        <span style="color:${tag.color};flex:1;text-align:left;">${esc(tag.name)}</span>
        ${existing.has(tag.id) ? '<span class="material-symbols-outlined" style="font-size:16px;color:var(--accent-green);">check</span>' : ''}
      `;
            btn.addEventListener('click', () => {
                if (existing.has(tag.id)) {
                    task.tags = task.tags.filter(id => id !== tag.id);
                } else {
                    task.tags.push(tag.id);
                }
                persist();
                document.body.removeChild(tagMenu);
                renderAll();
            });
            btn.addEventListener('mouseenter', () => btn.style.background = 'var(--sidebar-hover-bg)');
            btn.addEventListener('mouseleave', () => btn.style.background = '');
            tagMenu.appendChild(btn);
        });

        document.body.appendChild(tagMenu);

        // Close on outside click
        const closeMenu = e => {
            if (!tagMenu.contains(e.target)) {
                if (document.body.contains(tagMenu)) document.body.removeChild(tagMenu);
                document.removeEventListener('click', closeMenu);
            }
        };
        setTimeout(() => document.addEventListener('click', closeMenu), 0);
    });

    // ===================================================================
    //  DETAIL: ATTACHMENTS
    // ===================================================================
    const attachmentZone = document.getElementById('attachmentZone');

    function handleFiles(files, task) {
        if (!task) return;
        Array.from(files).forEach(f => {
            task.attachments.push({ id: uid(), name: f.name, size: f.size });
        });
        persist();
        renderAttachments(task);
    }

    function renderAttachments(task) {
        // Remove existing attachment items
        const parent = attachmentZone.parentElement;
        parent.querySelectorAll('.attachment-item').forEach(el => el.remove());

        (task.attachments || []).forEach((att, i) => {
            const item = document.createElement('div');
            item.className = 'attachment-item';
            item.innerHTML = `
        <span class="material-symbols-outlined">attach_file</span>
        <span class="att-name">${esc(att.name)}</span>
        <button class="att-remove" aria-label="Remove"><span class="material-symbols-outlined">close</span></button>
      `;
            item.querySelector('.att-remove').addEventListener('click', () => {
                task.attachments.splice(i, 1);
                persist();
                renderAttachments(task);
            });
            parent.appendChild(item);
        });
    }

    attachmentZone.addEventListener('click', () => {
        const task = getTask(state.selectedTaskId);
        if (!task) return;
        const input = document.createElement('input');
        input.type = 'file';
        input.multiple = true;
        input.click();
        input.addEventListener('change', () => handleFiles(input.files, task));
    });

    attachmentZone.addEventListener('dragover', e => {
        e.preventDefault();
        attachmentZone.style.borderColor = 'var(--accent-primary)';
        attachmentZone.style.background = 'var(--accent-primary-bg)';
    });
    attachmentZone.addEventListener('dragleave', () => {
        attachmentZone.style.borderColor = '';
        attachmentZone.style.background = '';
    });
    attachmentZone.addEventListener('drop', e => {
        e.preventDefault();
        attachmentZone.style.borderColor = '';
        attachmentZone.style.background = '';
        const task = getTask(state.selectedTaskId);
        handleFiles(e.dataTransfer.files, task);
    });

    // ===================================================================
    //  CONTEXT MENU
    // ===================================================================
    const contextMenu = document.getElementById('contextMenu');

    function showContextMenu(x, y, actions) {
        contextMenu.style.top = y + 'px';
        contextMenu.style.left = x + 'px';
        contextMenu.classList.remove('hidden');

        const editBtn = contextMenu.querySelector('[data-action="edit"]');
        const deleteBtn = contextMenu.querySelector('[data-action="delete"]');

        const closeCtx = () => {
            contextMenu.classList.add('hidden');
            document.removeEventListener('click', closeCtx);
        };

        editBtn.onclick = () => { actions.edit(); closeCtx(); };
        deleteBtn.onclick = () => { actions.delete(); closeCtx(); };

        setTimeout(() => document.addEventListener('click', closeCtx), 0);
    }

    // ===================================================================
    //  SORT
    // ===================================================================
    document.getElementById('sortBtn').addEventListener('click', () => {
        // Cycle sort: alphabetical, by priority, by date
        const currentSort = localStorage.getItem('anydo_sort') || 'default';
        const sorts = ['default', 'alpha', 'priority'];
        const nextIdx = (sorts.indexOf(currentSort) + 1) % sorts.length;
        const nextSort = sorts[nextIdx];
        localStorage.setItem('anydo_sort', nextSort);

        if (nextSort === 'alpha') {
            state.tasks.sort((a, b) => a.title.localeCompare(b.title));
        } else if (nextSort === 'priority') {
            state.tasks.sort((a, b) => (b.priority ? 1 : 0) - (a.priority ? 1 : 0));
        } else {
            state.tasks.sort((a, b) => a.createdAt - b.createdAt);
        }
        persist();
        renderAll();
        showToast(`Sorted: ${nextSort === 'alpha' ? 'A-Z' : nextSort === 'priority' ? 'Priority first' : 'Date created'}`);
    });

    // ===================================================================
    //  UTILITY
    // ===================================================================
    function esc(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    // ===================================================================
    //  KEYBOARD SHORTCUTS
    // ===================================================================
    document.addEventListener('keydown', e => {
        // N = new task (when no input is focused)
        if (e.key === 'n' && !isInputFocused()) {
            e.preventDefault();
            addTaskBtn.click();
        }
        // Delete/Backspace = delete selected task
        if ((e.key === 'Delete' || (e.key === 'Backspace' && e.metaKey)) && !isInputFocused()) {
            document.getElementById('deleteTaskBtn').click();
        }
        // Escape = close modals
        if (e.key === 'Escape') {
            closeAddTask();
            inlineAddList.classList.add('hidden');
            inlineAddTag.classList.add('hidden');
            colorPickerPopup.classList.add('hidden');
            contextMenu.classList.add('hidden');
        }
        // Up/Down arrow = navigate tasks
        if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && !isInputFocused()) {
            e.preventDefault();
            const rows = [...document.querySelectorAll('.task-row')];
            if (!rows.length) return;
            const currentIdx = rows.findIndex(r => r.dataset.taskId === state.selectedTaskId);
            let nextIdx;
            if (e.key === 'ArrowDown') {
                nextIdx = currentIdx < rows.length - 1 ? currentIdx + 1 : 0;
            } else {
                nextIdx = currentIdx > 0 ? currentIdx - 1 : rows.length - 1;
            }
            selectTask(rows[nextIdx].dataset.taskId);
        }
    });

    function isInputFocused() {
        const el = document.activeElement;
        return el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.contentEditable === 'true');
    }

    // ===================================================================
    //  INIT
    // ===================================================================
    // Set active nav item on load
    const activeNavItem = document.querySelector(`.nav-item[data-view="${state.activeView}"]`);
    if (activeNavItem) {
        document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
        activeNavItem.classList.add('active');
        const meta = VIEW_META[state.activeView];
        if (meta) updateHeaderPill(meta.icon, meta.label);
    }

    renderAll();

    // Select first task if none selected
    if (!state.selectedTaskId && state.tasks.length) {
        selectTask(state.tasks[0].id);
    }

});
