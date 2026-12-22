import { chartMode, renderChart } from "./chart";

const blockSelector = '[data-type="NodeCodeBlock"].code-block';
const hostClass = "siyuan-plugin-vega";

interface Preview {
  host: HTMLElement;
  source: string;
  mode: string;
  dark: boolean;
  finalize?: () => void;
}

export class ChartEditor {
  private readonly previews = new Map<HTMLElement, Preview>();
  private readonly observer = new MutationObserver((records) => {
    const changed = new Set<HTMLElement>();
    for (const record of records) {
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
      attributeFilter: ["data-type", "contenteditable"],
    });
    root.addEventListener("focusin", this.focus);
    root.addEventListener("focusout", this.blur);
    this.refresh();
  }

  refresh() {
    this.prune();
    this.root.querySelectorAll<HTMLElement>(blockSelector).forEach((block) => this.update(block));
  }

  private prune() {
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
    if (!(event.target instanceof HTMLElement) || !event.target.closest(".hljs")) return;
    const block = event.target.closest<HTMLElement>(blockSelector);
    if (block && this.root.contains(block)) this.update(block);
  };

  private update(block: HTMLElement) {
    const owner = block.closest(".protyle-wysiwyg");
    if (owner && owner !== this.root) return;
    const previous = this.previews.get(block);
    // Undo or block duplication may restore an empty copy of a shadow host.
    for (const host of block.querySelectorAll(`:scope > .${hostClass}`)) {
      if (!host.shadowRoot) host.remove();
    }
    const language = block.querySelector(":scope > .protyle-action .protyle-action__language");
    const mode = chartMode(language?.textContent ?? "");
    const code = block.querySelector<HTMLElement>(":scope > .hljs > [contenteditable]:last-child");
    const doc = block.ownerDocument;
    if (!mode || !code || code.contains(doc.activeElement)) {
      this.remove(block);
      return;
    }
    const source = code.textContent.trim();
    const dark = doc.documentElement.dataset.themeMode === "dark";
    if (previous && previous.source === source && previous.mode === mode &&
        previous.dark === dark && previous.host.parentElement === block) return;
    this.remove(block);

    // Keep the visualization out of the editable source and SiYuan's serialized block DOM.
    const host = doc.createElement("div");
    host.className = hostClass;
    host.contentEditable = "false";
    host.setAttribute("spin", "1");
    const mount = doc.createElement("div");
    host.attachShadow({ mode: "open" }).append(mount);
    const preview: Preview = { host, source, mode, dark };
    this.previews.set(block, preview);
    code.parentElement!.after(host);

    const chinese = doc.documentElement.lang.startsWith("zh");
    const editable = () => code.getAttribute("contenteditable") === "true";
    const edit = () => {
      if (!editable()) return;
      this.remove(block);
      code.focus();
      doc.getSelection()?.collapse(code, 0);
    };
    host.addEventListener("dblclick", edit);
    host.addEventListener("keydown", (event) => {
      if (event.composedPath()[0] === host && event.key === "Enter") {
        event.preventDefault();
        edit();
      }
    });
    for (const event of ["mousedown", "click", "dblclick", "keydown"]) {
      host.addEventListener(event, (e) => e.stopPropagation());
    }

    void renderChart(mount, mode, source, dark).then((result) => {
      if (this.previews.get(block) !== preview) {
        result.finalize();
        return;
      }
      preview.finalize = result.finalize;
      host.dataset.ready = "true";
      if (editable()) {
        host.tabIndex = 0;
        host.setAttribute("aria-label", chinese ? "双击或按回车编辑图表源码" : "Double-click or press Enter to edit chart source");
      }
    }).catch((error: unknown) => {
      if (this.previews.get(block) !== preview) return;
      host.dataset.error = "true";
      const message = error instanceof Error ? error.message : String(error);
      mount.textContent = chinese ? `图表渲染失败 · ${message}` : `Chart error · ${message}`;
    });
  }

  private remove(block: HTMLElement) {
    const preview = this.previews.get(block);
    if (!preview) return;
    this.previews.delete(block);
    preview.host.remove();
    preview.finalize?.();
  }

  destroy() {
    this.observer.disconnect();
    this.root.removeEventListener("focusin", this.focus);
    this.root.removeEventListener("focusout", this.blur);
    for (const block of this.previews.keys()) this.remove(block);
  }
}
