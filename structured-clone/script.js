// ============================================
// Structured App Clone – Script
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  const today = new Date(2026, 1, 9); // Feb 9, 2026
  let selectedDate = new Date(today);
  let currentView = 'day';

  // --- Elements ---
  const weekBar = document.getElementById('weekBar');
  const timeline = document.getElementById('timeline');
  const monthTitle = document.querySelector('.month-title h1');
  const viewTabs = document.querySelectorAll('.view-tab');
  const prevBtn = document.getElementById('prevDay');
  const nextBtn = document.getElementById('nextDay');
  const todayBtn = document.getElementById('todayBtn');
  const quickAddInput = document.querySelector('.quick-add-input');
  const addBtn = document.querySelector('.add-btn');

  // --- Sample Events ---
  const sampleEvents = [
    {
      id: 1,
      title: 'Morning Routine',
      time: '6:30 AM',
      hour: 6.5,
      icon: 'morning',
      recurrence: 'Daily',
      category: 'Personal'
    },
    {
      id: 2,
      title: 'Meditation & Journaling',
      time: '7:00 AM',
      hour: 7,
      icon: 'health',
      recurrence: 'Daily',
      category: 'Health'
    },
    {
      id: 3,
      title: 'Deep Work Session',
      time: '9:00 AM',
      hour: 9,
      icon: 'morning',
      recurrence: null,
      category: 'Work'
    },
    {
      id: 4,
      title: 'Team Stand-up',
      time: '10:30 AM',
      hour: 10.5,
      icon: 'morning',
      recurrence: 'Weekdays',
      category: 'Work'
    },
    {
      id: 5,
      title: 'Lunch Break',
      time: '12:00 PM',
      hour: 12,
      icon: 'health',
      recurrence: 'Daily',
      category: 'Personal'
    },
    {
      id: 6,
      title: 'Read & Learn',
      time: '1:30 PM',
      hour: 13.5,
      icon: 'learning',
      recurrence: null,
      category: 'Learning'
    },
    {
      id: 7,
      title: 'Project Review',
      time: '3:00 PM',
      hour: 15,
      icon: 'morning',
      recurrence: 'Weekly',
      category: 'Work'
    },
    {
      id: 8,
      title: 'Evening Walk',
      time: '5:30 PM',
      hour: 17.5,
      icon: 'evening',
      recurrence: 'Daily',
      category: 'Health'
    },
    {
      id: 9,
      title: 'Dinner & Relax',
      time: '7:00 PM',
      hour: 19,
      icon: 'evening',
      recurrence: null,
      category: 'Personal'
    },
    {
      id: 10,
      title: 'Wind Down & Sleep',
      time: '10:00 PM',
      hour: 22,
      icon: 'evening',
      recurrence: 'Daily',
      category: 'Personal'
    }
  ];

  let completedEvents = new Set();

  // --- Insights ---
  const insights = [
    { afterId: 2, text: '🔥  5-day streak on morning meditation!' },
    { afterId: 4, text: '⏱  2h 30min of focused work done today' },
    { afterId: 7, text: '📈  You completed 80% of tasks this week' },
    { afterId: 9, text: '🌙  1h 30min until bedtime routine' }
  ];

  // --- Dots for week days ---
  const dayDots = {
    0: [],
    1: [{ color: 'coral' }, { color: 'blue' }],
    2: [{ color: 'coral' }],
    3: [{ color: 'coral' }, { color: 'blue' }],
    4: [{ color: 'blue' }],
    5: [{ color: 'coral' }, { color: 'blue' }],
    6: [{ color: 'coral' }]
  };

  // --- Render Week Bar ---
  function renderWeekBar() {
    weekBar.innerHTML = '';
    const startOfWeek = getStartOfWeek(selectedDate);

    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(d.getDate() + i);

      const dayEl = document.createElement('div');
      dayEl.className = 'week-day';

      if (isSameDay(d, today)) dayEl.classList.add('today');
      if (isSameDay(d, selectedDate)) dayEl.classList.add('selected');

      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase().slice(0, 3);
      const dayNum = d.getDate();
      const dots = dayDots[d.getDay()] || [];

      dayEl.innerHTML = `
        <span class="week-day-name">${dayName}</span>
        <span class="week-day-number">${dayNum}</span>
        <span class="week-day-dots">
          ${dots.map(dot => `<span class="day-dot ${dot.color}"></span>`).join('')}
        </span>
      `;

      dayEl.addEventListener('click', () => {
        selectedDate = new Date(d);
        render();
      });

      weekBar.appendChild(dayEl);
    }
  }

  // --- Icon SVGs ---
  function getIconSVG(type) {
    const icons = {
      morning: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="5"></circle>
        <line x1="12" y1="1" x2="12" y2="3"></line>
        <line x1="12" y1="21" x2="12" y2="23"></line>
        <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
        <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
        <line x1="1" y1="12" x2="3" y2="12"></line>
        <line x1="21" y1="12" x2="23" y2="12"></line>
        <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
        <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
      </svg>`,
      evening: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"></path>
      </svg>`,
      health: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"></path>
      </svg>`,
      learning: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"></path>
        <path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"></path>
      </svg>`
    };
    return icons[type] || icons.morning;
  }

  // --- Render Timeline ---
  function renderTimeline() {
    timeline.innerHTML = '';

    // Time rows background (6 AM to 11 PM)
    for (let h = 6; h <= 23; h++) {
      const row = document.createElement('div');
      row.className = 'time-row';

      const hour12 = h > 12 ? h - 12 : h;
      const ampm = h >= 12 ? 'PM' : 'AM';

      row.innerHTML = `
        <span class="time-label">${hour12} ${ampm}</span>
        <div class="time-row-line"></div>
      `;
      timeline.appendChild(row);
    }

    // Event cards overlay
    sampleEvents.forEach((event, index) => {
      // Event card
      const card = document.createElement('div');
      card.className = `event-card${completedEvents.has(event.id) ? ' completed' : ''}`;
      card.dataset.id = event.id;

      const recurrenceHTML = event.recurrence
        ? `<span class="event-recurrence">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="23 4 23 10 17 10"></polyline>
              <polyline points="1 20 1 14 7 14"></polyline>
              <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"></path>
            </svg>
            ${event.recurrence}
          </span>`
        : '';

      const isChecked = completedEvents.has(event.id);

      card.innerHTML = `
        <div class="event-icon ${event.icon}">
          ${getIconSVG(event.icon)}
        </div>
        <div class="event-content">
          <div class="event-time">
            ${event.time}
            ${recurrenceHTML}
          </div>
          <div class="event-title">${event.title}</div>
        </div>
        <div class="event-checkbox${isChecked ? ' checked' : ''}" data-id="${event.id}">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        </div>
      `;

      timeline.appendChild(card);

      // Insight row
      const insight = insights.find(ins => ins.afterId === event.id);
      if (insight) {
        const insightEl = document.createElement('div');
        insightEl.className = 'insight-row';
        insightEl.innerHTML = `
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <polyline points="12 6 12 12 16 14"></polyline>
          </svg>
          <span>${insight.text}</span>
        `;
        timeline.appendChild(insightEl);
      }

      // Connector between events
      if (index < sampleEvents.length - 1) {
        const connector = document.createElement('div');
        connector.className = 'event-connector';
        timeline.appendChild(connector);
      }
    });

    // Attach checkbox listeners
    document.querySelectorAll('.event-checkbox').forEach(cb => {
      cb.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = parseInt(cb.dataset.id);
        if (completedEvents.has(id)) {
          completedEvents.delete(id);
        } else {
          completedEvents.add(id);
        }
        renderTimeline();
      });
    });
  }

  // --- Update Month Title ---
  function updateMonthTitle() {
    const month = selectedDate.toLocaleDateString('en-US', { month: 'long' });
    const year = selectedDate.getFullYear();
    monthTitle.innerHTML = `${month} <span class="year-accent">${year}</span>`;
  }

  // --- View Switcher ---
  viewTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      viewTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      currentView = tab.dataset.view;
    });
  });

  // --- Navigation ---
  prevBtn.addEventListener('click', () => {
    selectedDate.setDate(selectedDate.getDate() - 1);
    render();
  });

  nextBtn.addEventListener('click', () => {
    selectedDate.setDate(selectedDate.getDate() + 1);
    render();
  });

  todayBtn.addEventListener('click', () => {
    selectedDate = new Date(today);
    render();
  });

  // --- Quick Add ---
  function handleAddTask() {
    const value = quickAddInput.value.trim();
    if (!value) return;

    sampleEvents.push({
      id: Date.now(),
      title: value,
      time: '12:00 PM',
      hour: 12,
      icon: 'morning',
      recurrence: null,
      category: 'Personal'
    });

    quickAddInput.value = '';
    renderTimeline();
  }

  addBtn.addEventListener('click', handleAddTask);
  quickAddInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleAddTask();
  });

  // --- Helpers ---
  function getStartOfWeek(date) {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Monday start
    return new Date(d.setDate(diff));
  }

  function isSameDay(a, b) {
    return a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate();
  }

  // --- Render All ---
  function render() {
    updateMonthTitle();
    renderWeekBar();
    renderTimeline();
  }

  render();
});
