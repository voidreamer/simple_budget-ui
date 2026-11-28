import React from 'react';
import { ChevronRight, MoreVertical, AlertCircle } from 'lucide-react';
import { formatMoney } from '../../../lib/utils';
import { Button } from '../../ui/button';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '../../ui/dropdown-menu';
import SubcategoryItem from './SubcategoryItem';
import { useBudget } from '../../../contexts/BudgetContext';
import { motion, AnimatePresence } from 'framer-motion';

const CategoryItem = ({ categoryName, categoryData, isExpanded }) => {
  const { actions } = useBudget();

  // Calculate stats
  const totalAllotted = categoryData.items?.reduce((sum, sub) => sum + (sub.allotted ?? 0), 0) || 0;
  const totalSpent = categoryData.items?.reduce((sum, sub) =>
    sum + (sub.transactions?.reduce((tSum, t) => tSum + t.amount, 0) || 0), 0) || 0;

  const percentage = totalAllotted > 0 ? (totalSpent / totalAllotted) * 100 : 0;
  const isOverBudget = totalSpent > totalAllotted;
  const remaining = totalAllotted - totalSpent;

  return (
    <div className="glass-card rounded-2xl overflow-hidden">
      {/* Category Header */}
      <div
        className="px-4 py-4 md:px-5 cursor-pointer hover:bg-muted/40 transition-colors"
        onClick={() => actions.toggleCategory(categoryName)}
      >
        <div className="flex items-center gap-3">
          <div className={`shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${isExpanded ? 'bg-accent text-accent-foreground' : 'bg-muted text-muted-foreground'}`}>
            <ChevronRight className={`w-4 h-4 transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`} />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-baseline justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <h3 className="font-semibold text-base md:text-lg tracking-tight truncate">{categoryName}</h3>
                {isOverBudget && <AlertCircle className="w-4 h-4 shrink-0 text-destructive" />}
              </div>
              <p className="shrink-0 text-sm tabular-nums">
                <span className="font-semibold">{formatMoney(totalSpent)}</span>
                <span className="text-muted-foreground"> / {formatMoney(totalAllotted)}</span>
              </p>
            </div>

            <div className="mt-2.5 h-1.5 w-full bg-secondary rounded-full overflow-hidden">
              <motion.div
                className={`h-full rounded-full ${isOverBudget ? 'bg-destructive' : 'bg-primary'}`}
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(percentage, 100)}%` }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              />
            </div>
            <p className={`mt-1.5 text-xs tabular-nums ${remaining < 0 ? 'text-destructive' : 'text-muted-foreground'}`}>
              {remaining < 0 ? `${formatMoney(-remaining)} over` : `${formatMoney(remaining)} left`}
            </p>
          </div>

          <div className="shrink-0 -mr-2" onClick={e => e.stopPropagation()}>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Category options" className="h-9 w-9 rounded-lg hover:bg-muted">
                  <MoreVertical className="w-4 h-4 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 rounded-xl p-1 glass">
                <DropdownMenuItem onClick={() => actions.openModal('edit-category', { id: categoryData.id, name: categoryName })}>
                  Edit Category
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => actions.openModal('subcategory', { id: categoryData.id, name: categoryName })}>
                  Add Subcategory
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => actions.deleteCategory(categoryData.id)} className="text-destructive">
                  Delete Category
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* Subcategories with AnimatePresence */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="border-t border-border divide-y divide-border">
              {categoryData.items.map((item) => (
                <SubcategoryItem key={item.id} item={item} />
              ))}
              {categoryData.items.length === 0 && (
                <div className="text-center py-5 text-sm text-muted-foreground">
                  No subcategories yet
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CategoryItem;