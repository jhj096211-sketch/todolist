// Select DOM elements
const todoInput = document.getElementById('todo-input');
const addBtn = document.getElementById('add-btn');
const todoList = document.getElementById('todo-list');
const dateElement = document.getElementById('date');
const pendingCount = document.getElementById('pending-count');
const clearBtn = document.getElementById('clear-btn');

// Show today's date
const options = { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' };
dateElement.innerHTML = new Date().toLocaleDateString('ko-KR', options);

// Load todos from local storage on startup
document.addEventListener('DOMContentLoaded', loadTodos);

// Add event listeners
addBtn.addEventListener('click', addTodo);
todoInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTodo();
});
todoList.addEventListener('click', deleteOrCheck);
clearBtn.addEventListener('click', clearAll);

function addTodo() {
    const todoText = todoInput.value.trim();

    if (todoText === '') {
        alert('할 일을 입력해주세요!');
        return;
    }

    // Create todo object
    const todo = {
        id: Date.now(),
        text: todoText,
        completed: false
    };

    // Save to local storage
    saveLocalTodo(todo);

    // Render todo to UI
    renderTodo(todo);

    // Clear input
    todoInput.value = '';
    updateCount();
}

function renderTodo(todo) {
    // Create li
    const li = document.createElement('li');
    li.classList.add('slide-in');
    li.setAttribute('data-id', todo.id);
    if (todo.completed) {
        li.classList.add('completed');
    }

    // Check mark icon (optional, using font awesome for visual cue if needed, mostly handled by CSS)
    const checkIcon = document.createElement('i');
    checkIcon.className = todo.completed ? 'fas fa-check-circle' : 'far fa-circle';
    checkIcon.style.color = todo.completed ? '#2ecc71' : '#ddd';
    checkIcon.style.marginRight = '10px';

    // Text span
    const span = document.createElement('span');
    span.innerText = todo.text;
    span.classList.add('todo-text');

    // Delete button
    const deleteBtn = document.createElement('button');
    deleteBtn.innerHTML = '<i class="fas fa-trash"></i>';
    deleteBtn.classList.add('delete-btn');

    li.appendChild(checkIcon);
    li.appendChild(span);
    li.appendChild(deleteBtn);
    todoList.appendChild(li);
}

function deleteOrCheck(e) {
    const item = e.target;
    
    // Handle Delete
    if (item.classList.contains('delete-btn') || item.parentElement.classList.contains('delete-btn')) {
        const todo = item.closest('li');
        removeLocalTodo(todo);
        todo.classList.add('slide-out');
        todo.addEventListener('transitionend', function() {
            todo.remove();
            updateCount();
        });
    }

    // Handle Check (Complete)
    if (item.tagName === 'LI' || item.classList.contains('todo-text') || item.tagName === 'I') {
        const todo = item.closest('li');
        todo.classList.toggle('completed');
        
        // Update icon
        const icon = todo.querySelector('i');
        if (todo.classList.contains('completed')) {
            icon.className = 'fas fa-check-circle';
            icon.style.color = '#2ecc71';
        } else {
            icon.className = 'far fa-circle';
            icon.style.color = '#ddd';
        }

        toggleLocalTodo(todo);
        updateCount();
    }
}

function saveLocalTodo(todo) {
    let todos;
    if (localStorage.getItem('todos') === null) {
        todos = [];
    } else {
        todos = JSON.parse(localStorage.getItem('todos'));
    }
    todos.push(todo);
    localStorage.setItem('todos', JSON.stringify(todos));
}

function loadTodos() {
    let todos;
    if (localStorage.getItem('todos') === null) {
        todos = [];
    } else {
        todos = JSON.parse(localStorage.getItem('todos'));
    }
    todos.forEach(function(todo) {
        renderTodo(todo);
    });
    updateCount();
}

function removeLocalTodo(todoElement) {
    let todos;
    if (localStorage.getItem('todos') === null) {
        todos = [];
    } else {
        todos = JSON.parse(localStorage.getItem('todos'));
    }
    const todoId = todoElement.getAttribute('data-id');
    
    // Filter out the deleted item
    todos = todos.filter(todo => todo.id.toString() !== todoId);
    
    localStorage.setItem('todos', JSON.stringify(todos));
}

function toggleLocalTodo(todoElement) {
    let todos;
    if (localStorage.getItem('todos') === null) {
        todos = [];
    } else {
        todos = JSON.parse(localStorage.getItem('todos'));
    }
    const todoId = todoElement.getAttribute('data-id');

    todos = todos.map(todo => {
        if (todo.id.toString() === todoId) {
            return {
                ...todo,
                completed: !todo.completed
            };
        }
        return todo;
    });

    localStorage.setItem('todos', JSON.stringify(todos));
}

function clearAll() {
    // UI Clear
    while(todoList.firstChild) {
        todoList.removeChild(todoList.firstChild);
    }
    // Local Storage Clear
    localStorage.clear();
    updateCount();
}

function updateCount() {
    let todos;
    if (localStorage.getItem('todos') === null) {
        todos = [];
    } else {
        todos = JSON.parse(localStorage.getItem('todos'));
    }
    const pendingTodos = todos.filter(todo => !todo.completed);
    pendingCount.innerText = pendingTodos.length;
}
