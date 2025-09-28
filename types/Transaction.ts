
export interface Transaction {
  id: string;
  supplier_name: string;
  supplier_phone: string;
  amount: number;
  mutton_kg: number;
  beef_kg: number;
  fund_source: 'Owner' | 'Shop';
  created_at: string;
}

export interface TransactionSummary {
  totalAmount: number;
  totalMutton: number;
  totalBeef: number;
  ownerAmount: number;
  shopAmount: number;
  transactionCount: number;
}

export interface FilterOptions {
  supplierName?: string;
  fundSource?: 'Owner' | 'Shop' | 'All';
  dateFrom?: string;
  dateTo?: string;
  meatType?: 'mutton' | 'beef' | 'both';
}
