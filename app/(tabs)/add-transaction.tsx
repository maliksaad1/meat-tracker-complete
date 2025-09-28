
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
  mutton_kg: string;
  beef_kg: string;
  fund_source: 'Owner' | 'Shop' | '';
}

interface FormErrors {
  supplier_name?: string;
  supplier_phone?: string;
  amount?: string;
  mutton_kg?: string;
  beef_kg?: string;
  fund_source?: string;
}

export default function AddTransactionScreen() {
  const { editId } = useLocalSearchParams();
  const { transactions, addTransaction, updateTransaction } = useTransactions();
  
  const [formData, setFormData] = useState<FormData>({
    supplier_name: '',
    supplier_phone: '',
    amount: '',
    mutton_kg: '',
    beef_kg: '',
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
      setFormData({
        supplier_name: editingTransaction.supplier_name,
        supplier_phone: editingTransaction.supplier_phone,
        amount: editingTransaction.amount.toString(),
        mutton_kg: editingTransaction.mutton_kg.toString(),
        beef_kg: editingTransaction.beef_kg.toString(),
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

    if (!formData.fund_source) {
      newErrors.fund_source = 'Fund source is required';
    }

    // Validate meat quantities
    const muttonKg = parseFloat(formData.mutton_kg) || 0;
    const beefKg = parseFloat(formData.beef_kg) || 0;

    if (muttonKg < 0) {
      newErrors.mutton_kg = 'Mutton quantity cannot be negative';
    }

    if (beefKg < 0) {
      newErrors.beef_kg = 'Beef quantity cannot be negative';
    }

    if (muttonKg === 0 && beefKg === 0) {
      newErrors.mutton_kg = 'At least one meat quantity must be greater than 0';
      newErrors.beef_kg = 'At least one meat quantity must be greater than 0';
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
        mutton_kg: parseFloat(formData.mutton_kg) || 0,
        beef_kg: parseFloat(formData.beef_kg) || 0,
        fund_source: formData.fund_source as 'Owner' | 'Shop',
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
        mutton_kg: '',
        beef_kg: '',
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
                mutton_kg: '',
                beef_kg: '',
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

          <View style={styles.meatSection}>
            <Text style={styles.sectionTitle}>Meat Quantities (kg)</Text>
            
            <CustomTextInput
              label="Mutton (kg)"
              value={formData.mutton_kg}
              onChangeText={(text) => setFormData({ ...formData, mutton_kg: text })}
              placeholder="0.0"
              keyboardType="decimal-pad"
              error={errors.mutton_kg}
            />

            <CustomTextInput
              label="Beef (kg)"
              value={formData.beef_kg}
              onChangeText={(text) => setFormData({ ...formData, beef_kg: text })}
              placeholder="0.0"
              keyboardType="decimal-pad"
              error={errors.beef_kg}
            />
          </View>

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
