// @req R-005, R-040
// Evidence cards — Appendix B

import { OFFICIAL_CARDS } from "@/data/evidence/official";
import { AIR_QUALITY_CARDS } from "@/data/evidence/air-quality";
import { INDOOR_MASK_CARDS } from "@/data/evidence/indoor-masks";
import { EMISSIONS_CARDS } from "@/data/evidence/emissions";
import { SEED_CARDS } from "@/data/evidence/seed";
import type { EvidenceCard } from "@/data/evidence/schema";

export { EvidenceCardSchema, type EvidenceCard } from "@/data/evidence/schema";

/** Complete list of verified, secondary, and seed evidence cards ordered B-01..B-30. */
export const evidenceCards: readonly EvidenceCard[] = [
  ...OFFICIAL_CARDS,
  ...AIR_QUALITY_CARDS.slice(0, 2),
  ...INDOOR_MASK_CARDS,
  ...AIR_QUALITY_CARDS.slice(2),
  ...EMISSIONS_CARDS,
  ...SEED_CARDS,
];

/** Look up a single evidence card by its id (e.g. "B-01"). */
export function findCard(id: string): EvidenceCard | undefined {
  return evidenceCards.find((c) => c.id === id);
}

/**
 * Full-text search across title, claim, tags, and source.
 * Returns up to `limit` matching cards (default 5).
 */
export function searchCards(query: string, limit = 5): EvidenceCard[] {
  const q = query.toLowerCase();
  return evidenceCards
    .filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.claim.toLowerCase().includes(q) ||
        c.source.toLowerCase().includes(q) ||
        c.tags.some((t) => t.toLowerCase().includes(q)),
    )
    .slice(0, limit);
}

export default evidenceCards;
