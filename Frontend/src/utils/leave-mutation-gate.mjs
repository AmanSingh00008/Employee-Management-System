// A synchronous gate blocks the second click before React can re-render the disabled controls.
export function createLeaveMutationGate() {
  let busy = false;
  return {
    get busy() { return busy; },
    begin() {
      if (busy) return null;
      busy = true;
      let released = false;
      return () => {
        if (released) return;
        released = true;
        busy = false;
      };
    },
  };
}
