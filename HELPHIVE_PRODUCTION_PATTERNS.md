# HelpHive Big Tech Production Architecture & Codification Blueprint

> **Purpose**: A reference guide and codification roadmap extracting the 5 core, project-agnostic production engineering patterns developed in HelpHive. Use this document post-launch to inject these standards directly into global `GEMINI.md` and domain skills.

---

## 1. The 4-Tier Lifecycle Standard (`@lifecycle` + `SYSTEM_MAP.md`)

### The Problem It Solves
In fast-moving codebases, developers and AI agents suffer from **"Zombie Feature Hallucination"**:
- Accidentally refactoring, editing, or reviving code written for a future roadmap phase.
- Prematurely connecting half-built roadmap components into the MVP launch path.
- Deleting dormant features that were intentionally parked for Phase 2.

### The Invariant
Every screen, major component, and utility must declare its lifecycle status in a standardized top-of-file header comment:

```javascript
/**
 * ============================================================================
 * @lifecycle [LIVE | FUTURE | REPURPOSED | ARCHIVE]
 * @status Active in production launch flow.
 * 
 * Purpose:
 * <1-2 sentences on what this subsystem does>
 * 
 * Invariants:
 * - <Non-negotiable rule 1>
 * - <Non-negotiable rule 2>
 * ============================================================================
 */
```

### The 4 Tiers Defined
| Tier | Definition | AI / Developer Rule |
| :--- | :--- | :--- |
| **`[LIVE]`** | In active production or MVP launch path right now. | Actively maintained, tested, and optimized. |
| **`[FUTURE]`** | Fully built & tested; dormant for Phase 2 roadmap/scale. | Strictly frozen. NEVER prioritize or wire during MVP. |
| **`[REPURPOSED]`** | Proven foundations from earlier eras adapted for new models. | Preserved with clear origin context. |
| **`[ARCHIVE]`** | Quarantined in `src/archive/` for algorithmic reference. | Strictly forbidden from being imported anywhere. |

### Companion Asset: `SYSTEM_MAP.md` (SSOT)
A root markdown table tracking every screen, utility, modal, and database RPC with its lifecycle state so any new engineer or agent understands the system boundary in 10 seconds.

---

## 2. Quarantined Reference Vault (`src/archive/` + Zero-Import Quarantine)

### The Problem It Solves
Developers often delete complex, non-trivial algorithms (matching engines, liquidity math, acronym generators) when simplifying for MVP, losing days of intellectual property. Conversely, leaving dead code in active directories causes bundle bloat and accidental imports.

### The Invariant
- Complex non-MVP mechanics are moved to `src/archive/<name>.archive.js`.
- **The Non-Negotiable Quarantine**: Active production code (`src/screens`, `src/components`, `src/utils`) is **strictly forbidden** from importing anything from `src/archive/`.
- Automated test assertion guarantees zero bundle leakage.

---

## 3. Automated Codebase Invariant Test Engine (`codebaseInvariants.test.js`)

### The Problem It Solves
Architectural guidelines in READMEs are routinely ignored. Big Tech teams enforce architecture through automated, sub-50ms deterministic tests.

### The Invariant
A fast unit test runs on `npm test` verifying repository structural integrity:

```javascript
describe('Codebase Architectural Invariants', () => {
  it('guarantees ZERO imports from src/archive/ into active production code', () => {
    const archiveLeakRegex = /from\s+['"][^'"]*archive[^'"]*['"]/;
    // Recursively scans src/, excluding archive/ itself
    // Asserts 0 regex matches
  });

  it('guarantees all Core Screens have @lifecycle header annotations', () => {
    // Verifies registered screen files contain '@lifecycle'
  });

  it('guarantees all Architecture SSOT Pillar Theses exist on disk', () => {
    // Verifies SYSTEM_MAP.md and architecture docs exist with zero broken paths
  });
});
```

---

## 4. Guest Mode (Pure Paint / Zero Storage) Invariant

### The Problem It Solves
Forcing users to sign up before seeing the product kills conversion. However, naive guest modes create thousands of ghost/orphan rows in the database, pollute `localStorage`, and cause foreign key collision bugs.

### The Invariant
1. **Pure Paint**: First-time visitors experience the full visual product in < 2 seconds without a login wall.
2. **Zero Storage**: Guest browsing must be **100% in-memory read-only**:
   - Strictly forbidden from writing orphan rows to the database.
   - Strictly forbidden from persisting mock IDs to `localStorage`.
3. **Mutation Gate**: Only when the guest attempts an **active state mutation** (e.g. placing an order, deploying a listing, toggling stock, checking out) does the app trigger an inline non-blocking Auth Modal (`openLoginModal`).

---

## 5. Pure Logic Engines vs. Thin View Shells

### The Problem It Solves
Embedding business logic, pricing math, distance calculations, or safety policies directly inside React JSX hooks results in massive components (>600 lines), slow rendering, and impossible unit testing.

### The Invariant
- **`src/utils/` (Pure Deterministic Engines)**: All domain calculations, safety filters, regex parsers, and data mappers are written as pure functions with zero React dependencies, zero DOM access, and zero network side-effects.
- **`src/screens/` & `src/components/` (Thin View Shells)**: Focus strictly on presentation, user events, and calling pure engines.
- **Result**: 100% of critical business rules can be verified via headless tests in <10ms without mocking browsers or React context.

---

## 6. Target Codification Routing Table (For Later Implementation)

When ready to lock these into the system:

| Invariant | Target Codification Location | Method |
| :--- | :--- | :--- |
| **The 4-Tier Lifecycle Standard** | `C:\Users\AKKALA HEMANTH REDDY\.gemini\GEMINI.md` | Add to Section 1 (Pre-Completion Invariants) |
| **Guest Mode Zero-Storage** | `C:\Users\AKKALA HEMANTH REDDY\.gemini\GEMINI.md` | Add to Section 5 (Production Architecture) |
| **Quarantined Reference Vault** | `config/skills/ground-up-engineering-protocol` | Enrich Milestone Archiving protocol |
| **Codebase Invariants Test Engine** | `config/skills/shift-left-verification` | Add to Milestone Verification Gates |
| **Pure Logic Engine Isolation** | `config/skills/production-performance-and-efficiency`| Add to Architectural Rigor rules |
