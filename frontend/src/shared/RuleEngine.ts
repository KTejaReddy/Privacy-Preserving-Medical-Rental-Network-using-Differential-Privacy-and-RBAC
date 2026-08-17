export interface BusinessRule {
  id: string;
  name: string;
  description: string;
  category: 'validation' | 'security' | 'workflow' | 'privacy';
  evaluate: (context: any) => boolean;
  errorMessage: string;
}

class RuleEngineManager {
  private rules: Map<string, BusinessRule> = new Map();

  registerRule(rule: BusinessRule) {
    this.rules.set(rule.id, rule);
  }

  evaluateRule(id: string, context: any): { passed: boolean; error?: string } {
    const rule = this.rules.get(id);
    if (!rule) throw new Error(`Rule ${id} not found`);

    const passed = rule.evaluate(context);
    return {
      passed,
      error: passed ? undefined : rule.errorMessage
    };
  }

  evaluateAll(category: string, context: any): { passed: boolean; failures: string[] } {
    const failures: string[] = [];
    for (const rule of this.rules.values()) {
      if (rule.category === category) {
        if (!rule.evaluate(context)) {
          failures.push(rule.errorMessage);
        }
      }
    }
    return {
      passed: failures.length === 0,
      failures
    };
  }
}

export const RuleEngine = new RuleEngineManager();
