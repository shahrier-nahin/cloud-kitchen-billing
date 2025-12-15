import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store';
import { deleteCorporateBill, deleteEventBill } from '@/store/slices/billingSlice';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Eye, Edit2, Trash2 } from 'lucide-react';
import { formatDate, formatCurrency } from '@/lib/utils';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useState } from 'react';
import type { Bill } from '@/types';

interface BillsListProps {
  onEdit?: (bill: Bill) => void;
  onView?: (bill: Bill) => void;
}

export function BillsList({ onEdit, onView }: BillsListProps) {
  const dispatch = useDispatch();
  const { corporateBills, eventBills, currentBillingType } = useSelector((state: RootState) => state.billing);
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; type: 'Corporate' | 'Event' } | null>(null);

  const bills = currentBillingType === 'Corporate' ? corporateBills : eventBills;

  const handleDelete = () => {
    if (!deleteConfirm) return;

    if (deleteConfirm.type === 'Corporate') {
      dispatch(deleteCorporateBill(deleteConfirm.id));
    } else {
      dispatch(deleteEventBill(deleteConfirm.id));
    }

    toast.success('Bill deleted successfully');
    setDeleteConfirm(null);
  };

  if (bills.length === 0) {
    return (
      <Card className="p-12 text-center card-shadow">
        <div className="space-y-3">
          <p className="text-muted-foreground text-lg">No {currentBillingType.toLowerCase()} bills yet</p>
          <p className="text-sm text-muted-foreground">Create your first bill to get started</p>
        </div>
      </Card>
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b-2 border-border bg-muted/50">
              <th className="text-left py-4 px-4 font-semibold text-foreground">ID / Invoice No</th>
              <th className="text-left py-4 px-4 font-semibold text-foreground">
                {currentBillingType === 'Corporate' ? 'Corporate Name' : 'Event Name'}
              </th>
              <th className="text-left py-4 px-4 font-semibold text-foreground">Date</th>
              <th className="text-right py-4 px-4 font-semibold text-foreground">Total Amount</th>
              <th className="text-center py-4 px-4 font-semibold text-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {bills.map((bill) => (
              <tr key={bill.id} className="border-b border-border hover:bg-muted/30 transition-colors">
                <td className="py-4 px-4">
                  <span className="font-mono text-sm font-semibold text-primary">{bill.id}</span>
                </td>
                <td className="py-4 px-4">
                  <span className="font-medium text-foreground">
                    {bill.billingType === 'Corporate' ? bill.corporateName : bill.eventName}
                  </span>
                </td>
                <td className="py-4 px-4">
                  <span className="text-sm text-muted-foreground">
                    {formatDate(bill.billingType === 'Corporate' ? bill.billingDate : bill.eventDate)}
                  </span>
                </td>
                <td className="py-4 px-4 text-right">
                  <span className="font-semibold text-foreground">{formatCurrency(bill.totalAmount)}</span>
                </td>
                <td className="py-4 px-4">
                  <div className="flex justify-center gap-2">
                    <Button
                      onClick={() => onView?.(bill)}
                      variant="ghost"
                      size="sm"
                      className="text-primary hover:text-primary hover:bg-primary/10"
                      title="View"
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button
                      onClick={() => onEdit?.(bill)}
                      variant="ghost"
                      size="sm"
                      className="text-accent hover:text-accent hover:bg-accent/10"
                      title="Edit"
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      onClick={() => setDeleteConfirm({ id: bill.id, type: bill.billingType })}
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive hover:bg-destructive/10"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteConfirm} onOpenChange={(open) => !open && setDeleteConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Bill</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this bill? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex gap-3 justify-end">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
