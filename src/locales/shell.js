// Bind only the static HTML. React roots and controller-owned values are
// rendered separately. Keep the original text so switching back is lossless.
export function bindShell(root) {
  const bindings = [];
  for (const element of root.querySelectorAll("[data-sv], [data-sv-label]")) {
    if (element.dataset.svLabel) {
      const label = element.getAttribute("aria-label");
      const hasTitle = element.title === label;
      bindings.push(({ t }) => {
        const value = t(label, element.dataset.svLabel);
        element.setAttribute("aria-label", value);
        if (hasTitle) element.title = value;
      });
    }
    if (element.dataset.sv) {
      const node = element.firstChild;
      const english = node.textContent;
      const swedish = english.replace(english.trim(), element.dataset.sv);
      bindings.push(({ t }) => { node.textContent = t(english, swedish); });
    }
  }
  return locale => bindings.forEach(update => update(locale));
}
