// The server renders a stable account ID for the lifetime of each home document.
// Guest mode keeps the original keys so existing local albums open as before.
export function houseStorageKey(base: string) {
  const id = document.querySelector<HTMLElement>("[data-house-account]")?.dataset.houseAccount;
  return id ? base + "." + id : base;
}
