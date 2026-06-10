"use client";

import { jsx, jsxs, Fragment } from "react/jsx-runtime";
import { useMemo, type ReactNode } from "react";

/**
 * Evaluate a Velite compiled MDX function-body string into a React component.
 *
 * Velite compiles MDX with `outputFormat: "function-body"` from @mdx-js/mdx.
 * The output is a string that destructures `{Fragment, jsx, jsxs}` from its
 * first argument and returns `{ default: (props) => ReactElement }`.
 */
function evaluateMdx(body: string): (props?: Record<string, unknown>) => ReactNode {
  const fn = new Function(body);
  const module = fn({ Fragment, jsx, jsxs });
  return module.default;
}

/**
 * Hook that compiles and returns a renderable MDX component from a Velite body string.
 */
export function useMDXComponent(body: string): (props?: Record<string, unknown>) => ReactNode {
  return useMemo(() => evaluateMdx(body), [body]);
}
