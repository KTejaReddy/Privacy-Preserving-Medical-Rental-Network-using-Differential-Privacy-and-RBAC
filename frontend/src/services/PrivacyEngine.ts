import { EventBus } from '../shared/EventBus';

// ============================================================================
// DIFFERENTIAL PRIVACY MECHANISMS
// ============================================================================

export interface IPrivacyMechanism {
  name: string;
  description: string;
  applyNoise(value: number, sensitivity: number, epsilon: number): number;
}

export class LaplaceMechanism implements IPrivacyMechanism {
  name = 'Laplace Mechanism';
  description = 'Adds symmetric noise drawn from a Laplace distribution. Ideal for continuous numerical queries (counts, sums, averages).';

  private laplaceSample(mu: number, b: number): number {
    const u = Math.random() - 0.5;
    return mu - b * Math.sign(u) * Math.log(1 - 2 * Math.abs(u));
  }

  applyNoise(value: number, sensitivity: number, epsilon: number): number {
    if (epsilon <= 0) throw new Error('Epsilon must be greater than 0');
    // Scale of noise (b) = sensitivity / epsilon
    const b = sensitivity / epsilon;
    const noise = this.laplaceSample(0, b);
    return value + noise;
  }
}

// ============================================================================
// PRIVACY BUDGET MANAGER
// ============================================================================

export interface BudgetStatus {
  totalBudget: number;
  consumed: number;
  remaining: number;
}

class PrivacyBudgetManagerImpl {
  private globalEpsilonLimit: number = 10.0;
  private consumedEpsilon: number = 0.0;
  
  // Tracks epsilon consumption per dataset/report for future expansion
  private datasetBudgets: Map<string, number> = new Map(); 

  getStatus(): BudgetStatus {
    return {
      totalBudget: this.globalEpsilonLimit,
      consumed: this.consumedEpsilon,
      remaining: this.globalEpsilonLimit - this.consumedEpsilon
    };
  }

  setGlobalLimit(limit: number) {
    this.globalEpsilonLimit = limit;
    EventBus.publish('DP_BUDGET_CONFIGURED', { newLimit: limit });
  }

  resetBudget() {
    this.consumedEpsilon = 0;
    this.datasetBudgets.clear();
    EventBus.publish('DP_BUDGET_RESET', { timestamp: new Date().toISOString() });
  }

  consumeBudget(epsilon: number, context: string): void {
    if (this.consumedEpsilon + epsilon > this.globalEpsilonLimit) {
      EventBus.publish('SECURITY_PERMISSION_DENIED', { 
        module: 'PrivacyEngine', 
        action: 'execute_query', 
        reason: `Privacy budget exhausted. Required: ${epsilon}, Remaining: ${this.globalEpsilonLimit - this.consumedEpsilon}` 
      });
      throw new Error(`Privacy Budget Exhausted. Cannot consume ${epsilon} ε.`);
    }

    this.consumedEpsilon += epsilon;
    
    const currentDatasetEpsilon = this.datasetBudgets.get(context) || 0;
    this.datasetBudgets.set(context, currentDatasetEpsilon + epsilon);

    EventBus.publish('DP_BUDGET_CONSUMED', { 
      consumed: epsilon, 
      context, 
      remaining: this.globalEpsilonLimit - this.consumedEpsilon 
    });

    if (this.globalEpsilonLimit - this.consumedEpsilon < 1.0) {
      EventBus.publish('DP_BUDGET_WARNING', { remaining: this.globalEpsilonLimit - this.consumedEpsilon });
    }
  }
}

export const PrivacyBudgetManager = new PrivacyBudgetManagerImpl();

// ============================================================================
// PRIVACY ENGINE (FACADE)
// ============================================================================

class PrivacyEngineImpl {
  private mechanisms: Map<string, IPrivacyMechanism> = new Map();
  private activeMechanism: IPrivacyMechanism;

  constructor() {
    const laplace = new LaplaceMechanism();
    this.mechanisms.set(laplace.name, laplace);
    this.activeMechanism = laplace;
  }

  getAvailableMechanisms(): IPrivacyMechanism[] {
    return Array.from(this.mechanisms.values());
  }

  setActiveMechanism(name: string) {
    const mech = this.mechanisms.get(name);
    if (!mech) throw new Error(`Mechanism ${name} not found`);
    this.activeMechanism = mech;
    EventBus.publish('DP_MECHANISM_CHANGED', { mechanism: name });
  }

  getActiveMechanism(): IPrivacyMechanism {
    return this.activeMechanism;
  }

  /**
   * The core DP pipeline: Budget Check -> Noise Generation
   */
  protectQuery(rawValue: number, sensitivity: number, epsilon: number, context: string): number {
    // 1. Budget Check (Will throw if exhausted)
    PrivacyBudgetManager.consumeBudget(epsilon, context);

    // 2. Generate Noise
    const protectedValue = this.activeMechanism.applyNoise(rawValue, sensitivity, epsilon);
    
    // Publish telemetry for the Audit/Security dashboards
    EventBus.publish('DP_QUERY_EXECUTED', { 
      context, 
      mechanism: this.activeMechanism.name, 
      epsilon, 
      sensitivity 
    });

    return protectedValue;
  }
}

export const PrivacyEngine = new PrivacyEngineImpl();
