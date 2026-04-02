class KanbanBoard {
  constructor() {
    // Инициализация DOM элементов
    this.form = document.querySelector("#task-form");
    this.titleInput = document.querySelector("#task-title");
    this.statusSelect = document.querySelector("#task-status");
    this.deadlineInput = document.querySelector("#task-deadline");
    this.board = document.querySelector("#kanban-board");
    this.errorMsg = document.querySelector("#error-message");

    // Массив задач
    this.tasksList = [];

    // Запуск приложения
    this.init();
  }

  init() {
    this.loadFromLocalStorage(); // Этап 4: Загрузка
    this.addEventListeners(); // Привязка событий
    this.renderTasks(); // Отрисовка
  }

  addEventListeners() {
    // Обработка формы
    this.form.addEventListener("submit", (e) => this.addTask(e));

    // Этап 3: Делегирование событий на всей доске
    this.board.addEventListener("click", (e) => this.handleBoardClick(e));
  }

  // Этап 2: Обработка формы и валидация
  addTask(event) {
    event.preventDefault(); // Отмена стандартного поведения

    const title = this.titleInput.value.trim();
    const status = this.statusSelect.value;
    const deadline = this.deadlineInput.value;

    // Клиентская валидация
    if (title.length < 3) {
      this.errorMsg.classList.remove("hidden");
      return;
    }
    this.errorMsg.classList.add("hidden");

    // Создание объекта задачи
    const newTask = {
      id: Date.now().toString(),
      title: title,
      status: status,
      deadline: deadline,
    };

    this.tasksList.push(newTask); // Добавление в массив

    this.saveToLocalStorage(); // Сохранение
    this.renderTasks(); // Перерисовка

    this.form.reset(); // Очистка формы
  }

  // Этап 3: Делегирование событий
  handleBoardClick(event) {
    // Проверяем, кликнули ли по кнопке с data-action
    const target = event.target;
    if (!target.dataset.action) return;

    // Ищем ближайшую карточку и получаем её ID
    const card = target.closest(".task-card");
    if (!card) return;

    const taskId = card.dataset.id;

    if (target.dataset.action === "delete") {
      this.deleteTask(taskId);
    } else if (target.dataset.action === "move") {
      this.moveTask(taskId);
    }
  }

  deleteTask(id) {
    // Оставляем только те задачи, ID которых не совпадает с удаляемым
    this.tasksList = this.tasksList.filter((task) => task.id !== id);
    this.saveToLocalStorage();
    this.renderTasks();
  }

  moveTask(id) {
    // Ищем задачу
    const task = this.tasksList.find((t) => t.id === id);
    if (!task) return;

    // Логика перемещения
    if (task.status === "todo") {
      task.status = "in-progress";
    } else if (task.status === "in-progress") {
      task.status = "done";
    }

    this.saveToLocalStorage();
    this.renderTasks();
  }

  // Этап 4: Логика подсветки дедлайнов
  getDeadlineClass(deadlineDate) {
    if (!deadlineDate) return "";

    const today = new Date();
    today.setHours(0, 0, 0, 0); // Обнуляем время для точного сравнения дат

    const taskDate = new Date(deadlineDate);
    taskDate.setHours(0, 0, 0, 0);

    const diffTime = taskDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return "overdue"; // Просрочено
    if (diffDays === 0 || diffDays === 1) return "warning"; // 1 день или сегодня
    return "";
  }

  // Этап 2: Генерация HTML-разметки карточки
  createTaskElement(task) {
    const deadlineClass =
      task.status !== "done" ? this.getDeadlineClass(task.deadline) : "";

    // Если задача в "Готово", скрываем кнопку перемещения
    const moveBtnHtml =
      task.status !== "done"
        ? `<button class="btn-move" data-action="move">Вперед ➔</button>`
        : `<span></span>`;

    // Использование шаблонных строк
    return `
            <div class="task-card ${deadlineClass}" data-id="${task.id}">
                <h3>${task.title}</h3>
                <p>Дедлайн: <strong>${task.deadline || "Без срока"}</strong></p>
                <div class="actions">
                    <button class="btn-delete" data-action="delete">Удалить ✖</button>
                    ${moveBtnHtml}
                </div>
            </div>
        `;
  }

  // Этап 2: Рендеринг (отрисовка)
  renderTasks() {
    // 1. Очищаем все контейнеры
    document.querySelectorAll(".task-container").forEach((container) => {
      container.innerHTML = "";
    });

    // 2. Распределяем задачи по колонкам
    this.tasksList.forEach((task) => {
      const columnInfo = document.querySelector(
        `.column[data-status="${task.status}"] .task-container`,
      );
      if (columnInfo) {
        const taskHTML = this.createTaskElement(task);
        // Используем insertAdjacentHTML вместо innerHTML +=
        columnInfo.insertAdjacentHTML("beforeend", taskHTML);
      }
    });
  }

  // Этап 4: Персистентность (Web Storage)
  saveToLocalStorage() {
    localStorage.setItem("kanban_data", JSON.stringify(this.tasksList));
  }

  loadFromLocalStorage() {
    const savedData = localStorage.getItem("kanban_data");
    if (savedData) {
      this.tasksList = JSON.parse(savedData);
    } else {
      this.tasksList = [];
    }
  }
}

// Запуск приложения при загрузке скрипта
const myApp = new KanbanBoard();
