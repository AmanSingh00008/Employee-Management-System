// Synchronous lock covers repeated form submissions before React renders disabled controls.
export function createDepartmentSaveGate() {
  let pending = false;
  return {
    get pending() { return pending; },
    async run(save) {
      if (pending) return;
      pending = true;
      try { return await save(); }
      finally { pending = false; }
    },
  };
}
