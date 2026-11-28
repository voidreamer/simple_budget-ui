// components/budget/CategoryList/SubcategoryItem.jsx
import React, { useState } from 'react';
import { MoreVertical, ChevronRight, AlertTriangle } from 'lucide-react';
import { formatMoney } from '../../../lib/utils';
import { Button } from '../../ui/button';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '../../ui/dropdown-menu';
import TransactionList from '../TransactionList';
import { useBudget } from '../../../contexts/BudgetContext';
import { motion, AnimatePresence } from 'framer-motion';

const SubcategoryItem = ({ item }) => {
  const [showTransactions, setShowTransactions] = useState(false);
  const { actions } = useBudget();

  // Stats
  const allotted = item.allotted ?? 0;
  const spent = item.transactions?.reduce((sum, t) => sum + t.amount, 0) || 0;
  const percentage = allotted > 0 ? (spent / allotted) * 100 : 0;
  const isOverBudget = spent > allotted;
  const remaining = allotted - spent;

  return (
    <div className="group relative">
      <div
        className={`flex items-center gap-3 pl-4 pr-2 md:pl-5 md:pr-3 py-3 cursor-pointer transition-colors hover:bg-muted/40 ${showTransactions ? 'bg-muted/40' : ''}`}
        onClick={() => setShowTransactions(!showTransactions)}
      >
        <ChevronRight className={`w-4 h-4 shrink-0 text-muted-foreground transition-transform duration-200 ${showTransactions ? 'rotate-90 text-foreground' : ''}`} />

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 min-w-0">
              <h4 className="text-sm font-medium text-foreground truncate">{item.name}</h4>
              {isOverBudget && <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-destructive" />}
            </div>
            <span className={`shrink-0 text-sm font-semibold tabular-nums ${remaining < 0 ? 'text-destructive' : 'text-success'}`}>
              {remaining < 0 ? `-${formatMoney(-remaining)}` : formatMoney(remaining)}
            </span>
          </div>

          <div className="mt-1.5 flex items-center gap-3">
            <div className="flex-1 h-1 bg-secondary rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${isOverBudget ? 'bg-destructive' : 'bg-success'}`}
                style={{ width: `${Math.min(percentage, 100)}%` }}
              />
            </div>
            <span className="shrink-0 text-xs text-muted-foreground tabular-nums whitespace-nowrap">
              {formatMoney(spent, { whole: true })} of {formatMoney(allotted, { whole: true })}
            </span>
          </div>
        </div>

        <div className="shrink-0" onClick={e => e.stopPropagation()}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Subcategory options" className="h-8 w-8 rounded-lg hover:bg-muted md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity">
                <MoreVertical className="w-4 h-4 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="glass rounded-xl p-1 w-40">
              <DropdownMenuItem
                onClick={() => actions.openModal('edit-subcategory', {
                  id: item.id,
                  allotted: item.allotted,
                  spending: spent,
                  name: item.name
                })}
              >
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => actions.deleteSubcategory(item.id)} className="text-destructive">
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <AnimatePresence>
        {showTransactions && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <TransactionList subcategory={item} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SubcategoryItem;