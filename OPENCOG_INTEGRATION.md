# OpenCog Integration Guide

This document describes the comprehensive OpenCog cognitive system integration into the AtomSpace Engine, including ECAN, PLN, pattern mining, and autonomous cognitive loops.

## System Architecture

The cognitive system consists of five core components:

### 1. Economic Attention Allocation Network (ECAN)
**File**: `src/utils/ecan.ts`

ECAN manages computational resources by allocating attention to atoms based on their importance and relevance.

**Key Features**:
- Short-Term Importance (STI): Real-time attention allocation
- Long-Term Importance (LTI): Learning and memory consolidation
- Attentional Focus: Top 10% of atoms by importance
- Activation Spreading: Propagates attention through the network
- Budget Management: Finite cognitive resources

**Usage**:
```typescript
const ecan = new EconomicAttentionAllocationNetwork({
  maxSTI: 100,
  minSTI: -100,
  focusThreshold: 50,
  decayRate: 0.95
});

ecan.initialize(atomIds);
ecan.allocateAttention(atomId, amount, priority);
ecan.spreadActivation(sourceAtomId, targetAtomIds);
```

### 2. Probabilistic Logic Network (PLN)
**File**: `src/utils/pln.ts`

PLN performs uncertain reasoning using truth values combining strength and confidence.

**Inference Rules**:
- Modus Ponens: Conditional reasoning
- Deduction: Inheritance chain reasoning
- Induction: Generalization from examples
- Abduction: Hypothesis formation
- Revision: Truth value updates with new evidence
- Comparison: Similarity assessment
- Boolean operations: AND, OR gates

**Usage**:
```typescript
const pln = new ProbabilisticLogicNetwork();

const result = pln.applyRule(ruleId, premises, premiseIds);
const revised = pln.reviseTruthValue(currentTruth, newTruth);
```

### 3. Pattern Miner
**File**: `src/utils/patternMiner.ts`

Automatically discovers frequent patterns and anomalies in the atomspace.

**Capabilities**:
- Frequent pattern discovery
- Pattern instance finding
- Anomaly detection
- Temporal pattern analysis
- Pattern merging

**Usage**:
```typescript
const miner = new PatternMiner(minSupport, minConfidence);

const patterns = miner.discoverFrequentPatterns(atoms, links, totalCount);
const anomalies = miner.findAnomalies(atoms, threshold);
const temporal = miner.findTemporalPatterns(atoms, timeWindow);
```

### 4. Cognitive Loop
**File**: `src/utils/cognitiveLoop.ts`

The main cognitive cycle orchestrating ECAN, PLN, and pattern mining.

**Phases**:
1. **Perception**: Input new atoms and links
2. **Attention**: Allocate cognitive resources
3. **Inference**: Apply reasoning rules
4. **Action**: Execute cognitive decisions
5. **Learning**: Update beliefs and importance values

**Usage**:
```typescript
const loop = new CognitiveLoop(ecan, pln, patternMiner);

loop.start();
loop.perceiveInput(perceptionInput);
loop.addAction(cognitiveAction);
// ... autonomous operation ...
loop.stop();
```

### 5. Supabase Integration
**File**: `src/utils/supabaseStore.ts`

Persistent storage of atomspace data in Supabase.

**Stored Data**:
- Atoms with truth values and attention
- Links and relationships
- Discovered patterns
- Inference results
- Cognitive snapshots

**Usage**:
```typescript
const store = new SupabaseAtomSpaceStore(supabaseUrl, anonKey, atomSpaceId);

await store.saveAtoms(atoms);
await store.saveLinks(links);
await store.saveCognitiveSnapshot(snapshot);
```

## Database Schema

### Tables

1. **atomspaces**: Main atomspace instances
2. **atoms**: Individual atoms with truth values
3. **links**: Relationships between atoms
4. **patterns**: Discovered frequent patterns
5. **inference_results**: PLN reasoning results
6. **cognitive_snapshots**: Historical cognitive states

All tables include Row Level Security (RLS) policies restricting access to the user's own data.

## Usage Examples

### Basic Initialization

```typescript
import { AtomSpaceEngine } from './utils/atomspaceEngine';
import { createCognitiveService } from './services/cognitiveService';

// Create and initialize the cognitive system
const service = createCognitiveService();
await service.initializeCognitiveSystem(
  process.env.VITE_SUPABASE_URL,
  process.env.VITE_SUPABASE_ANON_KEY,
  userId
);
```

### Adding Data

```typescript
const atoms = [
  { id: 'atom-1', type: 'ConceptNode', name: 'Concept1', strength: 0.8, confidence: 0.9 },
  // ... more atoms
];

const links = [
  { id: 'link-1', type: 'EvaluationLink', outgoingSet: ['atom-1', 'atom-2'], strength: 0.7, confidence: 0.8 },
  // ... more links
];

service.addAtomsToSpace(atoms);
service.addLinksToSpace(links);
```

### Starting Cognitive Processing

```typescript
// Begin autonomous cognitive loop
service.startCognitiveLearning();

// Let it run for a while
await new Promise(resolve => setTimeout(resolve, 5000));

// Get metrics
const metrics = service.getSystemMetrics();
console.log('System Status:', metrics);

// Discover patterns
const patterns = service.discoverPatternsInData();
console.log('Discovered Patterns:', patterns);

// Get attentional focus
const focus = service.getAttentionalFocus();
console.log('Current Focus:', focus);

// Stop when done
service.stopCognitiveLearning();
```

### Pattern Analysis

```typescript
// Discover patterns
const patterns = service.discoverPatternsInData();

// Find anomalies
const anomalies = service.getAnomalies(0.3); // 30% threshold

// Get discovered patterns
const allPatterns = service.getDiscoveredPatterns();
```

### Data Persistence

```typescript
// Save to database
await service.persistToDatabase();

// Load from database
await service.loadFromDatabase();
```

## ECAN Metrics

The ECAN system provides the following metrics:

```typescript
interface ECANStatistics {
  totalAtoms: number;              // Total atoms in atomspace
  focusSize: number;               // Atoms in attentional focus
  averageSTI: number;              // Average Short-Term Importance
  totalLTI: number;                // Sum of Long-Term Importance
  budgetUsage: number;             // Percentage of cognitive budget used
}
```

## PLN Metrics

PLN reasoning provides:

```typescript
interface PLNStatistics {
  totalRules: number;              // Number of inference rules
  totalResults: number;            // Inference results generated
  averageTruthStrength: number;    // Average conclusion strength
  averageTruthConfidence: number;  // Average conclusion confidence
}
```

## Pattern Miner Metrics

Pattern discovery provides:

```typescript
interface PatternStatistics {
  totalPatterns: number;           // Discovered unique patterns
  totalInstances: number;          // Pattern instances found
  averageSupport: number;          // Average pattern support
  averageConfidence: number;       // Average pattern confidence
  topPattern: FrequentPattern;     // Most interesting pattern
}
```

## Cognitive Loop Status

The cognitive loop provides real-time status:

```typescript
interface CognitiveLoopStatus {
  cycleNumber: number;             // Current cycle count
  isRunning: boolean;              // Loop active state
  totalAtoms: number;              // Current atom count
  totalLinks: number;              // Current link count
  ecanStats: ECANStatistics;
  plnStats: PLNStatistics;
  patternStats: PatternStatistics;
}
```

## Configuration

### ECAN Configuration

```typescript
interface ECANConfig {
  maxSTI: number;                  // Maximum STI value (default: 100)
  minSTI: number;                  // Minimum STI value (default: -100)
  economyFundsPercentage: number;  // Budget percentage (default: 0.1)
  decayRate: number;               // STI decay per cycle (default: 0.95)
  focusThreshold: number;          // Minimum STI for focus (default: 50)
}
```

### Cognitive Loop Configuration

```typescript
interface CognitiveLoopConfig {
  cycleInterval: number;           // Milliseconds between cycles (default: 100)
  maxInferencesPerCycle: number;   // Max rules per cycle (default: 10)
  maxAttentionBudget: number;      // Total attention budget (default: 10000)
  learningRate: number;            // Belief update rate (default: 0.1)
  enableAutoDiscovery: boolean;    // Auto-discover patterns (default: true)
}
```

## Performance Considerations

1. **Cycle Interval**: Larger intervals reduce CPU usage but decrease responsiveness
2. **Max Inferences**: Limits computational load per cycle
3. **Pattern Mining**: Automatically discovers patterns; disable for faster operation
4. **Persistence**: Supabase operations are async; consider batching saves

## Security & Access Control

All database tables implement Row Level Security (RLS):

- Users can only access their own atomspace data
- Service role can perform administrative operations
- Authentication required for all operations

## Advanced Features

### Custom Inference Rules

Add domain-specific inference rules to PLN:

```typescript
const customRule: InferenceRule = {
  id: 'custom-rule',
  name: 'Custom Reasoning Rule',
  preconditions: [/* ... */],
  consequent: { atomType: 'Node' },
  truthFormula: (premises) => {
    // Custom truth calculation
    return { strength: ..., confidence: ... };
  },
  cost: 0.2
};

pln.addRule(customRule);
```

### Custom Patterns

Discover application-specific patterns:

```typescript
const patterns = patternMiner.getPatternsByConfidence(0.85);
const topPatterns = patternMiner.getTopPatterns(10);
const merged = patternMiner.mergePatterns(pattern1Id, pattern2Id);
```

## Monitoring & Debugging

Enable detailed logging:

```typescript
const status = service.getSystemMetrics();
console.log('ECAN:', status.ecanMetrics);
console.log('PLN:', status.plnMetrics);
console.log('Patterns:', status.patternMetrics);
console.log('Cognition:', status.cognitiveStatus);
```

## Best Practices

1. **Initialize early**: Set up cognitive system at application startup
2. **Start judiciously**: Begin cognitive loops when data is loaded
3. **Monitor metrics**: Watch for budget exhaustion and focus drift
4. **Persist regularly**: Save important discoveries to database
5. **Pattern thresholds**: Adjust discovery thresholds for domain requirements
6. **Clean resources**: Always call stopAllSystems() before unmounting

## Troubleshooting

**High CPU Usage**:
- Reduce cycleInterval in CognitiveLoopConfig
- Decrease maxInferencesPerCycle
- Disable pattern auto-discovery if not needed

**Low Pattern Discovery**:
- Increase minSupport and minConfidence in PatternMiner
- Ensure sufficient atoms and links
- Check pattern thresholds

**Database Issues**:
- Verify Supabase credentials and URL
- Check RLS policies in Supabase dashboard
- Ensure user is authenticated

## Future Enhancements

- MOSES (evolutionary program synthesis)
- Embodied agent integration
- Real-time pattern streaming
- Distributed cognitive processing
- Advanced temporal reasoning
