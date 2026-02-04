const form = document.querySelector("#repairForm");
const tableBody = document.querySelector("#repairsTable");
const statusFilter = document.querySelector("#statusFilter");
const searchInput = document.querySelector("#searchInput");
const totalCount = document.querySelector("#totalCount");
const inProgressCount = document.querySelector("#inProgressCount");
const readyCount = document.querySelector("#readyCount");

const STORAGE_KEY = "repairs-data";

const defaultRepairs = [
  {
    client: "ООО Альфа",
    contact: "+7 901 555-44-33",
    device: "Сервер HP ProLiant",
    serial: "HP-2401-AL",
    issue: "Периодические перезагрузки",
    priority: "Высокий",
    engineer: "Соколова М.А.",
    deadline: "2024-12-10",
    status: "В диагностике",
  },
  {
    client: "ИП Титов",
    contact: "+7 999 120-33-20",
    device: "Моноблок Lenovo",
    serial: "LN-8833",
    issue: "Не загружается Windows",
    priority: "Средний",
    engineer: "Кузнецов П.П.",
    deadline: "2024-12-05",
    status: "В ремонте",
  },
  {
    client: "Школа №12",
    contact: "+7 900 555-22-10",
    device: "ПК класс 3",
    serial: "EDU-1003",
    issue: "Замена HDD на SSD",
    priority: "Низкий",
    engineer: "Орлова Т.В.",
    deadline: "2024-12-07",
    status: "Готово",
  },
];

const statusCycle = ["Принята", "В диагностике", "В ремонте", "Готово"];

const loadRepairs = () => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    return [...defaultRepairs];
  }
  try {
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : [...defaultRepairs];
  } catch {
    return [...defaultRepairs];
  }
};

const saveRepairs = (repairs) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(repairs));
};

let repairs = loadRepairs();

const renderStats = (items) => {
  totalCount.textContent = items.length;
  inProgressCount.textContent = items.filter((item) => item.status !== "Готово").length;
  readyCount.textContent = items.filter((item) => item.status === "Готово").length;
};

const getPriorityClass = (priority) => {
  if (priority === "Высокий") return "priority-high";
  if (priority === "Средний") return "priority-medium";
  return "priority-low";
};

const updateStatus = (index) => {
  const current = repairs[index].status;
  const nextIndex = (statusCycle.indexOf(current) + 1) % statusCycle.length;
  repairs[index].status = statusCycle[nextIndex];
  saveRepairs(repairs);
  render();
};

const render = () => {
  const statusValue = statusFilter.value;
  const searchValue = searchInput.value.trim().toLowerCase();

  const filtered = repairs.filter((item) => {
    const matchesStatus = statusValue ? item.status === statusValue : true;
    const matchesSearch = searchValue
      ? `${item.client} ${item.device} ${item.engineer}`.toLowerCase().includes(searchValue)
      : true;
    return matchesStatus && matchesSearch;
  });

  tableBody.innerHTML = "";

  filtered.forEach((item) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>
        <strong>${item.client}</strong><br />
        <small class="muted">${item.contact}</small>
      </td>
      <td>
        ${item.device}<br />
        <small class="muted">${item.serial || "Без номера"}</small>
      </td>
      <td>${item.issue}</td>
      <td>${item.engineer}</td>
      <td>${item.deadline}</td>
      <td>
        <button type="button" class="badge status" data-index="${repairs.indexOf(item)}">
          ${item.status}
        </button>
      </td>
      <td>
        <span class="badge ${getPriorityClass(item.priority)}">${item.priority}</span>
      </td>
    `;
    tableBody.appendChild(row);
  });

  renderStats(repairs);
};

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const newRepair = {
    client: data.get("client"),
    contact: data.get("contact"),
    device: data.get("device"),
    serial: data.get("serial"),
    issue: data.get("issue"),
    priority: data.get("priority"),
    engineer: data.get("engineer"),
    deadline: data.get("deadline"),
    status: "Принята",
  };

  repairs = [newRepair, ...repairs];
  saveRepairs(repairs);
  form.reset();
  render();
});

statusFilter.addEventListener("change", render);
searchInput.addEventListener("input", render);

tableBody.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-index]");
  if (!button) return;
  const index = Number(button.dataset.index);
  if (Number.isNaN(index)) return;
  updateStatus(index);
});

render();
