const romanToArabic = (roman) => {
    const romanMap = {
        'I': 1, 'V': 5, 'X': 10, 'L': 50, 'C': 100, 'D': 500, 'M': 1000
    };
    
    // Regex for valid Roman numerals
    const validRoman = /^(M{0,3})(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/;
    if (!validRoman.test(roman)) {
        return NaN; // Invalid Roman numeral
    }

    let arabic = 0;
    for (let i = 0; i < roman.length; i++) {
        const current = romanMap[roman[i]];
        const next = romanMap[roman[i + 1]];
        if (next && current < next) {
            arabic -= current;
        } else {
            arabic += current;
        }
    }
    return arabic;
};

const arabicToRoman = (arabic) => {
    if (arabic === 0) return 'Nulla';
    if (arabic < 0) return 'Error';

    const romanMap = [
        { value: 1000, symbol: 'M' },
        { value: 900, symbol: 'CM' },
        { value: 500, symbol: 'D' },
        { value: 400, symbol: 'CD' },
        { value: 100, symbol: 'C' },
        { value: 90, symbol: 'XC' },
        { value: 50, symbol: 'L' },
        { value: 40, symbol: 'XL' },
        { value: 10, symbol: 'X' },
        { value: 9, symbol: 'IX' },
        { value: 5, symbol: 'V' },
        { value: 4, symbol: 'IV' },
        { value: 1, symbol: 'I' }
    ];
    let roman = '';
    for (let i = 0; i < romanMap.length; i++) {
        while (arabic >= romanMap[i].value) {
            roman += romanMap[i].symbol;
            arabic -= romanMap[i].value;
        }
    }
    return roman;
};

let currentInput = '';
let operator = '';
let firstOperand = '';
let expression = '';
let calculationDone = false;
let calculationHistory = [];

// Load history from localStorage
const loadHistory = () => {
    const saved = localStorage.getItem('calculatorHistory');
    calculationHistory = saved ? JSON.parse(saved) : [];
    displayHistory();
};

// Save calculation to history
const saveToHistory = (expr, result) => {
    const entry = {
        expression: expr,
        result: result,
        timestamp: new Date().toLocaleString()
    };
    calculationHistory.unshift(entry);
    if (calculationHistory.length > 50) {
        calculationHistory.pop();
    }
    localStorage.setItem('calculatorHistory', JSON.stringify(calculationHistory));
    displayHistory();
};

// Display history in UI
const displayHistory = () => {
    const historyList = document.getElementById('historyList');
    if (!historyList) return;

    historyList.innerHTML = '';
    calculationHistory.forEach((entry, index) => {
        const li = document.createElement('li');
        li.innerHTML = `<span class="history-expr">${entry.expression}</span>`;
        li.title = entry.timestamp;
        li.onclick = () => restoreFromHistory(index);
        historyList.appendChild(li);
    });
};

// Restore calculation from history
const restoreFromHistory = (index) => {
    const entry = calculationHistory[index];
    if (entry) {
        currentInput = entry.result;
        expression = entry.expression;
        firstOperand = entry.result;
        operator = '';
        calculationDone = true;
        updateDisplay();
    }
};

// Clear all history
const clearHistory = () => {
    calculationHistory = [];
    localStorage.removeItem('calculatorHistory');
    displayHistory();
};

// Initialize on page load
window.onload = loadHistory;

const updateDisplay = () => {
    document.getElementById('expression').value = expression;
    document.getElementById('result').value = currentInput;
};

const appendValue = (value) => {
    if (calculationDone) {
        clearDisplay();
    }
    currentInput += value;
    if (calculationDone) {
        expression = currentInput;
        calculationDone = false;
    } else {
        expression += value;
    }
    updateDisplay();
};

const appendOperator = (op) => {
    if (currentInput === '' && firstOperand === '') return;
    if (operator !== '' && currentInput !== '') calculate();
    
    operator = op;
    if (currentInput !== '') {
        firstOperand = currentInput;
    }
    currentInput = '';
    expression = `${firstOperand} ${op} `;
    calculationDone = false;
    updateDisplay();
};

const clearDisplay = () => {
    currentInput = '';
    operator = '';
    firstOperand = '';
    expression = '';
    calculationDone = false;
    updateDisplay();
};

const calculate = () => {
    const firstNum = romanToArabic(firstOperand);
    const secondNum = romanToArabic(currentInput);

    if (isNaN(firstNum) || isNaN(secondNum)) {
        currentInput = 'Error';
        expression += ' = Error';
        updateDisplay();
        calculationDone = true;
        return;
    }

    let result;
    switch (operator) {
        case '+':
            result = firstNum + secondNum;
            break;
        case '-':
            result = firstNum - secondNum;
            break;
        case '*':
            result = firstNum * secondNum;
            break;
        case '/':
            if (secondNum === 0) {
                result = 'Error';
            } else {
                result = Math.floor(firstNum / secondNum);
            }
            break;
    }

    const romanResult = (typeof result === 'number') ? arabicToRoman(result) : result;
    expression += ` = ${romanResult}`;
    currentInput = romanResult;
    updateDisplay();

    // Save to history
    saveToHistory(expression, romanResult);

    firstOperand = currentInput;
    currentInput = '';
    operator = '';
    calculationDone = true;
};
