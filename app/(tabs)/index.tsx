
import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, RefreshControl, Alert } from 'react-native';
import { colors, commonStyles } from '../../styles/commonStyles';
import { useTransactions } from '../../hooks/useTransactions';
import { SummaryCard } from '../../components/SummaryCard';
import { TransactionCard } from '../../components/TransactionCard';
import { FilterModal } from '../../components/FilterModal';
import { FilterOptions, Transaction } from '../../types/Transaction';
import { IconSymbol } from '../../components/IconSymbol';
import { router } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';

export default function DashboardScreen() {
  const {
    transactions,
    loading,
    summary,
    deleteTransaction,
    getFilteredTransactions,
    calculateSummary,
    refreshTransactions,
  } = useTransactions();

  const [filters, setFilters] = useState<FilterOptions>({});
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Refresh data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      refreshTransactions();
    }, [refreshTransactions])
  );

  const filteredTransactions = getFilteredTransactions(filters);
  const filteredSummary = calculateSummary(filteredTransactions);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshTransactions();
    setRefreshing(false);
  };

  const handleEditTransaction = (transaction: Transaction) => {
    router.push({
      pathname: '/(tabs)/add-transaction',
      params: { editId: transaction.id }
    });
  };

  const handleDeleteTransaction = async (id: string) => {
    try {
      console.log('Dashboard: Attempting to delete transaction with ID:', id);
      await deleteTransaction(id);
      console.log('Dashboard: Transaction deleted successfully');
      // Force refresh to update UI immediately
      await refreshTransactions();
    } catch (error) {
      console.error('Dashboard: Error deleting transaction:', error);
      Alert.alert('Error', 'Failed to delete transaction. Please try again.');
    }
  };

  const formatCurrency = (amount: number) => {
    return `SAR ${amount.toFixed(2)}`;
  };

  const hasActiveFilters = Object.keys(filters).some(key => 
    filters[key as keyof FilterOptions] !== undefined && 
    filters[key as keyof FilterOptions] !== '' &&
    filters[key as keyof FilterOptions] !== 'All' &&
    filters[key as keyof FilterOptions] !== 'both'
  );

  return (
    <View style={commonStyles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {/* Summary Cards */}
        <View style={styles.summaryGrid}>
          <SummaryCard
            title="Total Amount"
            value={formatCurrency(filteredSummary.totalAmount)}
            subtitle={`${filteredSummary.transactionCount} transactions`}
            icon="banknote"
            color={colors.primary}
          />
          
          <SummaryCard
            title="Owner Contributions"
            value={formatCurrency(filteredSummary.ownerAmount)}
            icon="person.circle"
            color={colors.success}
          />
        </View>

        <View style={styles.summaryGrid}>
          <SummaryCard
            title="Shop Contributions"
            value={formatCurrency(filteredSummary.shopAmount)}
            icon="building.2"
            color={colors.warning}
          />
          
          <SummaryCard
            title="Total Meat"
            value={`${(filteredSummary.totalMutton + filteredSummary.totalBeef).toFixed(1)} kg`}
            subtitle={`Mutton: ${filteredSummary.totalMutton.toFixed(1)} kg • Beef: ${filteredSummary.totalBeef.toFixed(1)} kg`}
            icon="scalemass"
            color={colors.danger}
          />
        </View>

        {/* Transactions Section */}
        <View style={styles.transactionsSection}>
          <View style={styles.transactionsHeader}>
            <Text style={commonStyles.subtitle}>
              Recent Transactions
              {hasActiveFilters && (
                <Text style={styles.filteredText}> (Filtered)</Text>
              )}
            </Text>
            
            <Pressable
              style={[styles.filterButton, hasActiveFilters && styles.filterButtonActive]}
              onPress={() => setShowFilterModal(true)}
            >
              <IconSymbol 
                name="line.3.horizontal.decrease.circle" 
                size={20} 
                color={hasActiveFilters ? colors.background : colors.primary} 
              />
            </Pressable>
          </View>

          {loading ? (
            <View style={styles.loadingContainer}>
              <Text style={commonStyles.textSecondary}>Loading transactions...</Text>
            </View>
          ) : filteredTransactions.length === 0 ? (
            <View style={styles.emptyContainer}>
              <IconSymbol name="tray" size={48} color={colors.textSecondary} />
              <Text style={styles.emptyTitle}>
                {transactions.length === 0 ? 'No transactions yet' : 'No transactions match your filters'}
              </Text>
              <Text style={styles.emptySubtitle}>
                {transactions.length === 0 
                  ? 'Add your first transaction to get started'
                  : 'Try adjusting your filters or clear them to see all transactions'
                }
              </Text>
              {transactions.length === 0 && (
                <Pressable
                  style={styles.addButton}
                  onPress={() => router.push('/(tabs)/add-transaction')}
                >
                  <Text style={styles.addButtonText}>Add Transaction</Text>
                </Pressable>
              )}
            </View>
          ) : (
            <View style={styles.transactionsList}>
              {filteredTransactions.slice(0, 10).map((transaction) => (
                <TransactionCard
                  key={transaction.id}
                  transaction={transaction}
                  onEdit={handleEditTransaction}
                  onDelete={handleDeleteTransaction}
                />
              ))}
              
              {filteredTransactions.length > 10 && (
                <Text style={styles.moreTransactionsText}>
                  Showing 10 of {filteredTransactions.length} transactions
                </Text>
              )}
            </View>
          )}
        </View>
      </ScrollView>

      <FilterModal
        visible={showFilterModal}
        onClose={() => setShowFilterModal(false)}
        onApplyFilters={setFilters}
        currentFilters={filters}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  summaryGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  transactionsSection: {
    marginTop: 8,
  },
  transactionsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  filteredText: {
    color: colors.primary,
    fontSize: 14,
  },
  filterButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: colors.backgroundAlt,
  },
  filterButtonActive: {
    backgroundColor: colors.primary,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  addButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  addButtonText: {
    color: colors.background,
    fontSize: 16,
    fontWeight: '600',
  },
  transactionsList: {
    marginBottom: 16,
  },
  moreTransactionsText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 16,
  },
});
