(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.GarrisonExpr = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  const cache = new Map();
  const FUNCTIONS = {
    min: Math.min,
    max: Math.max,
    round: Math.round,
    floor: Math.floor,
    ceil: Math.ceil,
    abs: Math.abs
  };

  function tokenize(input) {
    const tokens = [];
    let i = 0;
    while (i < input.length) {
      const ch = input[i];
      if (/\s/.test(ch)) {
        i++;
        continue;
      }
      if (/[0-9]/.test(ch) || (ch === "." && /[0-9]/.test(input[i + 1] || ""))) {
        let j = i;
        while (j < input.length && /[0-9.]/.test(input[j])) j++;
        tokens.push({ type: "num", value: Number(input.slice(i, j)) });
        i = j;
        continue;
      }
      if (ch === '"' || ch === "'") {
        let j = i + 1;
        let text = "";
        while (j < input.length && input[j] !== ch) {
          text += input[j];
          j++;
        }
        tokens.push({ type: "str", value: text });
        i = j + 1;
        continue;
      }
      if (/[A-Za-z_$]/.test(ch)) {
        let j = i;
        while (j < input.length && /[A-Za-z0-9_$.]/.test(input[j])) j++;
        const raw = input.slice(i, j);
        if (raw === "true" || raw === "false") tokens.push({ type: "bool", value: raw === "true" });
        else tokens.push({ type: "ident", value: raw });
        i = j;
        continue;
      }
      const three = input.slice(i, i + 3);
      if (three === "===" || three === "!==") {
        tokens.push({ type: "op", value: three });
        i += 3;
        continue;
      }
      const two = input.slice(i, i + 2);
      if (["==", "!=", ">=", "<=", "&&", "||"].includes(two)) {
        tokens.push({ type: "op", value: two });
        i += 2;
        continue;
      }
      if ("+-*/%<>!?:(),".includes(ch)) {
        tokens.push({ type: "op", value: ch });
        i++;
        continue;
      }
      throw new Error(`表达式含非法字符：${ch}（${input}）`);
    }
    return tokens;
  }

  function lookup(path, ctx) {
    const parts = path.split(".");
    let value = ctx;
    for (const part of parts) {
      if (value === null || value === undefined) break;
      value = value[part];
    }
    if (value === undefined) {
      throw new Error(`公式引用了未定义的变量：${path}`);
    }
    return value;
  }

  function parseTokens(tokens, source) {
    let pos = 0;
    const peek = () => tokens[pos];
    const isOp = (value) => {
      const token = tokens[pos];
      return token && token.type === "op" && token.value === value;
    };
    const eatOp = (value) => {
      if (!isOp(value)) throw new Error(`表达式缺少 ${value}：${source}`);
      pos++;
    };

    function parseTernary() {
      const condition = parseOr();
      if (isOp("?")) {
        pos++;
        const whenTrue = parseTernary();
        eatOp(":");
        const whenFalse = parseTernary();
        return (ctx) => (condition(ctx) ? whenTrue(ctx) : whenFalse(ctx));
      }
      return condition;
    }

    function parseBinary(next, operators, apply) {
      return () => {
        let left = next();
        while (peek() && peek().type === "op" && operators.includes(peek().value)) {
          const op = peek().value;
          pos++;
          const right = next();
          const prev = left;
          left = (ctx) => apply(op, prev(ctx), right(ctx));
        }
        return left;
      };
    }

    const parseMultiplicative = parseBinary(parseUnary, ["*", "/", "%"], (op, a, b) => {
      if (op === "*") return a * b;
      if (op === "/") return a / b;
      return a % b;
    });
    const parseAdditive = parseBinary(parseMultiplicative, ["+", "-"], (op, a, b) => (op === "+" ? a + b : a - b));
    const parseRelational = parseBinary(parseAdditive, [">=", "<=", ">", "<"], (op, a, b) => {
      if (op === ">=") return a >= b;
      if (op === "<=") return a <= b;
      if (op === ">") return a > b;
      return a < b;
    });
    const parseEquality = parseBinary(parseRelational, ["===", "!==", "==", "!="], (op, a, b) => {
      if (op === "===" || op === "==") return a === b;
      return a !== b;
    });
    const parseAnd = parseBinary(parseEquality, ["&&"], (op, a, b) => a && b);
    const parseOr = parseBinary(parseAnd, ["||"], (op, a, b) => a || b);

    function parseUnary() {
      if (isOp("!")) {
        pos++;
        const value = parseUnary();
        return (ctx) => !value(ctx);
      }
      if (isOp("-")) {
        pos++;
        const value = parseUnary();
        return (ctx) => -value(ctx);
      }
      if (isOp("+")) {
        pos++;
        return parseUnary();
      }
      return parsePrimary();
    }

    function parsePrimary() {
      const token = peek();
      if (!token) throw new Error(`表达式不完整：${source}`);
      if (token.type === "num" || token.type === "str" || token.type === "bool") {
        pos++;
        const value = token.value;
        return () => value;
      }
      if (isOp("(")) {
        pos++;
        const inner = parseTernary();
        eatOp(")");
        return inner;
      }
      if (token.type === "ident") {
        pos++;
        const name = token.value;
        if (isOp("(")) {
          pos++;
          const args = [];
          if (!isOp(")")) {
            args.push(parseTernary());
            while (isOp(",")) {
              pos++;
              args.push(parseTernary());
            }
          }
          eatOp(")");
          const fn = FUNCTIONS[name];
          if (!fn) throw new Error(`未知函数 ${name}：${source}`);
          return (ctx) => fn(...args.map((arg) => arg(ctx)));
        }
        return (ctx) => lookup(name, ctx);
      }
      throw new Error(`表达式无法解析：${source}`);
    }

    const compiled = parseTernary();
    if (pos < tokens.length) throw new Error(`表达式有多余内容：${source}`);
    return compiled;
  }

  function compile(expression) {
    if (typeof expression === "number") return () => expression;
    if (typeof expression === "boolean") return () => expression;
    if (typeof expression !== "string") throw new Error(`不支持的公式类型：${typeof expression}`);
    if (cache.has(expression)) return cache.get(expression);
    const compiled = parseTokens(tokenize(expression), expression);
    cache.set(expression, compiled);
    return compiled;
  }

  function evaluate(expression, context) {
    return compile(expression)(context || {});
  }

  function formatValue(value) {
    if (typeof value === "number") {
      if (!Number.isFinite(value)) return String(value);
      return Number.isInteger(value) ? String(value) : String(Math.round(value * 100) / 100);
    }
    return String(value);
  }

  function interpolate(template, context) {
    if (typeof template !== "string") return String(template);
    return template.replace(/\{([^{}]+)\}/g, (match, expr) => {
      try {
        return formatValue(evaluate(expr, context));
      } catch (error) {
        throw new Error(`模板 ${template} 中的 {${expr}} 求值失败：${error.message}`);
      }
    });
  }

  return { compile, evaluate, interpolate };
});
