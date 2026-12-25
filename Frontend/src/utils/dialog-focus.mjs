const selector = 'button, [href], input, select, textarea, [tabindex]';

export function activateDialog(panel, onClose, doc = panel.ownerDocument) {
  const previous = doc.activeElement;
  const focusable = () => [...panel.querySelectorAll(selector)].filter(node =>
    !node.disabled && node.tabIndex >= 0 && node.getClientRects().length > 0);
  const moveFocus = () => (focusable()[0] ?? panel).focus();
  moveFocus();

  function handleKey(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
      return;
    }
    if (event.key !== 'Tab') return;
    const elements = focusable();
    const index = elements.indexOf(doc.activeElement);
    if (!elements.length || index < 0 || (event.shiftKey && index === 0) ||
      (!event.shiftKey && index === elements.length - 1)) {
      event.preventDefault();
      const target = event.shiftKey ? elements.at(-1) : elements[0];
      (target ?? panel).focus();
    }
  }
  doc.addEventListener('keydown', handleKey);
  return () => {
    doc.removeEventListener('keydown', handleKey);
    if (previous?.isConnected) previous.focus();
  };
}
