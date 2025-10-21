"use strict";

let habbits = [];
const HABBIT_KEY = "HABBIT_KEY";
let globalActiveHabbitId;

/* page */
const page = {
  menu: document.querySelector(".menu__list"),
  header: {
    h1: document.querySelector(".h1"),
    progressPrecent: document.querySelector(".progress__precent"),
    progressCoverBar: document.querySelector(".progress_cover-bar"),
  },
  content: {
    daysContainer: document.getElementById("days"),
    nextDay: document.querySelector(".habbit__day"),
  },
  popup: {
    index: document.getElementById("add-habbit_popup"),
    iconField: document.querySelector('.popup__form input[name="icon"]'),
  },
};

/* utils */

function loadData() {
  const habbitsString = localStorage.getItem(HABBIT_KEY);
  const habbitArray = JSON.parse(habbitsString);
  if (Array.isArray(habbitArray)) {
    habbits = habbitArray;
  }
}

function saveData() {
  localStorage.setItem(HABBIT_KEY, JSON.stringify(habbits));
}

/* Удаление привычки */
function removeHabbit(habbitId) {
  habbits = habbits.filter((habbit) => habbit.id !== habbitId); // Фильтруем привычки, удаляя указанную
  saveData(); // Сохраняем изменения в хранилище

  // Определим активную привычку после удаления
  const currentActiveHabbit = habbits.find(
    (habbit) => habbit.id === globalActiveHabbitId
  );

  // Ререндерим меню и основной контент
  rerenderMenu(currentActiveHabbit || {});
  rerenderContent(currentActiveHabbit || {});

  // Если были удалены все привычки, переходим на стартовый экран
  if (habbits.length === 0) {
    globalActiveHabbitId = null;
    rerender(null); // Запускаем полный редир на стартовый экран
  }
}

function resetForm(form, fields) {
  for (const field of fields) {
    form[field].value = "";
  }
}

function validateForm(form, fields) {
  const formData = new FormData(form);
  const res = {};
  for (const field of fields) {
    const fieldValue = formData.get(field);
    form[field].classList.remove("error");
    if (!fieldValue) {
      form[field].classList.add("error");
    }
    res[field] = fieldValue;
  }
  let isValid = true;
  for (const field of fields) {
    if (!res[field]) {
      isValid = false;
    }
  }
  if (!isValid) {
    return;
  }
  return res;
}

/* render */
function rerenderMenu(activeHabbit) {
  //
  page.menu.innerHTML = ""; // Очистка существующего содержимого меню перед обновлением

  if (habbits.length === 0) {
    // Проверяем, есть ли вообще привычки
    const noHabitsMessage = document.createElement("p");
    noHabitsMessage.textContent =
      'Нет ни одной привычки. Нажмите "Добавить", чтобы создать вашу первую!';
    noHabitsMessage.style.textAlign = "center";
    page.menu.appendChild(noHabitsMessage); // Показываем подсказку пользователю
    return;
  }
  //
  for (const habbit of habbits) {
    const existed = document.querySelector(`[menu-habbit-id="${habbit.id}"]`);
    if (!existed) {
      // создание
      const element = document.createElement("button");
      element.setAttribute("menu-habbit-id", habbit.id);
      element.classList.add("menu__item");
      element.addEventListener("click", () => rerender(habbit.id));
      /* Добавляем крестик для удаления */
      const delButton = document.createElement("span");
      delButton.classList.add("menu__del-btn");
      delButton.textContent = "×"; // Крестик
      delButton.onclick = function (e) {
        e.stopPropagation(); // Не выполняем событие клика на родительском элементе
        removeHabbit(habbit.id); // Функция удаления привычки
      };
      element.appendChild(delButton);

      element.innerHTML = `<img src="./images/${habbit.icon}.svg" alt="${habbit.name}" />
      <span class="menu__del-btn" onclick="removeHabbit(${habbit.id})">×</span>`;
      if (activeHabbit.id === habbit.id) {
        element.classList.add("menu__item_active");
      }
      page.menu.appendChild(element);
      continue;
    }
    if (activeHabbit.id === habbit.id) {
      existed.classList.add("menu__item_active");
    } else {
      existed.classList.remove("menu__item_active");
    }
  }
}

function rerenderHead(activeHabbit) {
  page.header.h1.innerText = activeHabbit.name;
  const progress =
    activeHabbit.days.length / activeHabbit.target > 1
      ? 100
      : (activeHabbit.days.length / activeHabbit.target) * 100;
  page.header.progressPrecent.innerText = progress.toFixed(0) + "%";
  page.header.progressCoverBar.setAttribute("style", `width: ${progress}%`);
}

function togglePopup() {
  if (page.popup.index.classList.contains("cover_hidden")) {
    page.popup.index.classList.remove("cover_hidden");
  } else {
    page.popup.index.classList.add("cover_hidden");
  }
}

function rerenderContent(activeHabbit) {
  page.content.daysContainer.innerHTML = "";
  for (const index in activeHabbit.days) {
    const element = document.createElement("div");
    element.classList.add("habbit");
    element.innerHTML = `<div class="habbit__day">День ${
      Number(index) + 1
    }</div>
              <div class="habbit__comment">${
                activeHabbit.days[index].comment
              }</div>
              <button class="habbit__delete" onclick="deleteDay(${index})">
                <img src="./images/delete.svg" alt="Удалить день ${
                  index + 1
                }" />
              </button>`;
    page.content.daysContainer.appendChild(element);
  }
  page.content.nextDay.innerHTML = `День ${activeHabbit.days.length + 1}`;
}

function rerender(activeHabbitId) {
  globalActiveHabbitId = activeHabbitId;
  const activeHabbit = habbits.find((habbit) => habbit.id === activeHabbitId);
  if (!activeHabbit) {
    return;
  }
  document.location.replace(document.location.pathname + "#" + activeHabbitId);
  rerenderMenu(activeHabbit);
  rerenderHead(activeHabbit);
  rerenderContent(activeHabbit);
}

/* work with days */
function addDays(event) {
  event.preventDefault(); //отклчает обновление страниче при отправке формы
  const data = validateForm(event.target, ["comment"]);
  if (!data) {
    return;
  }
  habbits = habbits.map((habbit) => {
    if (habbit.id === globalActiveHabbitId) {
      return {
        ...habbit,
        days: habbit.days.concat([{ comment: data.comment }]),
      };
    }
    return habbit;
  });
  resetForm(event.target, ["comment"]);
  rerender(globalActiveHabbitId);
  saveData();
}

function deleteDay(index) {
  habbits = habbits.map((habbit) => {
    if (habbit.id === globalActiveHabbitId) {
      habbit.days.splice(index, 1);
      return {
        ...habbit,
        days: habbit.days,
      };
    }
    return habbit;
  });
  rerender(globalActiveHabbitId);
  saveData();
}

/* working with habbits */

function setIcon(context, icon) {
  page.popup.iconField.value = icon;
  const activeIcon = document.querySelector(".icon.icon_active");
  activeIcon.classList.remove("icon_active");
  context.classList.add("icon_active");
}

function addHubbit(event) {
  event.preventDefault(); //отклчает обновление страниче при отправке формы
  const data = validateForm(event.target, ["name", "icon", "target"]);
  if (!data) {
    return;
  }
  const maxId = habbits.reduce(
    (acc, habbit) => (acc > habbit.id ? acc : habbit.id),
    0
  );
  habbits.push({
    id: maxId + 1,
    name: data.name,
    target: data.target,
    icon: data.icon,
    days: [],
  });
  resetForm(event.target, ["name", "target"]);
  togglePopup();
  saveData();
  rerender(maxId + 1);
}

/* init */
(() => {
  loadData();
  const hasId = Number(document.location.hash.replace("#", ""));
  const urlHabbit = habbits.find((habbit) => habbit.id == hasId);
  if (urlHabbit) {
    rerender(urlHabbit.id);
  } else if (habbits.length === 0) {
    // Нет сохранённых привычек
    console.log("No habits found!");
    togglePopup(); // Открываем форму добавления новой привычки автоматически
  } else {
    rerender(habbits[0].id);
  }
})();
