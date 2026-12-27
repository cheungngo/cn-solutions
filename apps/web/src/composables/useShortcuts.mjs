export function shouldIgnoreShortcutEvent(event, shortcutsEnabled = true) {
  if (!shortcutsEnabled) return true;
  if (
    event.isComposing ||
    event.keyCode === 229 ||
    event.repeat ||
    event.ctrlKey ||
    event.altKey ||
    event.metaKey ||
    event.defaultPrevented
  ) {
    return true;
  }
  const target = event.target;
  if (
    target &&
    typeof target.closest === 'function' &&
    target.closest("input, textarea, select, [contenteditable], [role='textbox'], [role='combobox']")
  ) {
    return true;
  }
  return false;
}

export function dispatchScopedShortcut(event, scopeStack, shortcutsEnabled = true) {
  if (shouldIgnoreShortcutEvent(event, shortcutsEnabled)) return false;
  const key = String(event.key || '').toUpperCase();
  if (!key) return false;
  // Priority order (Section 26.2): 1. Confirm dialog -> 2. Active modal -> 3. Current page -> 4. Current module -> 5. Global
  for (const scopeMap of scopeStack) {
    if (scopeMap && Object.prototype.hasOwnProperty.call(scopeMap, key)) {
      event.preventDefault();
      scopeMap[key]();
      return true;
    }
  }
  return false;
}
