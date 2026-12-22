export const editors: unknown[] = [];
export const getAllEditor = () => editors;

export class Plugin {
  private bus = new EventTarget();
  eventBus = {
    on: this.bus.addEventListener.bind(this.bus),
    off: this.bus.removeEventListener.bind(this.bus),
    emit: (name: string, detail: unknown) =>
      this.bus.dispatchEvent(new CustomEvent(name, { detail })),
  };
}
