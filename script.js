let tasks = [];
let selectedPriority = 'medium';


function loadTasks() {
    const savedTasks = localStorage.getItem('pixelTodoTasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
     
        tasks.forEach(task => {
            if (task.deadline) task.deadline = new Date(task.deadline);
            if (task.createdAt) task.createdAt = new Date(task.createdAt);
        });
    }
}


function saveTasks() {
    localStorage.setItem('pixelTodoTasks', JSON.stringify(tasks));
}


function setDefaultDeadline() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    
    const defaultDateTime = `${year}-${month}-${day}T${hours}:${minutes}`;
    document.getElementById('deadlineInput').value = defaultDateTime;
}


function updateTime() {
    const now = new Date();
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    document.getElementById('timeDisplay').textContent = now.toLocaleDateString('id-ID', options);
}


setDefaultDeadline();
updateTime();
setInterval(updateTime, 60000);


document.querySelectorAll('.priority-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        document.querySelectorAll('.priority-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        selectedPriority = this.dataset.priority;
    });
});


document.getElementById('submitBtn').addEventListener('click', function() {
    const taskInput = document.getElementById('taskInput');
    const deadlineInput = document.getElementById('deadlineInput');
    const taskText = taskInput.value.trim();

    if (taskText === '') {
        showNotificationPopup('⚠️ Silakan masukkan tugas Anda!');
        return;
    }

    const task = {
        id: Date.now(),
        text: taskText,
        priority: selectedPriority,
        deadline: deadlineInput.value ? new Date(deadlineInput.value) : null,
        completed: false,
        createdAt: new Date()
    };

    tasks.push(task);
    saveTasks();
    taskInput.value = '';
    deadlineInput.value = '';
    setDefaultDeadline();
    renderTasks();
});


window.toggleTask = function(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks(); 
        renderTasks();
    }
}

window.deleteTask = function(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks(); 
    renderTasks();
}


document.getElementById('deleteAllBtn').addEventListener('click', function() {
    if (tasks.length === 0) {
        showModal('Tidak ada tugas untuk dihapus!', true);
        return;
    }

    showConfirmModal();
});


function showConfirmModal() {
    document.getElementById('confirmModal').classList.add('active');
}


function hideConfirmModal() {
    document.getElementById('confirmModal').classList.remove('active');
}


document.getElementById('cancelBtn').addEventListener('click', hideConfirmModal);


document.getElementById('confirmDeleteBtn').addEventListener('click', function() {
    tasks = [];
    saveTasks(); 
    renderTasks();
    hideConfirmModal();
});


document.getElementById('confirmModal').addEventListener('click', function(e) {
    if (e.target === this) {
        hideConfirmModal();
    }
});


function renderTasks() {
    const todoList = document.getElementById('todoList');
    const doneList = document.getElementById('doneList');
    const overdueList = document.getElementById('overdueList');
    const now = new Date();


    const priorityOrder = { high: 3, medium: 2, low: 1 };
    const sortedTasks = [...tasks].sort((a, b) => {
        return priorityOrder[b.priority] - priorityOrder[a.priority];
    });

    const overdueTasks = sortedTasks.filter(t => !t.completed && t.deadline && new Date(t.deadline) < now);
    const todoTasks = sortedTasks.filter(t => !t.completed && (!t.deadline || new Date(t.deadline) >= now));
    const doneTasks = sortedTasks.filter(t => t.completed);

 
    function formatDeadline(deadline) {
        if (!deadline) return '';
        const d = new Date(deadline);
        const options = { 
            day: 'numeric', 
            month: 'short', 
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        return d.toLocaleDateString('id-ID', options);
    }


    function getDeadlineStatus(deadline) {
        if (!deadline) return '';
        const d = new Date(deadline);
        const diffHours = (d - now) / (1000 * 60 * 60);
        
        if (diffHours < 0) {
            return 'overdue';
        } else if (diffHours < 24) {
            return 'upcoming';
        }
        return '';
    }

    function renderTask(task) {
        const deadlineStatus = task.deadline ? getDeadlineStatus(task.deadline) : '';
        const isOverdue = deadlineStatus === 'overdue';
        
        return `
            <div class="task-item ${task.priority} ${task.completed ? 'completed' : ''}">
                <input type="checkbox" class="checkbox" onchange="toggleTask(${task.id})" ${task.completed ? 'checked' : ''}>
                <div class="task-content">
                    <div class="task-text">${task.text}</div>
                    <span class="task-priority ${task.priority}">${task.priority.toUpperCase()}</span>
                    ${task.deadline ? `
                        <div class="task-deadline ${deadlineStatus}">
                            ⏰ ${formatDeadline(task.deadline)}
                            ${isOverdue && !task.completed ? '<span class="overdue-badge">TERLAMBAT</span>' : ''}
                            ${deadlineStatus === 'upcoming' ? '<span style="margin-left: 5px;">⚡ Segera!</span>' : ''}
                        </div>
                    ` : ''}
                </div>
                <button class="delete-btn" onclick="deleteTask(${task.id})">Delete</button>
            </div>
        `;
    }

  
    if (overdueTasks.length === 0) {
        overdueList.innerHTML = '<div class="empty-state">Tidak ada tugas yang terlambat</div>';
    } else {
        overdueList.innerHTML = overdueTasks.map(renderTask).join('');
    }

    if (todoTasks.length === 0) {
        todoList.innerHTML = '<div class="empty-state">Tidak ada tugas yang perlu dikerjakan</div>';
    } else {
        todoList.innerHTML = todoTasks.map(renderTask).join('');
    }

    if (doneTasks.length === 0) {
        doneList.innerHTML = '<div class="empty-state">Belum ada tugas yang selesai</div>';
    } else {
        doneList.innerHTML = doneTasks.map(renderTask).join('');
    }

    checkDeadlineReminders();
}


function checkDeadlineReminders() {
    const now = new Date();
    tasks.forEach(task => {
        if (!task.completed && task.deadline && !task.reminded) {
            const deadline = new Date(task.deadline);
            const diffHours = (deadline - now) / (1000 * 60 * 60);
            
            
            if (diffHours > 0 && diffHours < 1) {
                task.reminded = true;
                saveTasks(); 
                showNotification(`⚠️ Reminder: "${task.text}" akan jatuh tempo dalam ${Math.round(diffHours * 60)} menit!`);
            }
        }
    });
}


function showNotification(message) {
    showNotificationPopup(message);
}


function showNotificationPopup(message) {
    
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: rgb(214, 40, 40);
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        z-index: 2000;
        font-weight: 600;
        animation: slideDown 0.3s ease-out;
        max-width: 90%;
        text-align: center;
    `;
    
   
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideDown {
            from {
                transform: translateX(-50%) translateY(-100px);
                opacity: 0;
            }
            to {
                transform: translateX(-50%) translateY(0);
                opacity: 1;
            }
        }
    `;
    document.head.appendChild(style);
    
    notification.textContent = message;
    document.body.appendChild(notification);
    
   
    setTimeout(() => {
        notification.style.animation = 'slideDown 0.3s ease-out reverse';
        setTimeout(() => {
            document.body.removeChild(notification);
            document.head.removeChild(style);
        }, 300);
    }, 3000);
}


if ("Notification" in window && Notification.permission === "default") {
    Notification.requestPermission();
}

loadTasks();
renderTasks();
setInterval(() => {
    renderTasks();
}, 60000);