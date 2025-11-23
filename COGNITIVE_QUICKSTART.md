# Cognitive System Quick Start

Get the OpenCog cognitive system running in 5 minutes.

## 1. Initialize the System

```typescript
import { createCognitiveService } from './services/cognitiveService';

const cognitiveService = createCognitiveService();

// Optional: Enable Supabase persistence
await cognitiveService.initializeCognitiveSystem(
  process.env.VITE_SUPABASE_URL,
  process.env.VITE_SUPABASE_ANON_KEY,
  currentUserId
);
```

## 2. Add Data

```typescript
// Create atoms
const atoms = [
  {
    id: 'atom-1',
    type: 'ConceptNode',
    name: 'Supply Chain',
    strength: 0.9,
    confidence: 0.95
  },
  // ... more atoms
];

// Create links
const links = [
  {
    id: 'link-1',
    type: 'EvaluationLink',
    outgoingSet: ['atom-1', 'atom-2'],
    strength: 0.8,
    confidence: 0.85
  },
  // ... more links
];

cognitiveService.addAtomsToSpace(atoms);
cognitiveService.addLinksToSpace(links);
```

## 3. Start Cognitive Processing

```typescript
// Begin autonomous cognitive loop
cognitiveService.startCognitiveLearning();

// The system now:
// - Allocates attention (ECAN)
// - Performs inference (PLN)
// - Discovers patterns
// - Updates beliefs
// - Manages resources
```

## 4. Monitor System

```typescript
// Get current metrics
const metrics = cognitiveService.getSystemMetrics();

console.log('Total Atoms:', metrics.totalAtoms);
console.log('ECAN Budget Usage:', metrics.ecanMetrics.budgetUsage + '%');
console.log('Average Inference Confidence:', metrics.plnMetrics.averageTruthConfidence);
console.log('Discovered Patterns:', metrics.patternMetrics.totalPatterns);
console.log('Cognitive Cycle:', metrics.cognitiveStatus.cycleNumber);
```

## 5. Extract Insights

```typescript
// Get atoms currently being focused on
const attentionalFocus = cognitiveService.getAttentionalFocus();
console.log('Current Focus:', attentionalFocus);

// Find anomalies
const anomalies = cognitiveService.getAnomalies(0.3);
console.log('Anomalies Found:', anomalies);

// Get discovered patterns
const patterns = cognitiveService.getDiscoveredPatterns();
console.log('Patterns:', patterns);
```

## 6. Save & Load

```typescript
// Save to database
await cognitiveService.persistToDatabase();

// Load from database
await cognitiveService.loadFromDatabase();
```

## 7. Cleanup

```typescript
// Stop all cognitive processes
cognitiveService.stopCognitiveLearning();
```

## Complete Example

```typescript
async function runCognitiveAnalysis() {
  // Initialize
  const service = createCognitiveService();
  await service.initializeCognitiveSystem(
    process.env.VITE_SUPABASE_URL,
    process.env.VITE_SUPABASE_ANON_KEY,
    userId
  );

  // Load supply chain data
  const nodes = await fetchSupplyChainNodes();
  const edges = await fetchSupplyChainEdges();

  // Add to cognitive system
  service.addAtomsToSpace(nodes);
  service.addLinksToSpace(edges);

  // Start processing
  service.startCognitiveLearning();

  // Let it learn
  await new Promise(resolve => setTimeout(resolve, 10000));

  // Analyze results
  const metrics = service.getSystemMetrics();
  const focus = service.getAttentionalFocus();
  const patterns = service.getDiscoveredPatterns();
  const anomalies = service.getAnomalies();

  // Save findings
  await service.persistToDatabase();

  // Cleanup
  service.stopCognitiveLearning();

  return {
    metrics,
    focus,
    patterns,
    anomalies
  };
}
```

## Key Components

| Component | Purpose | File |
|-----------|---------|------|
| **ECAN** | Attention allocation & resource management | `ecan.ts` |
| **PLN** | Probabilistic reasoning & inference | `pln.ts` |
| **PatternMiner** | Pattern discovery & anomaly detection | `patternMiner.ts` |
| **CognitiveLoop** | Main autonomous processing cycle | `cognitiveLoop.ts` |
| **SupabaseStore** | Persistent knowledge storage | `supabaseStore.ts` |
| **CognitiveService** | High-level API | `cognitiveService.ts` |

## Configuration Tuning

### For Real-Time Performance
```typescript
const config = {
  cycleInterval: 50,           // Faster cycles
  maxInferencesPerCycle: 5,    // Less computation per cycle
  enableAutoDiscovery: false   // Disable pattern mining
};
```

### For Deep Analysis
```typescript
const config = {
  cycleInterval: 500,          // Slower, deeper cycles
  maxInferencesPerCycle: 20,   // More reasoning
  enableAutoDiscovery: true    // Find patterns
};
```

## Metrics Explained

**ECAN**:
- `focusSize`: How many atoms in attentional focus (top 10%)
- `averageSTI`: Average immediate importance
- `budgetUsage`: Percentage of cognitive resources used

**PLN**:
- `averageTruthStrength`: How strong conclusions are
- `averageTruthConfidence`: How confident conclusions are

**Patterns**:
- `totalPatterns`: Unique structures discovered
- `averageSupport`: How common patterns are
- `averageConfidence`: Pattern reliability

## Troubleshooting

**Nothing happening?**
- Check that atoms/links were added
- Verify cognitive loop started
- Monitor metrics for activity

**High CPU?**
- Increase `cycleInterval`
- Decrease `maxInferencesPerCycle`
- Disable pattern discovery

**No patterns?**
- Ensure sufficient diverse atoms
- Lower confidence thresholds
- Run longer

## Next Steps

- Read full [OPENCOG_INTEGRATION.md](./OPENCOG_INTEGRATION.md)
- Explore custom inference rules
- Integrate domain-specific patterns
- Connect to application UI
