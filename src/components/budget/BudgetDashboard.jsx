// components/budget/BudgetDashboard.jsx
import React, { useState, useEffect } from 'react';
import { useBudget } from '../../contexts/BudgetContext';
import { BarChart2, Calendar, ChevronLeft, ChevronRight, Plus, Sparkles } from 'lucide-react';
import CategoryList from './CategoryList';
import BudgetOverview from './Charts/BudgetOverview';
import { Button } from '../ui/button';
import LoadingState from '../ui/LoadingState';
import BaseModal from '../modals/BaseModal';
import TemplatesModal from './TemplatesModal';
import { budgetApi } from '../../utils/api';
import { motion, AnimatePresence } from 'framer-motion';
import { formatMoney } from '../../lib/utils';

const BudgetDashboard = () => {
  const { state, actions } = useBudget();
  const { categories, isLoading, loadingStates, modal } = state;
  const [showGraph, setShowGraph] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [dates, setDates] = useState([]);
  const [hasInitiallyLoaded, setHasInitiallyLoaded] = useState(false);

  // Helper function to parse date string "December 2025" to { month: 12, year: 2025 }
  const parseDateString = (dateString) => {
    const [monthName, yearStr] = dateString.split(' ');
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                        'July', 'August', 'September', 'October', 'November', 'December'];
    const month = monthNames.indexOf(monthName) + 1;
    const year = parseInt(yearStr, 10);
    return { month, year };
  };

  // Generate last 12 months
  useEffect(() => {
    const currentDate = new Date();
    const monthsList = [];
    for (let i = 0; i < 12; i++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
      const monthYear = `${date.toLocaleString('default', { month: 'long' })} ${date.getFullYear()}`;
      monthsList.push(monthYear);
    }
    setDates(monthsList);
    if (!state.selectedDate) {
      actions.setSelectedDate(monthsList[0]);
    }
  }, []);

  useEffect(() => {
    if (!isLoading && !hasInitiallyLoaded) setHasInitiallyLoaded(true);
  }, [isLoading]);

  // Date navigation helpers
  const currentDateIndex = dates.indexOf(state.selectedDate || '');
  const handlePrevMonth = () => {
    if (currentDateIndex < dates.length - 1) actions.setSelectedDate(dates[currentDateIndex + 1]);
  };
  const handleNextMonth = () => {
    if (currentDateIndex > 0) actions.setSelectedDate(dates[currentDateIndex - 1]);
  };

  const handleJumpToToday = () => {
    // Assuming the first date in the list is the current month
    if (dates.length > 0) actions.setSelectedDate(dates[0]);
  };

  if (isLoading && !hasInitiallyLoaded) {
    return <LoadingState message="Loading your budget..." />;
  }

  // Calculate totals for quick stats
  const totalBudget = Object.values(categories).reduce((acc, cat) => acc + (cat.budget || 0), 0);
  const totalSpent = Object.values(categories).reduce((acc, cat) => {
    return acc + (cat.items?.reduce((subAcc, sub) => {
      return subAcc + (sub.transactions?.reduce((tAcc, t) => tAcc + t.amount, 0) || 0);
    }, 0) || 0);
  }, 0);
  const remaining = totalBudget - totalSpent;

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-5 md:px-8 md:py-8 space-y-5 md:space-y-6 pb-24">

      {/* Month picker and actions */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 h-10 px-1 rounded-xl bg-card border border-border flex-1 sm:flex-none">
            <Button variant="ghost" size="icon" onClick={handlePrevMonth} disabled={currentDateIndex >= dates.length - 1} aria-label="Previous month" className="h-8 w-8 rounded-lg hover:bg-muted">
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <div className="flex items-center gap-2 flex-1 sm:min-w-[150px] justify-center">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <span className="font-semibold text-sm tracking-tight">{state.selectedDate}</span>
            </div>
            <Button variant="ghost" size="icon" onClick={handleNextMonth} disabled={currentDateIndex <= 0} aria-label="Next month" className="h-8 w-8 rounded-lg hover:bg-muted">
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={handleJumpToToday}
            disabled={currentDateIndex === 0}
            className="h-10 rounded-xl px-3 text-sm text-muted-foreground hover:text-foreground hover:bg-muted"
          >
            Today
          </Button>
        </div>

        <div className="grid grid-cols-3 sm:flex gap-2">
          <Button
            variant="outline"
            onClick={() => setShowGraph(!showGraph)}
            className={`h-10 rounded-xl gap-2 px-3 bg-card ${showGraph ? 'border-primary/40 text-primary bg-accent' : ''}`}
          >
            <BarChart2 className="w-4 h-4" />
            Stats
          </Button>
          <Button
            variant="outline"
            onClick={() => setShowTemplates(true)}
            className="h-10 rounded-xl gap-2 px-3 bg-card"
          >
            <Sparkles className="w-4 h-4" />
            Templates
          </Button>
          <Button
            onClick={() => actions.openModal('category')}
            className="h-10 rounded-xl gap-2 px-4 shadow-sm shadow-primary/30"
          >
            <Plus className="w-4 h-4" />
            <span className="sm:hidden">New</span>
            <span className="hidden sm:inline">New Category</span>
          </Button>
        </div>
      </header>

      {/* Summary */}
      <SummaryCard totalBudget={totalBudget} totalSpent={totalSpent} remaining={remaining} />

      <AnimatePresence mode='wait'>
        {showGraph && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="glass-card rounded-2xl p-4 md:p-6">
              <BudgetOverview />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Category List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <CategoryList />
      </motion.div>

      {/* Templates Modal */}
      <TemplatesModal
        isOpen={showTemplates}
        onClose={() => setShowTemplates(false)}
        categories={categories}
        selectedDate={state.selectedDate}
        onApply={async (selectedCategories) => {
          const { month, year } = parseDateString(state.selectedDate);
          await budgetApi.applyTemplate({ categories: selectedCategories, year, month });
          await actions.refreshData();
        }}
      />

      {/* Modals */}
      <BaseModal
        isOpen={modal.isOpen}
        onClose={actions.closeModal}
        type={modal.type}
        initialValues={modal.data}
        onSubmit={(data) => {
          // Keep existing submit logic
          const { month, year } = parseDateString(state.selectedDate);
          switch (modal.type) {
            case 'category':
              actions.createCategory({ ...data, month, year }); break;
            case 'edit-category':
              actions.editCategory(modal.data.id, { name: data.name, month, year }); break;
            case 'subcategory':
              actions.createSubcategory({ ...data, category_id: modal.data.id }); break;
            case 'transaction':
              actions.createTransaction({ ...data, subcategory_id: modal.data.subcategory_id }); break;
            case 'edit-transaction':
              actions.updateTransaction(modal.data.id, data); break;
            case 'edit-subcategory':
              actions.updateSubcategory(modal.data.id, data); break;
          }
          actions.closeModal();
        }}
      />
    </div>
  );
};

const SummaryCard = ({ totalBudget, totalSpent, remaining }) => {
  const percent = totalBudget > 0 ? Math.min((totalSpent / totalBudget) * 100, 100) : 0;
  const over = remaining < 0;

  return (
    <section className="glass-card rounded-2xl p-5 md:p-6">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{over ? 'Over budget' : 'Left to spend'}</p>
          <p className={`mt-1 text-3xl md:text-4xl font-semibold tracking-tight tabular-nums ${over ? 'text-destructive' : ''}`}>
            {formatMoney(Math.abs(remaining))}
          </p>
        </div>
        <div className="flex gap-6 md:gap-10">
          <Stat label="Budgeted" value={totalBudget} />
          <Stat label="Spent" value={totalSpent} />
        </div>
      </div>
      <div className="mt-5 h-2 w-full rounded-full bg-secondary overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${over ? 'bg-destructive' : 'bg-primary'}`}
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        />
      </div>
      <p className="mt-2 text-xs text-muted-foreground tabular-nums">
        {Math.round(totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0)}% of this month's budget spent
      </p>
    </section>
  );
};

const Stat = ({ label, value }) => (
  <div>
    <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
    <p className="mt-1 text-lg font-semibold tabular-nums">{formatMoney(value)}</p>
  </div>
);

export default BudgetDashboard;