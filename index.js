const STORAGE_KEY = "kakeiboEntries";

const form = document.querySelector(".entry-panel form");
const dateInput = document.querySelector("#entry-date");
const itemInput = document.querySelector("#entry-item");
const typeInput = document.querySelector("#entry-type");
const amountInput = document.querySelector("#entry-amount");
const entriesBody = document.querySelector(".list-panel tbody");
const incomeTotalOutput = document.querySelector(".income-card output");
const expenseTotalOutput = document.querySelector(".expense-card output");
const balanceTotalOutput = document.querySelector(".balance-card output");
const appMessage = document.querySelector("#app-message");
const submitButton = form.querySelector('button[type="submit"]');

let entries = [];

function showMessage(message) {
  appMessage.textContent = message;
  appMessage.hidden = false;
}

function clearMessage() {
  appMessage.textContent = "";
  appMessage.hidden = true;
}

function isEntry(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    typeof value.date === "string" &&
    typeof value.item === "string" &&
    (value.type === "income" || value.type === "expense") &&
    Number.isSafeInteger(value.amount) &&
    value.amount > 0
  );
}

function renderEntries() {
  entriesBody.replaceChildren();

  if (entries.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 4;
    cell.textContent = "登録されたデータはありません";
    row.append(cell);
    entriesBody.append(row);
  } else {
    for (const entry of entries) {
      const row = document.createElement("tr");
      const dateCell = document.createElement("td");
      const itemCell = document.createElement("td");
      const typeCell = document.createElement("td");
      const amountCell = document.createElement("td");

      dateCell.textContent = entry.date;
      itemCell.textContent = entry.item;
      typeCell.textContent = entry.type === "income" ? "収入" : "支出";
      amountCell.textContent = `${entry.amount.toLocaleString("ja-JP")}円`;

      row.append(dateCell, itemCell, typeCell, amountCell);
      entriesBody.append(row);
    }
  }

  const incomeTotal = entries
    .filter((entry) => entry.type === "income")
    .reduce((total, entry) => total + entry.amount, 0);
  const expenseTotal = entries
    .filter((entry) => entry.type === "expense")
    .reduce((total, entry) => total + entry.amount, 0);

  incomeTotalOutput.value = incomeTotal.toLocaleString("ja-JP");
  expenseTotalOutput.value = expenseTotal.toLocaleString("ja-JP");
  balanceTotalOutput.value = (incomeTotal - expenseTotal).toLocaleString("ja-JP");
}

function loadEntries() {
  try {
    const storedEntries = localStorage.getItem(STORAGE_KEY);
    if (storedEntries === null) {
      return [];
    }

    const parsedEntries = JSON.parse(storedEntries);
    if (!Array.isArray(parsedEntries) || !parsedEntries.every(isEntry)) {
      throw new Error("保存データの形式が正しくありません。");
    }

    return parsedEntries;
  } catch (error) {
    console.error("家計簿データを読み込めませんでした。", error);
    showMessage(
      "保存データを読み込めませんでした。ブラウザーの保存領域を確認してください。データを保護するため、追加を停止しています。"
    );
    submitButton.disabled = true;
    return null;
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  clearMessage();

  const entry = {
    date: dateInput.value,
    item: itemInput.value.trim(),
    type: typeInput.value,
    amount: Number(amountInput.value),
  };

  if (
    !entry.date ||
    !entry.item ||
    (entry.type !== "income" && entry.type !== "expense") ||
    !Number.isSafeInteger(entry.amount) ||
    entry.amount <= 0
  ) {
    showMessage("日付・品目・区分・金額を正しく入力してください。");
    return;
  }

  const updatedEntries = [...entries, entry];

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedEntries));
  } catch (error) {
    console.error("家計簿データを保存できませんでした。", error);
    showMessage(
      "データを保存できませんでした。ブラウザーの保存領域を確認して、もう一度お試しください。"
    );
    return;
  }

  entries = updatedEntries;
  renderEntries();
  form.reset();
});

const loadedEntries = loadEntries();
if (loadedEntries !== null) {
  entries = loadedEntries;
  renderEntries();
}
