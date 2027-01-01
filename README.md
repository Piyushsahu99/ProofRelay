# ProofRelay — evidence before conclusions

A local-first evidence ledger for AI-assisted student research and hackathon teams, prepared for IRYS Prove & Build. Piyush Sahu is the entrant and has approved the open-source release. Research, implementation and testing were AI-assisted with ChatGPT; the prototype does not use an IRYS API or claim a benchmark against IRYS.

## Why it exists

A polished research summary can obscure source relationships, contradictions, unresolved assumptions and who must verify the next decision. ProofRelay makes this information portable, instead of treating a citation as factual verification.

## Features

- Source records with excerpts and optional HTTP(S) links.
- Explicit supports, contradicts and context relationships.
- Deterministic statuses: contested, contradicted, unsubstantiated, synthetic-only, needs-source-link and evidence-linked.
- Human review owner and next action; local browser persistence, JSON import/export and Markdown report export.
- A fictional campus room-change example and a four-claim worked illustration grounded in public NIST, ALCE and W3C provenance references.

## Run locally

Clone/download the repository and open `index.html` in a browser. Alternatively run `python -m http.server 8000` in the repository and visit `http://localhost:8000`. No API keys, backend or runtime dependencies are needed. Select **Load example workspace** or import `evidence-workspace.json`; filter the decisions and export the ledger. Data stays in the browser unless exported. Only share public or synthetic data.

## Test evidence

```sh
node --test test.js
node ui-test.js
```

15 core tests and simulated DOM checks passed. The optional `browser-test.js` requires Playwright and a working Chromium installation; cloud Chromium could not launch because its executable was missing. Actual device, assistive technology and user validation remain outstanding. The evidence-linked status indicates a recorded relationship, not proof of accuracy.

## Research illustration and roadmap

The included four-claim example produces two evidence-linked, one contradicted and one unsubstantiated claim. This is a deterministic illustration based on reviewer-entered relationships, not a factual accuracy benchmark, market survey or claim of traction. Next, test with consenting student teams against a normal shared-document baseline to measure unsupported claims caught and handoff completeness.

## Licence

MIT. No third-party proprietary materials or private account data are included.
