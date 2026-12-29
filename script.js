// Часы и тема работают на всех страницах.
const clock = document.getElementById("clock");
function updateClock() {
    clock.textContent = new Date().toLocaleTimeString("ru-RU");
}
updateClock();
setInterval(updateClock, 1000);

const theme = document.getElementById("theme");
theme.addEventListener("click", function () {
    document.body.classList.toggle("dark");
    theme.textContent = document.body.classList.contains("dark") ? "Светлая тема" : "Тёмная тема";
});

// Главная страница
const welcome = document.getElementById("welcome");
if (welcome) {
    const greeting = document.getElementById("greeting");
    welcome.addEventListener("click", function () {
        greeting.showModal();
    });
    document.getElementById("close").addEventListener("click", function () {
        greeting.close();
    });

    const photos = ["nature1.jfif", "nature2.jfif", "nature3.jfif"];
    const slide = document.getElementById("slide");
    let index = 0;

    function move(step) {
        index = (index + step + photos.length) % photos.length;
        slide.src = "images/" + photos[index];
        slide.alt = "Пейзаж " + (index + 1);
    }
    document.getElementById("next").addEventListener("click", function () {
        move(1);
    });
    document.getElementById("previous").addEventListener("click", function () {
        move(-1);
    });

    // Проверяем поля формы и выводим ошибки под ними.
    const feedback = document.getElementById("feedback");
    const fields = feedback.querySelectorAll("input, textarea");

    function validate(field) {
        const error = document.getElementById(field.name + "Error");
        error.textContent = field.validationMessage;
        if (field.type === "text" || field.tagName === "TEXTAREA") {
            if (!field.value.trim()) error.textContent = "Заполните поле.";
        }
        return error.textContent === "";
    }

    feedback.addEventListener("submit", function (event) {
        event.preventDefault();
        let valid = true;
        for (const field of fields) {
            if (!validate(field)) valid = false;
        }
        feedback.querySelector("output").textContent = valid ? "Проверка пройдена." : "";
    });

    feedback.addEventListener("input", function (event) {
        validate(event.target);
        feedback.querySelector("output").textContent = "";
    });
}

// Показ и скрытие биографии или расписания.
function toggleBlock(button, block, title) {
    button.addEventListener("click", function () {
        block.hidden = !block.hidden;
        button.textContent = (block.hidden ? "Показать " : "Скрыть ") + title;
    });
}

const details = document.getElementById("details");
if (details) {
    toggleBlock(details, document.getElementById("bio"), "подробности");
}

// Добавление друга в список
const friend = document.getElementById("friend");
if (friend) {
    const name = document.getElementById("friendName");
    document.getElementById("addFriend").addEventListener("click", function () {
        friend.hidden = false;
        name.focus();
    });
    friend.addEventListener("submit", function (event) {
        event.preventDefault();
        const item = document.createElement("li");
        item.textContent = name.value.trim();
        document.querySelector("ol").appendChild(item);
        friend.reset();
        friend.hidden = true;
    });
}

// Галерея и список задач
const todo = document.getElementById("todo");
if (todo) {
    const photo = document.getElementById("mainPhoto");
    for (const image of document.querySelectorAll(".thumbnails img")) {
        image.parentElement.addEventListener("click", function () {
            photo.src = image.src;
            photo.alt = image.alt;
        });
    }

    const input = document.getElementById("task");
    const list = document.getElementById("taskList");
    const tasks = JSON.parse(localStorage.getItem("portfolio-tasks")) || [];

    function save() {
        localStorage.setItem("portfolio-tasks", JSON.stringify(tasks));
    }

    function showTask(task) {
        const item = document.createElement("li");
        const check = document.createElement("input");
        check.type = "checkbox";
        check.checked = task.done;
        check.addEventListener("change", function () {
            task.done = check.checked;
            save();
        });

        const remove = document.createElement("button");
        remove.textContent = "Удалить";
        remove.addEventListener("click", function () {
            tasks.splice(tasks.indexOf(task), 1);
            item.remove();
            save();
        });
        item.append(check, task.text, remove);
        list.appendChild(item);
    }

    for (const task of tasks) showTask(task);
    todo.addEventListener("submit", function (event) {
        event.preventDefault();
        const task = { text: input.value.trim(), done: false };
        tasks.push(task);
        showTask(task);
        save();
        input.value = "";
    });
}

// Расписание и карта
const schedule = document.getElementById("schedule");
if (schedule) {
    toggleBlock(document.getElementById("showSchedule"), schedule, "расписание");
    const search = document.getElementById("search");
    const rows = schedule.querySelectorAll("tbody tr");

    search.addEventListener("input", function () {
        const query = search.value.trim().toLowerCase();
        for (const row of rows) {
            row.hidden = !row.textContent.toLowerCase().includes(query);
        }
    });

    const map = document.getElementById("map");
    const marker = document.getElementById("marker");
    map.addEventListener("click", function (event) {
        const box = map.getBoundingClientRect();
        const x = Math.round((event.clientX - box.left) * 100 / box.width);
        const y = Math.round((event.clientY - box.top) * 100 / box.height);
        marker.hidden = false;
        marker.style.left = x + "%";
        marker.style.top = y + "%";
        document.getElementById("coords").textContent = "X = " + x + "%, Y = " + y + "%";
    });
}

// Появление блоков при прокрутке
const observer = new IntersectionObserver(function (entries) {
    for (const entry of entries) {
        if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
        }
    }
});
for (const block of document.querySelectorAll("main > section, main > form")) {
    observer.observe(block);
}


// В итоговом проекте проверяем также подписку и регистрацию.
const registration = document.getElementById("registration");
if (registration) {
    const password = document.getElementById("password");
    const confirm = document.getElementById("confirm");
    registration.addEventListener("input", function () {
        confirm.setCustomValidity(password.value === confirm.value ? "" : "Пароли не совпадают.");
    });
}

for (const form of document.querySelectorAll('form[method="post"]')) {
    if (form.id !== "feedback") {
        form.addEventListener("submit", function (event) {
            event.preventDefault();
            form.querySelector("output").textContent = "Проверка пройдена.";
        });
    }
}
