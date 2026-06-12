// Calculator State Variables
let currentInput = '0';
let runningExpression = '';
let shouldResetDisplay = false;

// DOM Elements
const inputDisplay = document.getElementById('current-input');
const expressionDisplay = document.getElementById('expression');
const scientificPad = document.getElementById('scientific-pad');
const scientificToggle = document.getElementById('scientific-toggle');
const equalsBtn = document.getElementById('equals');

// Toggle Scientific Mode visibility
scientificToggle.addEventListener('click', () => {
    scientificPad.classList.toggle('hidden');
    if (scientificPad.classList.contains('hidden')) {
        scientificToggle.textContent = 'Scientific Mode';
    } else {
        scientificToggle.textContent = 'Standard Mode';
    }
});

// Attach event listeners to all buttons
document.querySelectorAll('.btn').forEach(button => {
    button.addEventListener('click', () => {
        if (button.classList.contains('num-btn')) {
            handleNumber(button.dataset.val);
        } else if (button.classList.contains('operator-btn')) {
            handleOperator(button.dataset.val);
        } else if (button.classList.contains('clear-btn') || button.classList.contains('backspace-btn')) {
            handleSystem(button.dataset.action);
        } else if (button.classList.contains('sci-btn')) {
            handleScientific(button.dataset.action);
        }
    });
});

equalsBtn.addEventListener('click', calculateResult);

// Process number keys and decimals
function handleNumber(value) {
    if (shouldResetDisplay) {
        currentInput = '';
        shouldResetDisplay = false;
    }

    // Stop users from entering multiple decimal points
    if (value === '.' && currentInput.includes('.')) return;

    // Overwrite initial 0 value unless entering a float decimal
    if (currentInput === '0' && value !== '.') {
        currentInput = value;
    } else {
        currentInput += value;
    }

    updateDisplay();
}

// Process math operations (+, -, *, /)
function handleOperator(op) {
    if (shouldResetDisplay) shouldResetDisplay = false;

    const lastCharacter = runningExpression.slice(-1);
    
    // If an operator was clicked right after another operator, switch them
    if (['+', '-', '*', '/'].includes(lastCharacter) && !currentInput) {
        runningExpression = runningExpression.slice(0, -1) + op;
    } else {
        runningExpression += currentInput + op;
    }

    currentInput = '0';
    shouldResetDisplay = true;
    updateDisplay();
}

// Process Clear and Backspace requests
function handleSystem(action) {
    if (action === 'clear') {
        currentInput = '0';
        runningExpression = '';
        shouldResetDisplay = false;
    } else if (action === 'backspace') {
        if (currentInput.length > 1) {
            currentInput = currentInput.slice(0, -1);
        } else {
            currentInput = '0';
        }
    }
    updateDisplay();
}

// Scientific Operations
function handleScientific(action) {
    let numericalValue = parseFloat(currentInput);
    if (isNaN(numericalValue)) return;

    switch (action) {
        case 'sqrt':
            if (numericalValue < 0) {
                currentInput = 'Error';
            } else {
                currentInput = Math.sqrt(numericalValue).toString();
            }
            break;
        case 'pow':
            runningExpression += currentInput + '**';
            currentInput = '0';
            shouldResetDisplay = true;
            break;
        case 'percentage':
            currentInput = (numericalValue / 100).toString();
            break;
        case 'pi':
            currentInput = Math.PI.toString();
            break;
    }
    updateDisplay();
}

// Evaluate Expression
function calculateResult() {
    if (!runningExpression && !shouldResetDisplay) return;

    let fullExpression = runningExpression + currentInput;

    try {
        // Fix for dividing by zero error
        if (fullExpression.includes('/0')) {
            throw new Error('DivZero');
        }

        let result = eval(fullExpression);
        if (!isFinite(result)) throw new Error('Invalid');

        // Round results cleanly to prevent floating point inaccuracies
        result = Math.round(result * 100000000) / 100000000;

        expressionDisplay.textContent = fullExpression + ' =';
        currentInput = result.toString();
        runningExpression = '';
        shouldResetDisplay = true;
    } catch (error) {
        if (error.message === 'DivZero') {
            currentInput = 'Cannot divide by 0';
        } else {
            currentInput = 'Error';
        }
        runningExpression = '';
        shouldResetDisplay = true;
    }
    updateDisplay();
}

function updateDisplay() {
    inputDisplay.textContent = currentInput;
    expressionDisplay.textContent = runningExpression;
}

// Keyboard Support
document.addEventListener('keydown', (event) => {
    if ((event.key >= '0' && event.key <= '9') || event.key === '.') {
        handleNumber(event.key);
    } else if (['+', '-', '*', '/'].includes(event.key)) {
        handleOperator(event.key);
    } else if (event.key === 'Enter' || event.key === '=') {
        calculateResult();
    } else if (event.key === 'Backspace') {
        handleSystem('backspace');
    } else if (event.key === 'Escape') {
        handleSystem('clear');
    }
});