# ClauseLens

> **Academic Title:** AI-Powered Policy Compliance Assessment System Using Retrieval-Augmented Generation (RAG)

ClauseLens is a full-stack, audit-grade compliance evaluation system designed to compare high-level institutional policies against operational Standard Operating Procedures (SOPs). It surfaces compliance gaps, quotes traceable ground-truth evidence, and enforces strict zero-hallucination verification through an in-memory BM25 retrieval index and server-side substring grounding.

---

## 🏛️ System Architecture

ClauseLens implements a 6-stage compliance verification pipeline:

```
[Reference Policy]              [Submitted Procedure SOP]
        │                                   │
        ▼                                   ▼
Line-by-Line Clause                 Paragraph Windowing &
Segmentation (REQ-xx)               Offset Indexing (EV-xx)
        │                                   │
        │                        ┌──────────┴──────────┐
        │                        ▼                     ▼
        │               In-Memory BM25 Index      Character Offsets
        │               (k1=1.5, b=0.75)          (For Source Viewer)
        │                        │
        └────────────┬───────────┘
                     ▼
           Top-3 Chunk Retrieval
        (Zero-hit Gating: no LLM call)
                     │
                     ▼
      Structured LLM Evaluation (Gemini)
     (Untrusted Input Security Sandbox)
                     │
                     ▼
      Server-Side Grounding Verification
     ├─ Citation ID match check
     ├─ Verbatim substring verification
     └─ Hallucination downgrade guard
                     │
                     ▼
      Deterministic Metric Formulation
          Score = round(100 × Met / Total)
                     │
                     ▼
  Interactive Workspace & Downloadable Report
```

---

## 🛡️ Strict Compliance Rubric & Grounding Contract

1. **MET**:
   - Requires explicit, documentary proof in the retrieved evidence confirming operational fulfillment.
   - Requires an exact, verbatim quotation grounded in a retrieved chunk.
2. **GAP**:
   - Requires an explicit operational contradiction or numerical shortfall against the reference policy (e.g., SOP mandates 90 days retention where policy requires 30 days).
   - Requires an exact, verbatim quotation grounded in a retrieved chunk.
3. **INSUFFICIENT EVIDENCE**:
   - Assigned when the procedure is silent, ambiguous, or lacks operational criteria.
   - **Crucial Rule:** Absence of evidence is *never* assumed to be a violation.
4. **Anti-Hallucination Downgrade Guard**:
   - If an LLM attempts to claim `MET` or `GAP` without a valid citation or with a non-verbatim quote, the server automatically downgrades the status to `INSUFFICIENT` and logs an integrity note in the audit report.

---

## 📊 Pre-Loaded Baseline Assessment

The system launches directly into an interactive worked baseline titled **"Campus data handling"** (`POL-2024-DH` vs `SOP-RES-09`):
- **REQ-01 (Retention):** 30 days vs 90 days in SOP $\rightarrow$ **GAP** (Selected by default)
- **REQ-02 (MFA):** Mandatory hardware MFA $\rightarrow$ **MET**
- **REQ-03 (Encryption):** AES-256 at rest & TLS 1.3 in transit $\rightarrow$ **MET**
- **REQ-04 (Consent):** Written participant consent $\rightarrow$ **MET**
- **REQ-05 (Incidents):** 24 hours vs 48 hours in SOP $\rightarrow$ **GAP**
- **REQ-06 (Access Reviews):** Quarterly privilege reviews omitted in SOP $\rightarrow$ **INSUFFICIENT EVIDENCE**
- **Overall Score:** 3 / 6 Met = **50% Met**

Users can click **Use example** in the `+ New assessment` modal to inspect, customize, or re-run this exact assessment through real Gemini Flash inference.

---

## 🚀 Local Setup & Installation

### Prerequisites
- Node.js $\ge 20$
- npm $\ge 10$
- Gemini API Key (configured via `GEMINI_API_KEY` in environment or AI Studio Secrets)

### Commands

```bash
# 1. Clone repository
git clone <repo-url>
cd clauselens

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env
# Set GEMINI_API_KEY="your_api_key_here"

# 4. Run automated test suite
npm test

# 5. Start full-stack development server
npm run dev
```

The application will be running on `http://localhost:3000`.

---

## 🧪 Automated Test Suite

ClauseLens includes comprehensive unit and integration tests in `tests/rag.test.ts`:
- **Test 1:** Policy requirement and procedure chunk segmentation accuracy.
- **Test 2:** BM25 lexical ranking and top-k retrieval accuracy against specific policy controls.
- **Test 3:** Missing evidence handling (zero hits correctly gated to `INSUFFICIENT`).
- **Test 4:** Bad citation detection and quote hallucination downgrade guards.
- **Test 5:** Deterministic scoring formulation ($0\%$, $50\%$, and $100\%$ validation).

Run tests with:
```bash
npm test
```

---

## ⚠️ System Limitations & Assumptions

1. **Text-Based Documents Only:** The system ingests plain text, Markdown, and text-based PDFs via `pdfjs-dist`. Scanned or rasterized image PDFs lacking an OCR text layer are detected and rejected with user guidance.
2. **Lexical Retrieval Windowing:** BM25 operates on paragraph/sentence chunks. Complex policies requiring multi-hop reasoning across remote appendices may require manual chunk cross-referencing.
3. **Local Session Persistence:** Assessment history is stored locally in the browser's session storage. No external third-party databases or telemetry trackers are utilized.
