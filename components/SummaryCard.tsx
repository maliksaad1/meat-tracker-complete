
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, commonStyles } from '../styles/commonStyles';
import { IconSymbol } from './IconSymbol';

interface SummaryCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon?: string;
  iconColor?: string;
  color?: string;
  backgroundColor?: string;
}

export const SummaryCard: React.FC<SummaryCardProps> = ({
  title,
  value,
  subtitle,
  icon = 'chart.bar',
  iconColor,
  color = colors.primary,
  backgroundColor,
}) => {
  const finalIconColor = iconColor || color;
  
  return (
    <View style={[
      commonStyles.summaryCard,
      styles.container,
      backgroundColor && { backgroundColor }
    ]}>
      <View style={styles.header}>
        <View style={[styles.iconContainer, { backgroundColor: finalIconColor + '20' }]}>
          <IconSymbol name={icon as any} size={24} color={finalIconColor} />
        </View>
        <Text style={styles.title}>{title}</Text>
      </View>
      
      <Text style={[styles.value, { color: finalIconColor }]}>{value}</Text>
      
      {subtitle && (
        <Text style={styles.subtitle}>{subtitle}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 120,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  title: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textSecondary,
    flex: 1,
    textAlign: 'left',
  },
  value: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 4,
    textAlign: 'left',
  },
  subtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'left',
  },
});
