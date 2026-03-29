/**
 * Calculator Frontend Controller
 *
 * Manages UI state and delegates computation to the backend via IPC.
 */

class CalculatorUI {
  constructor() {
    this.currentInput = "0";
    this.expression = "";
    this.operator = null;
    this.previousValue = null;
    this.shouldResetInput = false;
    this.lastResult = null;

    this.expressionEl = document.getElementById("expression");
    this.resultEl = document.getElementById("result");

    this.init();
  }

  init() {
    // Button click handlers
    document.querySelectorAll(".btn").forEach((btn) => {
      btn.addEventListener("click", () => this.handleButton(btn));
    });

    // Keyboard support
    document.addEventListener("keydown", (e) => this.handleKeyboard(e));

    // Window controls
    document.getElementById("btn-close")?.addEventListener("click", () => {
      window.calculator.close();
    });
    document.getElementById("btn-minimize")?.addEventListener("click", () => {
      window.calculator.minimize();
    });
  }

  // ── Button Routing ────────────────────────────────────────────────────

  handleButton(btn) {
    const action = btn.dataset.action;
    const value = btn.dataset.value;

    switch (action) {
      case "number":
        this.inputNumber(value);
        break;
      case "decimal":
        this.inputDecimal();
        break;
      case "operator":
        this.setOperator(value);
        break;
      case "equals":
        this.compute();
        break;
      case "clear":
        this.clear();
        break;
      case "toggle-sign":
        this.toggleSign();
        break;
      case "percent":
        this.applyPercent();
        break;
    }
  }

  // ── Keyboard Support ──────────────────────────────────────────────────

  handleKeyboard(e) {
    const key = e.key;

    if (key >= "0" && key <= "9") {
      this.inputNumber(key);
    } else if (key === ".") {
      this.inputDecimal();
    } else if (key === "+" || key === "-" || key === "*" || key === "/") {
      this.setOperator(key);
    } else if (key === "%" ) {
      this.applyPercent();
    } else if (key === "Enter" || key === "=") {
      e.preventDefault();
      this.compute();
    } else if (key === "Escape" || key === "c" || key === "C") {
      this.clear();
    } else if (key === "Backspace") {
      this.backspace();
    }
  }

  // ── Input Actions ─────────────────────────────────────────────────────

  inputNumber(num) {
    if (this.shouldResetInput) {
      this.currentInput = num;
      this.shouldResetInput = false;
    } else if (this.currentInput === "0" && num !== "0") {
      this.currentInput = num;
    } else if (this.currentInput === "0" && num === "0") {
      // do nothing
    } else {
      if (this.currentInput.replace(/[^0-9]/g, "").length >= 12) return;
      this.currentInput += num;
    }

    this.updateDisplay();
  }

  inputDecimal() {
    if (this.shouldResetInput) {
      this.currentInput = "0.";
      this.shouldResetInput = false;
    } else if (!this.currentInput.includes(".")) {
      this.currentInput += ".";
    }

    this.updateDisplay();
  }

  backspace() {
    if (this.shouldResetInput) return;

    if (this.currentInput.length > 1) {
      this.currentInput = this.currentInput.slice(0, -1);
    } else {
      this.currentInput = "0";
    }

    this.updateDisplay();
  }

  // ── Operations ────────────────────────────────────────────────────────

  setOperator(op) {
    if (this.operator && !this.shouldResetInput) {
      this.compute(false);
    }

    this.previousValue = this.currentInput;
    this.operator = op;
    this.shouldResetInput = true;

    const displayOp = this.formatOperator(op);
    this.expression = `${this.formatNumber(this.previousValue)} ${displayOp}`;

    this.updateOperatorHighlight(op);
    this.updateDisplay();
  }

  async compute(showResult = true) {
    if (!this.operator || this.previousValue === null) {
      if (showResult) this.flashResult();
      return;
    }

    const expr = `(${this.previousValue}) ${this.operator} (${this.currentInput})`;
    const displayOp = this.formatOperator(this.operator);

    this.expression = `${this.formatNumber(this.previousValue)} ${displayOp} ${this.formatNumber(this.currentInput)}`;

    try {
      const response = await window.calculator.evaluate(expr);

      if (response.success) {
        this.currentInput = response.result;
        this.lastResult = response.result;
        this.resultEl.classList.remove("error");
      } else {
        this.currentInput = "0";
        this.resultEl.classList.add("error");
        this.resultEl.textContent = response.error;
      }
    } catch {
      this.resultEl.classList.add("error");
      this.resultEl.textContent = "Error";
      this.currentInput = "0";
    }

    this.operator = null;
    this.previousValue = null;
    this.shouldResetInput = true;

    this.clearOperatorHighlight();

    if (showResult) {
      this.flashResult();
    }

    this.updateDisplay();
  }

  clear() {
    this.currentInput = "0";
    this.expression = "";
    this.operator = null;
    this.previousValue = null;
    this.shouldResetInput = false;
    this.lastResult = null;

    this.resultEl.classList.remove("error", "shrink");
    this.clearOperatorHighlight();
    this.updateDisplay();
  }

  toggleSign() {
    if (this.currentInput === "0") return;

    if (this.currentInput.startsWith("-")) {
      this.currentInput = this.currentInput.slice(1);
    } else {
      this.currentInput = "-" + this.currentInput;
    }

    this.updateDisplay();
  }

  applyPercent() {
    const value = parseFloat(this.currentInput);
    this.currentInput = (value / 100).toString();
    this.updateDisplay();
  }

  // ── Display ───────────────────────────────────────────────────────────

  updateDisplay() {
    this.expressionEl.textContent = this.expression;

    if (!this.resultEl.classList.contains("error")) {
      const formatted = this.formatNumber(this.currentInput);
      this.resultEl.textContent = formatted;

      // Shrink text for long results
      if (formatted.length > 9) {
        this.resultEl.classList.add("shrink");
      } else {
        this.resultEl.classList.remove("shrink");
      }
    }
  }

  flashResult() {
    this.resultEl.classList.remove("flash");
    // Force reflow
    void this.resultEl.offsetWidth;
    this.resultEl.classList.add("flash");
  }

  updateOperatorHighlight(op) {
    this.clearOperatorHighlight();
    document.querySelectorAll('.btn.operator').forEach((btn) => {
      if (btn.dataset.value === op) {
        btn.classList.add("active");
      }
    });
  }

  clearOperatorHighlight() {
    document.querySelectorAll(".btn.operator").forEach((btn) => {
      btn.classList.remove("active");
    });
  }

  // ── Formatting Helpers ────────────────────────────────────────────────

  formatNumber(numStr) {
    if (!numStr) return "0";

    // Don't format if the user is still typing a decimal
    if (numStr.endsWith(".")) return numStr;

    const num = parseFloat(numStr);
    if (isNaN(num)) return numStr;

    // Format with locale-aware thousands separators
    if (Number.isInteger(num) && Math.abs(num) < 1e15) {
      return num.toLocaleString("en-US");
    }

    return numStr;
  }

  formatOperator(op) {
    const map = { "+": "+", "-": "−", "*": "×", "/": "÷" };
    return map[op] || op;
  }
}

// ── Initialize ──────────────────────────────────────────────────────────

document.addEventListener("DOMContentLoaded", () => {
  new CalculatorUI();
});
