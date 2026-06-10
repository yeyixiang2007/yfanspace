import { Plugin, TFile, TFolder, Notice, MarkdownView } from "obsidian";
import { SyncSettingTab, type SyncSettings, DEFAULT_SETTINGS } from "./settings";
import { pushFile, pushFolder, checkConnection } from "./sync";

export default class YFanspaceSyncPlugin extends Plugin {
  settings: SyncSettings = DEFAULT_SETTINGS;
  private statusBarItem: HTMLElement | null = null;

  async onload() {
    await this.loadSettings();

    // Status bar
    this.statusBarItem = this.addStatusBarItem();
    this.updateStatusBar("disconnected");

    // Ribbon icon: push current file
    this.addRibbonIcon("send", "推送到 YFanspace", async () => {
      await this.pushCurrentFile();
    });

    // Command: push current file
    this.addCommand({
      id: "push-current-file",
      name: "推送当前文件到网站",
      callback: () => this.pushCurrentFile(),
    });

    // Command: push current file as project
    this.addCommand({
      id: "push-current-file-as-project",
      name: "推送当前文件为作品集项目",
      callback: () => this.pushCurrentFile("projects"),
    });

    // Command: push all files in current folder
    this.addCommand({
      id: "push-folder",
      name: "推送当前文件夹的所有文件",
      callback: () => this.pushCurrentFolder(),
    });

    // Command: check connection
    this.addCommand({
      id: "check-connection",
      name: "检查同步服务器连接",
      callback: () => this.testConnection(),
    });

    // Settings tab
    this.addSettingTab(new SyncSettingTab(this.app, this));

    // Check connection on load
    this.testConnection();
  }

  onunload() {
    this.statusBarItem = null;
  }

  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }

  async saveSettings() {
    await this.saveData(this.settings);
  }

  get imageFolder(): string {
    return this.settings.imageFolder || "posts";
  }

  private updateStatusBar(status: "connected" | "disconnected") {
    if (!this.statusBarItem) return;
    this.statusBarItem.empty();

    const el = this.statusBarItem.createSpan({
      cls: "yfanspace-sync-status",
    });
    const dot = el.createSpan({
      cls: `dot ${status}`,
    });
    el.createSpan({
      text: status === "connected" ? "Sync" : "Sync (断开)",
    });
  }

  private async testConnection() {
    if (!this.settings.apiKey) {
      this.updateStatusBar("disconnected");
      return;
    }

    const ok = await checkConnection(this.settings);
    this.updateStatusBar(ok ? "connected" : "disconnected");
  }

  /**
   * Get the currently active file and its content.
   */
  private getActiveFile(): { file: TFile; content: string } | null {
    const activeView = this.app.workspace.getActiveViewOfType(MarkdownView);
    if (!activeView) {
      new Notice("请先打开一个 Markdown 文件");
      return null;
    }

    const file = activeView.file;
    if (!file) return null;

    const content = activeView.editor.getValue();
    return { file, content };
  }

  /**
   * Push the currently active file to the website.
   */
  private async pushCurrentFile(forceCollection?: "posts" | "projects") {
    if (!this.settings.apiKey) {
      new Notice("请先在设置中配置 API Key");
      return;
    }

    const active = this.getActiveFile();
    if (!active) return;

    try {
      const settings = { ...this.settings };
      if (forceCollection) {
        settings.defaultCollection = forceCollection;
      }
      await pushFile(active.file, active.content, settings);
      this.updateStatusBar("connected");
    } catch {
      this.updateStatusBar("disconnected");
    }
  }

  /**
   * Push all files in the folder containing the active file.
   */
  private async pushCurrentFolder() {
    if (!this.settings.apiKey) {
      new Notice("请先在设置中配置 API Key");
      return;
    }

    const activeView = this.app.workspace.getActiveViewOfType(MarkdownView);
    if (!activeView?.file) {
      new Notice("请先打开一个 Markdown 文件");
      return;
    }

    const parent = activeView.file.parent;
    if (!parent) {
      new Notice("无法获取当前文件所在的文件夹");
      return;
    }

    try {
      await pushFolder(parent, this.settings);
      this.updateStatusBar("connected");
    } catch {
      this.updateStatusBar("disconnected");
    }
  }
}
