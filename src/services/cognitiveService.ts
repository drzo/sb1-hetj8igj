import { AtomSpaceEngine } from '../utils/atomspaceEngine';
import { createSupplyChainAtomSpace, initializeSupplyChainRules } from '../utils/atomspaceEngine';
import { Atom, Link } from '../types/atomspace';

export class CognitiveService {
  private atomSpace: AtomSpaceEngine | null = null;
  private isInitialized: boolean = false;

  async initializeCognitiveSystem(
    supabaseUrl?: string,
    anonKey?: string,
    userId?: string
  ): Promise<boolean> {
    try {
      this.atomSpace = new AtomSpaceEngine(
        'Cognitive AtomSpace',
        'Integrated OpenCog cognitive system with ECAN, PLN, and pattern mining'
      );

      if (supabaseUrl && anonKey && userId) {
        const initialized = this.atomSpace.initializeSupabaseStore(
          supabaseUrl,
          anonKey,
          userId
        );
        if (!initialized) {
          console.warn('Supabase store initialization failed, continuing without persistence');
        }
      }

      this.isInitialized = true;
      return true;
    } catch (error) {
      console.error('Failed to initialize cognitive system:', error);
      return false;
    }
  }

  addAtomsToSpace(atoms: Atom[]): void {
    if (!this.atomSpace) throw new Error('Cognitive system not initialized');

    for (const atom of atoms) {
      this.atomSpace.addAtom(atom);
    }
  }

  addLinksToSpace(links: Link[]): void {
    if (!this.atomSpace) throw new Error('Cognitive system not initialized');

    for (const link of links) {
      this.atomSpace.addAtom(link);
    }
  }

  startCognitiveLearning(): void {
    if (!this.atomSpace) throw new Error('Cognitive system not initialized');
    this.atomSpace.startCognitiveLoop();
  }

  stopCognitiveLearning(): void {
    if (!this.atomSpace) throw new Error('Cognitive system not initialized');
    this.atomSpace.stopAllSystems();
  }

  discoverPatternsInData(): any[] {
    if (!this.atomSpace) throw new Error('Cognitive system not initialized');
    return this.atomSpace.discoverPatterns();
  }

  getAttentionalFocus(): Atom[] {
    if (!this.atomSpace) throw new Error('Cognitive system not initialized');
    return this.atomSpace.getAttentionalFocusCognitive();
  }

  getSystemMetrics(): {
    totalAtoms: number;
    totalLinks: number;
    ecanMetrics: any;
    plnMetrics: any;
    patternMetrics: any;
    cognitiveStatus: any;
  } {
    if (!this.atomSpace) throw new Error('Cognitive system not initialized');

    const status = this.atomSpace.getCognitiveSystemStatus();

    return {
      totalAtoms: this.atomSpace.getAllAtoms().length,
      totalLinks: this.atomSpace.getAllLinks().length,
      ecanMetrics: status.ecanStats,
      plnMetrics: status.plnStats,
      patternMetrics: status.patternStats,
      cognitiveStatus: status.cognitiveLoopStatus,
    };
  }

  async persistToDatabase(): Promise<boolean> {
    if (!this.atomSpace) throw new Error('Cognitive system not initialized');
    return this.atomSpace.persistToSupabase();
  }

  async loadFromDatabase(): Promise<boolean> {
    if (!this.atomSpace) throw new Error('Cognitive system not initialized');
    return this.atomSpace.loadFromSupabase();
  }

  getAnomalies(threshold?: number): any[] {
    if (!this.atomSpace) throw new Error('Cognitive system not initialized');
    return this.atomSpace.getAnomalies(threshold);
  }

  getDiscoveredPatterns(): any[] {
    if (!this.atomSpace) throw new Error('Cognitive system not initialized');
    return this.atomSpace.getDiscoveredPatterns();
  }

  createSupplyChainCognitiveSpace(nodes: any[], links: any[]): AtomSpaceEngine {
    const atomSpace = createSupplyChainAtomSpace(nodes, links);
    initializeSupplyChainRules(atomSpace);
    this.atomSpace = atomSpace;
    this.isInitialized = true;
    return atomSpace;
  }

  getAtomSpace(): AtomSpaceEngine | null {
    return this.atomSpace;
  }

  isReady(): boolean {
    return this.isInitialized && this.atomSpace !== null;
  }
}

export const createCognitiveService = (): CognitiveService => {
  return new CognitiveService();
};
