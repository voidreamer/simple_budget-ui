// components/budget/TransactionList/index.jsx
import React from 'react';
import { MoreVertical, Plus, DollarSign } from 'lucide-react';
import { Button } from '../../ui/button';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '../../ui/dropdown-menu';
import { useBudget } from '../../../contexts/BudgetContext';
import { TRANSACTION_ICONS } from '../TransactionIconSelect';
import { LoadingSpinner } from '../../ui/LoadingState';
import { formatMoney } from '../../../lib/utils';

const TransactionList = ({ subcategory }) => {
  const { actions } = useBudget();

  return (
    <div className="pl-11 pr-2 md:pl-12 md:pr-3 pb-3 bg-muted/40">
      <div className="space-y-1">
        {subcategory.transactions?.map(transaction => {
          const IconComponent = TRANSACTION_ICONS.find(i => i.label === transaction.icon)?.icon || DollarSign;

          return (
            <div key={transaction.id} className="group/tx flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-card border border-border">
              <div className="flex items-center gap-3 min-w-0">
                <div className="shrink-0 w-8 h-8 flex items-center justify-center bg-accent rounded-lg text-accent-foreground">
                  <IconComponent className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="font-medium text-sm text-foreground truncate">{transaction.description || 'Untitled Transaction'}</div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(transaction.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <span className="font-semibold text-sm text-foreground tabular-nums">
                  -{formatMoney(transaction.amount)}
                </span>

                {transaction.isLoading ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" aria-label="Transaction options" className="h-8 w-8 rounded-lg hover:bg-muted md:opacity-0 md:group-hover/tx:opacity-100 focus-visible:opacity-100 transition-opacity">
                        <MoreVertical className="w-3.5 h-3.5 text-muted-foreground" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="glass rounded-xl p-1 w-40">
                      <DropdownMenuItem onClick={() => actions.openModal('edit-transaction', transaction)}>
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => actions.deleteTransaction(transaction.id)} className="text-destructive">
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
            </div>
          );
        })}

        {(!subcategory.transactions || subcategory.transactions.length === 0) && (
          <div className="text-center py-4 text-sm text-muted-foreground border border-dashed border-border rounded-xl">
            No transactions yet
          </div>
        )}

        <Button
          variant="outline"
          size="sm"
          className="w-full mt-1 rounded-xl border-dashed border-border bg-transparent hover:bg-card hover:border-primary/50 text-muted-foreground hover:text-primary transition-colors h-9"
          onClick={() => actions.openModal('transaction', { subcategory_id: subcategory.id })}
        >
          <Plus className="w-3 h-3 mr-2" />
          Add Transaction
        </Button>
      </div>
    </div>
  );
};

export default TransactionList;