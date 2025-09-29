
import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Transaction, TransactionSummary, FilterOptions } from '../types/Transaction';

const STORAGE_KEY = 'finance_tracker_transactions';

export const useTransactions = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  // Load transactions from AsyncStorage
  const loadTransactions = useCallback(async () => {
    try {
      setLoading(true);
      const storedTransactions = await AsyncStorage.getItem(STORAGE_KEY);
      if (storedTransactions) {
        const parsedTransactions = JSON.parse(storedTransactions);
        setTransactions(parsedTransactions);
        console.log('Loaded transactions:', parsedTransactions.length);
      }
    } catch (error) {
      console.error('Error loading transactions:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Save transactions to AsyncStorage
  const saveTransactions = useCallback(async (newTransactions: Transaction[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newTransactions));
      setTransactions(newTransactions);
      console.log('Saved transactions:', newTransactions.length);
    } catch (error) {
      console.error('Error saving transactions:', error);
    }
  }, []);

  // Add new transaction
  const addTransaction = useCallback(async (transaction: Omit<Transaction, 'id' | 'created_at'>) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      created_at: new Date().toISOString(),
    };
    
    const updatedTransactions = [newTransaction, ...transactions];
    await saveTransactions(updatedTransactions);
    return newTransaction;
  }, [transactions, saveTransactions]);

  // Update transaction
  const updateTransaction = useCallback(async (id: string, updates: Partial<Transaction>) => {
    const updatedTransactions = transactions.map(transaction =>
      transaction.id === id ? { ...transaction, ...updates } : transaction
    );
    await saveTransactions(updatedTransactions);
  }, [transactions, saveTransactions]);

  // Delete transaction
  const deleteTransaction = useCallback(async (id: string) => {
    try {
      console.log('Attempting to delete transaction with ID:', id);
      const updatedTransactions = transactions.filter(transaction => transaction.id !== id);
      console.log('Transactions before delete:', transactions.length);
      console.log('Transactions after delete:', updatedTransactions.length);
      await saveTransactions(updatedTransactions);
      console.log('Transaction deleted successfully');
    } catch (error) {
      console.error('Error deleting transaction:', error);
    }
  }, [transactions, saveTransactions]);

  // Filter transactions
  const getFilteredTransactions = useCallback((filters: FilterOptions) => {
    return transactions.filter(transaction => {
      // Filter by supplier name
      if (filters.supplierName && 
          !transaction.supplier_name.toLowerCase().includes(filters.supplierName.toLowerCase())) {
        return false;
      }

      // Filter by fund source
      if (filters.fundSource && filters.fundSource !== 'All' && 
          transaction.fund_source !== filters.fundSource) {
        return false;
      }

      // Filter by date range
      if (filters.dateFrom) {
        const transactionDate = new Date(transaction.created_at);
        const fromDate = new Date(filters.dateFrom);
        if (transactionDate < fromDate) {
          return false;
        }
      }

      if (filters.dateTo) {
        const transactionDate = new Date(transaction.created_at);
        const toDate = new Date(filters.dateTo);
        toDate.setHours(23, 59, 59, 999); // End of day
        if (transactionDate > toDate) {
          return false;
        }
      }

      // Filter by meat type
      if (filters.meatType === 'mutton') {
        if (transaction.transaction_type) {
          // New structure
          if (transaction.transaction_type !== 'Mutton') {
            return false;
          }
        } else {
          // Legacy structure
          if ((transaction.mutton_kg || 0) === 0) {
            return false;
          }
        }
      }
      
      if (filters.meatType === 'beef') {
        if (transaction.transaction_type) {
          // New structure
          if (transaction.transaction_type !== 'Beef') {
            return false;
          }
        } else {
          // Legacy structure
          if ((transaction.beef_kg || 0) === 0) {
            return false;
          }
        }
      }

      return true;
    });
  }, [transactions]);

  // Calculate summary
  const calculateSummary = useCallback((filteredTransactions?: Transaction[]): TransactionSummary => {
    const transactionsToSummarize = filteredTransactions || transactions;
    
    return transactionsToSummarize.reduce(
      (summary, transaction) => {
        // Use new transaction_type structure or fall back to legacy fields
        let muttonAmount = 0;
        let beefAmount = 0;
        
        if (transaction.transaction_type) {
          // New structure
          if (transaction.transaction_type === 'Mutton') {
            muttonAmount = transaction.quantity || 0;
          } else if (transaction.transaction_type === 'Beef') {
            beefAmount = transaction.quantity || 0;
          }
        } else {
          // Legacy structure
          muttonAmount = transaction.mutton_kg || 0;
          beefAmount = transaction.beef_kg || 0;
        }
        
        // Calculate payment status amounts
        const orderStatus = transaction.order_status || 'Not Paid';
        const isPaid = orderStatus === 'Paid';
        
        return {
          totalAmount: summary.totalAmount + transaction.amount,
          totalMutton: summary.totalMutton + muttonAmount,
          totalBeef: summary.totalBeef + beefAmount,
          ownerAmount: summary.ownerAmount + 
            (transaction.fund_source === 'Owner' ? transaction.amount : 0),
          shopAmount: summary.shopAmount + 
            (transaction.fund_source === 'Shop' ? transaction.amount : 0),
          paidAmount: summary.paidAmount + (isPaid ? transaction.amount : 0),
          unpaidAmount: summary.unpaidAmount + (!isPaid ? transaction.amount : 0),
          paidCount: summary.paidCount + (isPaid ? 1 : 0),
          unpaidCount: summary.unpaidCount + (!isPaid ? 1 : 0),
          transactionCount: summary.transactionCount + 1,
        };
      },
      {
        totalAmount: 0,
        totalMutton: 0,
        totalBeef: 0,
        ownerAmount: 0,
        shopAmount: 0,
        paidAmount: 0,
        unpaidAmount: 0,
        paidCount: 0,
        unpaidCount: 0,
        transactionCount: 0,
      }
    );
  }, [transactions]);

  // Get summary for current transactions
  const summary = calculateSummary();

  // Load transactions on mount
  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  return {
    transactions,
    loading,
    summary,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    getFilteredTransactions,
    calculateSummary,
    refreshTransactions: loadTransactions,
  };
};
