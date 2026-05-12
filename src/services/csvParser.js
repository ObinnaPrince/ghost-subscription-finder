import Papa from 'papaparse';

const MAX_FILE_SIZE_MB = 10;

export const parseCSV = (file) => {
  return new Promise((resolve, reject) => {
    // Guard: file size
    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      return reject(new Error(`File is too large (${(file.size / 1024 / 1024).toFixed(1)}MB). Maximum allowed is ${MAX_FILE_SIZE_MB}MB.`));
    }

    Papa.parse(file, {
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const rawData = results.data; // Array of arrays because header is false by default
          if (rawData.length === 0) {
            return reject(new Error('CSV file is empty.'));
          }

          // Many banks have meta-data at the top (Account Name, Date Range)
          // We need to find the actual header row by scanning the first 40 rows.
          let headerRowIndex = -1;
          let dateIndex = -1;
          let descIndex = -1;
          let amountIndex = -1;
          let debitIndex = -1;

          for (let i = 0; i < Math.min(rawData.length, 40); i++) {
            const row = rawData[i].map(c => String(c).toLowerCase().trim());

            const potentialDate = row.findIndex(h => h.includes('date') || h.includes('time') || h.includes('trans'));
            const potentialDesc = row.findIndex(h => h.includes('description') || h.includes('merchant') || h.includes('name') || h.includes('payee') || h.includes('narration') || h.includes('particulars') || h.includes('details') || h.includes('remark') || h.includes('memo') || h.includes('tx info'));

            // Check for separate Debit column first (common in Nigerian bank statements)
            const potentialDebit = row.findIndex(h => h.includes('debit') || h.includes('dr') || h.includes('withdrawal') || h.includes('paid out'));
            // Fallback to combined Amount column
            const potentialAmount = row.findIndex(h => h.includes('amount') || h.includes('value') || h.includes('cost'));

            // If we find at least description and (debit or amount), we consider this the header row!
            if (potentialDesc !== -1 && (potentialDebit !== -1 || potentialAmount !== -1)) {
              headerRowIndex = i;
              dateIndex = potentialDate;
              descIndex = potentialDesc;
              debitIndex = potentialDebit;
              amountIndex = potentialDebit !== -1 ? potentialDebit : potentialAmount;
              break;
            }
          }

          if (headerRowIndex === -1) {
            return reject(new Error(
              'Could not identify columns automatically.\n\n' +
              'Ensure your CSV has a "Description" (or "Narration") column and an "Amount" (or "Debit") column.\n\n' +
              'Tip: Download your statement as CSV from your bank\'s website or app.'
            ));
          }

          const transactions = [];

          // Parse rows AFTER the header row
          for (let i = headerRowIndex + 1; i < rawData.length; i++) {
            const row = rawData[i];

            // Skip rows that are too short to contain our target columns
            if (row.length <= Math.max(descIndex, amountIndex)) continue;

            // Try Debit column first, fallback to Amount column
            let amountStr = row[amountIndex] || '0';
            amountStr = amountStr.toString().replace(/[^0-9.-]/g, '');
            let amount = parseFloat(amountStr);

            // If we have a separate debit column and the amount is 0/NaN,
            // and there's also a general amount column, try that instead
            if ((isNaN(amount) || amount === 0) && debitIndex !== -1 && debitIndex !== amountIndex) {
              const fallbackStr = (row[amountIndex] || '0').toString().replace(/[^0-9.-]/g, '');
              amount = parseFloat(fallbackStr);
            }

            // For ghosts, we treat all expenses as absolute values.
            if (amount < 0) amount = Math.abs(amount);

            let desc = row[descIndex] ? row[descIndex].trim() : '';
            if (!desc) continue; // Skip rows with no description

            let dateVal = dateIndex !== -1 && row[dateIndex] ? row[dateIndex].trim() : new Date().toISOString();

            transactions.push({
              id: `csv-tx-${i}`,
              date: dateVal,
              merchant: desc,
              amount: amount,
              category: 'General',
              isRecurring: false // Let the analyzer determine recurrence from frequency
            });
          }

          // Filter out zero amount transactions and NaN
          const validTransactions = transactions.filter(t => t.amount > 0 && !isNaN(t.amount));

          if (validTransactions.length === 0) {
            return reject(new Error(
              'No valid transactions found.\n\n' +
              'The file was read successfully, but no rows with valid amounts were found beneath the headers.\n\n' +
              'Tip: Make sure the CSV isn\'t a summary — it should contain individual transaction rows.'
            ));
          }

          resolve(validTransactions);
        } catch (err) {
          reject(new Error('Error processing file: ' + err.message));
        }
      },
      error: (error) => reject(new Error('Could not read the file: ' + error.message))
    });
  });
};
