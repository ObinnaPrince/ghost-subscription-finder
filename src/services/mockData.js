// Generates 6 months of realistic Nigerian transaction data

const generateDates = (monthsAgo, dayOfMonth) => {
  const dates = [];
  const today = new Date();

  for (let i = 0; i < monthsAgo; i++) {
    const date = new Date(today.getFullYear(), today.getMonth() - i, dayOfMonth);
    dates.push(date.toISOString().split('T')[0]);
  }

  return dates;
};

const subscriptions = [
  { merchant: 'Netflix', amount: 4900, category: 'Entertainment', day: 4, months: 6, group: 'video' },
  { merchant: 'Spotify Premium', amount: 2500, category: 'Music', day: 12, months: 6, group: 'music' },
  { merchant: 'Showmax', amount: 2900, category: 'Entertainment', day: 15, months: 6, group: 'video' }, // Duplicate category!
  { merchant: 'BodyFit Gym', amount: 15000, category: 'Health', day: 1, months: 6 },
  { merchant: 'Adobe Creative Cloud', amount: 17500, category: 'Software', day: 22, months: 6 },
  { merchant: 'Random VPN Service', amount: 1500, category: 'Software', day: 28, months: 4 }, // Forgotten VPN
  { merchant: 'YouTube Premium', amount: 1100, category: 'Entertainment', day: 5, months: 6, group: 'video' },
  { merchant: 'Boomplay Music', amount: 1000, category: 'Music', day: 8, months: 3, group: 'music' }, // Duplicate music
  { merchant: 'ChatGPT Plus', amount: 6500, category: 'Software', day: 10, months: 2 }, // Probably a ghost!
];

const oneOffMerchants = [
  'Shoprite Lekki', 'Chicken Republic', 'Uber Ride', 'Jumia Order',
  'Total Fuel Station', 'Kilimanjaro Restaurant', 'POS Transfer',
  'Market Purchase', 'Bolt Ride', 'Dominos Pizza',
];

export const generateMockTransactions = () => {
  const transactions = [];
  let idCounter = 1;

  // Add recurring transactions
  subscriptions.forEach(sub => {
    const dates = generateDates(sub.months, sub.day);
    dates.forEach(date => {
      transactions.push({
        id: `tx-${idCounter++}`,
        date,
        merchant: sub.merchant,
        amount: sub.amount,
        category: sub.category,
        isRecurring: true,
        group: sub.group || null
      });
    });
  });

  // Add random one-off transactions to create noise
  const today = new Date();
  for (let i = 0; i < 150; i++) {
    const randomDaysAgo = Math.floor(Math.random() * 180);
    const date = new Date(today.getTime() - randomDaysAgo * 24 * 60 * 60 * 1000);
    const randomMerchant = oneOffMerchants[Math.floor(Math.random() * oneOffMerchants.length)];
    const randomAmount = Math.floor(Math.random() * 25000 + 500);

    transactions.push({
      id: `tx-${idCounter++}`,
      date: date.toISOString().split('T')[0],
      merchant: randomMerchant,
      amount: randomAmount,
      category: 'General',
      isRecurring: false
    });
  }

  // Sort by date descending
  return transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
};
