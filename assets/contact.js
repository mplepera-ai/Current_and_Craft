/* Client-side inquiry composer. No customer input is stored or transmitted by this feature. */
(() => {
  "use strict";
  const form = document.getElementById("inquiry-form");
  if (!form) return;
  const product = document.getElementById("inquiry-product");
  const name = document.getElementById("inquiry-name");
  const email = document.getElementById("inquiry-email");
  const message = document.getElementById("inquiry-message");
  const preview = document.getElementById("inquiry-preview");
  const copy = document.getElementById("copy-inquiry");
  const status = document.getElementById("inquiry-status");
  const address = "support@currentandcraft.net";

  // Match only known option values; never insert URL data as HTML.
  const selected = new URLSearchParams(window.location.search).get("product");
  if (selected && [...product.options].some(option => option.value === selected)) {
    product.value = selected;
  }

  function subject() { return "Current & Craft — " + product.value + " inquiry"; }
  function body() {
    const lines = ["Hello Current & Craft,", "", "Product or topic: " + product.value,
      "", "Question or request:", message.value.trim() || "[Write your question here]", ""];
    if (name.value.trim()) lines.push("Name: " + name.value.trim());
    if (email.value.trim()) lines.push("Reply email: " + email.value.trim());
    return lines.join("\n").trim();
  }
  function prepared() { return "To: " + address + "\nSubject: " + subject() + "\n\n" + body(); }
  function updatePreview() { preview.value = prepared(); status.textContent = ""; }
  form.addEventListener("input", updatePreview);
  form.addEventListener("change", updatePreview);
  form.hidden = false;
  updatePreview();

  form.addEventListener("submit", event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const href = "mailto:" + address + "?subject=" + encodeURIComponent(subject()) +
      "&body=" + encodeURIComponent(body());
    status.textContent = "Your browser was asked to open an email app. This page has not sent your message. If nothing opens, use Copy complete message.";
    document.dispatchEvent(new Event("cc-inquiry-draft-open"));
    // Trigger only in direct response to the user action. Never treat opening an app as delivery.
    window.location.href = href;
  });

  copy.addEventListener("click", async () => {
    if (!form.reportValidity()) return;
    const value = prepared();
    let copied = false;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      try { await navigator.clipboard.writeText(value); copied = true; } catch (_) { /* try fallback */ }
    }
    if (!copied) {
      preview.focus(); preview.select();
      try { copied = document.execCommand("copy"); } catch (_) { /* manual copy remains */ }
    }
    status.textContent = copied ?
      "Message copied. Paste it into your email app, address it to support@currentandcraft.net, and send it yourself." :
      "Automatic copying was not available. The prepared message is selected; copy it manually, then send it from your email app.";
    if (copied) document.dispatchEvent(new Event("cc-inquiry-draft-copy"));
  });
})();
