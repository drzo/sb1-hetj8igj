import { TruthValue, InferenceRule, PLNResult } from '../types/opencog';
import { Atom } from '../types/atomspace';

export class ProbabilisticLogicNetwork {
  private rules: Map<string, InferenceRule> = new Map();
  private results: Map<string, PLNResult> = new Map();
  private atoms: Map<string, Atom> = new Map();

  constructor() {
    this.initializeStandardRules();
  }

  private initializeStandardRules(): void {
    this.addRule({
      id: 'modus-ponens',
      name: 'Modus Ponens',
      preconditions: [
        { atomType: 'ImplicationLink' },
        { atomType: 'Node' },
      ],
      consequent: { atomType: 'Node' },
      truthFormula: (premises: TruthValue[]) => {
        if (premises.length < 2) return { strength: 0, confidence: 0 };

        const [implication, antecedent] = premises;
        const strength =
          implication.strength * antecedent.strength * 0.9;
        const confidence =
          Math.sqrt(implication.confidence * antecedent.confidence) * 0.95;

        return {
          strength: Math.min(1, strength),
          confidence: Math.min(1, confidence),
        };
      },
      cost: 0.2,
    });

    this.addRule({
      id: 'deduction',
      name: 'Deduction',
      preconditions: [
        { atomType: 'InheritanceLink' },
        { atomType: 'InheritanceLink' },
      ],
      consequent: { atomType: 'InheritanceLink' },
      truthFormula: (premises: TruthValue[]) => {
        if (premises.length < 2) return { strength: 0, confidence: 0 };

        const [premise1, premise2] = premises;
        const strength = premise1.strength * premise2.strength * 0.9;
        const confidence = premise1.confidence * premise2.confidence * 0.8;

        return {
          strength: Math.min(1, strength),
          confidence: Math.min(1, confidence),
        };
      },
      cost: 0.15,
    });

    this.addRule({
      id: 'induction',
      name: 'Induction',
      preconditions: [{ atomType: 'Node' }, { atomType: 'Node' }],
      consequent: { atomType: 'InheritanceLink' },
      truthFormula: (premises: TruthValue[]) => {
        if (premises.length < 2) return { strength: 0, confidence: 0 };

        const [premise1, premise2] = premises;
        const strength = (premise1.strength + premise2.strength) / 2 * 0.7;
        const confidence = (premise1.confidence + premise2.confidence) / 2 * 0.5;

        return {
          strength: Math.min(1, strength),
          confidence: Math.min(1, confidence),
        };
      },
      cost: 0.3,
    });

    this.addRule({
      id: 'abduction',
      name: 'Abduction',
      preconditions: [{ atomType: 'Node' }, { atomType: 'Node' }],
      consequent: { atomType: 'ImplicationLink' },
      truthFormula: (premises: TruthValue[]) => {
        if (premises.length < 2) return { strength: 0, confidence: 0 };

        const [conclusion, evidence] = premises;
        const strength = conclusion.strength * evidence.strength * 0.6;
        const confidence = evidence.confidence * 0.4;

        return {
          strength: Math.min(1, strength),
          confidence: Math.min(1, confidence),
        };
      },
      cost: 0.35,
    });

    this.addRule({
      id: 'revision',
      name: 'Revision',
      preconditions: [{ atomType: 'Node' }, { atomType: 'Node' }],
      consequent: { atomType: 'Node' },
      truthFormula: (premises: TruthValue[]) => {
        if (premises.length < 2) return { strength: 0, confidence: 0 };

        const [existing, new_evidence] = premises;
        const w = existing.confidence;
        const revisedStrength =
          (existing.strength * w + new_evidence.strength * (1 - w)) /
          (w + (1 - w));

        const c1 = existing.confidence;
        const c2 = new_evidence.confidence;
        const revisedConfidence =
          (c1 + c2 - c1 * c2) / Math.max(1, c1 + c2 - 2 * c1 * c2);

        return {
          strength: Math.min(1, Math.max(0, revisedStrength)),
          confidence: Math.min(1, Math.max(0, revisedConfidence)),
        };
      },
      cost: 0.25,
    });

    this.addRule({
      id: 'comparison',
      name: 'Comparison',
      preconditions: [{ atomType: 'Node' }, { atomType: 'Node' }],
      consequent: { atomType: 'SimilarityLink' },
      truthFormula: (premises: TruthValue[]) => {
        if (premises.length < 2) return { strength: 0, confidence: 0 };

        const [concept1, concept2] = premises;
        const similarity = Math.min(
          concept1.strength,
          concept2.strength
        ) * 0.8;
        const confidence = Math.sqrt(
          concept1.confidence * concept2.confidence
        ) * 0.7;

        return {
          strength: Math.min(1, similarity),
          confidence: Math.min(1, confidence),
        };
      },
      cost: 0.18,
    });

    this.addRule({
      id: 'boolean-and',
      name: 'Boolean AND',
      preconditions: [
        { atomType: 'AndLink' },
        { atomType: 'Node' },
        { atomType: 'Node' },
      ],
      consequent: { atomType: 'Node' },
      truthFormula: (premises: TruthValue[]) => {
        if (premises.length < 3) return { strength: 0, confidence: 0 };

        const [and_link, premise1, premise2] = premises;
        const strength =
          and_link.strength * Math.min(premise1.strength, premise2.strength) *
          0.9;
        const confidence =
          Math.min(premise1.confidence, premise2.confidence) * 0.85;

        return {
          strength: Math.min(1, strength),
          confidence: Math.min(1, confidence),
        };
      },
      cost: 0.1,
    });

    this.addRule({
      id: 'boolean-or',
      name: 'Boolean OR',
      preconditions: [
        { atomType: 'OrLink' },
        { atomType: 'Node' },
        { atomType: 'Node' },
      ],
      consequent: { atomType: 'Node' },
      truthFormula: (premises: TruthValue[]) => {
        if (premises.length < 3) return { strength: 0, confidence: 0 };

        const [or_link, premise1, premise2] = premises;
        const strength =
          or_link.strength * Math.max(premise1.strength, premise2.strength) *
          0.8;
        const confidence =
          Math.max(premise1.confidence, premise2.confidence) * 0.75;

        return {
          strength: Math.min(1, strength),
          confidence: Math.min(1, confidence),
        };
      },
      cost: 0.12,
    });
  }

  addRule(rule: InferenceRule): void {
    this.rules.set(rule.id, rule);
  }

  getRule(ruleId: string): InferenceRule | undefined {
    return this.rules.get(ruleId);
  }

  getAllRules(): InferenceRule[] {
    return Array.from(this.rules.values());
  }

  applyRule(
    ruleId: string,
    premises: TruthValue[],
    premiseIds: string[]
  ): PLNResult | null {
    const rule = this.rules.get(ruleId);
    if (!rule) return null;

    const truthValue = rule.truthFormula(premises);
    const conclusionId = `conclusion-${ruleId}-${Date.now()}`;

    const result: PLNResult = {
      conclusionId,
      truthValue,
      premises: premiseIds,
      rule,
      timestamp: Date.now(),
    };

    this.results.set(conclusionId, result);
    return result;
  }

  getResult(resultId: string): PLNResult | undefined {
    return this.results.get(resultId);
  }

  getAllResults(): PLNResult[] {
    return Array.from(this.results.values());
  }

  getResultsByRule(ruleId: string): PLNResult[] {
    return Array.from(this.results.values()).filter(
      (r) => r.rule.id === ruleId
    );
  }

  reviseTruthValue(
    currentTruth: TruthValue,
    newTruth: TruthValue
  ): TruthValue {
    const w = currentTruth.confidence;
    const revisedStrength =
      (currentTruth.strength * w + newTruth.strength * (1 - w)) /
      (w + (1 - w));

    const c1 = currentTruth.confidence;
    const c2 = newTruth.confidence;
    const revisedConfidence =
      (c1 + c2 - c1 * c2) / Math.max(1, c1 + c2 - 2 * c1 * c2);

    return {
      strength: Math.min(1, Math.max(0, revisedStrength)),
      confidence: Math.min(1, Math.max(0, revisedConfidence)),
    };
  }

  updateAtomTruthValue(atomId: string, atom: Atom): void {
    this.atoms.set(atomId, atom);
  }

  getAtomTruthValue(atomId: string): TruthValue | null {
    const atom = this.atoms.get(atomId);
    if (!atom) return null;

    return {
      strength: atom.strength || 0,
      confidence: atom.confidence || 0,
    };
  }

  clearResults(): void {
    this.results.clear();
  }

  getStatistics(): {
    totalRules: number;
    totalResults: number;
    averageTruthStrength: number;
    averageTruthConfidence: number;
  } {
    const results = Array.from(this.results.values());

    return {
      totalRules: this.rules.size,
      totalResults: results.length,
      averageTruthStrength:
        results.length > 0
          ? results.reduce((sum, r) => sum + r.truthValue.strength, 0) /
            results.length
          : 0,
      averageTruthConfidence:
        results.length > 0
          ? results.reduce((sum, r) => sum + r.truthValue.confidence, 0) /
            results.length
          : 0,
    };
  }
}
