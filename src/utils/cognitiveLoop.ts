import {
  CognitiveCycleState,
  CognitiveLoopConfig,
  PerceptionInput,
  CognitiveAction,
} from '../types/opencog';
import { EconomicAttentionAllocationNetwork } from './ecan';
import { ProbabilisticLogicNetwork } from './pln';
import { PatternMiner } from './patternMiner';
import { Atom, Link } from '../types/atomspace';

export class CognitiveLoop {
  private config: CognitiveLoopConfig;
  private state: CognitiveCycleState;
  private ecan: EconomicAttentionAllocationNetwork;
  private pln: ProbabilisticLogicNetwork;
  private patternMiner: PatternMiner;
  private atoms: Map<string, Atom> = new Map();
  private links: Map<string, Link> = new Map();
  private actionQueue: CognitiveAction[] = [];
  private loopInterval: NodeJS.Timer | null = null;
  private isRunning: boolean = false;
  private perceptionHistory: PerceptionInput[] = [];

  constructor(
    ecan: EconomicAttentionAllocationNetwork,
    pln: ProbabilisticLogicNetwork,
    patternMiner: PatternMiner,
    config?: Partial<CognitiveLoopConfig>
  ) {
    this.ecan = ecan;
    this.pln = pln;
    this.patternMiner = patternMiner;

    this.config = {
      cycleInterval: 100,
      maxInferencesPerCycle: 10,
      maxAttentionBudget: 10000,
      learningRate: 0.1,
      enableAutoDiscovery: true,
      ...config,
    };

    this.state = {
      phase: 'perception',
      cycleNumber: 0,
      timestamp: Date.now(),
      atomsProcessed: 0,
      rulesApplied: 0,
      newAtomsCreated: 0,
    };
  }

  start(): void {
    if (this.isRunning) return;

    this.isRunning = true;
    this.loopInterval = setInterval(() => {
      this.executeCycle();
    }, this.config.cycleInterval);
  }

  stop(): void {
    if (!this.isRunning) return;

    this.isRunning = false;
    if (this.loopInterval) {
      clearInterval(this.loopInterval);
      this.loopInterval = null;
    }
  }

  private executeCycle(): void {
    this.state.cycleNumber++;
    this.state.timestamp = Date.now();
    this.state.atomsProcessed = 0;
    this.state.rulesApplied = 0;
    this.state.newAtomsCreated = 0;

    this.perception();
    this.attention();
    this.inference();
    this.action();
    this.learning();
  }

  private perception(): void {
    this.state.phase = 'perception';

    const currentAtoms = Array.from(this.atoms.values());
    this.state.atomsProcessed = currentAtoms.length;

    if (currentAtoms.length === 0) {
      this.initializeAttention();
    }
  }

  private initializeAttention(): void {
    const atomIds = Array.from(this.atoms.keys());
    if (atomIds.length > 0) {
      this.ecan.initialize(atomIds);
    }
  }

  private attention(): void {
    this.state.phase = 'attention';

    const focusAtoms = this.ecan.getAttentionalFocus();
    const focusAtomObjs = focusAtoms
      .map((id) => this.atoms.get(id))
      .filter(Boolean) as Atom[];

    if (this.config.enableAutoDiscovery) {
      const patterns = this.patternMiner.discoverFrequentPatterns(
        Array.from(this.atoms.values()),
        Array.from(this.links.values()),
        this.atoms.size
      );

      for (const pattern of patterns) {
        this.ecan.updateLTI(pattern.id, pattern.support * this.config.learningRate);
      }
    }

    for (const atom of focusAtomObjs) {
      this.ecan.allocateAttention(atom.id, 5, 80);
    }
  }

  private inference(): void {
    this.state.phase = 'inference';

    const focusAtoms = this.ecan.getAttentionalFocus();
    const rules = this.pln.getAllRules();

    let inferencesApplied = 0;

    for (const atom of focusAtoms) {
      if (inferencesApplied >= this.config.maxInferencesPerCycle) break;

      for (const rule of rules) {
        if (inferencesApplied >= this.config.maxInferencesPerCycle) break;

        const atomObj = this.atoms.get(atom);
        if (!atomObj) continue;

        const truth = this.pln.getAtomTruthValue(atom);
        if (!truth) continue;

        const conclusion = this.pln.applyRule(
          rule.id,
          [truth],
          [atom]
        );

        if (conclusion && Math.random() < conclusion.truthValue.confidence) {
          const newAtom: Atom = {
            id: conclusion.conclusionId,
            type: rule.consequent.atomType,
            name: `${rule.name}_result`,
            strength: conclusion.truthValue.strength,
            confidence: conclusion.truthValue.confidence,
          };

          this.atoms.set(newAtom.id, newAtom);
          this.ecan.addAtom(newAtom.id, conclusion.truthValue.strength * 20);

          this.state.newAtomsCreated++;
          inferencesApplied++;
        }
      }
    }

    this.state.rulesApplied = inferencesApplied;
  }

  private action(): void {
    this.state.phase = 'action';

    while (this.actionQueue.length > 0) {
      const action = this.actionQueue.shift();
      if (!action) break;

      this.executeAction(action);
    }
  }

  private executeAction(action: CognitiveAction): void {
    switch (action.type) {
      case 'add_atom':
        if (action.data) {
          this.atoms.set(action.data.id, action.data);
          this.ecan.addAtom(action.data.id, 10);
        }
        break;

      case 'update_atom':
        if (action.targetAtomId && action.data) {
          const existing = this.atoms.get(action.targetAtomId);
          if (existing) {
            const updated = { ...existing, ...action.data };
            this.atoms.set(action.targetAtomId, updated);

            const truth = this.pln.getAtomTruthValue(action.targetAtomId);
            if (truth && updated.confidence !== undefined) {
              const newTruth = {
                strength: updated.strength || 0.5,
                confidence: updated.confidence,
              };
              const revised = this.pln.reviseTruthValue(truth, newTruth);
              updated.strength = revised.strength;
              updated.confidence = revised.confidence;
            }
          }
        }
        break;

      case 'remove_atom':
        if (action.targetAtomId) {
          this.atoms.delete(action.targetAtomId);
          this.ecan.removeAtom(action.targetAtomId);
        }
        break;

      case 'create_pattern':
        if (action.data) {
          const patterns = this.patternMiner.discoverFrequentPatterns(
            Array.from(this.atoms.values()),
            Array.from(this.links.values()),
            this.atoms.size
          );

          for (const pattern of patterns) {
            if (pattern.confidence > 0.8) {
              this.ecan.updateLTI(pattern.id, this.config.learningRate);
            }
          }
        }
        break;
    }
  }

  private learning(): void {
    this.state.phase = 'learning';

    const stats = this.ecan.getStatistics();
    const pStats = this.pln.getStatistics();

    if (stats.focusSize > 0) {
      const focusAtoms = this.ecan.getAttentionalFocus();
      for (const atomId of focusAtoms) {
        const atom = this.atoms.get(atomId);
        if (atom && atom.confidence) {
          this.ecan.updateLTI(
            atomId,
            atom.confidence * this.config.learningRate
          );
        }
      }
    }

    if (pStats.totalResults > 0) {
      const avgStrength = pStats.averageTruthStrength;
      const refund = Math.max(0, avgStrength * 100);
      this.ecan.refundBudget(refund);
    }
  }

  importAtoms(atoms: Atom[]): void {
    for (const atom of atoms) {
      this.atoms.set(atom.id, atom);
      if (!this.ecan.getAttention(atom.id)) {
        this.ecan.addAtom(atom.id, atom.strength || 10);
      }
      this.pln.updateAtomTruthValue(atom.id, atom);
    }
  }

  importLinks(links: Link[]): void {
    for (const link of links) {
      this.links.set(link.id, link);
    }
  }

  addAction(action: CognitiveAction): void {
    this.actionQueue.push(action);
    this.actionQueue.sort((a, b) => b.priority - a.priority);
  }

  perceiveInput(input: PerceptionInput): void {
    this.perceptionHistory.push(input);

    for (const atom of input.newAtoms) {
      this.atoms.set(atom.id, atom);
      this.ecan.addAtom(atom.id, 15);
    }

    for (const atom of input.updatedAtoms) {
      const existing = this.atoms.get(atom.id);
      if (existing) {
        const updated = { ...existing, ...atom };
        this.atoms.set(atom.id, updated);
      }
    }

    for (const atomId of input.removedAtomIds) {
      this.atoms.delete(atomId);
      this.ecan.removeAtom(atomId);
    }
  }

  getState(): CognitiveCycleState {
    return { ...this.state };
  }

  getAtoms(): Atom[] {
    return Array.from(this.atoms.values());
  }

  getLinks(): Link[] {
    return Array.from(this.links.values());
  }

  getAttentionalFocus(): Atom[] {
    return this.ecan
      .getAttentionalFocus()
      .map((id) => this.atoms.get(id))
      .filter(Boolean) as Atom[];
  }

  getStatistics(): {
    cycleNumber: number;
    isRunning: boolean;
    totalAtoms: number;
    totalLinks: number;
    ecanStats: ReturnType<typeof this.ecan.getStatistics>;
    plnStats: ReturnType<typeof this.pln.getStatistics>;
    patternStats: ReturnType<typeof this.patternMiner.getStatistics>;
  } {
    return {
      cycleNumber: this.state.cycleNumber,
      isRunning: this.isRunning,
      totalAtoms: this.atoms.size,
      totalLinks: this.links.size,
      ecanStats: this.ecan.getStatistics(),
      plnStats: this.pln.getStatistics(),
      patternStats: this.patternMiner.getStatistics(),
    };
  }

  getPerceptionHistory(): PerceptionInput[] {
    return [...this.perceptionHistory];
  }

  clearHistory(): void {
    this.perceptionHistory = [];
    this.pln.clearResults();
    this.patternMiner.clearPatterns();
  }
}
