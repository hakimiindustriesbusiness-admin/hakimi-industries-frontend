export function splitLegalLine(line: string): { title: string | null; body: string } {
  const trimmed = line.trim();
  const colonIndex = trimmed.indexOf(":");
  if (colonIndex <= 0 || colonIndex > 120) {
    return { title: null, body: trimmed };
  }
  const after = trimmed.slice(colonIndex + 1).trim();
  if (!after) {
    return { title: null, body: trimmed };
  }
  return {
    title: trimmed.slice(0, colonIndex).trim(),
    body: after,
  };
}