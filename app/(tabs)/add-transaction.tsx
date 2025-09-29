
import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, Alert } from 'react-native';
import { colors, commonStyles, buttonStyles } from '../../styles/commonStyles';
import { useTransactions } from '../../hooks/useTransactions';
import { CustomTextInput } from '../../components/CustomTextInput';
import { CustomDropdown } from '../../components/CustomDropdown';
import { Transaction } from '../../types/Transaction';
import { router, useLocalSearchParams } from 'expo-router';

interface FormData {
  supplier_name: string;
  supplier_phone: string;
  amount: string;
  transaction_type: 'Mutton' | 'Beef' | 'Miscellaneous' | '';
  order_status: 'Paid' | 'Not Paid' | '';
  // For Mutton and Beef
  quantity: string;
  carton: string;
  // For Miscellaneous
  description: string;
  fund_source: 'Owner' | 'Shop' | '';
}

interface FormErrors {
  supplier_name?: string;
  supplier_phone?: string;
  amount?: string;
  transaction_type?: string;
  order_status?: string;
  quantity?: string;
  carton?: string;
  description?: string;
  fund_source?: string;
}

export default function AddTransactionScreen() {
  const { editId } = useLocalSearchParams();
  const { transactions, addTransaction, updateTransaction } = useTransactions();
  
  const [formData, setFormData] = useState<FormData>({
    supplier_name: '',
    supplier_phone: '',
    amount: '',
    transaction_type: '',
    order_status: '',
    quantity: '',
    carton: '',
    description: '',
    fund_source: '',
  });
  
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);

  const isEditing = !!editId;
  const editingTransaction = isEditing 
    ? transactions.find(t => t.id === editId)
    : null;

  useEffect(() => {
    if (editingTransaction) {
      // Handle backward compatibility for existing transactions
      let transactionType: 'Mutton' | 'Beef' | 'Miscellaneous' = 'Miscellaneous';
      let quantity = '';
      let carton = '';
      let description = '';
      
      if (editingTransaction.transaction_type) {
        transactionType = editingTransaction.transaction_type;
        quantity = editingTransaction.quantity?.toString() || '';
        carton = editingTransaction.carton?.toString() || '';
        description = editingTransaction.description || '';
      } else {
        // Legacy data conversion
        const muttonKg = editingTransaction.mutton_kg || 0;
        const beefKg = editingTransaction.beef_kg || 0;
        
        if (muttonKg > 0 && beefKg === 0) {
          transactionType = 'Mutton';
          quantity = muttonKg.toString();
        } else if (beefKg > 0 && muttonKg === 0) {
          transactionType = 'Beef';
          quantity = beefKg.toString();
        } else {
          transactionType = 'Miscellaneous';
          description = `Mutton: ${muttonKg}kg, Beef: ${beefKg}kg`;
        }
      }
      
      setFormData({
        supplier_name: editingTransaction.supplier_name,
        supplier_phone: editingTransaction.supplier_phone,
        amount: editingTransaction.amount.toString(),
        transaction_type: transactionType,
        order_status: (editingTransaction as any).order_status || 'Not Paid', // Default for existing transactions
        quantity,
        carton,
        description,
        fund_source: editingTransaction.fund_source,
      });
    }
  }, [editingTransaction]);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.supplier_name.trim()) {
      newErrors.supplier_name = 'Supplier name is required';
    }

    if (!formData.supplier_phone.trim()) {
      newErrors.supplier_phone = 'Supplier phone is required';
    }

    if (!formData.amount.trim()) {
      newErrors.amount = 'Amount is required';
    } else {
      const amount = parseFloat(formData.amount);
      if (isNaN(amount) || amount <= 0) {
        newErrors.amount = 'Amount must be a positive number';
      }
    }

    if (!formData.transaction_type) {
      newErrors.transaction_type = 'Transaction type is required';
    }

    if (!formData.order_status) {
      newErrors.order_status = 'Order status is required';
    }

    // Validate based on transaction type
    if (formData.transaction_type === 'Mutton' || formData.transaction_type === 'Beef') {
      if (!formData.quantity.trim()) {
        newErrors.quantity = 'Quantity is required';
      } else {
        const quantity = parseFloat(formData.quantity);
        if (isNaN(quantity) || quantity <= 0) {
          newErrors.quantity = 'Quantity must be a positive number';
        }
      }

      if (!formData.carton.trim()) {
        newErrors.carton = 'Carton is required';
      } else {
        const carton = parseFloat(formData.carton);
        if (isNaN(carton) || carton <= 0) {
          newErrors.carton = 'Carton must be a positive number';
        }
      }
    }

    if (formData.transaction_type === 'Miscellaneous') {
      if (!formData.description.trim()) {
        newErrors.description = 'Description is required for miscellaneous transactions';
      }
    }

    if (!formData.fund_source) {
      newErrors.fund_source = 'Fund source is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    
    try {
      const transactionData = {
        supplier_name: formData.supplier_name.trim(),
        supplier_phone: formData.supplier_phone.trim(),
        amount: parseFloat(formData.amount),
        transaction_type: formData.transaction_type as 'Mutton' | 'Beef' | 'Miscellaneous',
        order_status: formData.order_status as 'Paid' | 'Not Paid',
        quantity: (formData.transaction_type === 'Mutton' || formData.transaction_type === 'Beef') 
          ? parseFloat(formData.quantity) : undefined,
        carton: (formData.transaction_type === 'Mutton' || formData.transaction_type === 'Beef') 
          ? parseFloat(formData.carton) : undefined,
        description: formData.transaction_type === 'Miscellaneous' 
          ? formData.description.trim() : undefined,
        fund_source: formData.fund_source as 'Owner' | 'Shop',
        // Keep legacy fields for backward compatibility
        mutton_kg: formData.transaction_type === 'Mutton' ? parseFloat(formData.quantity) : 0,
        beef_kg: formData.transaction_type === 'Beef' ? parseFloat(formData.quantity) : 0,
      };

      if (isEditing && editingTransaction) {
        await updateTransaction(editingTransaction.id, transactionData);
        Alert.alert('Success', 'Transaction updated successfully!', [
          {
            text: 'OK',
            onPress: () => {
              router.push('/(tabs)/' as any); // Navigate to home/dashboard
            }
          }
        ]);
      } else {
        await addTransaction(transactionData);
        Alert.alert('Success', 'Transaction added successfully!', [
          {
            text: 'View Dashboard',
            onPress: () => {
              router.push('/(tabs)/' as any); // Navigate to home/dashboard
            }
          },
          {
            text: 'Add Another',
            onPress: () => {
              // Stay on current screen, form already reset
            }
          }
        ]);
      }

      // Reset form
      setFormData({
        supplier_name: '',
        supplier_phone: '',
        amount: '',
        transaction_type: '',
        order_status: '',
        quantity: '',
        carton: '',
        description: '',
        fund_source: '',
      });
      
      // Only navigate back automatically if editing
      if (isEditing) {
        router.back();
      }
    } catch (error) {
      console.error('Error saving transaction:', error);
      Alert.alert('Error', 'Failed to save transaction. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (isEditing) {
      router.back();
      return;
    }

    const hasData = Object.values(formData).some(value => value.trim() !== '');
    
    if (hasData) {
      Alert.alert(
        'Discard Changes',
        'Are you sure you want to discard your changes?',
        [
          { text: 'Keep Editing', style: 'cancel' },
          { 
            text: 'Discard', 
            style: 'destructive',
            onPress: () => {
              setFormData({
                supplier_name: '',
                supplier_phone: '',
                amount: '',
                transaction_type: '',
                order_status: '',
                quantity: '',
                carton: '',
                description: '',
                fund_source: '',
              });
              router.back();
            }
          },
        ]
      );
    } else {
      router.back();
    }
  };

  return (
    <View style={commonStyles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={commonStyles.title}>
          {isEditing ? 'Edit Transaction' : 'Add New Transaction'}
        </Text>

        <View style={styles.form}>
          <CustomTextInput
            label="Supplier Name"
            value={formData.supplier_name}
            onChangeText={(text) => setFormData({ ...formData, supplier_name: text })}
            placeholder="Enter supplier name"
            error={errors.supplier_name}
            required
          />

          <CustomTextInput
            label="Supplier Phone"
            value={formData.supplier_phone}
            onChangeText={(text) => setFormData({ ...formData, supplier_phone: text })}
            placeholder="Enter supplier phone number"
            keyboardType="phone-pad"
            error={errors.supplier_phone}
            required
          />

          <CustomTextInput
            label="Amount (SAR)"
            value={formData.amount}
            onChangeText={(text) => setFormData({ ...formData, amount: text })}
            placeholder="0.00"
            keyboardType="decimal-pad"
            error={errors.amount}
            required
          />

          <CustomDropdown
            label="Transaction Type"
            value={formData.transaction_type}
            onValueChange={(value) => {
              setFormData({ 
                ...formData, 
                transaction_type: value as any,
                // Reset conditional fields when type changes
                quantity: '',
                carton: '',
                description: ''
              });
            }}
            items={[
              { label: 'Mutton', value: 'Mutton' },
              { label: 'Beef', value: 'Beef' },
              { label: 'Miscellaneous', value: 'Miscellaneous' },
            ]}
            placeholder="Select transaction type"
            error={errors.transaction_type}
            required
          />

          <CustomDropdown
            label="Order Status"
            value={formData.order_status}
            onValueChange={(value) => setFormData({ ...formData, order_status: value as any })}
            items={[
              { label: 'Paid', value: 'Paid' },
              { label: 'Not Paid', value: 'Not Paid' },
            ]}
            placeholder="Select order status"
            error={errors.order_status}
            required
          />

          {/* Conditional fields based on transaction type */}
          {(formData.transaction_type === 'Mutton' || formData.transaction_type === 'Beef') && (
            <View style={styles.conditionalSection}>
              <Text style={styles.sectionTitle}>
                {formData.transaction_type} Details
              </Text>
              
              <CustomTextInput
                label="Quantity"
                value={formData.quantity}
                onChangeText={(text) => setFormData({ ...formData, quantity: text })}
                placeholder="0.0"
                keyboardType="decimal-pad"
                error={errors.quantity}
                required
              />

              <CustomTextInput
                label="Carton"
                value={formData.carton}
                onChangeText={(text) => setFormData({ ...formData, carton: text })}
                placeholder="0"
                keyboardType="decimal-pad"
                error={errors.carton}
                required
              />
            </View>
          )}

          {formData.transaction_type === 'Miscellaneous' && (
            <View style={styles.conditionalSection}>
              <Text style={styles.sectionTitle}>Miscellaneous Details</Text>
              
              <CustomTextInput
                label="Description"
                value={formData.description}
                onChangeText={(text) => setFormData({ ...formData, description: text })}
                placeholder="Enter description"
                multiline
                numberOfLines={3}
                error={errors.description}
                required
              />
            </View>
          )}

          <CustomDropdown
            label="Fund Source"
            value={formData.fund_source}
            onValueChange={(value) => setFormData({ ...formData, fund_source: value as any })}
            items={[
              { label: 'Owner', value: 'Owner' },
              { label: 'Shop', value: 'Shop' },
            ]}
            placeholder="Select fund source"
            error={errors.fund_source}
            required
          />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={[buttonStyles.secondary, styles.button]}
          onPress={handleCancel}
          disabled={loading}
        >
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </Pressable>
        
        <Pressable
          style={[buttonStyles.primary, styles.button, loading && styles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          <Text style={styles.submitButtonText}>
            {loading ? 'Saving...' : (isEditing ? 'Update' : 'Add Transaction')}
          </Text>
        </Pressable>
      </View>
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
  form: {
    marginTop: 16,
  },
  conditionalSection: {
    marginBottom: 16,
  },
  meatSection: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
    gap: 12,
  },
  button: {
    flex: 1,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.background,
    textAlign: 'center',
  },
});
