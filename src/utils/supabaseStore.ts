import { createClient, SupabaseClient } from '@supabase/supabase-js';
import {
  StoredAtom,
  StoredLink,
  StoredPattern,
  CognitiveSnapshot,
} from '../types/opencog';
import { Atom, Link } from '../types/atomspace';

export class SupabaseAtomSpaceStore {
  private client: SupabaseClient;
  private atomSpaceId: string;
  private userId: string | null = null;

  constructor(supabaseUrl: string, anonKey: string, atomSpaceId: string) {
    this.client = createClient(supabaseUrl, anonKey);
    this.atomSpaceId = atomSpaceId;
  }

  async initialize(userId: string): Promise<boolean> {
    try {
      this.userId = userId;
      return true;
    } catch (error) {
      console.error('Failed to initialize SupabaseAtomSpaceStore:', error);
      return false;
    }
  }

  async createAtomSpace(name: string, description?: string): Promise<string | null> {
    try {
      if (!this.userId) return null;

      const { data, error } = await this.client
        .from('atomspaces')
        .insert([
          {
            user_id: this.userId,
            name,
            description: description || '',
          },
        ])
        .select('id')
        .single();

      if (error) throw error;
      return data?.id || null;
    } catch (error) {
      console.error('Failed to create atomspace:', error);
      return null;
    }
  }

  async saveAtom(atom: Atom): Promise<boolean> {
    try {
      if (!this.userId) return false;

      const storedAtom: Partial<StoredAtom> = {
        atomspace_id: this.atomSpaceId,
        atom_id: atom.id,
        type: atom.type,
        name: atom.name,
        strength: atom.strength || 0.5,
        confidence: atom.confidence || 0.5,
        data: atom as any,
      };

      const { error: upsertError } = await this.client
        .from('atoms')
        .upsert([storedAtom], { onConflict: 'atomspace_id,atom_id' });

      if (upsertError) throw upsertError;
      return true;
    } catch (error) {
      console.error('Failed to save atom:', error);
      return false;
    }
  }

  async saveAtoms(atoms: Atom[]): Promise<boolean> {
    try {
      if (!this.userId) return false;

      const storedAtoms = atoms.map((atom) => ({
        atomspace_id: this.atomSpaceId,
        atom_id: atom.id,
        type: atom.type,
        name: atom.name,
        strength: atom.strength || 0.5,
        confidence: atom.confidence || 0.5,
        data: atom as any,
      }));

      const { error } = await this.client
        .from('atoms')
        .upsert(storedAtoms, { onConflict: 'atomspace_id,atom_id' });

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Failed to save atoms:', error);
      return false;
    }
  }

  async loadAtoms(): Promise<Atom[]> {
    try {
      const { data, error } = await this.client
        .from('atoms')
        .select('*')
        .eq('atomspace_id', this.atomSpaceId);

      if (error) throw error;

      return (data || []).map((storedAtom: any) => ({
        id: storedAtom.atom_id,
        type: storedAtom.type,
        name: storedAtom.name,
        strength: storedAtom.strength,
        confidence: storedAtom.confidence,
        ...storedAtom.data,
      }));
    } catch (error) {
      console.error('Failed to load atoms:', error);
      return [];
    }
  }

  async saveLink(link: Link): Promise<boolean> {
    try {
      if (!this.userId) return false;

      const storedLink: Partial<StoredLink> = {
        atomspace_id: this.atomSpaceId,
        link_id: link.id,
        source_id: link.outgoingSet[0],
        target_id: link.outgoingSet[1],
        type: link.type,
        strength: link.strength || 0.5,
        confidence: link.confidence || 0.5,
        data: link as any,
      };

      const { error } = await this.client
        .from('links')
        .upsert([storedLink], { onConflict: 'atomspace_id,link_id' });

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Failed to save link:', error);
      return false;
    }
  }

  async saveLinks(links: Link[]): Promise<boolean> {
    try {
      if (!this.userId) return false;

      const storedLinks = links.map((link) => ({
        atomspace_id: this.atomSpaceId,
        link_id: link.id,
        source_id: link.outgoingSet[0],
        target_id: link.outgoingSet[1],
        type: link.type,
        strength: link.strength || 0.5,
        confidence: link.confidence || 0.5,
        data: link as any,
      }));

      const { error } = await this.client
        .from('links')
        .upsert(storedLinks, { onConflict: 'atomspace_id,link_id' });

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Failed to save links:', error);
      return false;
    }
  }

  async loadLinks(): Promise<Link[]> {
    try {
      const { data, error } = await this.client
        .from('links')
        .select('*')
        .eq('atomspace_id', this.atomSpaceId);

      if (error) throw error;

      return (data || []).map((storedLink: any) => ({
        id: storedLink.link_id,
        type: storedLink.type,
        outgoingSet: [storedLink.source_id, storedLink.target_id],
        strength: storedLink.strength,
        confidence: storedLink.confidence,
        ...storedLink.data,
      }));
    } catch (error) {
      console.error('Failed to load links:', error);
      return [];
    }
  }

  async savePattern(pattern: any): Promise<boolean> {
    try {
      if (!this.userId) return false;

      const storedPattern: Partial<StoredPattern> = {
        atomspace_id: this.atomSpaceId,
        name: pattern.id,
        atoms: pattern.atoms || [],
        links: pattern.links || [],
        support: pattern.support || 0,
        confidence: pattern.confidence || 0,
      };

      const { error } = await this.client
        .from('patterns')
        .insert([storedPattern]);

      if (error && !error.message.includes('duplicate')) throw error;
      return true;
    } catch (error) {
      console.error('Failed to save pattern:', error);
      return false;
    }
  }

  async loadPatterns(): Promise<StoredPattern[]> {
    try {
      const { data, error } = await this.client
        .from('patterns')
        .select('*')
        .eq('atomspace_id', this.atomSpaceId);

      if (error) throw error;
      return (data || []) as StoredPattern[];
    } catch (error) {
      console.error('Failed to load patterns:', error);
      return [];
    }
  }

  async saveInferenceResult(result: any): Promise<boolean> {
    try {
      if (!this.userId) return false;

      const { error } = await this.client
        .from('inference_results')
        .insert([
          {
            atomspace_id: this.atomSpaceId,
            conclusion_id: result.conclusionId,
            rule_id: result.rule.id,
            premises: result.premises,
            strength: result.truthValue.strength,
            confidence: result.truthValue.confidence,
          },
        ]);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Failed to save inference result:', error);
      return false;
    }
  }

  async saveCognitiveSnapshot(snapshot: any): Promise<boolean> {
    try {
      if (!this.userId) return false;

      const { error } = await this.client
        .from('cognitive_snapshots')
        .insert([
          {
            atomspace_id: this.atomSpaceId,
            cycle_number: snapshot.cycleNumber,
            phase: snapshot.phase,
            atom_count: snapshot.atomCount,
            link_count: snapshot.linkCount,
            total_sti: snapshot.totalSTI || 0,
            average_sti: snapshot.averageSTI || 0,
            rules_applied: snapshot.rulesApplied || 0,
            new_atoms_created: snapshot.newAtomsCreated || 0,
          },
        ]);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Failed to save cognitive snapshot:', error);
      return false;
    }
  }

  async getCognitiveSnapshots(limit: number = 100): Promise<CognitiveSnapshot[]> {
    try {
      const { data, error } = await this.client
        .from('cognitive_snapshots')
        .select('*')
        .eq('atomspace_id', this.atomSpaceId)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return (data || []) as CognitiveSnapshot[];
    } catch (error) {
      console.error('Failed to get cognitive snapshots:', error);
      return [];
    }
  }

  async deleteAtom(atomId: string): Promise<boolean> {
    try {
      const { error } = await this.client
        .from('atoms')
        .delete()
        .eq('atomspace_id', this.atomSpaceId)
        .eq('atom_id', atomId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Failed to delete atom:', error);
      return false;
    }
  }

  async deleteLink(linkId: string): Promise<boolean> {
    try {
      const { error } = await this.client
        .from('links')
        .delete()
        .eq('atomspace_id', this.atomSpaceId)
        .eq('link_id', linkId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Failed to delete link:', error);
      return false;
    }
  }

  async clearAtomSpace(): Promise<boolean> {
    try {
      await this.client
        .from('atoms')
        .delete()
        .eq('atomspace_id', this.atomSpaceId);

      await this.client
        .from('links')
        .delete()
        .eq('atomspace_id', this.atomSpaceId);

      await this.client
        .from('patterns')
        .delete()
        .eq('atomspace_id', this.atomSpaceId);

      return true;
    } catch (error) {
      console.error('Failed to clear atomspace:', error);
      return false;
    }
  }

  async getStatistics(): Promise<{
    atomCount: number;
    linkCount: number;
    patternCount: number;
    inferenceResultCount: number;
  }> {
    try {
      const [atomRes, linkRes, patternRes, inferenceRes] = await Promise.all([
        this.client
          .from('atoms')
          .select('*', { count: 'exact', head: true })
          .eq('atomspace_id', this.atomSpaceId),
        this.client
          .from('links')
          .select('*', { count: 'exact', head: true })
          .eq('atomspace_id', this.atomSpaceId),
        this.client
          .from('patterns')
          .select('*', { count: 'exact', head: true })
          .eq('atomspace_id', this.atomSpaceId),
        this.client
          .from('inference_results')
          .select('*', { count: 'exact', head: true })
          .eq('atomspace_id', this.atomSpaceId),
      ]);

      return {
        atomCount: atomRes.count || 0,
        linkCount: linkRes.count || 0,
        patternCount: patternRes.count || 0,
        inferenceResultCount: inferenceRes.count || 0,
      };
    } catch (error) {
      console.error('Failed to get statistics:', error);
      return {
        atomCount: 0,
        linkCount: 0,
        patternCount: 0,
        inferenceResultCount: 0,
      };
    }
  }
}
