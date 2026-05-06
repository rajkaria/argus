import {
  bigint,
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  smallint,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/**
 * Indexer Postgres schema. Drizzle defines tables here; migrations are generated under
 * `drizzle/` via `pnpm --filter @argus/indexer db:generate`.
 *
 * Conventions:
 *  - on-chain numeric values stored as `bigint` (Postgres int8); when value can exceed int8,
 *    store as `text` and coerce in app layer (none yet but be aware).
 *  - addresses + bytes32 stored as `text` (lowercased 0x-hex) so JOINs are trivial.
 *  - all tables have `created_at` for forensic trail.
 */

export const agents = pgTable(
  "agents",
  {
    id: text("id").primaryKey(), // ERC-8004 token id, decimal string for safety
    owner: text("owner").notNull(),
    modelHash: text("model_hash").notNull(),
    promptHash: text("prompt_hash").notNull(),
    metadataUri: text("metadata_uri").notNull(),
    enclaveSigner: text("enclave_signer").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    ownerIdx: index("agents_owner_idx").on(t.owner),
  }),
);

export const mandates = pgTable("mandates", {
  id: text("id").primaryKey(), // mandateId hex
  vault: text("vault").notNull().unique(),
  name: text("name").notNull(),
  underlying: text("underlying").notNull(),
  specJson: jsonb("spec_json").notNull(),
  totalAumCap: bigint("total_aum_cap", { mode: "bigint" }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const agentBonds = pgTable(
  "agent_bonds",
  {
    agentId: text("agent_id")
      .notNull()
      .references(() => agents.id),
    vault: text("vault")
      .notNull()
      .references(() => mandates.vault),
    bond: bigint("bond", { mode: "bigint" }).notNull(),
    active: boolean("active").notNull().default(true),
    joinedAt: timestamp("joined_at", { withTimezone: true }).notNull().defaultNow(),
    retiredAt: timestamp("retired_at", { withTimezone: true }),
  },
  (t) => ({
    pk: uniqueIndex("agent_bonds_pk").on(t.agentId, t.vault),
  }),
);

export const attestations = pgTable(
  "attestations",
  {
    decisionId: text("decision_id").primaryKey(),
    agentId: text("agent_id").notNull(),
    mandateId: text("mandate_id").notNull(),
    blockCommit: bigint("block_commit", { mode: "bigint" }).notNull(),
    expiresAt: bigint("expires_at", { mode: "bigint" }).notNull(),
    modelHash: text("model_hash").notNull(),
    promptHash: text("prompt_hash").notNull(),
    inputsRoot: text("inputs_root").notNull(),
    outputsRoot: text("outputs_root").notNull(),
    calldataHash: text("calldata_hash").notNull(),
    venue: text("venue").notNull(),
    riskCheck: smallint("risk_check").notNull(),
    nonce: bigint("nonce", { mode: "bigint" }).notNull(),
    daPointer: text("da_pointer").notNull(),
    txHash: text("tx_hash"),
    accepted: boolean("accepted").notNull(),
    failureCode: smallint("failure_code"),
    receivedAt: timestamp("received_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    byAgent: index("attestations_agent_idx").on(t.agentId, t.receivedAt),
    byMandate: index("attestations_mandate_idx").on(t.mandateId, t.receivedAt),
  }),
);

export const pnlEvents = pgTable(
  "pnl_events",
  {
    id: text("id").primaryKey(), // ulid
    agentId: text("agent_id").notNull(),
    mandateId: text("mandate_id").notNull(),
    decisionId: text("decision_id"),
    pnl: bigint("pnl", { mode: "bigint" }).notNull(), // signed, in vault underlying min units
    closedAt: timestamp("closed_at", { withTimezone: true }).notNull(),
  },
  (t) => ({
    byAgentMandate: index("pnl_agent_mandate_idx").on(t.agentId, t.mandateId, t.closedAt),
  }),
);

export const reputationSnapshots = pgTable(
  "reputation_snapshots",
  {
    id: text("id").primaryKey(),
    agentId: text("agent_id").notNull(),
    mandateId: text("mandate_id").notNull(),
    sharpe90d: integer("sharpe_90d").notNull(),
    sortino90d: integer("sortino_90d").notNull(),
    attestSuccessBps: smallint("attest_success_bps").notNull(),
    slashCount180d: integer("slash_count_180d").notNull(),
    breachCount180d: integer("breach_count_180d").notNull(),
    bondedStake: bigint("bonded_stake", { mode: "bigint" }).notNull(),
    score: integer("score").notNull(),
    cid: text("cid").notNull(),
    takenAt: timestamp("taken_at", { withTimezone: true }).notNull(),
  },
  (t) => ({
    byAgentMandate: index("rep_agent_mandate_idx").on(t.agentId, t.mandateId, t.takenAt),
  }),
);

export const allocatorCommits = pgTable(
  "allocator_commits",
  {
    id: text("id").primaryKey(), // ulid
    vault: text("vault").notNull(),
    commitHash: text("commit_hash").notNull(),
    commitBlock: bigint("commit_block", { mode: "bigint" }).notNull(),
    revealedAt: timestamp("revealed_at", { withTimezone: true }),
    weightsJson: jsonb("weights_json"),
    nonce: text("nonce"),
    expired: boolean("expired").notNull().default(false),
  },
  (t) => ({
    byVault: index("alloc_vault_idx").on(t.vault, t.commitBlock),
  }),
);

export const slashes = pgTable(
  "slashes",
  {
    id: text("id").primaryKey(),
    agentId: text("agent_id").notNull(),
    vault: text("vault").notNull(),
    reason: smallint("reason").notNull(),
    bps: integer("bps").notNull(),
    amount: bigint("amount", { mode: "bigint" }).notNull(),
    evidence: text("evidence").notNull(),
    txHash: text("tx_hash").notNull(),
    challengeOpenedBy: text("challenge_opened_by"),
    upheld: boolean("upheld"),
    occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull(),
  },
  (t) => ({
    byAgent: index("slashes_agent_idx").on(t.agentId, t.occurredAt),
  }),
);
