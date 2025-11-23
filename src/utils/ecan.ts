import { ECANConfig, AtomWithAttention, AttentionValue } from '../types/opencog';

export class EconomicAttentionAllocationNetwork {
  private config: ECANConfig;
  private atomAttention: Map<string, AtomWithAttention> = new Map();
  private totalAttentionBudget: number = 10000;
  private currentFunds: number = this.totalAttentionBudget;
  private attentionalFocus: Set<string> = new Set();
  private decayInterval: NodeJS.Timer | null = null;

  constructor(config?: Partial<ECANConfig>) {
    this.config = {
      maxSTI: 100,
      minSTI: -100,
      economyFundsPercentage: 0.1,
      decayRate: 0.95,
      focusThreshold: 50,
      ...config,
    };
  }

  initialize(atomIds: string[]): void {
    const baseSTI = 10;

    for (const atomId of atomIds) {
      this.atomAttention.set(atomId, {
        atomId,
        sti: baseSTI,
        lti: 5,
        vlti: 0,
        timestamp: Date.now(),
        lastAccessed: Date.now(),
      });
    }

    this.recalculateFocus();
    this.startDecayProcess();
  }

  private startDecayProcess(): void {
    this.decayInterval = setInterval(() => {
      this.applyDecay();
    }, 1000);
  }

  stopDecayProcess(): void {
    if (this.decayInterval) {
      clearInterval(this.decayInterval);
      this.decayInterval = null;
    }
  }

  private applyDecay(): void {
    for (const [atomId, attention] of this.atomAttention) {
      const decayedSTI = attention.sti * this.config.decayRate;
      const newSTI = Math.max(decayedSTI, this.config.minSTI);

      attention.sti = newSTI;
      attention.lti = Math.max(0, attention.lti - 0.01);
      attention.vlti = Math.max(0, attention.vlti - 0.001);
      attention.timestamp = Date.now();

      this.atomAttention.set(atomId, attention);
    }

    this.recalculateFocus();
  }

  allocateAttention(atomId: string, amount: number, priority: number = 1): boolean {
    if (!this.atomAttention.has(atomId)) {
      return false;
    }

    const cost = Math.abs(amount) * (1 + (1 - priority / 100));

    if (cost > this.currentFunds) {
      return false;
    }

    const attention = this.atomAttention.get(atomId)!;
    const newSTI = Math.min(
      this.config.maxSTI,
      Math.max(this.config.minSTI, attention.sti + amount)
    );

    attention.sti = newSTI;
    attention.lti = Math.min(100, attention.lti + 0.5);
    attention.lastAccessed = Date.now();

    this.currentFunds -= cost;
    this.atomAttention.set(atomId, attention);
    this.recalculateFocus();

    return true;
  }

  spreadActivation(
    sourceAtomId: string,
    targetAtomIds: string[],
    intensity: number = 10,
    decay: number = 0.7
  ): void {
    if (!this.atomAttention.has(sourceAtomId)) {
      return;
    }

    const source = this.atomAttention.get(sourceAtomId)!;
    const baseAmount = (intensity * source.sti) / 100;

    for (let i = 0; i < targetAtomIds.length; i++) {
      const targetId = targetAtomIds[i];
      const decayedAmount = baseAmount * Math.pow(decay, i + 1);

      this.allocateAttention(targetId, decayedAmount, 50);
    }
  }

  private recalculateFocus(): void {
    this.attentionalFocus.clear();

    const sorted = Array.from(this.atomAttention.entries())
      .sort((a, b) => {
        const scoreA = a[1].sti * 0.7 + a[1].lti * 0.2 + a[1].vlti * 0.1;
        const scoreB = b[1].sti * 0.7 + b[1].lti * 0.2 + b[1].vlti * 0.1;
        return scoreB - scoreA;
      });

    const focusSize = Math.max(1, Math.ceil(sorted.length * 0.1));

    for (let i = 0; i < focusSize && i < sorted.length; i++) {
      if (sorted[i][1].sti >= this.config.focusThreshold) {
        this.attentionalFocus.add(sorted[i][0]);
      }
    }
  }

  getAttentionalFocus(): string[] {
    return Array.from(this.attentionalFocus);
  }

  getAttention(atomId: string): AttentionValue | null {
    const attention = this.atomAttention.get(atomId);
    if (!attention) return null;

    return {
      sti: attention.sti,
      lti: attention.lti,
      vlti: attention.vlti,
    };
  }

  getAllAttention(): Map<string, AttentionValue> {
    const result = new Map<string, AttentionValue>();

    for (const [atomId, attention] of this.atomAttention) {
      result.set(atomId, {
        sti: attention.sti,
        lti: attention.lti,
        vlti: attention.vlti,
      });
    }

    return result;
  }

  updateLTI(atomId: string, amount: number): boolean {
    const attention = this.atomAttention.get(atomId);
    if (!attention) return false;

    attention.lti = Math.min(100, Math.max(0, attention.lti + amount));
    attention.vlti = Math.min(100, Math.max(0, attention.vlti + amount * 0.1));
    this.atomAttention.set(atomId, attention);

    return true;
  }

  addAtom(atomId: string, initialSTI: number = 10): void {
    if (!this.atomAttention.has(atomId)) {
      this.atomAttention.set(atomId, {
        atomId,
        sti: initialSTI,
        lti: 5,
        vlti: 0,
        timestamp: Date.now(),
        lastAccessed: Date.now(),
      });
      this.recalculateFocus();
    }
  }

  removeAtom(atomId: string): void {
    this.atomAttention.delete(atomId);
    this.attentionalFocus.delete(atomId);
    this.recalculateFocus();
  }

  refundBudget(amount: number): void {
    this.currentFunds = Math.min(
      this.totalAttentionBudget,
      this.currentFunds + amount
    );
  }

  getCurrentBudget(): number {
    return this.currentFunds;
  }

  getTotalBudget(): number {
    return this.totalAttentionBudget;
  }

  getStatistics(): {
    totalAtoms: number;
    focusSize: number;
    averageSTI: number;
    totalLTI: number;
    budgetUsage: number;
  } {
    const attentions = Array.from(this.atomAttention.values());

    return {
      totalAtoms: attentions.length,
      focusSize: this.attentionalFocus.size,
      averageSTI:
        attentions.length > 0
          ? attentions.reduce((sum, a) => sum + a.sti, 0) / attentions.length
          : 0,
      totalLTI: attentions.reduce((sum, a) => sum + a.lti, 0),
      budgetUsage:
        ((this.totalAttentionBudget - this.currentFunds) /
          this.totalAttentionBudget) *
        100,
    };
  }
}
