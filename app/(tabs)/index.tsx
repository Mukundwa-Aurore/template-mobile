import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  CreditCard,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
} from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { useExpenses } from '@/context/ExpenseContext';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { Expense } from '@/types/api';

const { width } = Dimensions.get('window');

export default function DashboardScreen() {
  const { user } = useAuth();
  const { expenses, isLoading, error, fetchExpenses } = useExpenses();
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

  const totalExpenses = expenses.reduce((sum, exp) => {
    const amount = typeof exp.amount === 'string' ? parseFloat(exp.amount) : exp.amount;
    return sum + (isNaN(amount) ? 0 : amount);
  }, 0);

  const totalBudget = user?.budgets?.reduce((sum, b) => sum + b.amount, 0) || 0;
  const remainingBudget = totalBudget - totalExpenses;
  const budgetPercentage = totalBudget > 0 ? (totalExpenses / totalBudget) * 100 : 0;

  const categories = ['Food', 'Transportation', 'Housing', 'Entertainment', 'Shopping', 'Other'];
  const expensesByCategory = categories.map(cat => {
    const categoryTotal = expenses
      .filter(exp => exp.category === cat)
      .reduce((sum, exp) => {
        const amount = typeof exp.amount === 'string' ? parseFloat(exp.amount) : exp.amount;
        return sum + (isNaN(amount) ? 0 : amount);
      }, 0);
    return { category: cat, amount: categoryTotal };
  });

  const recentExpenses = expenses
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Welcome back,</Text>
          <Text style={styles.userName}>{user?.username?.split('@')[0] || 'User'}</Text>
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push('/(tabs)/expenses?action=add')}
        >
          <Plus size={24} color="#ffffff" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        {error && (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* Total Spent Card */}
        <View style={styles.totalCard}>
          <View style={styles.totalCardHeader}>
            <View style={styles.totalCardIcon}>
              <DollarSign size={28} color="#1e40af" />
            </View>
            <View style={styles.totalCardTitle}>
              <Text style={styles.totalLabel}>Total Spent</Text>
              <Text style={styles.periodLabel}>This Month</Text>
            </View>
          </View>
          <Text style={styles.totalAmount}>{totalExpenses.toLocaleString()} RWF</Text>
          {totalBudget > 0 && (
            <View style={styles.budgetProgress}>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${Math.min(budgetPercentage, 100)}%` },
                    budgetPercentage >= 80 && styles.progressWarning,
                    budgetPercentage >= 100 && styles.progressDanger,
                  ]}
                />
              </View>
              <Text style={styles.budgetText}>
                {budgetPercentage.toFixed(0)}% of {totalBudget.toLocaleString()} RWF budget
              </Text>
            </View>
          )}
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <CreditCard size={20} color="#16a34a" />
            </View>
            <Text style={styles.statLabel}>Budget</Text>
            <Text style={styles.statValue}>{totalBudget.toLocaleString()} RWF</Text>
          </View>
          <View style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <Wallet size={20} color="#1e40af" />
            </View>
            <Text style={styles.statLabel}>Remaining</Text>
            <Text style={[styles.statValue, remainingBudget < 0 && styles.negativeValue]}>
              {remainingBudget.toLocaleString()} RWF
            </Text>
          </View>
        </View>

        {/* Categories Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Spending by Category</Text>
          <View style={styles.categoriesGrid}>
            {expensesByCategory.map((item) => (
              <View key={item.category} style={styles.categoryCard}>
                <Text style={styles.categoryName}>{item.category}</Text>
                <Text style={styles.categoryAmount}>{item.amount.toLocaleString()} RWF</Text>
                <View style={styles.categoryBar}>
                  <View
                    style={[
                      styles.categoryBarFill,
                      { width: `${Math.min((item.amount / totalExpenses) * 100 || 0, 100)}%` },
                    ]}
                  />
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Recent Transactions */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Transactions</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/expenses')}>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>
          {recentExpenses.length === 0 ? (
            <View style={styles.emptyState}>
              <CreditCard size={48} color="#cbd5e1" />
              <Text style={styles.emptyStateText}>No expenses yet</Text>
              <Text style={styles.emptyStateSubtext}>Tap the + button to add your first expense</Text>
            </View>
          ) : (
            recentExpenses.map((expense) => (
              <TouchableOpacity
                key={expense.id}
                style={styles.transactionItem}
                onPress={() => router.push(`/expense/${expense.id}`)}
              >
                <View style={styles.transactionIcon}>
                  {expense.category ? (
                    <ExpenseIcon category={expense.category} />
                  ) : (
                    <CreditCard size={20} color="#1e40af" />
                  )}
                </View>
                <View style={styles.transactionInfo}>
                  <Text style={styles.transactionName}>{expense.name}</Text>
                  <Text style={styles.transactionDesc}>
                    {expense.description || expense.category || 'No description'}
                  </Text>
                </View>
                <Text style={styles.transactionAmount}>
                  -{typeof expense.amount === 'string' ? expense.amount : expense.amount.toLocaleString()} RWF
                </Text>
              </TouchableOpacity>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function ExpenseIcon({ category }: { category: string }) {
  const color = categoryColors[category] || '#64748b';
  return <View style={[styles.categoryDot, { backgroundColor: color }]} />;
}

const categoryColors: Record<string, string> = {
  Food: '#16a34a',
  Transportation: '#1e40af',
  Housing: '#dc2626',
  Entertainment: '#d97706',
  Shopping: '#7c3aed',
  Other: '#64748b',
};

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
  greeting: {
    fontSize: 14,
    color: '#64748b',
  },
  userName: {
    fontSize: 24,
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
  errorBanner: {
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: 8,
    padding: 12,
    marginTop: 16,
    marginBottom: 16,
  },
  errorText: {
    color: '#dc2626',
    fontSize: 14,
  },
  totalCard: {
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
  totalCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  totalCardIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#dbeafe',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  totalCardTitle: {
    flex: 1,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
  },
  periodLabel: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  totalAmount: {
    fontSize: 36,
    fontWeight: '800',
    color: '#1e293b',
    marginBottom: 16,
  },
  budgetProgress: {
    marginTop: 8,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e2e8f0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#1e40af',
    borderRadius: 4,
  },
  progressWarning: {
    backgroundColor: '#d97706',
  },
  progressDanger: {
    backgroundColor: '#dc2626',
  },
  budgetText: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 8,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  statIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#f8fafc',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statLabel: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
  },
  negativeValue: {
    color: '#dc2626',
  },
  section: {
    marginTop: 32,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 16,
  },
  viewAllText: {
    fontSize: 14,
    color: '#1e40af',
    fontWeight: '600',
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  categoryCard: {
    width: (width - 60) / 2,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  categoryName: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 8,
  },
  categoryAmount: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 8,
  },
  categoryBar: {
    height: 4,
    backgroundColor: '#e2e8f0',
    borderRadius: 2,
    overflow: 'hidden',
  },
  categoryBarFill: {
    height: '100%',
    backgroundColor: '#1e40af',
    borderRadius: 2,
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  transactionIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#f8fafc',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  categoryDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 4,
  },
  transactionDesc: {
    fontSize: 12,
    color: '#64748b',
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: '700',
    color: '#dc2626',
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
});
