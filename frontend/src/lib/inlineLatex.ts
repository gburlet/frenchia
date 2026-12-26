// LLMs sometimes write symbols as inline LaTeX (« Finir $\rightarrow$ Nous finissons »). We don't
// render math, so a $…$ or \(…\) span made only of known commands, \text{…} and plain characters
// is turned into Unicode; anything else (prices like « $5 or $10 », unknown commands) is left as is.
const SYMBOLS: Record<string, string> = {
  rightarrow: "→",
  to: "→",
  longrightarrow: "⟶",
  leftarrow: "←",
  gets: "←",
  longleftarrow: "⟵",
  leftrightarrow: "↔",
  Rightarrow: "⇒",
  implies: "⇒",
  Longrightarrow: "⟹",
  Leftarrow: "⇐",
  Leftrightarrow: "⇔",
  iff: "⇔",
  mapsto: "↦",
  uparrow: "↑",
  downarrow: "↓",
  neq: "≠",
  ne: "≠",
  leq: "≤",
  le: "≤",
  geq: "≥",
  ge: "≥",
  approx: "≈",
  sim: "~",
  equiv: "≡",
  times: "×",
  div: "÷",
  pm: "±",
  cdot: "·",
  bullet: "•",
  ldots: "…",
  dots: "…",
  cdots: "⋯",
  checkmark: "✓",
  infty: "∞",
  circ: "°",
  degree: "°",
  quad: " ",
  qquad: " ",
};

const TEXT_COMMAND = /\\(?:text|textbf|textit|mathrm|mathbf|mathit|emph)\s*\{([^{}$]*)\}/g;
const SYMBOL_COMMAND = /\\([a-zA-Z]+) ?/g;
const SPAN = /\$([^$\n]{1,200})\$|\\\(([^\n]{1,200}?)\\\)/g;

function convert(body: string): string | null {
  if (!body.includes("\\")) return null; // « $5 and $10 »: not LaTeX
  let out = body.replace(TEXT_COMMAND, "$1");
  let unknown = false;
  out = out.replace(SYMBOL_COMMAND, (match, name: string) => {
    const symbol = SYMBOLS[name];
    if (symbol === undefined) unknown = true;
    return symbol === undefined ? match : `${symbol} `;
  });
  if (unknown || /[\\{}^_]/.test(out)) return null;
  return out.replace(/\s+/g, " ").trim();
}

/** Replace simple inline LaTeX spans with their Unicode equivalent. */
export function inlineLatexToUnicode(text: string): string {
  if (!text.includes("\\")) return text;
  return text.replace(SPAN, (match, dollar: string | undefined, paren: string | undefined) => {
    const converted = convert((dollar ?? paren ?? "").trim());
    return converted ?? match;
  });
}
