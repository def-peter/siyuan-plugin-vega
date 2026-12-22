import type { Mode } from "vega-embed";
import { chartMode, renderChart } from "./chart";

const blockSelector = '[data-type="NodeCodeBlock"].code-block';
const hostClass = "siyuan-plugin-vega";

interface Preview {
  host: HTMLElement;
  code: HTMLElement;
  button: HTMLButtonElement;
  events: AbortController;
  source: string;
  mode: Mode;
  dark: boolean;
  finalize?: () => void;
}

function isControl(event: MouseEvent) {
  const target = event.composedPath()[0];
  return target instanceof Element && target.closest(
    "input, select, textarea, button, label, a, .protyle-icon, .protyle-action__language, .protyle-attr",
  );
}

function clearChartCaret(block: HTMLElement) {
  const selection = block.ownerDocument.getSelection();
  if (!selection?.isCollapsed || !selection.anchorNode) return;
  const { anchorNode, anchorOffset } = selection;
  // Chromium can place the caret in the block or immediately beside it in its parent.
  if (block.contains(anchorNode) || (anchorNode === block.parentNode &&
      (anchorNode.childNodes[anchorOffset] === block || anchorNode.childNodes[anchorOffset - 1] === block))) {
    selection.removeAllRanges();
  }
}

export class ChartEditor {
  private readonly previews = new Map<HTMLElement, Preview>();
  private selectedBlock?: HTMLElement;
  private readonly observer = new MutationObserver((records) => {
    const changed = new Set<HTMLElement>();
    for (const record of records) {
      if (record.attributeName === "data-readonly" && record.target === this.root) {
        for (const preview of this.previews.values()) this.syncAction(preview);
        continue;
      }
      const target = record.target instanceof Element ? record.target : record.target.parentElement;
      const block = target?.closest<HTMLElement>(blockSelector);
      if (block) changed.add(block);
      for (const node of record.addedNodes) {
        if (!(node instanceof HTMLElement)) continue;
        if (node.matches(blockSelector)) changed.add(node);
        node.querySelectorAll<HTMLElement>(blockSelector).forEach((item) => changed.add(item));
      }
    }
    this.prune();
    for (const block of changed) {
      if (this.root.contains(block)) this.update(block);
    }
  });

  constructor(readonly root: HTMLElement) {
    this.observer.observe(root, {
      childList: true,
      characterData: true,
      subtree: true,
      attributeFilter: ["data-type", "contenteditable", "data-readonly"],
    });
    root.addEventListener("focusin", this.focus);
    root.addEventListener("focusout", this.blur);
    root.ownerDocument.addEventListener("selectionchange", this.selectionChanged);
    this.refresh();
  }

  refresh() {
    this.prune();
    this.root.querySelectorAll<HTMLElement>(blockSelector).forEach((block) => this.update(block));
  }

  private prune() {
    if (this.selectedBlock && !this.root.contains(this.selectedBlock)) this.selectedBlock = undefined;
    for (const block of this.previews.keys()) {
      if (!this.root.contains(block) || !block.matches(blockSelector)) this.remove(block);
    }
  }

  private readonly focus = (event: FocusEvent) => {
    if (!(event.target instanceof HTMLElement) || !event.target.closest(".hljs")) return;
    const block = event.target.closest<HTMLElement>(blockSelector);
    if (block) this.remove(block);
  };

  private readonly blur = (event: FocusEvent) => {
    if (event.target === this.root) this.selectionChanged();
    if (!(event.target instanceof HTMLElement) || !event.target.closest(".hljs")) return;
    const block = event.target.closest<HTMLElement>(blockSelector);
    if (block && this.root.contains(block)) this.update(block);
  };

  // In a shared contenteditable, moving between paragraphs does not fire blur.
  private readonly selectionChanged = () => {
    const doc = this.root.ownerDocument;
    const anchor = doc.activeElement === this.root ? doc.getSelection()?.anchorNode : null;
    const element = anchor instanceof Element ? anchor : anchor?.parentElement;
    const block = element?.closest(".hljs")?.closest<HTMLElement>(blockSelector);
    const next = block && this.root.contains(block) ? block : undefined;
    const previous = this.selectedBlock;
    if (previous === next) return;
    this.selectedBlock = next;
    if (previous && this.root.contains(previous)) this.update(previous);
    if (next) this.update(next);
  };

  private writable(code: HTMLElement) {
    return code.getAttribute("contenteditable") === "true" &&
      !code.closest('[data-readonly="true"]');
  }

  private syncAction({ host, button, code }: Preview) {
    if (!host.dataset.ready || !this.writable(code)) {
      button.remove();
      host.removeAttribute("tabindex");
      host.removeAttribute("aria-label");
      return;
    }
    host.tabIndex = 0;
    host.setAttribute("aria-label", code.ownerDocument.documentElement.lang.startsWith("zh")
      ? "按回车编辑图表源码" : "Press Enter to edit chart source");
    const toolbar = code.closest(blockSelector)?.querySelector(":scope > .protyle-action");
    if (toolbar && button.parentElement !== toolbar) {
      toolbar.insertBefore(button, toolbar.querySelector(".protyle-action__copy"));
    }
  }

  private update(block: HTMLElement) {
    const owner = block.closest(".protyle-wysiwyg");
    if (owner && owner !== this.root) return;
    const previous = this.previews.get(block);
    // Undo or block duplication may restore an empty copy of a shadow host.
    for (const host of block.querySelectorAll(`:scope > .${hostClass}`)) {
      if (!host.shadowRoot) host.remove();
    }
    for (const button of block.querySelectorAll(":scope > .protyle-action > .siyuan-plugin-vega-edit")) {
      if (button !== previous?.button) button.remove();
    }
    const language = block.querySelector(":scope > .protyle-action .protyle-action__language");
    const mode = chartMode(language?.textContent ?? "");
    const code = block.querySelector<HTMLElement>(":scope > .hljs > [contenteditable]:last-child");
    const doc = block.ownerDocument;
    const wholeBlock = previous && block.matches(".protyle-wysiwyg--select, .protyle-wysiwyg--select-mode");
    const selected = !wholeBlock && doc.activeElement === this.root &&
      code?.contains(doc.getSelection()?.anchorNode ?? null);
    if (selected) this.selectedBlock = block;
    if (!mode || !code || selected || code.contains(doc.activeElement)) {
      this.remove(block);
      return;
    }
    const source = code.textContent.trim();
    const dark = doc.documentElement.dataset.themeMode === "dark";
    if (previous && previous.source === source && previous.mode === mode &&
        previous.dark === dark && previous.code === code && previous.host.parentElement === block) {
      this.syncAction(previous);
      return;
    }
    this.remove(block);

    // Keep the visualization out of the editable source and SiYuan's serialized block DOM.
    const host = doc.createElement("div");
    host.className = hostClass;
    host.contentEditable = "false";
    host.setAttribute("spin", "1");
    const mount = doc.createElement("div");
    host.attachShadow({ mode: "open" }).append(mount);
    const button = doc.createElement("button");
    const events = new AbortController();
    const preview: Preview = { host, button, code, source, mode, dark, events };
    this.previews.set(block, preview);
    code.parentElement!.after(host);
    this.bindInteractions(block, preview);
    void this.render(block, preview, mount);
  }

  private bindInteractions(block: HTMLElement, { host, button, code, events }: Preview) {
    const doc = block.ownerDocument;
    const chinese = doc.documentElement.lang.startsWith("zh");
    const edit = () => {
      if (!this.writable(code)) return;
      this.remove(block);
      code.focus();
      doc.getSelection()?.collapse(code, 0);
    };
    button.type = "button";
    button.className = "siyuan-plugin-vega-edit protyle-icon protyle-icon--first ariaLabel";
    button.dataset.position = "4north";
    button.innerHTML = '<svg aria-hidden="true"><use href="#iconEdit"></use></svg>';
    button.contentEditable = "false";
    button.setAttribute("spin", "1");
    button.setAttribute("aria-label", chinese ? "编辑源码" : "Edit source");
    button.addEventListener("mousedown", (event) => {
      event.preventDefault();
      event.stopPropagation();
    });
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      edit();
    });
    // The editor can already have a caret before mousedown or restore it on mouseup.
    // Handle the surrounding blank area as well as the SVG without touching text selections.
    const handleSurface = (event: MouseEvent) => {
      if (!host.dataset.ready || event.button !== 0) return;
      if (isControl(event)) {
        // Keep form interactions inside the shadow root without cancelling focus.
        if (event.target === host) event.stopPropagation();
        return;
      }
      if (event.type === "mousedown") event.preventDefault();
      event.stopPropagation();
      clearChartCaret(block);
    };
    block.addEventListener("mousedown", handleSurface, { signal: events.signal });
    block.addEventListener("click", handleSurface, { signal: events.signal });
    host.addEventListener("keydown", (event) => {
      if (event.composedPath()[0] === host && event.key === "Enter") {
        event.preventDefault();
        edit();
      }
    });
    for (const event of ["dblclick", "keydown"]) {
      host.addEventListener(event, (e) => e.stopPropagation());
    }
  }

  private async render(block: HTMLElement, preview: Preview, mount: HTMLElement) {
    const { host, mode, source, dark } = preview;
    try {
      const result = await renderChart(mount, mode, source, dark);
      if (this.previews.get(block) !== preview) {
        result.finalize();
        return;
      }
      preview.finalize = result.finalize;
      host.dataset.ready = "true";
      this.syncAction(preview);
    } catch (error) {
      if (this.previews.get(block) !== preview) return;
      host.dataset.error = "true";
      const chinese = block.ownerDocument.documentElement.lang.startsWith("zh");
      const message = error instanceof Error ? error.message : String(error);
      mount.textContent = chinese ? `图表渲染失败 · ${message}` : `Chart error · ${message}`;
    }
  }

  private remove(block: HTMLElement) {
    const preview = this.previews.get(block);
    if (!preview) return;
    this.previews.delete(block);
    preview.events.abort();
    preview.button.remove();
    preview.host.remove();
    preview.finalize?.();
  }

  destroy() {
    this.observer.disconnect();
    this.root.removeEventListener("focusin", this.focus);
    this.root.removeEventListener("focusout", this.blur);
    this.root.ownerDocument.removeEventListener("selectionchange", this.selectionChanged);
    for (const block of this.previews.keys()) this.remove(block);
  }
}
