
        // State management
        let currentInput = '0';
        let previousInput = '';
        let operation = null;
        let resetScreen = false;
        let hasError = false;

        // DOM Elements
        const currentOperandEl = document.getElementById('current-operand');
        const previousOperandEl = document.getElementById('previous-operand');

        // Initialize Lucide icons
        lucide.createIcons();

        // Update Screen Display
        function updateDisplay() {
            currentOperandEl.textContent = currentInput;
            if (operation !== null && !hasError) {
                previousInput = `${previousInput} ${operation}`;
            }
            previousOperandEl.textContent = previousInput;
        }

        // Handle Number Input
        function appendNumber(number) {
            if (hasError) clearAll();
            
            if (currentInput === '0' || resetScreen) {
                currentInput = number;
                resetScreen = false;
            } else {
                if (number === '.' && currentInput.includes('.')) return;
                currentInput += number;
            }
            updateDisplay();
        }

        // Handle Operator Input & Chaining
        function chooseOperator(op) {
            if (hasError) clearAll();

            if (operation !== null && !resetScreen) {
                calculate();
            }

            previousInput = currentInput;
            operation = op;
            resetScreen = true;
            
            // Render previous state with active operator
            previousOperandEl.textContent = `${previousInput} ${operation}`;
            currentOperandEl.textContent = currentInput;
        }

        // Calculate Result using switch statement and parseFloat (NO eval)
        function calculate() {
            if (operation === null || resetScreen || hasError) return;

            let result;
            const prev = parseFloat(previousInput);
            const current = parseFloat(currentInput);

            if (isNaN(prev) || isNaN(current)) return;

            switch (operation) {
                case '+':
                    result = prev + current;
                    break;
                case '-':
                    result = prev - current;
                    break;
                case '×':
                    result = prev * current;
                    break;
                case '÷':
                    if (current === 0) {
                        showError("Error: Div by zero");
                        return;
                    }
                    result = prev / current;
                    break;
                default:
                    return;
            }

            // Round to avoid floating point precision issues (e.g. 0.1 + 0.2)
            result = Math.round(result * 1e10) / 1e10;

            previousInput = `${prev} ${operation} ${current} =`;
            currentInput = result.toString();
            operation = null;
            resetScreen = true;
            
            previousOperandEl.textContent = previousInput;
            currentOperandEl.textContent = currentInput;
        }

        // Error Handler
        function showError(message) {
            hasError = true;
            currentInput = message;
            previousInput = '';
            previousOperandEl.textContent = '';
            currentOperandEl.textContent = currentInput;
        }

        // Clear All (AC)
        function clearAll() {
            currentInput = '0';
            previousInput = '';
            operation = null;
            resetScreen = false;
            hasError = false;
            previousOperandEl.textContent = '';
            currentOperandEl.textContent = currentInput;
        }

        // Backspace / Delete
        function deleteLast() {
            if (hasError || resetScreen) return;
            
            if (currentInput.length === 1 || (currentInput.length === 2 && currentInput.startsWith('-'))) {
                currentInput = '0';
            } else {
                currentInput = currentInput.slice(0, -1);
            }
            updateDisplay();
        }

        // Event Listeners on all buttons (No inline onclick)
        document.querySelectorAll('button[data-number]').forEach(button => {
            button.addEventListener('click', () => {
                appendNumber(button.getAttribute('data-number'));
            });
        });

        document.querySelectorAll('button[data-operator]').forEach(button => {
            button.addEventListener('click', () => {
                chooseOperator(button.getAttribute('data-operator'));
            });
        });

        document.querySelector('button[data-action="equals"]').addEventListener('click', () => {
            calculate();
        });

        document.querySelector('button[data-action="clear"]').addEventListener('click', () => {
            clearAll();
        });

        document.querySelector('button[data-action="delete"]').addEventListener('click', () => {
            deleteLast();
        });

        // Keyboard Support
        window.addEventListener('keydown', (e) => {
            if ((e.key >= '0' && e.key <= '9') || e.key === '.') {
                appendNumber(e.key);
            } else if (e.key === '+' || e.key === '-') {
                chooseOperator(e.key);
            } else if (e.key === '*') {
                chooseOperator('×');
            } else if (e.key === '/') {
                e.preventDefault();
                chooseOperator('÷');
            } else if (e.key === 'Enter' || e.key === '=') {
                calculate();
            } else if (e.key === 'Backspace') {
                deleteLast();
            } else if (e.key === 'Escape' || e.key === 'c' || e.key === 'C') {
                clearAll();
            }
        });
