import type { IEnableBankingBank } from './bank.interface';
import IntegrationBank from './integration-bank';

const PURCHASE_PREFIX = 'ΑΓΟΡΑ ';

const NbgEthngraaxxx: IEnableBankingBank = {
  matches(aspsp) {
    return aspsp?.name === 'National Bank of Greece';
  },

  /**
   * Corrects NBG purchases without transaction IDs:
   * - Marks purchases as debits when NBG reports them as credits.
   * - Removes the 'ΑΓΟΡΑ ' prefix to align with booked transactions for fuzzy matching.
   *
   * The filter matches missing IDs and the purchase prefix, not booking status.
   */
  normalizeTransaction(tx, editedTransaction) {
    const transaction = editedTransaction
      ? { ...tx, ...editedTransaction }
      : tx;
    const [description, ...remainingRemittance] =
      transaction.remittance_information ?? [];

    if (
      transaction.entry_reference ||
      transaction.transaction_id ||
      !description?.startsWith(PURCHASE_PREFIX)
    ) {
      return IntegrationBank.normalizeTransaction(transaction);
    }

    // Preserve provider fields for bank sync field mapping and diagnostics.
    return {
      ...IntegrationBank.normalizeTransaction(transaction, {
        credit_debit_indicator: 'DBIT',
        remittance_information: [
          description.slice(PURCHASE_PREFIX.length),
          ...remainingRemittance,
        ],
      }),
      credit_debit_indicator: transaction.credit_debit_indicator,
      remittance_information: transaction.remittance_information,
    };
  },
};

export default NbgEthngraaxxx;
