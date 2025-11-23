# Deployment & Setup Guide

## Environment Setup

### Supabase Configuration

1. **Create Supabase Project**
   - Go to https://supabase.com
   - Create new project
   - Get your project URL and anonymous key

2. **Configure Environment Variables**
   ```bash
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_anon_key
   ```

3. **Run Database Migrations**
   - Migrations are automatically applied via MCP tools
   - Tables are created with proper RLS policies
   - All indexes are set up for optimal performance

### Local Development

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start Development Server**
   ```bash
   npm run dev
   ```

3. **Build for Production**
   ```bash
   npm run build
   ```

## System Integration

### 1. Initialize Cognitive System

```typescript
import { createCognitiveService } from './services/cognitiveService';

const cognitiveService = createCognitiveService();
await cognitiveService.initializeCognitiveSystem(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
  currentUserId
);
```

### 2. Load Your Data

```typescript
const atoms = await loadYourAtoms();
const links = await loadYourLinks();

cognitiveService.addAtomsToSpace(atoms);
cognitiveService.addLinksToSpace(links);
```

### 3. Start Processing

```typescript
cognitiveService.startCognitiveLearning();
```

### 4. Monitor & Analyze

```typescript
const metrics = cognitiveService.getSystemMetrics();
const patterns = cognitiveService.discoverPatternsInData();
const focus = cognitiveService.getAttentionalFocus();
const anomalies = cognitiveService.getAnomalies();
```

### 5. Save Results

```typescript
await cognitiveService.persistToDatabase();
```

## Performance Tuning

### For Web Applications

```typescript
const cognitiveConfig = {
  cycleInterval: 500,        // Slower cycles to reduce CPU
  maxInferencesPerCycle: 5,  // Limit reasoning
  enableAutoDiscovery: false // Disable pattern mining
};
```

### For Data Analysis

```typescript
const cognitiveConfig = {
  cycleInterval: 50,         // Fast cycles for quick analysis
  maxInferencesPerCycle: 20, // Deep reasoning
  enableAutoDiscovery: true  // Find patterns
};
```

### For Real-Time Systems

```typescript
const cognitiveConfig = {
  cycleInterval: 100,        // Balanced cycle time
  maxInferencesPerCycle: 10, // Moderate reasoning
  enableAutoDiscovery: false // Disable for speed
};
```

## Scaling Considerations

### Single Instance
- Up to ~10,000 atoms
- Cycles: 100-500ms
- Storage: Local browser memory + Supabase

### Multi-User
- Separate atomspace per user
- RLS ensures data isolation
- Database handles concurrent access
- Consider connection pooling

### Large Scale
- Distribute atoms across multiple instances
- Use pattern caching
- Implement approximate reasoning
- Consider edge deployment

## Monitoring & Observability

### System Metrics

```typescript
const metrics = cognitiveService.getSystemMetrics();

// ECAN
console.log('Attention Budget Used:', metrics.ecanMetrics.budgetUsage + '%');
console.log('Average STI:', metrics.ecanMetrics.averageSTI);

// PLN
console.log('Inferences Applied:', metrics.plnMetrics.totalResults);
console.log('Avg Confidence:', metrics.plnMetrics.averageTruthConfidence);

// Patterns
console.log('Patterns Discovered:', metrics.patternMetrics.totalPatterns);

// Loop
console.log('Cycle:', metrics.cognitiveStatus.cycleNumber);
```

### Logging Strategy

```typescript
// Start of each cycle
console.log(`[Cycle ${cycleNum}] Processing...`);

// After each phase
console.log(`[Attention] Focus size: ${focus.length}`);
console.log(`[Inference] Applied ${rulesApplied} rules`);
console.log(`[Learning] Updated ${updatedAtoms} beliefs`);

// Summary
console.log(`[Metrics] ECAN: ${budgetUsage}%, PLN: ${ruleCount}, Patterns: ${patternCount}`);
```

## Troubleshooting

### High Memory Usage
- Reduce atom count
- Increase cycle interval
- Disable pattern discovery
- Implement pagination

### High CPU Usage
- Increase cycle interval
- Reduce maxInferencesPerCycle
- Disable pattern auto-discovery
- Use approximate reasoning

### Low Pattern Quality
- Increase minSupport threshold
- Reduce minConfidence threshold
- Ensure diverse atom types
- Run longer

### Database Issues
- Verify Supabase credentials
- Check RLS policies in dashboard
- Ensure user is authenticated
- Monitor query performance

### No Convergence
- Increase learning rate
- Check data quality
- Verify pattern discovery settings
- Increase cycle count

## Production Deployment

### 1. Pre-Production Checklist
- [ ] Environment variables configured
- [ ] Database migrations tested
- [ ] RLS policies verified
- [ ] Performance profiled
- [ ] Metrics collection working

### 2. Deployment Steps
```bash
# Build for production
npm run build

# Run tests
npm run lint

# Deploy to hosting
# (Your hosting provider commands)
```

### 3. Post-Deployment
- [ ] Monitor error logs
- [ ] Watch system metrics
- [ ] Test user scenarios
- [ ] Verify data persistence
- [ ] Check database performance

### 4. Ongoing Maintenance
- Monitor cognitive metrics
- Review discovered patterns
- Adjust configuration as needed
- Backup database regularly
- Update dependencies

## API Reference

### CognitiveService

```typescript
interface CognitiveService {
  // Initialization
  initializeCognitiveSystem(url, key, userId): Promise<boolean>
  
  // Data Management
  addAtomsToSpace(atoms: Atom[]): void
  addLinksToSpace(links: Link[]): void
  
  // Processing
  startCognitiveLearning(): void
  stopCognitiveLearning(): void
  
  // Analysis
  discoverPatternsInData(): any[]
  getAttentionalFocus(): Atom[]
  getAnomalies(threshold?: number): any[]
  getDiscoveredPatterns(): any[]
  
  // Monitoring
  getSystemMetrics(): SystemMetrics
  
  // Persistence
  persistToDatabase(): Promise<boolean>
  loadFromDatabase(): Promise<boolean>
}
```

## Security Best Practices

1. **Never expose secrets**
   - Use environment variables
   - Never commit credentials
   - Rotate keys regularly

2. **Validate input data**
   - Check atom structure
   - Verify link connectivity
   - Sanitize user input

3. **Implement access control**
   - RLS policies protect data
   - Users only see their data
   - Admin operations logged

4. **Monitor for anomalies**
   - Track unusual pattern discovery
   - Alert on budget exhaustion
   - Monitor inference quality

## Backup & Recovery

### Database Backup

```typescript
// Regular backups via Supabase
// See Supabase documentation for automated backups

// Manual backup
const atoms = await supabaseStore.loadAtoms();
const links = await supabaseStore.loadLinks();
const patterns = await supabaseStore.loadPatterns();

// Save to file
JSON.stringify({ atoms, links, patterns });
```

### Data Recovery

```typescript
// Load from backup file
const backup = JSON.parse(backupContent);

for (const atom of backup.atoms) {
  await supabaseStore.saveAtom(atom);
}

for (const link of backup.links) {
  await supabaseStore.saveLink(link);
}
```

## Support & Resources

- **Documentation**: See OPENCOG_INTEGRATION.md
- **Quick Start**: See COGNITIVE_QUICKSTART.md
- **Implementation**: See IMPLEMENTATION_SUMMARY.md
- **GitHub**: [Your repository]
- **Issues**: [Your issue tracker]

## Version History

- v1.0.0 - Initial release with full ECAN, PLN, Pattern Mining, and Cognitive Loop

---

For technical support, refer to the comprehensive documentation or contact the development team.
