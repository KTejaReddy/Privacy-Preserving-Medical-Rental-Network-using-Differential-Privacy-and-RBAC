import { EventBus } from '../shared/EventBus';

export interface IEncryptionProvider {
  name: string;
  encrypt(plaintext: string): Promise<string>;
  decrypt(ciphertext: string): Promise<string>;
}

class MockAESProvider implements IEncryptionProvider {
  name = 'AES-256-GCM (Mock)';
  
  async encrypt(plaintext: string): Promise<string> {
    // Simulate latency and return a fake ciphertext
    await new Promise(r => setTimeout(r, 50));
    return `ENC[${btoa(plaintext)}]`;
  }
  
  async decrypt(ciphertext: string): Promise<string> {
    await new Promise(r => setTimeout(r, 50));
    if (ciphertext.startsWith('ENC[')) {
      return atob(ciphertext.substring(4, ciphertext.length - 1));
    }
    return ciphertext;
  }
}

class EncryptionServiceManager {
  private provider: IEncryptionProvider;

  constructor() {
    this.provider = new MockAESProvider();
  }

  async encryptField(data: string, context: string): Promise<string> {
    try {
      return await this.provider.encrypt(data);
    } catch (e) {
      EventBus.publish('SECURITY_ENCRYPTION_FAILURE', { context });
      throw e;
    }
  }

  getProviderName(): string {
    return this.provider.name;
  }
}

export const EncryptionService = new EncryptionServiceManager();
