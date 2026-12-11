import { Injectable, signal } from '@angular/core';
import { RuntimeConfig } from '../models/runtime-config.model';

const DEFAULT_CONFIG: RuntimeConfig = {
  apiUrl: 'http://localhost:8080',
  stripePublishableKey: '',
};

@Injectable({ providedIn: 'root' })
export class RuntimeConfigService {
  private readonly state = signal<RuntimeConfig>(DEFAULT_CONFIG);

  async load(): Promise<void> {
    try {
      const response = await fetch('/config.json', { cache: 'no-store' });
      if (!response.ok) {
        return;
      }
      const raw = (await response.json()) as Partial<RuntimeConfig>;
      const apiUrl = (raw.apiUrl ?? DEFAULT_CONFIG.apiUrl).replace(/\/+$/, '');
      this.state.set({
        apiUrl: apiUrl || DEFAULT_CONFIG.apiUrl,
        stripePublishableKey: raw.stripePublishableKey ?? '',
      });
    } catch {
      // Keeps local dev fallback (http://localhost:8080) when running unit tests or offline
    }
  }

  setForTesting(config: Partial<RuntimeConfig>): void {
    const apiUrl = (config.apiUrl ?? DEFAULT_CONFIG.apiUrl).replace(/\/+$/, '');
    this.state.set({
      apiUrl: apiUrl || DEFAULT_CONFIG.apiUrl,
      stripePublishableKey: config.stripePublishableKey ?? '',
    });
  }

  apiUrl(): string {
    return this.state().apiUrl;
  }

  stripePublishableKey(): string {
    return this.state().stripePublishableKey;
  }

  buildApiUrl(path: string): string {
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    return `${this.apiUrl()}${normalizedPath}`;
  }
}
