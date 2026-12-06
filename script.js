
let currentValue = "0";
let previousValue = null;
let currentOperator = null;
let waitingForNumber = false;

const resultDisplay = document.getElementById("result");
const expressionDisplay = document.getElementById("expression");
const messageDisplay = document.getElementById("message");
const historyContainer = document.getElementById("history");

const operatorButtons = document.querySelectorAll("[data-operator]");

// Show the current number and selected operation.
function updateDisplay() {
    resultDisplay.textContent = currentValue;

    if (previousValue !== null && currentOperator) {
        expressionDisplay.textContent =
            `${previousValue} ${getSymbol(currentOperator)}`;
    }

    operatorButtons.forEach(button => {
        button.classList.toggle(
            "selected",
            button.dataset.operator === currentOperator
        );
    });
}

// Make operator symbols look friendly on the screen.
function getSymbol(operator) {
    const symbols = {
        "+": "+",
        "-": "−",
        "*": "×",
        "/": "÷"
    };

    return symbols[operator] || operator;
}

// Add a number when the user clicks a digit.
function enterNumber(number) {
    clearMessage();

    if (waitingForNumber || currentValue === "Error") {
        currentValue = number;
        waitingForNumber = false;
    } else if (currentValue === "0") {
        currentValue = number;
    } else if (currentValue.length < 15) {
        currentValue += number;
    }

    expressionDisplay.textContent = "Let's keep going...";
    updateDisplay();
}

// Add a decimal point without allowing duplicates.
function enterDecimal() {
    clearMessage();

    if (waitingForNumber || currentValue === "Error") {
        currentValue = "0.";
        waitingForNumber = false;
    } else if (!currentValue.includes(".")) {
        currentValue += ".";
    }

    updateDisplay();
}

// Perform the selected arithmetic operation.
function calculate(first, second, operator) {
    switch (operator) {
        case "+":
            return first + second;

        case "-":
            return first - second;

        case "*":
            return first * second;

        case "/":
            if (second === 0) {
                return null;
            }

            return first / second;

        default:
            return second;
    }
}

// Remove unnecessary decimal digits from a result.
function formatNumber(number) {
    if (!Number.isFinite(number)) {
        return "Error";
    }

    return Number(number.toPrecision(12)).toString();
}

// Choose an operation such as addition or multiplication.
function chooseOperator(operator) {
    clearMessage();

    const number = Number(currentValue);

    if (!Number.isFinite(number)) {
        return;
    }

    if (currentOperator && !waitingForNumber) {
        const answer = calculate(
            previousValue,
            number,
            currentOperator
        );

        if (answer === null) {
            showError("Oops! You can't divide by zero.");
            return;
        }

        previousValue = answer;
        currentValue = formatNumber(answer);
    } else {
        previousValue = number;
    }

    currentOperator = operator;
    waitingForNumber = true;

    expressionDisplay.textContent =
        `${formatNumber(previousValue)} ${getSymbol(operator)}`;

    messageDisplay.textContent = "Okay, what's the next number?";

    updateDisplay();
}

// Finish the calculation when the equals button is clicked.
function showResult() {
    if (
        currentOperator === null ||
        previousValue === null ||
        waitingForNumber
    ) {
        messageDisplay.textContent =
            "Enter another number first 🙂";
        return;
    }

    const first = previousValue;
    const second = Number(currentValue);
    const operator = currentOperator;

    const answer = calculate(first, second, operator);

    if (answer === null) {
        showError("Oops! You can't divide by zero.");
        return;
    }

    const formattedAnswer = formatNumber(answer);

    const expression =
        `${formatNumber(first)} ${getSymbol(operator)} ${formatNumber(second)}`;

    addHistory(expression, formattedAnswer);

    currentValue = formattedAnswer;
    previousValue = null;
    currentOperator = null;
    waitingForNumber = true;

    expressionDisplay.textContent = "There you go! 🎉";
    messageDisplay.textContent = "Calculation complete.";

    updateDisplay();
}

// Clear everything and start fresh.
function clearCalculator() {
    currentValue = "0";
    previousValue = null;
    currentOperator = null;
    waitingForNumber = false;

    expressionDisplay.textContent = "Ready when you are";
    messageDisplay.textContent =
        "Take your time. No math stress here!";

    clearMessage();
    updateDisplay();
}

// Delete the last digit.
function deleteLastDigit() {
    if (waitingForNumber || currentValue === "Error") {
        return;
    }

    currentValue =
        currentValue.length > 1
            ? currentValue.slice(0, -1)
            : "0";

    if (currentValue === "-") {
        currentValue = "0";
    }

    updateDisplay();
}

// Convert the current number into a percentage.
function convertPercent() {
    if (currentValue === "Error") {
        return;
    }

    currentValue = formatNumber(Number(currentValue) / 100);

    updateDisplay();
}

// Show an error without crashing the calculator.
function showError(message) {
    currentValue = "Error";
    previousValue = null;
    currentOperator = null;
    waitingForNumber = true;

    expressionDisplay.textContent = "Something went wrong";
    messageDisplay.textContent = message;

    updateDisplay();
}

// Remove the current message.
function clearMessage() {
    messageDisplay.textContent = "";
}

// Add a completed calculation to the recent history.
function addHistory(expression, answer) {
    const emptyMessage =
        historyContainer.querySelector(".empty-history");

    if (emptyMessage) {
        emptyMessage.remove();
    }

    const item = document.createElement("div");
    item.className = "history-item";

    const expressionText = document.createElement("span");
    expressionText.className = "history-expression";
    expressionText.textContent = expression + " =";

    const answerText = document.createElement("span");
    answerText.className = "history-result";
    answerText.textContent = answer;

    item.appendChild(expressionText);
    item.appendChild(answerText);

    historyContainer.prepend(item);

    // Keep only the five most recent calculations.
    while (historyContainer.children.length > 5) {
        historyContainer.lastElementChild.remove();
    }
}

// Clear the calculation history.
function clearHistory() {
    historyContainer.innerHTML = `
        <p class="empty-history">
            Your calculations will appear here.
        </p>
    `;
}

// Handle calculator button clicks.
document.querySelector(".buttons").addEventListener("click", function(event) {
    const button = event.target.closest("button");

    if (!button) {
        return;
    }

    if (button.dataset.number !== undefined) {
        enterNumber(button.dataset.number);
    }

    if (button.dataset.operator) {
        chooseOperator(button.dataset.operator);
    }

    switch (button.dataset.action) {
        case "clear":
            clearCalculator();
            break;

        case "delete":
            deleteLastDigit();
            break;

        case "percent":
            convertPercent();
            break;

        case "decimal":
            enterDecimal();
            break;

        case "equals":
            showResult();
            break;
    }
});

// Allow the user to use the keyboard too.
document.addEventListener("keydown", function(event) {
    if (/^[0-9]$/.test(event.key)) {
        enterNumber(event.key);
    } else if (event.key === ".") {
        enterDecimal();
    } else if (event.key === "+") {
        chooseOperator("+");
    } else if (event.key === "-") {
        chooseOperator("-");
    } else if (event.key === "*") {
        chooseOperator("*");
    } else if (event.key === "/") {
        event.preventDefault();
        chooseOperator("/");
    } else if (event.key === "Enter" || event.key === "=") {
        showResult();
    } else if (event.key === "Backspace") {
        deleteLastDigit();
    } else if (event.key === "Escape") {
        clearCalculator();
    }
});

// Clear the history when the Clear button is clicked.
document.getElementById("clear-history").addEventListener(
    "click",
    clearHistory
);

// Start the calculator with a clean display.
updateDisplay();

