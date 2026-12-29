'use strict';

const select = selector => document.querySelector(selector);

// Общие элементы всех страниц.
function updateClock() {
    select('#clock').textContent = new Date().toLocaleTimeString('ru-RU');
}
updateClock();
setInterval(updateClock, 1000);

const theme = select('#theme');
theme.addEventListener('click', () => {
    const dark = document.body.classList.toggle('dark');
    theme.setAttribute('aria-pressed', dark);
    theme.textContent = dark ? 'Светлая тема' : 'Тёмная тема';
});

// Блоки биографии и расписания открываются одной кнопкой.
function toggleBlock(button, title) {
    const block = document.getElementById(button.getAttribute('aria-controls'));
    button.addEventListener('click', () => {
        block.hidden = !block.hidden;
        button.setAttribute('aria-expanded', !block.hidden);
        button.textContent = (block.hidden ? 'Показать ' : 'Скрыть ') + title;
    });
}
if (select('#details')) toggleBlock(select('#details'), 'подробности');
if (select('#showSchedule')) toggleBlock(select('#showSchedule'), 'расписание');

// Главная страница. Диалог и циклическая смена фотографий.
function initHome() {
    const dialog = select('#greeting');
    select('#welcome').addEventListener('click', () => dialog.showModal());
    select('#close').addEventListener('click', () => dialog.close());
    const photos = ['nature1.jfif', 'nature2.jfif', 'nature3.jfif'];
    let current = 0;
    function move(step) {
        current = (current + step + photos.length) % photos.length;
        select('#slide').src = 'images/' + photos[current];
        select('#slide').alt = 'Пейзаж ' + (current + 1);
    }
    select('#previous').addEventListener('click', () => move(-1));
    select('#next').addEventListener('click', () => move(1));
}
if (select('#welcome')) initHome();

// Сообщения показываются под полями после отправки и при исправлении.
function initFeedback(form) {
    const fields = form.querySelectorAll('input, textarea');
    function validate(field) {
        let error = '';
        if (field.type === 'checkbox' && !field.checked) {
            error = 'Подтвердите согласие.';
        } else if (field.type !== 'checkbox' && !field.value.trim()) {
            error = 'Заполните поле.';
        } else if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)) {
            error = 'Введите адрес в формате name@example.org.';
        } else if (field.minLength > 0 && field.value.trim().length < field.minLength) {
            error = 'Введите минимум ' + field.minLength + ' символов.';
        }
        document.getElementById(field.name + '-error').textContent = error;
        field.setAttribute('aria-invalid', Boolean(error));
        return !error;
    }
    for (const field of fields) {
        const hint = document.createElement('span');
        hint.className = 'error';
        hint.id = field.name + '-error';
        field.setAttribute('aria-describedby', hint.id);
        (field.closest('label') || field).after(hint);
        field.addEventListener('input', () => {
            form.querySelector('output').textContent = '';
            if (field.hasAttribute('aria-invalid')) validate(field);
        });
    }
    form.addEventListener('submit', event => {
        event.preventDefault();
        const valid = Array.from(fields, validate).every(Boolean);
        form.querySelector('output').textContent = valid ? 'Проверка пройдена. Учебная форма.' : '';
        if (!valid) form.querySelector('[aria-invalid="true"]').focus();
    });
}
if (select('#feedback')) initFeedback(select('#feedback'));

// Статический сайт проверяет данные локально.
function initForms() {
    const confirm = select('#confirm');
    if (confirm) {
        const password = select('#password');
        function checkMatch() {
            confirm.setCustomValidity(password.value === confirm.value ? '' : 'Пароли должны совпадать.');
        }
        password.addEventListener('input', checkMatch);
        confirm.addEventListener('input', checkMatch);
    }
    for (const form of document.querySelectorAll('form[method="post"]:not(#feedback)')) {
        const status = form.querySelector('output');
        form.addEventListener('input', () => status.textContent = '');
        form.addEventListener('submit', event => {
            event.preventDefault();
            status.textContent = 'Данные проверены. Учебная форма.';
        });
    }
}
initForms();

// Список друзей. Имя вставляется как текст.
function initFriends() {
    const form = select('#friend');
    const input = select('#friendName');
    select('#addFriend').addEventListener('click', () => {
        form.hidden = false;
        input.focus();
    });
    form.addEventListener('submit', event => {
        event.preventDefault();
        const item = document.createElement('li');
        item.textContent = input.value.trim();
        select('.info-friends ol').appendChild(item);
        form.reset();
        form.hidden = true;
        select('#addFriend').focus();
    });
}
if (select('#friend')) initFriends();

// Галерея и список задач на странице увлечений.
function initGallery() {
    const buttons = document.querySelectorAll('.thumbnails button');
    for (const button of buttons) {
        button.addEventListener('click', () => {
            const image = button.querySelector('img');
            select('#mainPhoto').src = image.src;
            select('#mainPhoto').alt = image.alt;
            buttons.forEach(item => item.setAttribute('aria-pressed', item === button));
        });
    }
}

function initTasks() {
    const list = select('#taskList');
    const input = select('#task');
    const key = 'portfolio-tasks';
    let tasks = [];
    function storageError() {
        select('#storageStatus').textContent = 'Хранилище недоступно. Задачи останутся до перезагрузки.';
    }
    try {
        const saved = JSON.parse(localStorage.getItem(key) || '[]');
        if (Array.isArray(saved)) {
            tasks = saved.filter(item => typeof item?.text === 'string' && typeof item.done === 'boolean');
        }
    } catch {
        storageError();
    }
    function save() {
        try {
            localStorage.setItem(key, JSON.stringify(tasks));
            select('#storageStatus').textContent = '';
        } catch {
            storageError();
        }
    }
    function render() {
        list.replaceChildren();
        for (const task of tasks) {
            const item = document.createElement('li');
            const label = document.createElement('label');
            label.className = 'choice';
            const check = document.createElement('input');
            check.type = 'checkbox';
            check.checked = task.done;
            check.addEventListener('change', () => {
                task.done = check.checked;
                save();
            });
            const text = document.createElement('span');
            text.textContent = task.text;
            label.append(check, text);
            const remove = document.createElement('button');
            remove.textContent = 'Удалить';
            remove.addEventListener('click', () => {
                tasks = tasks.filter(item => item !== task);
                save();
                render();
            });
            item.append(label, remove);
            list.appendChild(item);
        }
    }
    select('#todo').addEventListener('submit', event => {
        event.preventDefault();
        tasks.push({ text: input.value.trim(), done: false });
        input.value = '';
        save();
        render();
        input.focus();
    });
    render();
}
if (select('#todo')) {
    initGallery();
    initTasks();
}

// При фильтрации переносим ячейку дня к первой видимой строке.
function initSearch() {
    const groups = Array.from(document.querySelectorAll('#schedule tbody'), body => ({
        day: body.querySelector('th'),
        rows: Array.from(body.rows)
    }));
    const search = select('#search');
    function filter() {
        const query = search.value.trim().toLowerCase();
        let count = 0;
        for (const {day, rows} of groups) {
            day.remove();
            for (const row of rows) {
                const text = day.textContent + ' ' + row.textContent;
                row.hidden = !text.toLowerCase().includes(query);
            }
            const visible = rows.filter(row => !row.hidden);
            const first = visible[0] || rows[0];
            first.prepend(day);
            day.rowSpan = visible.length || rows.length;
            count += visible.length;
        }
        select('#found').textContent = 'Найдено занятий — ' + count;
        select('#schedule tfoot td').textContent = 'Показано занятий — ' + count;
    }
    search.addEventListener('input', filter);
    filter();
}

// Координаты метки остаются относительными при изменении ширины карты.
function initMap() {
    const map = select('#map');
    const marker = select('#marker');
    let x = 50;
    let y = 50;
    function place(left, top) {
        x = Math.max(0, Math.min(100, Math.round(left)));
        y = Math.max(0, Math.min(100, Math.round(top)));
        marker.hidden = false;
        marker.style.left = x + '%';
        marker.style.top = y + '%';
        select('#coords').textContent = 'X = ' + x + '%, Y = ' + y + '%';
    }
    map.addEventListener('click', event => {
        const box = map.getBoundingClientRect();
        place(100 * (event.clientX - box.left) / box.width,
              100 * (event.clientY - box.top) / box.height);
    });
    map.addEventListener('keydown', event => {
        const steps = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]};
        const step = steps[event.key];
        if (step) {
            event.preventDefault();
            place(x + step[0], y + step[1]);
        }
    });
}
if (select('#map')) {
    initSearch();
    initMap();
}

// Анимация срабатывает один раз при первом появлении блока.
if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                observer.unobserve(entry.target);
            }
        }
    });
    document.querySelectorAll('main > section, main > form, .table-wrap, aside')
        .forEach(block => observer.observe(block));
}

