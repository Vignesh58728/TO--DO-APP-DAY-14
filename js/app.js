document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const taskInput = document.getElementById('taskInput');
    const addBtn = document.getElementById('addBtn');
    const taskList = document.getElementById('taskList');
    const emptyState = document.getElementById('emptyState');
    const filterBtns = document.querySelectorAll('.filters span');
    const clearAllBtn = document.getElementById('clearAllBtn');

    // State
    let tasks = [];
    let currentFilter = 'all';

    // Initialization
    init();

    function init() {
        loadTasks();
        renderTasks();
        setupEventListeners();
    }

    // Event Listeners
    function setupEventListeners() {
        addBtn.addEventListener('click', handleAddTask);
        
        taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleAddTask();
        });

        taskList.addEventListener('click', (e) => {
            const target = e.target;
            const taskItem = target.closest('.task-item');
            
            if (!taskItem) return;
            
            const id = parseInt(taskItem.dataset.id);

            if (target.closest('.checkbox') || target.closest('.task-text')) {
                // Prevent toggling if in edit mode
                if (!taskItem.classList.contains('edit-mode')) {
                    toggleTask(id);
                }
            } else if (target.closest('.delete-btn')) {
                deleteTask(id);
            } else if (target.closest('.edit-btn')) {
                enableEditMode(taskItem, id);
            } else if (target.classList.contains('save-edit-btn')) {
                saveEdit(taskItem, id);
            } else if (target.classList.contains('cancel-edit-btn')) {
                renderTasks(); // Re-render to cancel edit
            }
        });

        // Filter buttons
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // Update active class
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                // Update filter state
                currentFilter = btn.dataset.filter;
                renderTasks();
            });
        });

        // Clear all
        clearAllBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to clear all tasks?')) {
                tasks = [];
                saveTasks();
                renderTasks();
            }
        });
    }

    // Core Functions

    function handleAddTask() {
        const text = taskInput.value.trim();
        if (text === '') return;

        const newTask = {
            id: Date.now(),
            text: text,
            completed: false
        };

        tasks.unshift(newTask); // Add to top
        saveTasks();
        renderTasks();
        taskInput.value = '';
        taskInput.focus();
    }

    function toggleTask(id) {
        tasks = tasks.map(task => 
            task.id === id ? { ...task, completed: !task.completed } : task
        );
        saveTasks();
        renderTasks();
    }

    function deleteTask(id) {
        const taskItem = document.querySelector(`.task-item[data-id="${id}"]`);
        
        // Add fade out animation class if element exists
        if (taskItem) {
            taskItem.style.opacity = '0';
            taskItem.style.transform = 'translateX(20px)';
        }

        // Wait for animation to finish before removing from state
        setTimeout(() => {
            tasks = tasks.filter(task => task.id !== id);
            saveTasks();
            renderTasks();
        }, 200);
    }

    function enableEditMode(taskItem, id) {
        if (taskItem.classList.contains('edit-mode')) return;
        
        const task = tasks.find(t => t.id === id);
        if (!task) return;

        taskItem.classList.add('edit-mode');
        
        // Create edit input
        const editContent = document.createElement('div');
        editContent.className = 'edit-wrapper';
        editContent.style.flex = '1';
        editContent.style.display = 'flex';
        editContent.style.gap = '10px';

        const input = document.createElement('input');
        input.type = 'text';
        input.value = task.text;
        input.className = 'edit-input';
        
        // Edit actions
        const actions = document.createElement('div');
        actions.className = 'edit-actions';
        actions.innerHTML = `
            <button class="action-btn save-edit-btn" title="Save"><i class="fas fa-check"></i></button>
            <button class="action-btn cancel-edit-btn" title="Cancel"><i class="fas fa-times"></i></button>
        `;

        // Replace content temporarily
        const contentDiv = taskItem.querySelector('.task-content');
        const tasksActionsDiv = taskItem.querySelector('.task-actions');
        
        contentDiv.style.display = 'none';
        tasksActionsDiv.style.display = 'none';
        
        taskItem.insertBefore(input, tasksActionsDiv);
        taskItem.appendChild(actions);

        input.focus();
        
        // Save on Enter
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') saveEdit(taskItem, id);
        });
    }

    function saveEdit(taskItem, id) {
        const input = taskItem.querySelector('.edit-input');
        const newText = input.value.trim();
        
        if (newText !== '') {
            tasks = tasks.map(task => 
                task.id === id ? { ...task, text: newText } : task
            );
            saveTasks();
        }
        renderTasks();
    }

    function loadTasks() {
        const saved = localStorage.getItem('taskmaster_tasks');
        if (saved) {
            tasks = JSON.parse(saved);
        }
    }

    function saveTasks() {
        localStorage.setItem('taskmaster_tasks', JSON.stringify(tasks));
    }

    function renderTasks() {
        taskList.innerHTML = '';
        
        const filteredTasks = tasks.filter(task => {
            if (currentFilter === 'pending') return !task.completed;
            if (currentFilter === 'completed') return task.completed;
            return true;
        });

        if (filteredTasks.length === 0) {
            emptyState.style.display = 'block';
            if (tasks.length > 0) {
                // If we have tasks but none match filter
                emptyState.querySelector('p').textContent = `No ${currentFilter} tasks found.`;
            } else {
                emptyState.querySelector('p').textContent = 'No tasks yet. Add one above!';
            }
        } else {
            emptyState.style.display = 'none';
            
            filteredTasks.forEach(task => {
                const li = document.createElement('li');
                li.className = `task-item ${task.completed ? 'completed' : ''}`;
                li.dataset.id = task.id;
                
                li.innerHTML = `
                    <div class="task-content">
                        <div class="checkbox">
                            <i class="fas fa-check"></i>
                        </div>
                        <span class="task-text">${escapeHtml(task.text)}</span>
                    </div>
                    <div class="task-actions">
                        <button class="action-btn edit-btn" title="Edit"><i class="fas fa-pen"></i></button>
                        <button class="action-btn delete-btn" title="Delete"><i class="fas fa-trash"></i></button>
                    </div>
                `;
                
                taskList.appendChild(li);
            });
        }
    }

    // Utility
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
});
