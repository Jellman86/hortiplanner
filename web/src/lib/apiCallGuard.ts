import ts from "typescript";

export type ApiCallKind = "read" | "write";

export interface ApiCallViolation {
  file: string;
  line: number;
  kind: ApiCallKind;
  method: string;
  url: string;
  reason: string;
}

const WRITE_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const READ_METHODS = new Set(["GET", "HEAD"]);

/** Known helper functions that inspect a fetch/openapi-fetch response and handle/throw failures. */
const RESPONSE_CHECK_HELPERS = new Set([
  "expectLoaded",
  "readCredentialChallenge",
]);

/** Extracts every <script> block from a Svelte file (including <script module>), or the whole TS/JS file. */
export function extractScripts(
  filePath: string,
  raw: string,
): Array<{ code: string; lineOffset: number }> {
  if (!filePath.endsWith(".svelte")) {
    return [{ code: raw, lineOffset: 0 }];
  }
  const blocks: Array<{ code: string; lineOffset: number }> = [];
  const regex = /<script\b[^>]*>([\s\S]*?)<\/script[^>]*>/gi;
  for (const match of raw.matchAll(regex)) {
    if (match.index === undefined) continue;
    const openEnd = match[0].indexOf(">") + 1;
    const before = raw.slice(0, match.index + openEnd);
    blocks.push({
      code: match[1],
      lineOffset: before.split("\n").length - 1,
    });
  }
  return blocks;
}

function stringValue(node: ts.Expression | undefined): string | null {
  if (!node) return null;
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
    return node.text;
  }
  return null;
}

function classifyCall(
  call: ts.CallExpression,
): { kind: ApiCallKind; method: string; isFetch: boolean; url: string } | null {
  const expr = call.expression;
  const firstArg = call.arguments[0];
  const url =
    stringValue(firstArg) ??
    (firstArg && ts.isTemplateExpression(firstArg)
      ? firstArg.head.text + "${...}"
      : "");

  // 1. api.GET / api.POST / api["POST"] / api[`POST`]
  if (
    ts.isPropertyAccessExpression(expr) &&
    ts.isIdentifier(expr.expression) &&
    expr.expression.text === "api"
  ) {
    const m = expr.name.text;
    if (WRITE_METHODS.has(m)) {
      return { kind: "write", method: `api.${m}`, isFetch: false, url };
    }
    if (READ_METHODS.has(m)) {
      return { kind: "read", method: `api.${m}`, isFetch: false, url };
    }
    return null;
  }

  if (
    ts.isElementAccessExpression(expr) &&
    ts.isIdentifier(expr.expression) &&
    expr.expression.text === "api"
  ) {
    const literal = stringValue(expr.argumentExpression);
    if (literal && WRITE_METHODS.has(literal)) {
      return { kind: "write", method: `api[${literal}]`, isFetch: false, url };
    }
    if (literal && READ_METHODS.has(literal)) {
      return { kind: "read", method: `api[${literal}]`, isFetch: false, url };
    }
    // Dynamic api[method](...) could be a write or read; flag as write so it is never hidden.
    return { kind: "write", method: "api[dynamic]", isFetch: false, url };
  }

  // 2. fetch(...) / window.fetch(...) / globalThis.fetch(...) / self.fetch(...)
  const isBareFetch = ts.isIdentifier(expr) && expr.text === "fetch";
  const isQualifiedFetch =
    ts.isPropertyAccessExpression(expr) &&
    ts.isIdentifier(expr.expression) &&
    (expr.expression.text === "window" ||
      expr.expression.text === "globalThis" ||
      expr.expression.text === "self") &&
    expr.name.text === "fetch";

  if (isBareFetch || isQualifiedFetch) {
    const init = call.arguments[1];
    let httpMethod = "GET";
    let methodIsDynamic = false;
    if (init && ts.isObjectLiteralExpression(init)) {
      for (const prop of init.properties) {
        if (
          ts.isPropertyAssignment(prop) &&
          ((ts.isIdentifier(prop.name) && prop.name.text === "method") ||
            (ts.isStringLiteral(prop.name) && prop.name.text === "method"))
        ) {
          const lit = stringValue(prop.initializer);
          if (lit) {
            httpMethod = lit.toUpperCase();
          } else {
            methodIsDynamic = true;
          }
        }
      }
    } else if (init) {
      // Passing an init variable/object expression could hide a write method.
      methodIsDynamic = true;
    }

    const prefix = isQualifiedFetch ? `${expr.expression.text}.fetch` : "fetch";
    if (methodIsDynamic || WRITE_METHODS.has(httpMethod)) {
      return {
        kind: "write",
        method: `${prefix}(${methodIsDynamic ? "dynamic" : httpMethod})`,
        isFetch: true,
        url,
      };
    }
    return {
      kind: "read",
      method: `${prefix}(${httpMethod})`,
      isFetch: true,
      url,
    };
  }

  return null;
}

function enclosingScope(node: ts.Node): ts.Node {
  let cur: ts.Node = node;
  while (cur.parent) {
    if (ts.isSourceFile(cur.parent) || ts.isFunctionLike(cur.parent)) {
      return cur.parent;
    }
    cur = cur.parent;
  }
  return cur;
}

/**
 * Checks whether a Response identifier `name` actually has `.ok` or `.status` inspected,
 * or is passed to a known response-checking helper (`readCredentialChallenge`, etc.).
 * A bare `if (response)` is explicitly NOT accepted because Response objects are always truthy.
 */
function hasResponseStatusCheck(
  scope: ts.Node,
  name: string,
  declNode: ts.Node,
): boolean {
  let found = false;
  function visit(node: ts.Node) {
    if (found || node === declNode) return;
    if (
      ts.isPropertyAccessExpression(node) &&
      ts.isIdentifier(node.expression)
    ) {
      if (
        node.expression.text === name &&
        (node.name.text === "ok" || node.name.text === "status")
      ) {
        found = true;
        return;
      }
    }
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
      if (
        RESPONSE_CHECK_HELPERS.has(node.expression.text) &&
        node.arguments.some((arg) => ts.isIdentifier(arg) && arg.text === name)
      ) {
        found = true;
        return;
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(scope);
  return found;
}

/**
 * Checks whether an openapi-fetch result identifier `name` (`const res = await api.GET(...)`)
 * has `res.response.ok` / `res.response.status` inspected, or is passed to `expectLoaded(res, ...)`,
 * or has `res.response` passed to a known checker helper.
 * Bare `if (res)` or `if (res.response)` or reading only `res.data` is rejected.
 */
function hasApiResultCheck(
  scope: ts.Node,
  name: string,
  declNode: ts.Node,
): boolean {
  let found = false;
  function visit(node: ts.Node) {
    if (found || node === declNode) return;
    // res.response.ok / res.response?.ok / res.response.status / res?.response.ok
    if (
      ts.isPropertyAccessExpression(node) &&
      (node.name.text === "ok" || node.name.text === "status") &&
      ts.isPropertyAccessExpression(node.expression) &&
      node.expression.name.text === "response" &&
      ts.isIdentifier(node.expression.expression) &&
      node.expression.expression.text === name
    ) {
      found = true;
      return;
    }
    // expectLoaded(res, ...) or readCredentialChallenge(res.response, ...)
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
      if (RESPONSE_CHECK_HELPERS.has(node.expression.text)) {
        const matched = node.arguments.some(
          (arg) =>
            (ts.isIdentifier(arg) && arg.text === name) ||
            (ts.isPropertyAccessExpression(arg) &&
              arg.name.text === "response" &&
              ts.isIdentifier(arg.expression) &&
              arg.expression.text === name),
        );
        if (matched) {
          found = true;
          return;
        }
      }
    }
    // Destructuring `const { response } = res` or `response = res.response` followed by `response.ok`
    if (
      ts.isVariableDeclaration(node) &&
      ts.isObjectBindingPattern(node.name) &&
      node.initializer &&
      ts.isIdentifier(node.initializer) &&
      node.initializer.text === name
    ) {
      for (const el of node.name.elements) {
        const prop = el.propertyName
          ? el.propertyName.getText()
          : el.name.getText();
        if (prop === "response" && ts.isIdentifier(el.name)) {
          if (hasResponseStatusCheck(enclosingScope(node), el.name.text, el)) {
            found = true;
            return;
          }
        }
      }
    }
    if (
      ts.isBinaryExpression(node) &&
      node.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
      ts.isIdentifier(node.left) &&
      ts.isPropertyAccessExpression(node.right) &&
      node.right.name.text === "response" &&
      ts.isIdentifier(node.right.expression) &&
      node.right.expression.text === name
    ) {
      if (
        hasResponseStatusCheck(enclosingScope(node), node.left.text, node.left)
      ) {
        found = true;
        return;
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(scope);
  return found;
}

/**
 * Checks whether a destructured `error` binding from `api.METHOD(...)` is actually inspected
 * (e.g. `if (error)` or `error !== undefined` or passed to a helper).
 */
function hasErrorInspection(
  scope: ts.Node,
  name: string,
  declNode: ts.Node,
): boolean {
  let found = false;
  function visit(node: ts.Node) {
    if (found || node === declNode) return;
    if (ts.isIdentifier(node) && node.text === name) {
      if (
        (ts.isPropertyAccessExpression(node.parent) &&
          node.parent.name === node) ||
        (ts.isPropertyAssignment(node.parent) && node.parent.name === node)
      ) {
        return;
      }
      found = true;
      return;
    }
    ts.forEachChild(node, visit);
  }
  visit(scope);
  return found;
}

/**
 * Unwraps optional `.catch(() => null)` only when wrapped in a checked variable/Promise.all binding,
 * so `const res = await api.GET(...).catch(() => null); if (res?.response.ok)` is recognized cleanly.
 */
function unwrapSafeCatch(node: ts.Node): ts.Node {
  let expr = node;
  while (expr.parent && ts.isParenthesizedExpression(expr.parent)) {
    expr = expr.parent;
  }
  if (
    expr.parent &&
    ts.isPropertyAccessExpression(expr.parent) &&
    expr.parent.expression === expr &&
    expr.parent.name.text === "catch" &&
    expr.parent.parent &&
    ts.isCallExpression(expr.parent.parent) &&
    expr.parent.parent.expression === expr.parent
  ) {
    return expr.parent.parent;
  }
  return expr;
}

/**
 * `withTimeout(ms, (signal) => api.GET(...))` gives back exactly what the call gives back, so the wrapper's own
 * result is what has to be checked. Only a function that is nothing but the call is looked through.
 */
function unwrapTimeout(node: ts.Node): ts.Node {
  let expr = node;
  while (expr.parent && ts.isParenthesizedExpression(expr.parent)) {
    expr = expr.parent;
  }
  const run = expr.parent;
  if (
    run &&
    ts.isArrowFunction(run) &&
    run.body === expr &&
    run.parent &&
    ts.isCallExpression(run.parent) &&
    ts.isIdentifier(run.parent.expression) &&
    run.parent.expression.text === "withTimeout" &&
    run.parent.arguments[1] === run
  ) {
    return unwrapSafeCatch(run.parent);
  }
  return node;
}

/**
 * Whitelist-only check: returns null if the call matches one of the explicitly verified checked shapes,
 * or an explanation string if it does not.
 */
function checkCallUsage(
  call: ts.CallExpression,
  isFetch: boolean,
  sf: ts.SourceFile,
): string | null {
  // Reject computed api["POST"] / api[dynamic] or window.fetch / globalThis.fetch unless handled identically,
  // wait: let's inspect how the result is consumed first, and ALSO reject dynamic api[...] / dynamic fetch method.
  if (ts.isElementAccessExpression(call.expression)) {
    return "uses computed api[...] access instead of a direct api.METHOD(...) call";
  }

  let expr: ts.Node = unwrapTimeout(unwrapSafeCatch(call));
  while (expr.parent && ts.isParenthesizedExpression(expr.parent)) {
    expr = expr.parent;
  }

  // Case 1: Inside an array passed to `Promise.all([...])` that is awaited and destructured into checked variables
  // e.g. `const [a, b] = await Promise.all([api.GET(...), api.GET(...)])`
  // Also allow conditional `cond ? api.GET(...) : null` inside Promise.all element!
  let elemNode: ts.Node = expr;
  if (
    elemNode.parent &&
    ts.isConditionalExpression(elemNode.parent) &&
    (elemNode.parent.whenTrue === elemNode ||
      elemNode.parent.whenFalse === elemNode)
  ) {
    elemNode = elemNode.parent;
    while (elemNode.parent && ts.isParenthesizedExpression(elemNode.parent)) {
      elemNode = elemNode.parent;
    }
  }
  if (
    elemNode.parent &&
    ts.isArrayLiteralExpression(elemNode.parent) &&
    elemNode.parent.parent &&
    ts.isCallExpression(elemNode.parent.parent) &&
    ts.isPropertyAccessExpression(elemNode.parent.parent.expression) &&
    ts.isIdentifier(elemNode.parent.parent.expression.expression) &&
    elemNode.parent.parent.expression.expression.text === "Promise" &&
    elemNode.parent.parent.expression.name.text === "all"
  ) {
    const arrayIndex = elemNode.parent.elements.indexOf(
      elemNode as ts.Expression,
    );
    let allExpr: ts.Node = elemNode.parent.parent;
    while (
      allExpr.parent &&
      (ts.isAwaitExpression(allExpr.parent) ||
        ts.isParenthesizedExpression(allExpr.parent))
    ) {
      allExpr = allExpr.parent;
    }
    if (
      allExpr.parent &&
      ts.isVariableDeclaration(allExpr.parent) &&
      ts.isArrayBindingPattern(allExpr.parent.name)
    ) {
      const binding = allExpr.parent.name.elements[arrayIndex];
      if (binding && ts.isBindingElement(binding)) {
        const scope = enclosingScope(allExpr.parent);
        if (ts.isIdentifier(binding.name)) {
          const ok = isFetch
            ? hasResponseStatusCheck(scope, binding.name.text, binding)
            : hasApiResultCheck(scope, binding.name.text, binding);
          if (ok) return null;
          return `Promise.all result '${binding.name.text}' never inspects response.ok or response.status`;
        }
        if (ts.isObjectBindingPattern(binding.name) && !isFetch) {
          const resEl = binding.name.elements.find(
            (el) =>
              (el.propertyName
                ? el.propertyName.getText(sf)
                : el.name.getText(sf)) === "response",
          );
          if (
            resEl &&
            ts.isIdentifier(resEl.name) &&
            hasResponseStatusCheck(scope, resEl.name.text, resEl)
          ) {
            return null;
          }
          return "Promise.all destructured item does not inspect response.ok or response.status";
        }
      }
    }
    return "Promise.all call does not destructure and inspect this response's ok/status";
  }

  // Unwrap await / parens for direct call shapes, plus conditional branches (`cond ? await a : await b`).
  if (expr.parent && ts.isAwaitExpression(expr.parent)) {
    expr = expr.parent;
    while (expr.parent && ts.isParenthesizedExpression(expr.parent)) {
      expr = expr.parent;
    }
    while (
      expr.parent &&
      ts.isConditionalExpression(expr.parent) &&
      (expr.parent.whenTrue === expr || expr.parent.whenFalse === expr)
    ) {
      expr = expr.parent;
      while (expr.parent && ts.isParenthesizedExpression(expr.parent)) {
        expr = expr.parent;
      }
    }
  } else {
    // Non-awaited calls (e.g. `.then(...)`, `return api.POST(...)`, `void api.POST(...)`) are rejected by whitelist!
    return "is not awaited into a checked response binding";
  }

  const parent = expr.parent;

  // Case 2: Direct argument to `expectLoaded(await api.GET(...), ...)`
  if (
    parent &&
    ts.isCallExpression(parent) &&
    ts.isIdentifier(parent.expression) &&
    parent.expression.text === "expectLoaded" &&
    parent.arguments[0] === expr
  ) {
    return null;
  }

  // Case 3: Direct inline `.ok` / `.status` / `.response.ok` / `.response.status`
  if (isFetch) {
    if (
      parent &&
      ts.isPropertyAccessExpression(parent) &&
      parent.expression === expr &&
      (parent.name.text === "ok" || parent.name.text === "status")
    ) {
      return null;
    }
  } else {
    if (
      parent &&
      ts.isPropertyAccessExpression(parent) &&
      parent.expression === expr &&
      parent.name.text === "response" &&
      parent.parent &&
      ts.isPropertyAccessExpression(parent.parent) &&
      (parent.parent.name.text === "ok" || parent.parent.name.text === "status")
    ) {
      return null;
    }
  }

  // Case 4: `const res = await ...` or `const { response, ... } = await ...`
  if (
    parent &&
    ts.isVariableDeclaration(parent) &&
    parent.initializer === expr
  ) {
    const scope = enclosingScope(parent);

    if (ts.isIdentifier(parent.name)) {
      const ok = isFetch
        ? hasResponseStatusCheck(scope, parent.name.text, parent.name)
        : hasApiResultCheck(scope, parent.name.text, parent.name);
      if (ok) return null;
      return `assigns result to '${parent.name.text}' without checking .ok or .status`;
    }

    if (ts.isObjectBindingPattern(parent.name) && !isFetch) {
      for (const el of parent.name.elements) {
        const prop = el.propertyName
          ? el.propertyName.getText(sf)
          : el.name.getText(sf);
        if (prop === "response" && ts.isIdentifier(el.name)) {
          if (hasResponseStatusCheck(scope, el.name.text, el)) {
            return null;
          }
          return `destructures '${el.name.text}' without checking .ok or .status`;
        }
      }
      // If `response` wasn't destructured, accept `error` ONLY if explicitly inspected AND not a fetch.
      const errEl = parent.name.elements.find(
        (el) =>
          (el.propertyName
            ? el.propertyName.getText(sf)
            : el.name.getText(sf)) === "error",
      );
      if (
        errEl &&
        ts.isIdentifier(errEl.name) &&
        hasErrorInspection(scope, errEl.name.text, errEl)
      ) {
        return null;
      }
      return "destructures result without checking response.ok/status or error";
    }
  }

  // Case 5: Assignment expression `res = await ...` or `({ response } = await ...)`
  if (
    parent &&
    ts.isBinaryExpression(parent) &&
    parent.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
    parent.right === expr
  ) {
    const scope = enclosingScope(parent);
    if (ts.isIdentifier(parent.left)) {
      const ok = isFetch
        ? hasResponseStatusCheck(scope, parent.left.text, parent.left)
        : hasApiResultCheck(scope, parent.left.text, parent.left);
      if (ok) return null;
      return `assigns result to '${parent.left.text}' without checking .ok or .status`;
    }
    if (ts.isObjectLiteralExpression(parent.left) && !isFetch) {
      for (const prop of parent.left.properties) {
        if (
          ts.isShorthandPropertyAssignment(prop) &&
          prop.name.text === "response"
        ) {
          if (hasResponseStatusCheck(scope, prop.name.text, prop.name)) {
            return null;
          }
          return "destructures 'response' without checking .ok or .status";
        }
        if (
          ts.isPropertyAssignment(prop) &&
          ts.isIdentifier(prop.name) &&
          prop.name.text === "response" &&
          ts.isIdentifier(prop.initializer)
        ) {
          if (
            hasResponseStatusCheck(
              scope,
              prop.initializer.text,
              prop.initializer,
            )
          ) {
            return null;
          }
          return `destructures '${prop.initializer.text}' without checking .ok or .status`;
        }
      }
      return "destructures assignment without checking response.ok or response.status";
    }
  }

  return "does not match a known checked-response shape";
}

export function scanCodeForApiCalls(
  relPath: string,
  raw: string,
  targetKind: ApiCallKind,
  allowlist: ReadonlyMap<string, string>,
): ApiCallViolation[] {
  const violations: ApiCallViolation[] = [];

  for (const { code, lineOffset } of extractScripts(relPath, raw)) {
    if (!code.trim()) continue;
    const sf = ts.createSourceFile(
      relPath,
      code,
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TS,
    );

    function visit(node: ts.Node) {
      if (ts.isCallExpression(node)) {
        const info = classifyCall(node);
        if (info && info.kind === targetKind) {
          const allowKey = `${relPath}:${info.url}`;
          if (!allowlist.has(allowKey)) {
            const problem = checkCallUsage(node, info.isFetch, sf);
            if (problem) {
              const line =
                sf.getLineAndCharacterOfPosition(node.getStart(sf)).line +
                1 +
                lineOffset;
              violations.push({
                file: relPath,
                line,
                kind: info.kind,
                method: info.method,
                url: info.url,
                reason: problem,
              });
            }
          }
        }
      }
      ts.forEachChild(node, visit);
    }

    visit(sf);
  }

  return violations;
}
