// State Evaluation Machine Mechanics
let currentInput = '0';
let runningExpression = '';
let shouldResetInput = false;

const inputView = document.getElementById('input-view');
const expressionView = document.getElementById('expression-view');
const sciPad = document.getElementById('scientific-pad');
const toggleSciBtn = document.getElementById('toggle-sci-btn');

// Toggle Scientific Extension Block Array
toggleSciBtn.addEventListener('click', () => {
    sciPad.classList.toggle('hidden');
    toggleSciBtn.textContent = sciPad.classList.contains('hidden') ? 'Scientific Mode' : 'Standard Mode';
});

// Bind Click Interceptors to Button Matrices
document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', () => {
        if (btn.classList.contains('digit')) handleDigit(btn.dataset.val);
        if (btn.classList.contains('operator')) handleOperator(btn.dataset.val);
        if (btn.classList.contains('system')) handleSystem(btn.dataset.action);
        if (btn.classList.contains('command')) handleScientific(btn.dataset.action);
    });
});

document.getElementById('evaluate-target').addEventListener('click', evaluateExpression);

function handleDigit(val) {
    if (shouldResetInput) { 
        currentInput = ''; 
        shouldResetInput = false; 
    }
    // Prevent cascading floating points
    if (val === '.' && currentInput.includes('.')) return;
    if (currentInput === '0' && val !== '.') currentInput = '';
    
    currentInput += val;
    updateDisplay();
}

function handleOperator(op) {
    if (shouldResetInput) shouldResetInput = false;
    const lastChar = runningExpression.slice(-1);
    
    // Switch operational sign if users change their input mind mid-calculation sequence
    if (['+', '-', '*', '/'].includes(lastChar) && !currentInput) {
        runningExpression = runningExpression.slice(0, -1) + op;
    } else {
        runningExpression += currentInput + op;
    }
    currentInput = '0';
    shouldResetInput = true;
    updateDisplay();
}

function handleSystem(action) {
    if (action === 'clear') {
        currentInput = '0'; 
        runningExpression = ''; 
        shouldResetInput = false;
    } else if (action === 'backspace') {
        if (currentInput.length > 1) {
            currentInput = currentInput.slice(0, -1);
        } else {
            currentInput = '0';
        }
    }
    updateDisplay();
}

function handleScientific(action) {
    let val = parseFloat(currentInput);
    if (isNaN(val)) return;

    switch(action) {
        case 'sqrt': 
            if(val < 0) { 
                currentInput = 'Error'; 
            } else { 
                currentInput = Math.sqrt(val).toString(); 
            } 
            break;
        case 'pow': 
            runningExpression += currentInput + '**'; 
            shouldResetInput = true; 
            currentInput = '0'; 
            break;
        case 'percentage': 
            currentInput = (val / 100).toString(); 
            break;
        case 'pi': 
            currentInput = Math.PI.toString(); 
            break;
    }
    updateDisplay();
}

function evaluateExpression() {
    if (!runningExpression && !shouldResetInput) return;
    let evaluationTarget = runningExpression + currentInput;
    
    try {
        // Enforce division by zero structural exception isolation handler
        if (evaluationTarget.includes('/0')) { 
            throw new Error('DivZero'); 
        }
        
        let result = eval(evaluationTarget);
        if (!isFinite(result)) throw new Error('Invalid');
        
        // Normalize rounding anomalies securely 
        result = Math.round(result * 100000000) / 100000000;
        
        expressionView.textContent = evaluationTarget + ' =';
        currentInput = result.toString();
        runningExpression = '';
        shouldResetInput = true;
    } catch (err) {
        currentInput = err.message === 'DivZero' ? 'Cannot divide by 0' : 'Error';
        runningExpression = '';
        shouldResetInput = true;
    }
    updateDisplay();
}

function updateDisplay() {
    inputView.textContent = currentInput;
    expressionView.textContent = runningExpression;
}

// Map Hardware Physical Desktop Keys Interceptors directly to layout
document.addEventListener('keydown', (e) => {
    if ((e.key >= '0' && e.key <= '9') || e.key === '.') handleDigit(e.key);
    if (['+', '-', '*', '/'].includes(e.key)) handleOperator(e.key);
    if (e.key === 'Enter' || e.key === '=') evaluateExpression();
    if (e.key === 'Backspace') handleSystem('backspace');
    if (e.key === 'Escape') handleSystem('clear');
});