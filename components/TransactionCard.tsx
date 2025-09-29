
import React from 'react';
import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import { Transaction } from '../types/Transaction';
import { colors, commonStyles } from '../styles/commonStyles';
import { IconSymbol } from './IconSymbol';

interface TransactionCardProps {
  transaction: Transaction;
  onEdit?: (transaction: Transaction) => void;
  onDelete?: (id: string) => void;
}

export const TransactionCard: React.FC<TransactionCardProps> = ({
  transaction,
  onEdit,
  onDelete,
}) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatCurrency = (amount: number) => {
    return `SAR ${amount.toFixed(2)}`;
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Mutton': return colors.danger;
      case 'Beef': return colors.warning;
      case 'Miscellaneous': return colors.primary;
      default: return colors.textSecondary;
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Transaction',
      `Are you sure you want to delete this transaction from ${transaction.supplier_name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              console.log('Delete button pressed for transaction:', transaction.id);
              if (onDelete) {
                await onDelete(transaction.id);
                console.log('Delete function called successfully');
              } else {
                console.log('onDelete function not provided');
              }
            } catch (error) {
              console.error('Error in delete handler:', error);
              Alert.alert('Error', 'Failed to delete transaction. Please try again.');
            }
          }
        },
      ]
    );
  };

  return (
    <View style={[commonStyles.card, styles.container]}>
      <View style={styles.header}>
        <View style={styles.supplierInfo}>
          <Text style={styles.supplierName}>{transaction.supplier_name}</Text>
          <Text style={styles.supplierPhone}>{transaction.supplier_phone}</Text>
        </View>
        <View style={styles.actions}>
          {onEdit && (
            <Pressable
              style={styles.actionButton}
              onPress={() => onEdit(transaction)}
            >
              <IconSymbol name="pencil" size={18} color={colors.primary} />
            </Pressable>
          )}
          {onDelete && (
            <Pressable
              style={styles.actionButton}
              onPress={handleDelete}
            >
              <IconSymbol name="trash" size={18} color={colors.danger} />
            </Pressable>
          )}
        </View>
      </View>

      <View style={styles.amountRow}>
        <Text style={styles.amount}>{formatCurrency(transaction.amount)}</Text>
        <View style={styles.statusContainer}>
          <View style={[
            styles.fundSourceBadge,
            { backgroundColor: transaction.fund_source === 'Owner' ? colors.success + '20' : colors.primary + '20' }
          ]}>
            <Text style={[
              styles.fundSourceText,
              { color: transaction.fund_source === 'Owner' ? colors.success : colors.primary }
            ]}>
              {transaction.fund_source}
            </Text>
          </View>
          
          {/* Order Status Badge */}
          <View style={[
            styles.orderStatusBadge,
            { backgroundColor: (transaction.order_status === 'Paid' ? colors.success : colors.danger) + '20' }
          ]}>
            <Text style={[
              styles.orderStatusText,
              { color: transaction.order_status === 'Paid' ? colors.success : colors.danger }
            ]}>
              {transaction.order_status || 'Not Paid'}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.transactionInfo}>
        {/* Transaction Type Display */}
        <View style={styles.typeInfo}>
          <View style={[
            styles.typeBadge,
            { backgroundColor: getTypeColor(transaction.transaction_type) + '20' }
          ]}>
            <Text style={[
              styles.typeText,
              { color: getTypeColor(transaction.transaction_type) }
            ]}>
              {transaction.transaction_type}
            </Text>
          </View>
        </View>

        {/* Conditional Details */}
        {(transaction.transaction_type === 'Mutton' || transaction.transaction_type === 'Beef') && (
          <View style={styles.meatDetails}>
            {transaction.quantity && (
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Quantity:</Text>
                <Text style={styles.detailValue}>{transaction.quantity}</Text>
              </View>
            )}
            {transaction.carton && (
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Carton:</Text>
                <Text style={styles.detailValue}>{transaction.carton}</Text>
              </View>
            )}
          </View>
        )}

        {transaction.transaction_type === 'Miscellaneous' && transaction.description && (
          <View style={styles.descriptionContainer}>
            <Text style={styles.descriptionLabel}>Description:</Text>
            <Text style={styles.descriptionText}>{transaction.description}</Text>
          </View>
        )}

        {/* Legacy support - show old data if transaction_type is missing */}
        {!transaction.transaction_type && (
          <View style={styles.meatInfo}>
            {(transaction.mutton_kg || 0) > 0 && (
              <View style={styles.meatItem}>
                <View style={[styles.meatDot, { backgroundColor: colors.danger }]} />
                <Text style={styles.meatText}>Mutton: {transaction.mutton_kg} kg</Text>
              </View>
            )}
            {(transaction.beef_kg || 0) > 0 && (
              <View style={styles.meatItem}>
                <View style={[styles.meatDot, { backgroundColor: colors.warning }]} />
                <Text style={styles.meatText}>Beef: {transaction.beef_kg} kg</Text>
              </View>
            )}
          </View>
        )}
      </View>

      <Text style={styles.date}>{formatDate(transaction.created_at)}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  supplierInfo: {
    flex: 1,
  },
  supplierName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 2,
  },
  supplierPhone: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 8,
    borderRadius: 6,
    backgroundColor: colors.backgroundAlt,
  },
  amountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  amount: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  },
  fundSourceBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  fundSourceText: {
    fontSize: 12,
    fontWeight: '600',
  },
  statusContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  orderStatusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  orderStatusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  meatInfo: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 8,
  },
  meatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  meatDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  meatText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  date: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'right',
  },
  transactionInfo: {
    marginBottom: 8,
  },
  typeInfo: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  typeBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  typeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  meatDetails: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 8,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 12,
    color: colors.text,
    fontWeight: '600',
  },
  descriptionContainer: {
    marginBottom: 8,
  },
  descriptionLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
    marginBottom: 2,
  },
  descriptionText: {
    fontSize: 13,
    color: colors.text,
    lineHeight: 18,
  },
});
