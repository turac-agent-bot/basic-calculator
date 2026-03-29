/**
 * Calculator Engine
 *
 * A safe expression evaluator that handles basic arithmetic operations.
 * Does NOT use eval() — parses and computes manually for security.
 */

class Calculator {
  constructor() {
    this.memory = 0;
  }

  /**
   * Tokenize a math expression string into numbers and operators.
   * Supports: +, -, *, /, %, parentheses, decimals, negative numbers.
   */
  tokenize(expression) {
    const tokens = [];
    let i = 0;
    const expr = expression.replace(/\s+/g, "");

    while (i < expr.length) {
      const char = expr[i];

      // Handle numbers (including decimals)
      if (this.isDigit(char) || char === ".") {
        let num = "";
        while (i < expr.length && (this.isDigit(expr[i]) || expr[i] === ".")) {
          num += expr[i];
          i++;
        }
        tokens.push({ type: "number", value: parseFloat(num) });
        continue;
      }

      // Handle negative sign at start or after operator/open-paren
      if (
        char === "-" &&
        (tokens.length === 0 ||
          tokens[tokens.length - 1].type === "operator" ||
          tokens[tokens.length - 1].value === "(")
      ) {
        let num = "-";
        i++;
        while (i < expr.length && (this.isDigit(expr[i]) || expr[i] === ".")) {
          num += expr[i];
          i++;
        }
        tokens.push({ type: "number", value: parseFloat(num) });
        continue;
      }

      // Handle operators
      if ("+-*/%".includes(char)) {
        tokens.push({ type: "operator", value: char });
        i++;
        continue;
      }

      // Handle parentheses
      if (char === "(") {
        tokens.push({ type: "paren", value: "(" });
        i++;
        continue;
      }
      if (char === ")") {
        tokens.push({ type: "paren", value: ")" });
        i++;
        continue;
      }

      throw new Error(`Unexpected character: ${char}`);
    }

    return tokens;
  }

  isDigit(char) {
    return char >= "0" && char <= "9";
  }

  /**
   * Parse tokens into an AST using recursive descent.
   * Handles operator precedence: () > * / % > + -
   */
  parse(tokens) {
    let pos = 0;

    function parseExpression() {
      let left = parseTerm();

      while (
        pos < tokens.length &&
        tokens[pos].type === "operator" &&
        (tokens[pos].value === "+" || tokens[pos].value === "-")
      ) {
        const op = tokens[pos].value;
        pos++;
        const right = parseTerm();
        left = { type: "binary", op, left, right };
      }

      return left;
    }

    function parseTerm() {
      let left = parseFactor();

      while (
        pos < tokens.length &&
        tokens[pos].type === "operator" &&
        (tokens[pos].value === "*" ||
          tokens[pos].value === "/" ||
          tokens[pos].value === "%")
      ) {
        const op = tokens[pos].value;
        pos++;
        const right = parseFactor();
        left = { type: "binary", op, left, right };
      }

      return left;
    }

    function parseFactor() {
      if (pos >= tokens.length) {
        throw new Error("Unexpected end of expression");
      }

      const token = tokens[pos];

      if (token.type === "number") {
        pos++;
        return { type: "number", value: token.value };
      }

      if (token.value === "(") {
        pos++; // skip (
        const expr = parseExpression();
        if (pos >= tokens.length || tokens[pos].value !== ")") {
          throw new Error("Missing closing parenthesis");
        }
        pos++; // skip )
        return expr;
      }

      throw new Error(`Unexpected token: ${token.value}`);
    }

    const result = parseExpression();

    if (pos < tokens.length) {
      throw new Error(`Unexpected token: ${tokens[pos].value}`);
    }

    return result;
  }

  /**
   * Evaluate an AST node recursively.
   */
  compute(node) {
    if (node.type === "number") {
      return node.value;
    }

    if (node.type === "binary") {
      const left = this.compute(node.left);
      const right = this.compute(node.right);

      switch (node.op) {
        case "+":
          return left + right;
        case "-":
          return left - right;
        case "*":
          return left * right;
        case "/":
          if (right === 0) throw new Error("Division by zero");
          return left / right;
        case "%":
          if (right === 0) throw new Error("Division by zero");
          return left % right;
        default:
          throw new Error(`Unknown operator: ${node.op}`);
      }
    }

    throw new Error(`Unknown node type: ${node.type}`);
  }

  /**
   * Format a result for display.
   */
  formatResult(value) {
    if (!isFinite(value)) {
      throw new Error("Result is not a finite number");
    }

    // Avoid floating-point display issues (e.g., 0.1 + 0.2)
    const rounded = parseFloat(value.toPrecision(12));

    if (Number.isInteger(rounded) && Math.abs(rounded) < 1e15) {
      return rounded.toString();
    }

    return rounded.toString();
  }
}

const calculator = new Calculator();

/**
 * Public API: evaluate a math expression string and return formatted result.
 */
function evaluate(expression) {
  if (!expression || typeof expression !== "string") {
    throw new Error("Invalid expression");
  }

  const sanitized = expression.trim();
  if (sanitized.length === 0) {
    throw new Error("Empty expression");
  }

  const tokens = calculator.tokenize(sanitized);
  const ast = calculator.parse(tokens);
  const result = calculator.compute(ast);

  return calculator.formatResult(result);
}

module.exports = { evaluate, Calculator };
