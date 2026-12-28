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
  if (name.length > 150 || (!editing && assetCode.length > 50) || serial.length > 150 || notes.length > 1000) {
    throw new Error("Asset name and serial number must be at most 150 characters, code 50, and notes 1000.");
  }
  if (purchaseDate !== null) {
    const date = new Date(purchaseDate);
    if (typeof purchaseDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(purchaseDate) ||
      !Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== purchaseDate) {
      throw new Error("Purchase date must be a valid calendar date.");
    }
  }
  return { name, category, ...(!editing ? { assetCode } : {}), serialNumber: serial || null, purchaseDate, notes };
}
