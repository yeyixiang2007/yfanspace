import { type App, PluginSettingTab, Setting } from "obsidian";
import type YFanspaceSyncPlugin from "./main";

export interface SyncSettings {
  serverUrl: string;
  apiKey: string;
  defaultCollection: "posts" | "projects";
  autoUploadImages: boolean;
  imageFolder: "posts" | "projects";
}

export const DEFAULT_SETTINGS: SyncSettings = {
  serverUrl: "http://localhost:3000",
  apiKey: "",
  defaultCollection: "posts",
  autoUploadImages: true,
  imageFolder: "posts",
};

export class SyncSettingTab extends PluginSettingTab {
  plugin: YFanspaceSyncPlugin;

  constructor(app: App, plugin: YFanspaceSyncPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    containerEl.createEl("h2", { text: "YFanspace Sync 设置" });

    // Server URL
    new Setting(containerEl)
      .setName("服务器地址")
      .desc("Next.js 网站的地址，例如 http://localhost:3000")
      .addText((text) =>
        text
          .setPlaceholder("http://localhost:3000")
          .setValue(this.plugin.settings.serverUrl)
          .onChange(async (value) => {
            this.plugin.settings.serverUrl = value;
            await this.plugin.saveSettings();
          })
      );

    // API Key
    new Setting(containerEl)
      .setName("API Key")
      .desc("同步 API 密钥，需与服务器端 SYNC_API_KEY 环境变量一致")
      .addText((text) => {
        text
          .setPlaceholder("输入 API Key")
          .setValue(this.plugin.settings.apiKey)
          .onChange(async (value) => {
            this.plugin.settings.apiKey = value;
            await this.plugin.saveSettings();
          });
        text.inputEl.type = "password";
        text.inputEl.style.width = "300px";
      });

    // Default collection
    new Setting(containerEl)
      .setName("默认集合")
      .desc("推送时的默认目标集合（可通过 frontmatter 的 collection 字段覆盖）")
      .addDropdown((dropdown) =>
        dropdown
          .addOption("posts", "博客文章")
          .addOption("projects", "作品集项目")
          .setValue(this.plugin.settings.defaultCollection)
          .onChange(async (value: "posts" | "projects") => {
            this.plugin.settings.defaultCollection = value;
            await this.plugin.saveSettings();
          })
      );

    // Auto upload images
    new Setting(containerEl)
      .setName("自动上传图片")
      .desc("推送文章时自动上传引用的本地图片")
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.autoUploadImages)
          .onChange(async (value) => {
            this.plugin.settings.autoUploadImages = value;
            await this.plugin.saveSettings();
          })
      );

    // Image folder
    new Setting(containerEl)
      .setName("图片子目录")
      .desc("上传图片的目标子目录")
      .addDropdown((dropdown) =>
        dropdown
          .addOption("posts", "文章 (posts)")
          .addOption("projects", "项目 (projects)")
          .addOption("misc", "其他 (misc)")
          .setValue(this.plugin.imageFolder)
          .onChange(async (value: string) => {
            this.plugin.settings.imageFolder = value as "posts" | "projects" | "misc";
            await this.plugin.saveSettings();
          })
      );

    // Connection test
    new Setting(containerEl)
      .setName("测试连接")
      .desc("验证服务器地址和 API Key 是否正确")
      .addButton((button) =>
        button.setButtonText("测试").onClick(async () => {
          button.setButtonText("测试中...");
          button.setDisabled(true);
          try {
            const { checkConnection } = await import("./sync");
            const ok = await checkConnection(this.plugin.settings);
            button.setText(ok ? "连接成功" : "连接失败");
            setTimeout(() => {
              button.setText("测试");
              button.setDisabled(false);
            }, 3000);
          } catch {
            button.setText("连接失败");
            setTimeout(() => {
              button.setText("测试");
              button.setDisabled(false);
            }, 3000);
          }
        })
      );
  }
}
