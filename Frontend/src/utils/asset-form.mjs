const categoryCodes = { Laptop: "laptop", Desktop: "desktop", Monitor: "monitor", Keyboard: "keyboard", Mouse: "mouse", Phone: "phone", Tablet: "tablet", Other: "other" };
export const assetCategories = Object.keys(categoryCodes);

export function assetFormPayload(form, editing) {
  const category = Object.hasOwn(categoryCodes, form.category) ? categoryCodes[form.category] : null;
  const name = String(form.name ?? "").trim();
  const assetCode = String(form.assetTag ?? "").trim();
  if (!name || !category || (!editing && !assetCode)) throw new Error("Name, valid category and asset code are required.");
  const serial = String(form.serialNumber ?? "").trim();
  const purchaseDate = form.purchaseDate || null;
  const notes = String(form.notes ?? "").trim();
  return { name, category, ...(!editing ? { assetCode } : {}), serialNumber: serial || null, purchaseDate, notes };
}
