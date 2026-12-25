import { useEffect, useRef } from "react";
import { activateDialog } from "./dialog-focus.mjs";

export function useDialogFocus(onClose) {
  const panel = useRef(null);
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; }, [onClose]);
  useEffect(() => {
    if (!panel.current) return;
    return activateDialog(panel.current, () => close.current());
  }, []);
  return panel;
}
