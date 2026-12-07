const API_URL = "http://localhost:8000";
const UPDATE_INTERVAL = 5 * 60 * 1000;

const tableBody = document.getElementById("pricing-body");
const statusText = document.getElementById("pricing-status");
const errorBox = document.getElementById("pricing-error");
const errorText = document.getElementById("pricing-error-text");

const columns = [
    ["col-left", "name"],
    ["col-center", "price"],
    ["col-center", "access"],
    ["col-right", "firstWeek"]
];

let hasData = false;

function renderRows(plans) {
    tableBody.innerHTML = "";
    for (const plan of plans) {
        const row = document.createElement("tr");
        for (const [cellClass, field] of columns) {
            const cell = document.createElement("td");
            cell.className = cellClass;
            cell.textContent = plan[field];
            row.appendChild(cell);
        }
        tableBody.appendChild(row);
    }
}

async function loadPricing() {
    errorBox.hidden = true;
    statusText.textContent = "загружаем тарифы с сервера...";

    try {
        const response = await fetch(API_URL + "/plans");
        if (!response.ok) {
            throw new Error("сервер ответил кодом " + response.status);
        }
        const result = await response.json();
        renderRows(result.data);
        hasData = true;
        const time = new Date().toLocaleTimeString("ru-RU");
        statusText.textContent = `тарифы загружены в ${time}, следующее обновление через 5 минут`;
    } catch (error) {
        // старая таблица остаётся на месте, если данные уже успели загрузиться
        errorText.textContent = "не получилось загрузить тарифы: " + error.message;
        errorBox.hidden = false;
        statusText.textContent = hasData ? "не удалось обновить тарифы" : "тарифы не загрузились";
    }
}

loadPricing();
setInterval(loadPricing, UPDATE_INTERVAL);

document.getElementById("pricing-retry").addEventListener("click", loadPricing);
document.getElementById("pricing-refresh").addEventListener("click", loadPricing);
