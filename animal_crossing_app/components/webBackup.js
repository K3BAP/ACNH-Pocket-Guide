// Browser replacements for the Android-only parts of backup export/import.
// Only called when Platform.OS === 'web'.

// Saves text as a file. On iPhone this opens the share sheet ("Save to Files", Mail, ...);
// elsewhere, or if sharing is unavailable, it downloads the file.
export async function saveTextFileWeb(fileName, text) {
  const file = new File([text], fileName, { type: 'text/plain' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: fileName });
      return 'shared';
    } catch (e) {
      if (e && e.name === 'AbortError') return 'canceled';
      // Sharing was refused (for example no recent tap); fall back to a download.
    }
  }
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  return 'downloaded';
}

export async function copyTextWeb(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (e) {
    // Older browsers: copy through a temporary text field.
    const field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.appendChild(field);
    field.select();
    const ok = document.execCommand('copy');
    field.remove();
    return ok;
  }
}

// Reads text from the clipboard; if the browser does not allow it, asks the user to paste it.
export async function readClipboardWeb() {
  try {
    const text = await navigator.clipboard.readText();
    if (text) return text;
  } catch (e) {
    // Permission denied or unsupported; fall through to the paste prompt.
  }
  return window.prompt('Paste your exported data here:') || '';
}
