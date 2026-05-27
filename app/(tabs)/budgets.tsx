import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  Plus,
} from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { useExpenses } from '@/context/ExpenseContext';

const categoryColors: Record<string, string> = {
  Food: '#16a34a',
  Transportation: '#1e40af',
  Housing: '#dc2626',
  Entertainment: '#d97706',
  Shopping: '#7c3aed',
  Other: '#64748b',
};

export default function BudgetsScreen() {
  const { user } = useAuth();
  const { expenses, isLoading, fetchExpenses } = useExpenses();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchExpenses();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchExpenses();
    setRefreshing(false);
  };

  const budgets = user?.budgets || [];

  // Calculate spending by category
  const spendingByCategory = budgets.map((budget) => {
    const categoryExpenses = expenses
      .filter((exp) => exp.category === budget.category)
      .reduce((sum, exp) => {
        const amount = typeof exp.amount === 'string' ? parseFloat(exp.amount) : exp.amount;
        return sum + (isNaN(amount) ? 0 : amount);
      }, 0);

    const percentage = budget.amount > 0 ? (categoryExpenses / budget.amount) * 100 : 0;
    const remaining = budget.amount - categoryExpenses;
    const isOverBudget = categoryExpenses > budget.amount;
    const isNearLimit = percentage >= 80 && percentage < 100;

    return {
      category: budget.category,
      budget: budget.amount,
      spent: categoryExpenses,
      remaining,
      percentage,
      isOverBudget,
      isNearLimit,
      period: budget.period,
    };
  });

  const totalBudget = budgets.reduce((sum, b) => sum + b.amount, 0);
  const totalSpent = spendingByCategory.reduce((sum, cat) => sum + cat.spent, 0);
  const totalRemaining = totalBudget - totalSpent;
  const overallPercentage = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Budgets</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push('/(tabs)/expenses?action=add')}
        >
          <Plus size={24} color="#ffffff" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Total Budget Overview */}
        <View style={styles.overviewCard}>
          <View style={styles.overviewHeader}>
            <View style={styles.overviewIcon}>
              <Wallet size={28} color="#1e40af" />
            </View>
            <View>
              <Text style={styles.overviewLabel}>Total Budget</Text>
              <Text style={styles.overviewPeriod}>Monthly Overview</Text>
            </View>
          </View>

          <Text style={styles.overviewAmount}>{totalBudget.toLocaleString()} RWF</Text>

          <View style={styles.overviewStats}>
            <View style={styles.statItem}>
              <TrendingUp size={16} color="#dc2626" />
              <Text style={styles.statLabel}>Spent</Text>
              <Text style={[styles.statValue, { color: '#dc2626' }]}>
                {totalSpent.toLocaleString()} RWF
              </Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <TrendingDown size={16} color="#16a34a" />
              <Text style={styles.statLabel}>Remaining</Text>
              <Text style={[styles.statValue, totalRemaining < 0 && { color: '#dc2626' }]}>
                {totalRemaining.toLocaleString()} RWF
              </Text>
            </View>
          </View>

          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${Math.min(overallPercentage, 100)}%` },
                overallPercentage >= 80 && overallPercentage < 100 && styles.progressWarning,
                overallPercentage >= 100 && styles.progressDanger,
              ]}
            />
          </View>
          <Text style={styles.progressText}>
            {overallPercentage.toFixed(0)}% of total budget used
          </Text>
        </View>

        {/* Budget Alerts */}
        {(spendingByCategory.some((cat) => cat.isOverBudget) ||
          spendingByCategory.some((cat) => cat.isNearLimit)) && (
          <View style={styles.alertSection}>
            <Text style={styles.alertTitle}>Budget Alerts</Text>
            {spendingByCategory
              .filter((cat) => cat.isOverBudget || cat.isNearLimit)
              .map((cat) => (
                <View
                  key={cat.category}
                  style={[
                    styles.alertCard,
                    cat.isOverBudget ? styles.alertDanger : styles.alertWarning,
                  ]}
                >
                  {cat.isOverBudget ? (
                    <AlertTriangle size={20} color="#dc2626" />
                  ) : (
                    <AlertTriangle size={20} color="#d97706" />
                  )}
                  <View style={styles.alertContent}>
                    <Text style={styles.alertCategory}>{cat.category}</Text>
                    <Text style={styles.alertMessage}>
                      {cat.isOverBudget
                        ? `Over budget by ${Math.abs(cat.remaining).toLocaleString()} RWF`
                        : ` ${cat.percentage.toFixed(0)}% of budget used`}
                    </Text>
                  </View>
                </View>
              ))}
          </View>
        )}

        {/* Category Budgets */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Budget by Category</Text>
          {budgets.length === 0 ? (
            <View style={styles.emptyState}>
              <Wallet size={48} color="#cbd5e1" />
              <Text style={styles.emptyStateText}>No budgets configured</Text>
              <Text style={styles.emptyStateSubtext}>
                Set up budgets to track your spending
              </Text>
            </View>
          ) : (
            spendingByCategory.map((budget) => {
              const color = categoryColors[budget.category] || '#64748b';
              return (
                <View key={budget.category} style={styles.budgetCard}>
                  <View style={styles.budgetHeader}>
                    <View style={styles.budgetTitleRow}>
                      <View style={[styles.categoryDot, { backgroundColor: color }]} />
                      <View>
                        <Text style={styles.budgetCategory}>{budget.category}</Text>
                        <Text style={styles.budgetPeriod}>{budget.period}</Text>
                      </View>
                    </View>
                    {budget.isOverBudget ? (
                      <View style={styles.statusBadgeDanger}>
                        <AlertTriangle size={12} color="#ffffff" />
                        <Text style={styles.statusBadgeText}>Over Budget</Text>
                      </View>
                    ) : budget.isNearLimit ? (
                      <View style={styles.statusBadgeWarning}>
                        <AlertTriangle size={12} color="#1e293b" />
                        <Text style={styles.statusBadgeTextDark}>Near Limit</Text>
                      </View>
                    ) : (
                      <View style={styles.statusBadgeSuccess}>
                        <CheckCircle size={12} color="#ffffff" />
                        <Text style={styles.statusBadgeText}>On Track</Text>
                      </View>
                    )}
                  </View>

                  <View style={styles.budgetAmounts}>
                    <View>
                      <Text style={styles.budgetLabel}>Budget</Text>
                      <Text style={styles.budgetValue}>{budget.budget.toLocaleString()} RWF</Text>
                    </View>
                    <View style={styles.budgetDivider} />
                    <View>
                      <Text style={styles.budgetLabel}>Spent</Text>
                      <Text style={[styles.budgetValue, { color: '#dc2626' }]}>
                        {budget.spent.toLocaleString()} RWF
                      </Text>
                    </View>
                    <View style={styles.budgetDivider} />
                    <View>
                      <Text style={styles.budgetLabel}>Remaining</Text>
                      <Text
                        style={[styles.budgetValue, budget.remaining < 0 && { color: '#dc2626' }]}
                      >
                        {budget.remaining.toLocaleString()} RWF
                      </Text>
                    </View>
                  </View>

                  <View style={styles.miniProgressBar}>
                    <View
                      style={[
                        styles.miniProgressFill,
                        {
                          width: `${Math.min(budget.percentage, 100)}%`,
                          backgroundColor: budget.isOverBudget
                            ? '#dc2626'
                            : budget.isNearLimit
                              ? '#d97706'
                              : color,
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.budgetPercentage}>
                    {budget.percentage.toFixed(0)}% used
                  </Text>
                </View>
              );
            })
          )}
        </View>

        {/* Tips Section */}
        <View style={styles.tipsSection}>
          <Text style={styles.tipsTitle}>Budget Tips</Text>
          <View style={styles.tipCard}>
            <Text style={styles.tipText}>
              Track your expenses regularly to stay within budget limits.
            </Text>
          </View>
          <View style={styles.tipCard}>
            <Text style={styles.tipText}>
              Set realistic budgets based on your spending patterns.
            </Text>
          </View>
          <View style={styles.tipCard}>
            <Text style={styles.tipText}>
              Review and adjust your budgets monthly for better results.
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1e293b',
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#1e40af',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#1e40af',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  overviewCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    marginTop: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  overviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  overviewIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#dbeafe',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  overviewLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
  },
  overviewPeriod: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  overviewAmount: {
    fontSize: 36,
    fontWeight: '800',
    color: '#1e293b',
    marginBottom: 20,
  },
  overviewStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  statItem: {
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#e2e8f0',
  },
  statLabel: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 4,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
  },
  progressBar: {
    height: 12,
    backgroundColor: '#e2e8f0',
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#1e40af',
    borderRadius: 6,
  },
  progressWarning: {
    backgroundColor: '#d97706',
  },
  progressDanger: {
    backgroundColor: '#dc2626',
  },
  progressText: {
    fontSize: 12,
    color: '#64748b',
    textAlign: 'center',
  },
  alertSection: {
    marginTop: 24,
  },
  alertTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 12,
  },
  alertCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  alertDanger: {
    backgroundColor: '#fef2f2',
    borderLeftWidth: 4,
    borderLeftColor: '#dc2626',
  },
  alertWarning: {
    backgroundColor: '#fffbeb',
    borderLeftWidth: 4,
    borderLeftColor: '#d97706',
  },
  alertContent: {
    flex: 1,
    marginLeft: 12,
  },
  alertCategory: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 2,
  },
  alertMessage: {
    fontSize: 12,
    color: '#64748b',
  },
  section: {
    marginTop: 32,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 16,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
    backgroundColor: '#ffffff',
    borderRadius: 12,
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginTop: 16,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
  },
  budgetCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  budgetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  budgetTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  budgetCategory: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
  },
  budgetPeriod: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  statusBadgeDanger: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dc2626',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusBadgeWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef3c7',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusBadgeSuccess: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#16a34a',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#ffffff',
    marginLeft: 4,
  },
  statusBadgeTextDark: {
    fontSize: 11,
    fontWeight: '600',
    color: '#1e293b',
    marginLeft: 4,
  },
  budgetAmounts: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  budgetDivider: {
    width: 1,
    backgroundColor: '#e2e8f0',
  },
  budgetLabel: {
    fontSize: 11,
    color: '#64748b',
    marginBottom: 4,
  },
  budgetValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
  },
  miniProgressBar: {
    height: 6,
    backgroundColor: '#e2e8f0',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 6,
  },
  miniProgressFill: {
    height: '100%',
    borderRadius: 3,
  },
  budgetPercentage: {
    fontSize: 11,
    color: '#64748b',
    textAlign: 'right',
  },
  tipsSection: {
    marginTop: 24,
    marginBottom: 32,
  },
  tipsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 12,
  },
  tipCard: {
    backgroundColor: '#dbeafe',
    borderRadius: 10,
    padding: 16,
    marginBottom: 8,
  },
  tipText: {
    fontSize: 14,
    color: '#1e40af',
    lineHeight: 20,
  },
});
