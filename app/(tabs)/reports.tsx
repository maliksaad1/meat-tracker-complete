
import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, Alert, Platform } from 'react-native';
import { colors, commonStyles } from '../../styles/commonStyles';
import { useTransactions } from '../../hooks/useTransactions';
import { SummaryCard } from '../../components/SummaryCard';
import { CustomDropdown } from '../../components/CustomDropdown';
import { Button } from '../../components/button';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { useFocusEffect } from '@react-navigation/native';

export default function ReportsScreen() {
  const { transactions, summary, refreshTransactions } = useTransactions();
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'year' | 'all'>('month');
  
  // Refresh data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      refreshTransactions();
    }, [refreshTransactions])
  );
  
  // Calculate filtered data based on selected period
  const getFilteredData = () => {
    const filteredTransactions = getFilteredTransactions();
    const filteredSummary = calculateFilteredSummary(filteredTransactions);
    return { filteredTransactions, filteredSummary };
  };
  
  const calculateFilteredSummary = (filteredTransactions: any[]) => {
    return filteredTransactions.reduce(
      (summary, transaction) => ({
        totalAmount: summary.totalAmount + transaction.amount,
        totalMutton: summary.totalMutton + (transaction.mutton_kg || 0),
        totalBeef: summary.totalBeef + (transaction.beef_kg || 0),
        ownerAmount: summary.ownerAmount + 
          (transaction.fund_source === 'Owner' ? transaction.amount : 0),
        shopAmount: summary.shopAmount + 
          (transaction.fund_source === 'Shop' ? transaction.amount : 0),
        paidAmount: summary.paidAmount + 
          (transaction.order_status === 'Paid' ? transaction.amount : 0),
        unpaidAmount: summary.unpaidAmount + 
          (transaction.order_status === 'Not Paid' || !transaction.order_status ? transaction.amount : 0),
        paidCount: summary.paidCount + 
          (transaction.order_status === 'Paid' ? 1 : 0),
        unpaidCount: summary.unpaidCount + 
          (transaction.order_status === 'Not Paid' || !transaction.order_status ? 1 : 0),
        transactionCount: summary.transactionCount + 1,
      }),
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
  };

  const generatePDFContent = () => {
    const now = new Date();
    const reportDate = now.toLocaleDateString();
    const reportTime = now.toLocaleTimeString();

    // Use the same filtered data as the dashboard
    const { filteredTransactions, filteredSummary } = getFilteredData();
    
    // Calculate meat cost analysis with backward compatibility
    const meatAnalysis = {
      muttonTransactions: filteredTransactions.filter(t => (t.mutton_kg || 0) > 0),
      beefTransactions: filteredTransactions.filter(t => (t.beef_kg || 0) > 0),
      totalMeatCost: filteredSummary.totalAmount,
      avgMuttonPrice: filteredSummary.totalMutton > 0 ? 
        filteredTransactions.filter(t => (t.mutton_kg || 0) > 0)
          .reduce((sum, t) => {
            const muttonKg = t.mutton_kg || 0;
            const beefKg = t.beef_kg || 0;
            const totalMeat = muttonKg + beefKg;
            return sum + (totalMeat > 0 ? t.amount / totalMeat * muttonKg : 0);
          }, 0) / filteredSummary.totalMutton : 0,
      avgBeefPrice: filteredSummary.totalBeef > 0 ? 
        filteredTransactions.filter(t => (t.beef_kg || 0) > 0)
          .reduce((sum, t) => {
            const muttonKg = t.mutton_kg || 0;
            const beefKg = t.beef_kg || 0;
            const totalMeat = muttonKg + beefKg;
            return sum + (totalMeat > 0 ? t.amount / totalMeat * beefKg : 0);
          }, 0) / filteredSummary.totalBeef : 0,
    };
    
    const transactionRows = filteredTransactions.map(transaction => {
      const muttonKg = transaction.mutton_kg || 0;
      const beefKg = transaction.beef_kg || 0;
      const totalMeat = muttonKg + beefKg;
      const costPerKg = totalMeat > 0 ? transaction.amount / totalMeat : 0;
      const orderStatus = transaction.order_status || 'Not Paid';
      
      // Get transaction type and details
      let transactionDetails = '';
      if (transaction.transaction_type === 'Miscellaneous' && transaction.description) {
        transactionDetails = transaction.description;
      } else if (transaction.transaction_type === 'Mutton' || transaction.transaction_type === 'Beef') {
        const qty = transaction.quantity || 0;
        const carton = transaction.carton || 0;
        transactionDetails = `Qty: ${qty}, Carton: ${carton}`;
      } else {
        // Legacy format or no specific details
        transactionDetails = '-';
      }
      
      return `
      <tr>
        <td style="padding: 8px; border: 1px solid #ddd;">${transaction.supplier_name}</td>
        <td style="padding: 8px; border: 1px solid #ddd;">${new Date(transaction.created_at).toLocaleDateString()}</td>
        <td style="padding: 8px; border: 1px solid #ddd;">SAR ${transaction.amount.toFixed(2)}</td>
        <td style="padding: 8px; border: 1px solid #ddd;">${muttonKg.toFixed(2)} kg</td>
        <td style="padding: 8px; border: 1px solid #ddd;">${beefKg.toFixed(2)} kg</td>
        <td style="padding: 8px; border: 1px solid #ddd;">${totalMeat.toFixed(2)} kg</td>
        <td style="padding: 8px; border: 1px solid #ddd;">SAR ${costPerKg.toFixed(2)}/kg</td>
        <td style="padding: 8px; border: 1px solid #ddd;">${transaction.fund_source}</td>
        <td style="padding: 8px; border: 1px solid #ddd; color: ${orderStatus === 'Paid' ? '#28a745' : '#dc3545'}; font-weight: bold;">${orderStatus}</td>
        <td style="padding: 8px; border: 1px solid #ddd; font-style: ${transaction.transaction_type === 'Miscellaneous' ? 'italic' : 'normal'}; max-width: 200px; word-wrap: break-word;">${transactionDetails}</td>
      </tr>
    `;
    }).join('');

    return `
      <html>
        <head>
          <meta charset="utf-8">
          <title>Meat Purchase Report</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; line-height: 1.4; }
            h1 { color: #333; text-align: center; margin-bottom: 5px; }
            h2 { color: #666; border-bottom: 2px solid #333; padding-bottom: 5px; margin-top: 25px; }
            h3 { color: #888; margin-top: 20px; }
            .summary { background: #f8f9fa; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #007bff; }
            .meat-analysis { background: #f0f8f0; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #28a745; }
            .cost-analysis { background: #fff3cd; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ffc107; }
            .summary-item { margin: 8px 0; display: flex; justify-content: space-between; }
            .summary-label { font-weight: bold; }
            .summary-value { color: #007bff; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; font-size: 12px; }
            th { background: #343a40; color: white; padding: 12px 8px; text-align: left; font-weight: bold; }
            td { padding: 8px; border: 1px solid #ddd; }
            tr:nth-child(even) { background: #f8f9fa; }
            .highlight { background: #e7f3ff !important; }
            .footer { margin-top: 30px; font-size: 12px; color: #666; text-align: center; border-top: 1px solid #ddd; padding-top: 15px; }
            .stats-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin: 15px 0; }
            .stat-box { background: white; padding: 12px; border-radius: 6px; border: 1px solid #ddd; }
          </style>
        </head>
        <body>
          <h1>🥩 Meat Purchase Report</h1>
          <p style="text-align: center; color: #666; margin-bottom: 30px;">
            Generated on ${reportDate} at ${reportTime}<br>
            <strong>Period:</strong> ${selectedPeriod === 'all' ? 'All Time' : selectedPeriod.charAt(0).toUpperCase() + selectedPeriod.slice(1)}
          </p>
          
          <div class="summary">
            <h2>📊 Financial Summary</h2>
            <div class="summary-item">
              <span class="summary-label">Total Transactions:</span>
              <span class="summary-value">${filteredTransactions.length}</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">Total Amount Spent:</span>
              <span class="summary-value">SAR ${filteredSummary.totalAmount.toFixed(2)}</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">Owner Contributions:</span>
              <span class="summary-value">SAR ${filteredSummary.ownerAmount.toFixed(2)} (${((filteredSummary.totalAmount > 0 ? filteredSummary.ownerAmount / filteredSummary.totalAmount : 0) * 100).toFixed(1)}%)</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">Shop Contributions:</span>
              <span class="summary-value">SAR ${filteredSummary.shopAmount.toFixed(2)} (${((filteredSummary.totalAmount > 0 ? filteredSummary.shopAmount / filteredSummary.totalAmount : 0) * 100).toFixed(1)}%)</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">Paid Orders:</span>
              <span class="summary-value">SAR ${filteredSummary.paidAmount.toFixed(2)} (${filteredSummary.paidCount} transactions)</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">Unpaid Orders:</span>
              <span class="summary-value">SAR ${filteredSummary.unpaidAmount.toFixed(2)} (${filteredSummary.unpaidCount} transactions)</span>
            </div>
          </div>

          <div class="meat-analysis">
            <h2>🥩 Meat Purchase Analysis</h2>
            <div class="stats-grid">
              <div class="stat-box">
                <h3>Mutton Purchases</h3>
                <div class="summary-item">
                  <span class="summary-label">Total Quantity:</span>
                  <span class="summary-value">${filteredSummary.totalMutton.toFixed(2)} kg</span>
                </div>
                <div class="summary-item">
                  <span class="summary-label">Transactions:</span>
                  <span class="summary-value">${meatAnalysis.muttonTransactions.length}</span>
                </div>
                <div class="summary-item">
                  <span class="summary-label">Avg Price/kg:</span>
                  <span class="summary-value">SAR ${meatAnalysis.avgMuttonPrice.toFixed(2)}</span>
                </div>
              </div>
              
              <div class="stat-box">
                <h3>Beef Purchases</h3>
                <div class="summary-item">
                  <span class="summary-label">Total Quantity:</span>
                  <span class="summary-value">${filteredSummary.totalBeef.toFixed(2)} kg</span>
                </div>
                <div class="summary-item">
                  <span class="summary-label">Transactions:</span>
                  <span class="summary-value">${meatAnalysis.beefTransactions.length}</span>
                </div>
                <div class="summary-item">
                  <span class="summary-label">Avg Price/kg:</span>
                  <span class="summary-value">SAR ${meatAnalysis.avgBeefPrice.toFixed(2)}</span>
                </div>
              </div>
            </div>
            
            <div class="summary-item" style="margin-top: 15px; font-size: 16px; font-weight: bold;">
              <span class="summary-label">Total Meat Purchased:</span>
              <span class="summary-value">${(filteredSummary.totalMutton + filteredSummary.totalBeef).toFixed(2)} kg</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">Average Cost per kg (All Meat):</span>
              <span class="summary-value">SAR ${((filteredSummary.totalMutton + filteredSummary.totalBeef) > 0 ? (filteredSummary.totalAmount / (filteredSummary.totalMutton + filteredSummary.totalBeef)).toFixed(2) : '0.00')}</span>
            </div>
          </div>

          <div class="cost-analysis">
            <h2>💰 Cost Breakdown</h2>
            <div class="summary-item">
              <span class="summary-label">Total Investment:</span>
              <span class="summary-value">SAR ${filteredSummary.totalAmount.toFixed(2)}</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">Meat Inventory Value:</span>
              <span class="summary-value">${(filteredSummary.totalMutton + filteredSummary.totalBeef).toFixed(2)} kg worth SAR ${filteredSummary.totalAmount.toFixed(2)}</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">Average Transaction Size:</span>
              <span class="summary-value">SAR ${filteredTransactions.length > 0 ? (filteredSummary.totalAmount / filteredTransactions.length).toFixed(2) : '0.00'}</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">Average Meat per Transaction:</span>
              <span class="summary-value">${filteredTransactions.length > 0 ? ((filteredSummary.totalMutton + filteredSummary.totalBeef) / filteredTransactions.length).toFixed(2) : '0.00'} kg</span>
            </div>
          </div>

          ${(() => {
            const miscTransactions = filteredTransactions.filter(t => t.transaction_type === 'Miscellaneous');
            return miscTransactions.length > 0 ? `
              <div class="summary">
                <h2>📝 Miscellaneous Transactions</h2>
                <div class="summary-item">
                  <span class="summary-label">Total Miscellaneous Transactions:</span>
                  <span class="summary-value">${miscTransactions.length}</span>
                </div>
                <div class="summary-item">
                  <span class="summary-label">Total Amount:</span>
                  <span class="summary-value">SAR ${miscTransactions.reduce((sum, t) => sum + t.amount, 0).toFixed(2)}</span>
                </div>
                <div style="margin-top: 15px;">
                  <h3 style="margin-bottom: 10px;">Transaction Details:</h3>
                  ${miscTransactions.map(t => `
                    <div style="margin: 8px 0; padding: 8px; background: #f8f9fa; border-radius: 4px; border-left: 3px solid #007bff;">
                      <strong>${t.supplier_name}</strong> - SAR ${t.amount.toFixed(2)} <span style="color: #666;">(${new Date(t.created_at).toLocaleDateString()})</span><br>
                      <em style="color: #555;">${t.description || 'No description provided'}</em>
                    </div>
                  `).join('')}
                </div>
              </div>
            ` : '';
          })()}

          ${filteredTransactions.length > 0 ? `
            <h2>📋 Detailed Transaction History</h2>
            <table>
              <thead>
                <tr>
                  <th>Supplier</th>
                  <th>Date</th>
                  <th>Total Cost</th>
                  <th>Mutton</th>
                  <th>Beef</th>
                  <th>Total Meat</th>
                  <th>Cost/kg</th>
                  <th>Fund Source</th>
                  <th>Order Status</th>
                  <th>Description/Comments</th>
                </tr>
              </thead>
              <tbody>
                ${transactionRows}
              </tbody>
            </table>
          ` : '<p style="text-align: center; color: #666; font-style: italic;">No transactions found for the selected period.</p>'}

          <div class="footer">
            <p><strong>Meat Tracker Business Report</strong></p>
            <p>This report provides comprehensive analysis of meat purchases, costs, and inventory for business tracking purposes.</p>
          </div>
        </body>
      </html>
    `;
  };

  const getFilteredTransactions = () => {
    const now = new Date();
    let startDate: Date;
    
    switch (selectedPeriod) {
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'year':
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
      default:
        return transactions;
    }
    
    return transactions.filter(transaction => {
      const transactionDate = new Date(transaction.created_at);
      return transactionDate >= startDate && transactionDate <= now;
    });
  };

  const handleExportPDF = async () => {
    try {
      const htmlContent = generatePDFContent();
      const { uri } = await Print.printToFileAsync({
        html: htmlContent,
        base64: false,
      });
      
      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf',
        dialogTitle: 'Export Meat Tracker PDF Report',
      });
      
      Alert.alert('Success', 'PDF report has been generated and is ready to share!');
    } catch (error) {
      console.error('Error generating PDF:', error);
      Alert.alert('Error', 'Failed to generate PDF report. Please try again.');
    }
  };

  const periodOptions = [
    { label: '📅 This Week', value: 'week' },
    { label: '📅 This Month', value: 'month' },
    { label: '📅 This Year', value: 'year' },
    { label: '📅 All Time', value: 'all' },
  ];
  
  // Get current period data
  const { filteredTransactions, filteredSummary } = getFilteredData();
  const displaySummary = selectedPeriod === 'all' ? summary : filteredSummary;
  const displayTransactions = selectedPeriod === 'all' ? transactions : filteredTransactions;

  return (
    <View style={styles.container}>
      <ScrollView 
        style={styles.scrollView} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ alignItems: 'flex-start' }}
      >
        {/* Header Card */}
        <View style={styles.headerCard}>
          <Text style={styles.headerTitle}>📊 Business Analytics</Text>
          <Text style={styles.headerSubtitle}>Track your meat business performance</Text>
          
          {/* Period Selection */}
          <View style={styles.periodSection}>
            <Text style={styles.sectionLabel}>Report Period</Text>
            <CustomDropdown
              placeholder="Select time period"
              value={selectedPeriod}
              onValueChange={(value) => setSelectedPeriod(value as 'week' | 'month' | 'year' | 'all')}
              items={periodOptions}
            />
          </View>
        </View>

        {/* Summary Grid */}
        <View style={styles.summaryGrid}>
          <SummaryCard
            title="Total Transactions"
            value={displayTransactions.length.toString()}
            subtitle={displayTransactions.length === 0 ? "No transactions yet" : "transactions recorded"}
            icon="chart.bar"
            color={colors.primary}
          />

          <SummaryCard
            title="Total Revenue"
            value={`SAR ${displaySummary.totalAmount.toFixed(2)}`}
            subtitle={displaySummary.totalAmount === 0 ? "Start adding transactions" : "total earned"}
            icon="dollarsign.circle"
            color={colors.success}
          />
        </View>

        <View style={styles.summaryGrid}>
          <SummaryCard
            title="Paid Orders"
            value={`SAR ${displaySummary.paidAmount?.toFixed(2) || '0.00'}`}
            subtitle={`${displaySummary.paidCount || 0} transactions completed`}
            icon="checkmark.circle"
            color={colors.success}
          />

          <SummaryCard
            title="Unpaid Orders"
            value={`SAR ${displaySummary.unpaidAmount?.toFixed(2) || '0.00'}`}
            subtitle={`${displaySummary.unpaidCount || 0} transactions pending`}
            icon="clock"
            color={colors.danger}
          />
        </View>

        <View style={styles.summaryGrid}>
          <SummaryCard
            title="Owner Funds"
            value={`SAR ${displaySummary.ownerAmount.toFixed(2)}`}
            subtitle={`${((displaySummary.totalAmount > 0 ? displaySummary.ownerAmount / displaySummary.totalAmount : 0) * 100).toFixed(0)}% of total`}
            icon="person.circle"
            color={colors.warning}
          />

          <SummaryCard
            title="Shop Funds"
            value={`SAR ${displaySummary.shopAmount.toFixed(2)}`}
            subtitle={`${((displaySummary.totalAmount > 0 ? displaySummary.shopAmount / displaySummary.totalAmount : 0) * 100).toFixed(0)}% of total`}
            icon="building.2"
            color={colors.primary}
          />
        </View>

        {/* Meat Inventory Section */}
        <View style={styles.inventoryCard}>
          <Text style={styles.cardTitle}>🥩 Meat Inventory</Text>
          
          <View style={styles.inventoryGrid}>
            <View style={styles.inventoryItem}>
              <Text style={styles.inventoryValue}>{displaySummary.totalMutton.toFixed(1)} kg</Text>
              <Text style={styles.inventoryLabel}>Mutton Purchased</Text>
              <View style={[styles.inventoryBar, { backgroundColor: colors.accent + '20' }]}>
                <View 
                  style={[
                    styles.inventoryProgress, 
                    { 
                      backgroundColor: colors.accent,
                      width: `${displaySummary.totalMutton > 0 ? Math.min((displaySummary.totalMutton / (displaySummary.totalMutton + displaySummary.totalBeef)) * 100, 100) : 0}%`
                    }
                  ]} 
                />
              </View>
            </View>
            
            <View style={styles.inventoryItem}>
              <Text style={styles.inventoryValue}>{displaySummary.totalBeef.toFixed(1)} kg</Text>
              <Text style={styles.inventoryLabel}>Beef Purchased</Text>
              <View style={[styles.inventoryBar, { backgroundColor: colors.secondary + '20' }]}>
                <View 
                  style={[
                    styles.inventoryProgress, 
                    { 
                      backgroundColor: colors.secondary,
                      width: `${displaySummary.totalBeef > 0 ? Math.min((displaySummary.totalBeef / (displaySummary.totalMutton + displaySummary.totalBeef)) * 100, 100) : 0}%`
                    }
                  ]} 
                />
              </View>
            </View>
          </View>
          
          <View style={styles.totalMeatCard}>
            <Text style={styles.totalMeatValue}>{(displaySummary.totalMutton + displaySummary.totalBeef).toFixed(1)} kg</Text>
            <Text style={styles.totalMeatLabel}>Total Meat Purchased</Text>
          </View>
        </View>

        {/* Quick Stats */}
        <View style={styles.quickStatsCard}>
          <Text style={styles.cardTitle}>📈 Quick Statistics</Text>
          
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                {displayTransactions.length > 0 ? (displaySummary.totalAmount / displayTransactions.length).toFixed(0) : '0'}
              </Text>
              <Text style={styles.statLabel}>Avg per Transaction</Text>
            </View>
            
            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                {displaySummary.paidCount || 0}
              </Text>
              <Text style={styles.statLabel}>Paid Orders</Text>
            </View>
            
            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                {displaySummary.unpaidCount || 0}
              </Text>
              <Text style={styles.statLabel}>Pending Orders</Text>
            </View>
          </View>
        </View>

        {/* Export Section */}
        <View style={styles.exportCard}>
          <Text style={styles.cardTitle}>📄 Export Reports</Text>
          <Text style={styles.exportDescription}>Generate and share detailed PDF reports</Text>
          
          <Button
            variant="outline"
            onPress={handleExportPDF}
            style={[styles.exportButton, { borderColor: colors.primary }] as any}
          >
            📄 Export PDF Report
          </Button>
        </View>

        {/* Getting Started Card (shown when no data) */}
        {displayTransactions.length === 0 && (
          <View style={styles.gettingStartedCard}>
            <Text style={styles.gettingStartedIcon}>🚀</Text>
            <Text style={styles.gettingStartedTitle}>Get Started</Text>
            <Text style={styles.gettingStartedText}>
              Add your first transaction to see detailed analytics and reports here.
            </Text>
            <View style={styles.gettingStartedSteps}>
              <Text style={styles.stepText}>1. 📝 Go to "Add Transaction" tab</Text>
              <Text style={styles.stepText}>2. 🏪 Enter supplier details</Text>
              <Text style={styles.stepText}>3. 🥩 Add meat quantities and prices</Text>
              <Text style={styles.stepText}>4. 💰 Select fund source</Text>
              <Text style={styles.stepText}>5. ✅ Save transaction</Text>
            </View>
          </View>
        )}

        {/* Recent Activity (shown when there is data) */}
        {displayTransactions.length > 0 && (
          <View style={styles.activityCard}>
            <Text style={styles.cardTitle}>⏱️ Recent Activity</Text>
            <View style={styles.activityContent}>
              <Text style={styles.activityText}>
                📅 Last transaction: {new Date(displayTransactions[0]?.created_at || '').toLocaleDateString()}
              </Text>
              <Text style={styles.activityText}>
                🏪 Recent supplier: {displayTransactions[0]?.supplier_name || 'N/A'}
              </Text>
              <Text style={styles.activityText}>
                💵 Average transaction: SAR {displayTransactions.length > 0 ? (displaySummary.totalAmount / displayTransactions.length).toFixed(2) : '0.00'}
              </Text>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundAlt,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  
  // Header Card
  headerCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    width: '100%',
    elevation: 2,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'left',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'left',
    marginBottom: 20,
  },
  periodSection: {
    marginTop: 8,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
    textAlign: 'left',
  },
  
  // Summary Grid
  summaryGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 12,
  },
  
  // Cards
  inventoryCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    width: '100%',
    elevation: 2,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  quickStatsCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    width: '100%',
    elevation: 2,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  exportCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    width: '100%',
    elevation: 2,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  gettingStartedCard: {
    backgroundColor: colors.primary + '10',
    borderRadius: 16,
    padding: 24,
    marginBottom: 16,
    width: '100%',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.primary + '20',
  },
  activityCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    width: '100%',
    elevation: 2,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  
  // Card Content
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 16,
    textAlign: 'left',
  },
  
  // Inventory
  inventoryGrid: {
    marginBottom: 20,
  },
  inventoryItem: {
    marginBottom: 16,
  },
  inventoryValue: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'left',
  },
  inventoryLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 8,
    textAlign: 'left',
  },
  inventoryBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  inventoryProgress: {
    height: '100%',
    borderRadius: 4,
  },
  totalMeatCard: {
    backgroundColor: colors.backgroundAlt,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  totalMeatValue: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.primary,
    textAlign: 'center',
  },
  totalMeatLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  
  // Stats
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.primary,
    textAlign: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },
  
  // Export
  exportDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 16,
    textAlign: 'left',
  },
  exportButton: {
    width: '100%',
  },
  
  // Getting Started
  gettingStartedIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  gettingStartedTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  gettingStartedText: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 22,
  },
  gettingStartedSteps: {
    alignSelf: 'stretch',
  },
  stepText: {
    fontSize: 14,
    color: colors.text,
    marginBottom: 8,
    textAlign: 'left',
    paddingLeft: 8,
  },
  
  // Activity
  activityContent: {
    marginTop: 8,
  },
  activityText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 8,
    lineHeight: 20,
    textAlign: 'left',
  },
});
