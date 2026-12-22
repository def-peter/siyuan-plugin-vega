import { getAllEditor, Plugin, type IProtyle } from "siyuan";
import { ChartEditor } from "./editor";
import { tooltipId } from "./chart";
import { chartCommands } from "./slash";
import "./index.css";

const events = [
  "loaded-protyle-static",
  "loaded-protyle-dynamic",
  "switch-protyle",
  "switch-protyle-mode",
] as const;

type EditorEvent = CustomEvent<{ protyle: IProtyle }>;

export default class VegaPlugin extends Plugin {
  private readonly editors = new Map<IProtyle, ChartEditor>();
  private readonly theme = new MutationObserver(() => {
    for (const editor of this.editors.values()) editor.refresh();
  });

  onload() {
    this.protyleSlash = chartCommands(document.documentElement.lang);
    for (const name of events) this.eventBus.on(name, this.open);
    this.eventBus.on("destroy-protyle", this.close);
    this.theme.observe(document.documentElement, { attributeFilter: ["data-theme-mode"] });
  }

  onLayoutReady() {
    for (const editor of getAllEditor()) this.attach(editor.protyle);
  }

  private readonly open = (event: EditorEvent) => this.attach(event.detail.protyle);
  private readonly close = (event: EditorEvent) => this.detach(event.detail.protyle);

  private attach(protyle: IProtyle) {
    const root = protyle.wysiwyg?.element;
    const previous = this.editors.get(protyle);
    if (previous && previous.root === root) {
      previous.refresh();
      return;
    }
    this.detach(protyle);
    if (root) this.editors.set(protyle, new ChartEditor(root));
  }

  private detach(protyle: IProtyle) {
    this.editors.get(protyle)?.destroy();
    this.editors.delete(protyle);
  }

  onunload() {
    this.protyleSlash = [];
    for (const name of events) this.eventBus.off(name, this.open);
    this.eventBus.off("destroy-protyle", this.close);
    this.theme.disconnect();
    for (const editor of this.editors.values()) editor.destroy();
    this.editors.clear();
    document.getElementById(tooltipId)?.remove();
  }
}
