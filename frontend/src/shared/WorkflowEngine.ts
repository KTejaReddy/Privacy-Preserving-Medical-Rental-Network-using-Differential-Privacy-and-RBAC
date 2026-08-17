import { EventBus } from './EventBus';

export interface WorkflowTransition {
  from: string;
  to: string;
  action: string;
  requiredRole?: string;
  conditions?: string[]; // Rule IDs
}

export interface WorkflowDefinition {
  id: string;
  name: string;
  initialState: string;
  transitions: WorkflowTransition[];
}

class WorkflowEngineManager {
  private workflows: Map<string, WorkflowDefinition> = new Map();

  registerWorkflow(definition: WorkflowDefinition) {
    this.workflows.set(definition.id, definition);
    console.log(`[WorkflowEngine] Registered workflow: ${definition.id}`);
  }

  getWorkflow(id: string): WorkflowDefinition | undefined {
    return this.workflows.get(id);
  }

  canTransition(workflowId: string, currentState: string, action: string, role?: string): boolean {
    const wf = this.workflows.get(workflowId);
    if (!wf) return false;

    const transition = wf.transitions.find(t => t.from === currentState && t.action === action);
    if (!transition) return false;

    if (transition.requiredRole && role && transition.requiredRole !== role) {
      return false; // Role mismatch
    }

    // In a full implementation, we would evaluate transition.conditions against the RuleEngine here.
    return true;
  }

  executeTransition(workflowId: string, currentState: string, action: string, entityId: string, role?: string): string {
    if (!this.canTransition(workflowId, currentState, action, role)) {
      EventBus.publish('WORKFLOW_TRANSITION_DENIED', { workflowId, currentState, action, entityId });
      throw new Error(`Invalid transition: ${action} from ${currentState}`);
    }

    const wf = this.workflows.get(workflowId)!;
    const transition = wf.transitions.find(t => t.from === currentState && t.action === action)!;

    EventBus.publish('WORKFLOW_TRANSITION_EXECUTED', { 
      workflowId, 
      from: currentState, 
      to: transition.to, 
      action, 
      entityId 
    });

    return transition.to;
  }
}

export const WorkflowEngine = new WorkflowEngineManager();
