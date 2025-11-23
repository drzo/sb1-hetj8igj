export interface TruthValue {
  strength: number;
  confidence: number;
}

export interface AttentionValue {
  sti: number;
  lti: number;
  vlti: number;
}

export interface AtomWithAttention {
  atomId: string;
  sti: number;
  lti: number;
  vlti: number;
  timestamp: number;
  lastAccessed: number;
}

export interface ECANConfig {
  maxSTI: number;
  minSTI: number;
  economyFundsPercentage: number;
  decayRate: number;
  focusThreshold: number;
}

export interface InferenceRule {
  id: string;
  name: string;
  preconditions: Array<{ atomType: string; relationship?: string }>;
  consequent: { atomType: string; relationship?: string };
  truthFormula: (premises: TruthValue[]) => TruthValue;
  cost: number;
}

export interface PLNResult {
  conclusionId: string;
  truthValue: TruthValue;
  premises: string[];
  rule: InferenceRule;
  timestamp: number;
}

export interface CognitiveCycleState {
  phase: 'perception' | 'attention' | 'inference' | 'action' | 'learning';
  cycleNumber: number;
  timestamp: number;
  atomsProcessed: number;
  rulesApplied: number;
  newAtomsCreated: number;
}

export interface PatternInstance {
  id: string;
  templateId: string;
  atoms: string[];
  frequency: number;
  confidence: number;
  firstOccurrence: number;
  lastOccurrence: number;
}

export interface FrequentPattern {
  id: string;
  atoms: string[];
  links: Array<{ source: number; target: number; type: string }>;
  support: number;
  confidence: number;
  interestingness: number;
}

export interface CognitiveLoopConfig {
  cycleInterval: number;
  maxInferencesPerCycle: number;
  maxAttentionBudget: number;
  learningRate: number;
  enableAutoDiscovery: boolean;
}

export interface PerceptionInput {
  newAtoms: any[];
  updatedAtoms: any[];
  removedAtomIds: string[];
  timestamp: number;
}

export interface CognitiveAction {
  type: 'add_atom' | 'update_atom' | 'remove_atom' | 'apply_rule' | 'create_pattern';
  targetAtomId?: string;
  data: any;
  priority: number;
}

export interface DatabaseConfig {
  url: string;
  anonKey: string;
  serviceRoleKey?: string;
}

export interface StoredAtom {
  id: string;
  atomSpaceId: string;
  type: string;
  name?: string;
  strength: number;
  confidence: number;
  sti: number;
  lti: number;
  vlti: number;
  data: Record<string, any>;
  createdAt: string;
  updatedAt: string;
  version: number;
}

export interface StoredLink {
  id: string;
  atomSpaceId: string;
  sourceId: string;
  targetId: string;
  type: string;
  strength: number;
  confidence: number;
  data: Record<string, any>;
  createdAt: string;
  updatedAt: string;
  version: number;
}

export interface StoredPattern {
  id: string;
  atomSpaceId: string;
  name: string;
  atoms: string[];
  links: Array<{ source: number; target: number; type: string }>;
  support: number;
  confidence: number;
  createdAt: string;
  discoveredAt: string;
}

export interface CognitiveSnapshot {
  id: string;
  atomSpaceId: string;
  cycleNumber: number;
  phase: string;
  atomCount: number;
  linkCount: number;
  totalSTI: number;
  averageSTI: number;
  rulesApplied: number;
  newAtomsCreated: number;
  timestamp: string;
}
