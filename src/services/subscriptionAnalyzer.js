/**
 * Analyzes transactions to identify recurring subscriptions and flag "ghost"
 * subscriptions the user may have forgotten about.
 *
 * Works with both mock data (pre-tagged with isRecurring/group) and raw CSV
 * imports (where recurrence must be inferred from frequency).
 */

// Normalize a merchant name for fuzzy grouping.
// "NETFLIX SUBSCRIPTION" and "Netflix" should map to the same key.
const normalizeMerchant = (name) => {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')         // strip punctuation
    .replace(/\b(subscription|sub|payment|premium|monthly|annual|recurring|pos|transfer|atm|withdrawal|debit|credit|card|online|web|charge)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();
};

export const analyzeSubscriptions = (transactions) => {
  if (!transactions || transactions.length === 0) return [];

  // ──────────────────────────────────────────────
  // STEP 1: Figure out if the data is pre-tagged (mock) or raw (CSV).
  // ──────────────────────────────────────────────
  const hasRecurringTags = transactions.some(tx => tx.isRecurring === true);

  let recurring;

  if (hasRecurringTags) {
    // ── Mock / Pre-tagged path ──
    recurring = transactions.filter(tx => tx.isRecurring);
  } else {
    // ── CSV / Raw path: infer recurrence from frequency ──
    // Group by normalized merchant and keep only those with 2+ occurrences.
    const freq = {};
    transactions.forEach(tx => {
      const key = normalizeMerchant(tx.merchant);
      if (!key) return; // skip empty keys
      if (!freq[key]) freq[key] = [];
      freq[key].push(tx);
    });

    recurring = [];
    Object.values(freq).forEach(group => {
      if (group.length >= 2) {
        // Check the amounts are similar (within 30% of the median).
        // This filters out things like "UBER RIDE" at wildly different prices.
        const amounts = group.map(t => t.amount).sort((a, b) => a - b);
        const median = amounts[Math.floor(amounts.length / 2)];

        // Guard: if median is 0, skip to avoid division-by-zero
        if (median === 0) return;

        const consistent = group.filter(t => Math.abs(t.amount - median) / median < 0.3);

        if (consistent.length >= 2) {
          // Mark these as recurring
          consistent.forEach(tx => { tx.isRecurring = true; });
          recurring.push(...consistent);
        }
      }
    });
  }

  // ──────────────────────────────────────────────
  // STEP 2: Group recurring transactions by merchant.
  // ──────────────────────────────────────────────
  const merchantGroups = {};

  recurring.forEach(tx => {
    const key = normalizeMerchant(tx.merchant);
    if (!merchantGroups[key]) {
      merchantGroups[key] = {
        merchant: tx.merchant,
        category: tx.category,
        group: tx.group || null,
        amount: tx.amount,
        count: 0,
        history: [],
        isGhost: false,
        ghostReason: null
      };
    }
    merchantGroups[key].count++;
    merchantGroups[key].history.push(tx);
    // Use the most recent amount
    merchantGroups[key].amount = tx.amount;
  });

  const subscriptions = Object.values(merchantGroups);

  if (subscriptions.length === 0) return [];

  // ──────────────────────────────────────────────
  // STEP 3: Ghost detection heuristics.
  // ──────────────────────────────────────────────

  // 3a. Group-based duplicate detection (mock data uses `group` tags)
  const categoryCount = {};
  subscriptions.forEach(sub => {
    if (sub.group) {
      categoryCount[sub.group] = (categoryCount[sub.group] || 0) + 1;
    }
  });

  // 3b. Auto-categorize CSV subscriptions using keyword matching
  const serviceCategories = {
    video: ['netflix', 'hulu', 'disney', 'prime video', 'youtube', 'showmax', 'roke', 'iroko', 'dstv', 'gotv', 'startimes'],
    music: ['spotify', 'apple music', 'deezer', 'audiomack', 'boomplay', 'tidal'],
    software: ['adobe', 'microsoft', 'grammarly', 'canva', 'notion', 'chatgpt', 'openai', 'github', 'figma', 'slack'],
    fitness: ['gym', 'fitness', 'bodyfit', 'peloton', 'fitbit'],
    vpn: ['vpn', 'nord', 'express', 'surfshark', 'proton'],
    telecom: ['mtn', 'glo', 'airtel', '9mobile', 'data bundle', 'airtime'],
    cloud: ['aws', 'google cloud', 'azure', 'digitalocean', 'vercel', 'netlify'],
  };

  subscriptions.forEach(sub => {
    if (!sub.group) {
      const lower = sub.merchant.toLowerCase();
      for (const [cat, keywords] of Object.entries(serviceCategories)) {
        if (keywords.some(kw => lower.includes(kw))) {
          sub.group = cat;
          sub.category = cat.charAt(0).toUpperCase() + cat.slice(1);
          break;
        }
      }
    }
  });

  // Recount groups with auto-categories
  const autoCategoryCount = {};
  subscriptions.forEach(sub => {
    if (sub.group) {
      autoCategoryCount[sub.group] = (autoCategoryCount[sub.group] || 0) + 1;
    }
  });

  // Apply heuristics
  subscriptions.forEach(sub => {
    // Heuristic 1: Duplicate service in the same category (strongest signal)
    const groupCount = autoCategoryCount[sub.group] || categoryCount[sub.group] || 0;
    if (sub.group && groupCount > 1) {
      sub.isGhost = true;
      sub.ghostReason = `Duplicate ${sub.category || sub.group} service — you have ${groupCount} in this category`;
    }

    // Heuristic 2: Very short-lived subscription — only 1 occurrence (possible forgotten trial conversion)
    // Changed from <= 2 to === 1 to avoid false-flagging real subscriptions in short date ranges
    if (!sub.isGhost && sub.count === 1) {
      sub.isGhost = true;
      sub.ghostReason = 'Only charged once — possible forgotten trial';
    }

    // Heuristic 3: Suspicious utility keywords
    if (!sub.isGhost && /random|unused|old|test/i.test(sub.merchant)) {
      sub.isGhost = true;
      sub.ghostReason = 'Suspicious name — may be unused';
    }
  });

  return subscriptions.sort((a, b) => b.amount - a.amount);
};
