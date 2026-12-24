export function getPaymentConfig() {
  const parsed = Number(process.env.PAYMENT_DEPOSIT_PERCENT || 30);
  const depositPercent = Number.isFinite(parsed) ? Math.min(100, Math.max(1, parsed)) : 30;
  return {
    depositPercent,
    methods: {
      bkash: { label: "bKash", number: process.env.BKASH_PAYMENT_NUMBER || "", accountName: process.env.BKASH_ACCOUNT_NAME || "", type: process.env.BKASH_ACCOUNT_TYPE || "Merchant" },
      nagad: { label: "Nagad", number: process.env.NAGAD_PAYMENT_NUMBER || "", accountName: process.env.NAGAD_ACCOUNT_NAME || "", type: process.env.NAGAD_ACCOUNT_TYPE || "Merchant" },
      bank: { label: "Bank transfer", number: process.env.BANK_ACCOUNT_NUMBER || "", accountName: process.env.BANK_ACCOUNT_NAME || "", type: process.env.BANK_NAME || "" },
    },
  };
}

export function getDepositDue(order, depositPercent) {
  return Math.ceil(Number(order.estimatedTotal || 0) * depositPercent / 100);
}
