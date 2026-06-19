const display = document.getElementById("display");
const previousOperation = document.getElementById("previousOperation");
const historyList = document.getElementById("historyList");
const clearHistoryBtn = document.getElementById("clearHistory");
const themeToggle = document.getElementById("themeToggle");

let expression = "";

let history =
  JSON.parse(localStorage.getItem("calcHistory")) || [];

renderHistory();

document.querySelectorAll("button[data-value]").forEach(button => {
  button.addEventListener("click", () => {
    handleInput(button.dataset.value);
  });
});

function handleInput(value) {

  if (value === "C") {
    expression = "";
    previousOperation.textContent = "";
    updateDisplay();
    return;
  }

  if (value === "DEL") {
    expression = expression.slice(0, -1);
    updateDisplay();
    return;
  }

  if (value === "=") {
    calculate();
    return;
  }

  expression += value;
  updateDisplay();
}

function updateDisplay() {
  display.value = expression || "0";
}

function factorial(n) {
  n = Number(n);

  if (n < 0 || !Number.isInteger(n)) {
    return "Error";
  }

  if (n === 0 || n === 1) {
    return 1;
  }

  let result = 1;

  for (let i = 2; i <= n; i++) {
    result *= i;
  }

  return result;
}

function prepareExpression(exp) {

  let converted = exp;

  converted = converted.replace(/÷/g, "/");
  converted = converted.replace(/×/g, "*");

  converted = converted.replace(/\bpi\b/g, Math.PI);
  converted = converted.replace(/\be\b/g, Math.E);

  converted = converted.replace(/\^/g, "**");

  converted = converted.replace(
    /sin\(([^()]+)\)/g,
    (_, value) => `Math.sin((${value}) * Math.PI / 180)`
  );

  converted = converted.replace(
    /cos\(([^()]+)\)/g,
    (_, value) => `Math.cos((${value}) * Math.PI / 180)`
  );

  converted = converted.replace(
    /tan\(([^()]+)\)/g,
    (_, value) => `Math.tan((${value}) * Math.PI / 180)`
  );

  converted = converted.replace(
    /log\(([^()]+)\)/g,
    (_, value) => `Math.log10(${value})`
  );

  converted = converted.replace(
    /ln\(([^()]+)\)/g,
    (_, value) => `Math.log(${value})`
  );

  converted = converted.replace(
    /sqrt\(([^()]+)\)/g,
    (_, value) => `Math.sqrt(${value})`
  );

  converted = converted.replace(
    /(\d+)!/g,
    (_, value) => factorial(value)
  );

  return converted;
}

function calculate() {

  try {

    const convertedExpression = prepareExpression(expression);

    const result = eval(convertedExpression);

    if (!isFinite(result)) {
      throw new Error();
    }

    previousOperation.textContent = `${expression} =`;

    addToHistory(expression, result);

    expression = result.toString();

    updateDisplay();

  } catch {

    display.value = "Error";

    setTimeout(() => {
      expression = "";
      updateDisplay();
    }, 1200);
  }
}

function addToHistory(exp, result) {

  history.unshift(`${exp} = ${result}`);

  if (history.length > 10) {
    history.pop();
  }

  localStorage.setItem(
    "calcHistory",
    JSON.stringify(history)
  );

  renderHistory();
}

function renderHistory() {

  historyList.innerHTML = "";

  history.forEach(item => {

    const div = document.createElement("div");

    div.classList.add("history-item");

    div.textContent = item;

    div.addEventListener("click", () => {

      expression = item.split("=")[1].trim();

      updateDisplay();
    });

    historyList.appendChild(div);
  });
}

clearHistoryBtn.addEventListener("click", () => {

  history = [];

  localStorage.removeItem("calcHistory");

  renderHistory();
});

document.addEventListener("keydown", e => {

  const allowed = [
    "0", "1", "2", "3", "4",
    "5", "6", "7", "8", "9",
    "+", "-", "*", "/", ".",
    "%", "(", ")", "^"
  ];

  if (allowed.includes(e.key)) {
    expression += e.key;
    updateDisplay();
  }

  if (e.key === "Enter") {
    e.preventDefault();
    calculate();
  }

  if (e.key === "Backspace") {
    expression = expression.slice(0, -1);
    updateDisplay();
  }

  if (e.key === "Escape") {
    expression = "";
    previousOperation.textContent = "";
    updateDisplay();
  }
});
// theme toggle
themeToggle.addEventListener("click", () => {

  document.body.classList.toggle("light-mode");

  const isLight =
    document.body.classList.contains("light-mode");

  themeToggle.textContent = isLight ? "☀️" : "🌙";

  localStorage.setItem("lightMode", isLight);
});

if (localStorage.getItem("lightMode") === "true") {

  document.body.classList.add("light-mode");

  themeToggle.textContent = "☀️";
}
