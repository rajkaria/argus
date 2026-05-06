export function LiveAttestation() {
  return (
    <section className="border-t border-[var(--color-border)] py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-[var(--color-accent)]">
              Anatomy of a decision
            </p>
            <h2 className="mt-3 text-4xl font-medium tracking-tight">
              Every trade ships with a receipt the universe can verify.
            </h2>
            <p className="mt-5 text-pretty leading-relaxed text-[var(--color-fg-muted)]">
              An <span className="text-[var(--color-fg)]">ArgusAttestation</span> is a CBOR
              envelope bound to the agent&rsquo;s ERC-8004 identity. It pins the model the agent
              ran, the prompt it received, the inputs it observed, and the exact calldata it
              produced. The on-chain verifier rejects any drift before a single token moves.
            </p>
            <ul className="mt-8 space-y-3 text-sm">
              {steps.map((s, i) => (
                <li key={s.title} className="flex gap-4">
                  <div className="font-mono text-[10px] text-[var(--color-fg-subtle)]">
                    {String(i + 1).padStart(2, "0")}
                  </div>
                  <div>
                    <div className="font-medium">{s.title}</div>
                    <div className="text-[var(--color-fg-muted)]">{s.body}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)]/40">
              <div className="flex items-center justify-between border-b border-[var(--color-border)] px-4 py-3 text-xs font-mono">
                <div className="flex items-center gap-2 text-[var(--color-fg-muted)]">
                  <span className="eye" />
                  attestation #48217
                </div>
                <div className="text-[var(--color-success)]">verified ✓</div>
              </div>
              <pre className="overflow-x-auto px-4 py-4 text-[12px] leading-relaxed text-[var(--color-fg)]">
{`{
  "version": 1,
  "agent_id": 42,                              // ERC-8004 token
  "mandate_id": "0x7c3a…stable-yield-usdy",
  "decision_id": "0x9e8b…7f31",                // replay-protected
  "model_hash": "0xa1b2…claude-sonnet",
  "prompt_hash": "0x33ef…hyacinth-v1",
  "inputs_root": "0x9c14…pyth+state+signal",
  "calldata_hash": "0x5d77…pendle-rollover",
  "venue": "0xabcd…Pendle PT-USDY",
  "asset_in": "0x…USDY",  "amount_in": 10000_000000,
  "asset_out": "0x…PT-USDY",  "min_amount_out": 9970_000000,
  "risk_check": 0b0000111110111111,            // mandate compliance
  "tee_quote": "0x04bd…",                      // Intel TDX, DCAP-verified
  "signature": "0x…",                          // enclave key
}`}
              </pre>
              <div className="flex items-center justify-between gap-3 border-t border-[var(--color-border)] px-4 py-3 text-[11px] font-mono text-[var(--color-fg-muted)]">
                <span>verifier ✓ TDX quote · ✓ signature · ✓ mandate · ✓ replay</span>
                <a className="text-[var(--color-accent)] hover:text-white" href="#">
                  Verify it yourself →
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const steps = [
  {
    title: "Agent decides inside a TEE",
    body: "Phala Dstack enclave reads vault state, oracles, and signals. The model produces a calldata payload.",
  },
  {
    title: "Runtime builds the envelope",
    body: "CBOR-encodes model_hash, prompt_hash, inputs_root, outputs_root, calldata_hash, risk_check, and TEE quote. Signs with the enclave key.",
  },
  {
    title: "Attestation publishes to Mantle DA",
    body: "Full envelope hits Mantle DA; digest hits the L2 — at a fraction of the cost of L1 storage.",
  },
  {
    title: "On-chain verifier gates the trade",
    body: "AttestationVerifier.verify() validates the quote, the signature, and the mandate-compliance bitfield. If anything is off, the bond is slashed automatically.",
  },
];
