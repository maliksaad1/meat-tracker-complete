
export interface Transaction {
  id: string;
  supplier_name: string;
  supplier_phone: string;
  amount: number;
  transaction_type: 'Mutton' | 'Beef' | 'Miscellaneous';
  order_status?: 'Paid' | 'Not Paid';
  // For Mutton and Beef
  quantity?: number;
  carton?: number;
  // For Miscellaneous
  description?: string;
  // Legacy fields (for backward compatibility)
  mutton_kg?: number;
  beef_kg?: number;
  fund_source: 'Owner' | 'Shop';
  created_at: string;
}

export interface TransactionSummary {
  totalAmount: number;
  totalMutton: number;
  totalBeef: number;
  ownerAmount: number;
  shopAmount: number;
  paidAmount: number;
  unpaidAmount: number;
  paidCount: number;
  unpaidCount: number;
  transactionCount: number;
}

export interface FilterOptions {
  supplierName?: string;
  fundSource?: 'Owner' | 'Shop' | 'All';
  dateFrom?: string;
  dateTo?: string;
  meatType?: 'mutton' | 'beef' | 'both';
}
