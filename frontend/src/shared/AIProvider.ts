export interface IAIProvider {
  id: string;
  name: string;
  isMock: boolean;
  ask(prompt: string, context?: any): Promise<string>;
}

export class EducationalMockAI implements IAIProvider {
  id = 'mock-edu-ai';
  name = 'Educational AI Assistant';
  isMock = true;

  async ask(prompt: string, context?: any): Promise<string> {
    await new Promise(r => setTimeout(r, 800)); // Simulate thinking

    const p = prompt.toLowerCase();
    
    if (p.includes('differential privacy') || p.includes('epsilon')) {
      return `Differential Privacy protects datasets by injecting mathematically calibrated noise (often via Laplace mechanisms) into the results of statistical queries. Epsilon (ε) represents your Privacy Budget—the maximum acceptable privacy loss.`;
    }
    
    if (p.includes('mlac') || p.includes('permission')) {
      return `Multi-Level Access Control (MLAC) is our hierarchical permission engine. Super Admins inherit everything. The engine defaults to 'Deny' unless an explicit inherited or direct policy matches.`;
    }

    if (p.includes('audit')) {
      return `The Audit Center acts as an immutable ledger. High-risk events (like permission denials or encryption failures) are automatically flagged with a high Risk Score and tracked via Correlation IDs.`;
    }

    return `I am the Educational Mock AI. I'm operating without an API key to guarantee your demo never fails! Ask me about "Differential Privacy", "MLAC", or "Audit".`;
  }
}

class AIProviderManager {
  private activeProvider: IAIProvider;

  constructor() {
    // Default to the mock so no API keys are required.
    this.activeProvider = new EducationalMockAI();
  }

  setProvider(provider: IAIProvider) {
    this.activeProvider = provider;
  }

  getProvider(): IAIProvider {
    return this.activeProvider;
  }
}

export const AI = new AIProviderManager();
