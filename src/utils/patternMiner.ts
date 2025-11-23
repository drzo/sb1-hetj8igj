import { FrequentPattern, PatternInstance } from '../types/opencog';
import { Atom, Link } from '../types/atomspace';

export class PatternMiner {
  private patterns: Map<string, FrequentPattern> = new Map();
  private instances: Map<string, PatternInstance[]> = new Map();
  private minSupport: number = 0.05;
  private minConfidence: number = 0.7;

  constructor(minSupport: number = 0.05, minConfidence: number = 0.7) {
    this.minSupport = minSupport;
    this.minConfidence = minConfidence;
  }

  discoverFrequentPatterns(
    atoms: Atom[],
    links: Link[],
    totalAtomSpace: number
  ): FrequentPattern[] {
    const discovered: FrequentPattern[] = [];

    const atomTypeFrequency = this.countAtomTypes(atoms);

    for (const [type, count] of atomTypeFrequency) {
      const support = count / totalAtomSpace;

      if (support >= this.minSupport) {
        const patternId = `pattern-${type}-${Date.now()}`;
        const pattern: FrequentPattern = {
          id: patternId,
          atoms: atoms.filter((a) => a.type === type).map((a) => a.id),
          links: [],
          support,
          confidence: this.minConfidence,
          interestingness: this.calculateInterestingness(support),
        };

        this.patterns.set(patternId, pattern);
        discovered.push(pattern);
      }
    }

    const linkPatterns = this.discoverLinkPatterns(links, totalAtomSpace);
    for (const pattern of linkPatterns) {
      this.patterns.set(pattern.id, pattern);
      discovered.push(pattern);
    }

    return discovered;
  }

  private countAtomTypes(atoms: Atom[]): Map<string, number> {
    const counts = new Map<string, number>();

    for (const atom of atoms) {
      counts.set(atom.type, (counts.get(atom.type) || 0) + 1);
    }

    return counts;
  }

  private discoverLinkPatterns(
    links: Link[],
    totalAtomSpace: number
  ): FrequentPattern[] {
    const patterns: FrequentPattern[] = [];

    const linkTypeFrequency = new Map<string, number>();
    const linkStructures = new Map<string, Link[]>();

    for (const link of links) {
      linkTypeFrequency.set(link.type, (linkTypeFrequency.get(link.type) || 0) + 1);

      const key = `${link.type}:${link.outgoingSet.length}`;
      if (!linkStructures.has(key)) {
        linkStructures.set(key, []);
      }
      linkStructures.get(key)!.push(link);
    }

    for (const [key, linksOfType] of linkStructures) {
      const support = linksOfType.length / totalAtomSpace;

      if (support >= this.minSupport) {
        const patternId = `link-pattern-${key}-${Date.now()}`;
        const pattern: FrequentPattern = {
          id: patternId,
          atoms: linksOfType.map((l) => l.id),
          links: linksOfType.map((l, idx) => ({
            source: idx,
            target: idx,
            type: l.type,
          })),
          support,
          confidence: Math.min(
            1,
            support + 0.2
          ),
          interestingness: this.calculateInterestingness(support),
        };

        patterns.push(pattern);
      }
    }

    return patterns;
  }

  private calculateInterestingness(support: number): number {
    return Math.log(support + 1) * (1 - support);
  }

  findPatternInstances(
    atoms: Atom[],
    patternId: string
  ): PatternInstance[] {
    const pattern = this.patterns.get(patternId);
    if (!pattern) return [];

    const instances: PatternInstance[] = [];

    for (const atom of atoms) {
      if (pattern.atoms.some((pId) => pId === atom.id)) {
        const instanceId = `instance-${patternId}-${atom.id}-${Date.now()}`;
        const instance: PatternInstance = {
          id: instanceId,
          templateId: patternId,
          atoms: [atom.id],
          frequency: 1,
          confidence: pattern.confidence,
          firstOccurrence: Date.now(),
          lastOccurrence: Date.now(),
        };

        instances.push(instance);
      }
    }

    this.instances.set(patternId, instances);
    return instances;
  }

  findAnomalies(
    atoms: Atom[],
    threshold: number = 0.3
  ): { atomId: string; anomalyScore: number }[] {
    const anomalies: { atomId: string; anomalyScore: number }[] = [];

    for (const atom of atoms) {
      let matchScore = 0;
      let patternCount = 0;

      for (const pattern of this.patterns.values()) {
        if (pattern.atoms.includes(atom.id)) {
          matchScore += pattern.confidence;
          patternCount++;
        }
      }

      const avgMatchScore = patternCount > 0 ? matchScore / patternCount : 0;
      const anomalyScore = 1 - avgMatchScore;

      if (anomalyScore > threshold) {
        anomalies.push({
          atomId: atom.id,
          anomalyScore,
        });
      }
    }

    return anomalies.sort(
      (a, b) => b.anomalyScore - a.anomalyScore
    );
  }

  findTemporalPatterns(
    atoms: Atom[],
    timeWindow: number = 60000
  ): { pattern: string; confidence: number; frequency: number }[] {
    const patterns: { pattern: string; confidence: number; frequency: number }[] = [];
    const now = Date.now();

    const recentAtoms = atoms.filter(
      (a) => !a.timestamp || now - a.timestamp < timeWindow
    );

    const typeSequence = recentAtoms.map((a) => a.type).join('-');

    for (const pattern of this.patterns.values()) {
      if (typeSequence.includes(pattern.atoms.join('-'))) {
        patterns.push({
          pattern: pattern.id,
          confidence: pattern.confidence,
          frequency: pattern.atoms.length,
        });
      }
    }

    return patterns.sort((a, b) => b.confidence - a.confidence);
  }

  getPattern(patternId: string): FrequentPattern | undefined {
    return this.patterns.get(patternId);
  }

  getAllPatterns(): FrequentPattern[] {
    return Array.from(this.patterns.values());
  }

  getPatternsBySupport(minSupport: number): FrequentPattern[] {
    return Array.from(this.patterns.values()).filter(
      (p) => p.support >= minSupport
    );
  }

  getPatternsByConfidence(minConfidence: number): FrequentPattern[] {
    return Array.from(this.patterns.values()).filter(
      (p) => p.confidence >= minConfidence
    );
  }

  getTopPatterns(limit: number = 10): FrequentPattern[] {
    return Array.from(this.patterns.values())
      .sort((a, b) => b.interestingness - a.interestingness)
      .slice(0, limit);
  }

  clearPatterns(): void {
    this.patterns.clear();
    this.instances.clear();
  }

  getStatistics(): {
    totalPatterns: number;
    totalInstances: number;
    averageSupport: number;
    averageConfidence: number;
    topPattern: FrequentPattern | null;
  } {
    const patternsArray = Array.from(this.patterns.values());
    const instancesArray = Array.from(this.instances.values()).flat();

    return {
      totalPatterns: patternsArray.length,
      totalInstances: instancesArray.length,
      averageSupport:
        patternsArray.length > 0
          ? patternsArray.reduce((sum, p) => sum + p.support, 0) /
            patternsArray.length
          : 0,
      averageConfidence:
        patternsArray.length > 0
          ? patternsArray.reduce((sum, p) => sum + p.confidence, 0) /
            patternsArray.length
          : 0,
      topPattern:
        patternsArray.length > 0
          ? patternsArray.reduce((top, current) =>
              current.interestingness > top.interestingness ? current : top
            )
          : null,
    };
  }

  mergePatterns(patternId1: string, patternId2: string): FrequentPattern | null {
    const p1 = this.patterns.get(patternId1);
    const p2 = this.patterns.get(patternId2);

    if (!p1 || !p2) return null;

    const mergedId = `merged-${patternId1}-${patternId2}`;
    const merged: FrequentPattern = {
      id: mergedId,
      atoms: [...new Set([...p1.atoms, ...p2.atoms])],
      links: [...p1.links, ...p2.links],
      support: (p1.support + p2.support) / 2,
      confidence: Math.min(p1.confidence, p2.confidence),
      interestingness: Math.max(p1.interestingness, p2.interestingness),
    };

    this.patterns.set(mergedId, merged);
    return merged;
  }
}
