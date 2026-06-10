export interface SyncSettings {
  serverUrl: string;
  apiKey: string;
  defaultCollection: "posts" | "projects";
  autoUploadImages: boolean;
  imageFolder: "posts" | "projects";
}

interface PushPayload {
  collection: "posts" | "projects";
  slug: string;
  frontmatter: Record<string, unknown>;
  body: string;
  images?: { name: string; data: string }[];
  imageMapping?: Record<string, string>;
}

interface PushResponse {
  success: boolean;
  slug: string;
  imagesUploaded: number;
  collection: string;
  error?: string;
}

interface StatusResponse {
  ok: boolean;
  version: string;
  name: string;
}

interface ListResponse {
  posts: { slug: string; title: string; date: string }[];
  projects: { slug: string; title: string; date: string }[];
  generatedAt: string | null;
}

export class ApiClient {
  private serverUrl: string;
  private apiKey: string;

  constructor(settings: SyncSettings) {
    this.serverUrl = settings.serverUrl.replace(/\/$/, "");
    this.apiKey = settings.apiKey;
  }

  private async request<T>(
    path: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.serverUrl}${path}`;
    const headers: Record<string, string> = {
      "x-api-key": this.apiKey,
      ...((options.headers as Record<string, string>) ?? {}),
    };

    if (options.body && typeof options.body === "string") {
      headers["Content-Type"] = "application/json";
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: "Unknown error" }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    return response.json();
  }

  /** Check if the server is reachable and the API key is valid. */
  async checkStatus(): Promise<StatusResponse> {
    return this.request<StatusResponse>("/api/sync/status");
  }

  /** List all content from the server. */
  async listContent(): Promise<ListResponse> {
    return this.request<ListResponse>("/api/sync/list");
  }

  /** Push a post or project to the server. */
  async pushPost(payload: PushPayload): Promise<PushResponse> {
    return this.request<PushResponse>("/api/sync/post", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }
}
