
import React, { useState } from 'react';
import { View, Text, Modal, StyleSheet, Pressable, ScrollView } from 'react-native';
import { colors, commonStyles, buttonStyles } from '../styles/commonStyles';
import { CustomTextInput } from './CustomTextInput';
import { CustomDropdown } from './CustomDropdown';
import { FilterOptions } from '../types/Transaction';
import { IconSymbol } from './IconSymbol';
import DateTimePicker from '@react-native-community/datetimepicker';

interface FilterModalProps {
  visible: boolean;
  onClose: () => void;
  onApplyFilters: (filters: FilterOptions) => void;
  currentFilters: FilterOptions;
}

export const FilterModal: React.FC<FilterModalProps> = ({
  visible,
  onClose,
  onApplyFilters,
  currentFilters,
}) => {
  const [filters, setFilters] = useState<FilterOptions>(currentFilters);
  const [showDateFromPicker, setShowDateFromPicker] = useState(false);
  const [showDateToPicker, setShowDateToPicker] = useState(false);

  const handleApply = () => {
    onApplyFilters(filters);
    onClose();
  };

  const handleClear = () => {
    const clearedFilters: FilterOptions = {};
    setFilters(clearedFilters);
    onApplyFilters(clearedFilters);
    onClose();
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={commonStyles.title}>Filter Transactions</Text>
          <Pressable style={styles.closeButton} onPress={onClose}>
            <IconSymbol name="xmark" size={24} color={colors.text} />
          </Pressable>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <CustomTextInput
            label="Supplier Name"
            value={filters.supplierName || ''}
            onChangeText={(text) => setFilters({ ...filters, supplierName: text })}
            placeholder="Search by supplier name"
          />

          <CustomDropdown
            label="Fund Source"
            value={filters.fundSource || 'All'}
            onValueChange={(value) => setFilters({ ...filters, fundSource: value as any })}
            items={[
              { label: 'All', value: 'All' },
              { label: 'Owner', value: 'Owner' },
              { label: 'Shop', value: 'Shop' },
            ]}
          />

          <CustomDropdown
            label="Meat Type"
            value={filters.meatType || 'both'}
            onValueChange={(value) => setFilters({ ...filters, meatType: value as any })}
            items={[
              { label: 'Both', value: 'both' },
              { label: 'Mutton Only', value: 'mutton' },
              { label: 'Beef Only', value: 'beef' },
            ]}
          />

          <View style={styles.dateSection}>
            <Text style={styles.sectionTitle}>Date Range</Text>
            
            <Pressable
              style={[commonStyles.input, styles.dateButton]}
              onPress={() => setShowDateFromPicker(true)}
            >
              <Text style={[styles.dateText, !filters.dateFrom && styles.placeholder]}>
                {filters.dateFrom ? formatDate(filters.dateFrom) : 'From Date'}
              </Text>
              <IconSymbol name="calendar" size={16} color={colors.textSecondary} />
            </Pressable>

            <Pressable
              style={[commonStyles.input, styles.dateButton]}
              onPress={() => setShowDateToPicker(true)}
            >
              <Text style={[styles.dateText, !filters.dateTo && styles.placeholder]}>
                {filters.dateTo ? formatDate(filters.dateTo) : 'To Date'}
              </Text>
              <IconSymbol name="calendar" size={16} color={colors.textSecondary} />
            </Pressable>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Pressable
            style={[buttonStyles.secondary, styles.button]}
            onPress={handleClear}
          >
            <Text style={styles.clearButtonText}>Clear All</Text>
          </Pressable>
          
          <Pressable
            style={[buttonStyles.primary, styles.button]}
            onPress={handleApply}
          >
            <Text style={styles.applyButtonText}>Apply Filters</Text>
          </Pressable>
        </View>

        {showDateFromPicker && (
          <DateTimePicker
            value={filters.dateFrom ? new Date(filters.dateFrom) : new Date()}
            mode="date"
            display="default"
            onChange={(event, selectedDate) => {
              setShowDateFromPicker(false);
              if (selectedDate) {
                setFilters({ ...filters, dateFrom: selectedDate.toISOString() });
              }
            }}
          />
        )}

        {showDateToPicker && (
          <DateTimePicker
            value={filters.dateTo ? new Date(filters.dateTo) : new Date()}
            mode="date"
            display="default"
            onChange={(event, selectedDate) => {
              setShowDateToPicker(false);
              if (selectedDate) {
                setFilters({ ...filters, dateTo: selectedDate.toISOString() });
              }
            }}
          />
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  closeButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  dateSection: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
    marginBottom: 12,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  dateText: {
    fontSize: 16,
    color: colors.text,
  },
  placeholder: {
    color: colors.textSecondary,
  },
  footer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: 12,
  },
  button: {
    flex: 1,
  },
  clearButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.background,
    textAlign: 'center',
  },
});
