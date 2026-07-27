/**
 * Copy text to the clipboard, resiliently.
 *
 * The async Clipboard API (`navigator.clipboard`) is unavailable on non-HTTPS
 * origins and older browsers, where a bare `navigator.clipboard.writeText(...)`
 * throws and leaves copy buttons silently broken. This falls back to a hidden
 * `<textarea>` + `execCommand("copy")`, and as a last resort shows a prompt so
 * the user can copy manually.
 *
 * @returns `true` if the text was (best-effort) copied without needing the manual prompt.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    return true;
  } catch {
    // Last resort: surface the text so the user can copy it manually.
    window.prompt("Copy this link", text);
    return false;
  }
}
