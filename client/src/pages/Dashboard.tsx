import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/store';
import { setCurrentBillingType, loadInitialData } from '@/store/slices/billingSlice';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus } from 'lucide-react';
import { BillsList } from '@/components/BillsList';
import { CorporateBillForm } from '@/components/CorporateBillForm';
import { EventBillForm } from '@/components/EventBillForm';
import { BillDetail } from '@/components/BillDetail';
import { sampleCorporateBills, sampleEventBills } from '@/lib/seedData';
import type { Bill } from '@/types';

type ViewMode = 'list' | 'createCorporate' | 'createEvent' | 'editCorporate' | 'editEvent' | 'view';

export default function Dashboard() {
  const dispatch = useDispatch();
  const { currentBillingType, corporateBills, eventBills } = useSelector((state: RootState) => state.billing);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);

  // Load sample data on first mount if no bills exist
  useEffect(() => {
    if (corporateBills.length === 0 && eventBills.length === 0) {
      dispatch(loadInitialData({ corporate: sampleCorporateBills, event: sampleEventBills }));
    }
  }, [dispatch, corporateBills.length, eventBills.length]);

  const handleBillingTypeChange = (type: 'Corporate' | 'Event') => {
    dispatch(setCurrentBillingType(type));
    setViewMode('list');
    setSelectedBill(null);
  };

  const handleEdit = (bill: Bill) => {
    setSelectedBill(bill);
    setViewMode(bill.billingType === 'Corporate' ? 'editCorporate' : 'editEvent');
  };

  const handleView = (bill: Bill) => {
    setSelectedBill(bill);
    setViewMode('view');
  };

  const handleCreateSuccess = () => {
    setViewMode('list');
    setSelectedBill(null);
  };

  const handleBack = () => {
    setViewMode('list');
    setSelectedBill(null);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-border shadow-sm">
        <div className="container py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-primary">Cloud Kitchen Billing</h1>
              <p className="text-sm text-muted-foreground mt-1">Manage corporate and event billing</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold text-foreground">Cloud Kitchen Limited</p>
              <p className="text-xs text-muted-foreground">Dhaka, Bangladesh</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-8">
        <Tabs value={currentBillingType} onValueChange={(value) => handleBillingTypeChange(value as 'Corporate' | 'Event')} className="space-y-6">
          {/* Tab Navigation */}
          <div className="flex justify-between items-center">
            <TabsList className="grid w-fit grid-cols-2">
              <TabsTrigger value="Corporate" className="gap-2">
                Corporate Billing
              </TabsTrigger>
              <TabsTrigger value="Event" className="gap-2">
                Event Billing
              </TabsTrigger>
            </TabsList>

            {viewMode === 'list' && (
              <Button
                onClick={() => setViewMode(currentBillingType === 'Corporate' ? 'createCorporate' : 'createEvent')}
                className="gap-2 bg-accent hover:bg-accent/90 text-accent-foreground"
              >
                <Plus className="w-4 h-4" />
                Create New Bill
              </Button>
            )}
          </div>

          {/* Corporate Billing Tab */}
          <TabsContent value="Corporate" className="space-y-6">
            {viewMode === 'list' && (
              <BillsList onEdit={handleEdit} onView={handleView} />
            )}
            {viewMode === 'createCorporate' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Button
                    onClick={handleBack}
                    variant="outline"
                    size="sm"
                  >
                    ← Back
                  </Button>
                  <h2 className="text-2xl font-bold text-foreground">Create Corporate Bill</h2>
                </div>
                <CorporateBillForm onSuccess={handleCreateSuccess} />
              </div>
            )}
            {viewMode === 'editCorporate' && selectedBill && selectedBill.billingType === 'Corporate' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Button
                    onClick={handleBack}
                    variant="outline"
                    size="sm"
                  >
                    ← Back
                  </Button>
                  <h2 className="text-2xl font-bold text-foreground">Edit Corporate Bill</h2>
                </div>
                <CorporateBillForm bill={selectedBill} onSuccess={handleCreateSuccess} />
              </div>
            )}
          </TabsContent>

          {/* Event Billing Tab */}
          <TabsContent value="Event" className="space-y-6">
            {viewMode === 'list' && (
              <BillsList onEdit={handleEdit} onView={handleView} />
            )}
            {viewMode === 'createEvent' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Button
                    onClick={handleBack}
                    variant="outline"
                    size="sm"
                  >
                    ← Back
                  </Button>
                  <h2 className="text-2xl font-bold text-foreground">Create Event Bill</h2>
                </div>
                <EventBillForm onSuccess={handleCreateSuccess} />
              </div>
            )}
            {viewMode === 'editEvent' && selectedBill && selectedBill.billingType === 'Event' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Button
                    onClick={handleBack}
                    variant="outline"
                    size="sm"
                  >
                    ← Back
                  </Button>
                  <h2 className="text-2xl font-bold text-foreground">Edit Event Bill</h2>
                </div>
                <EventBillForm bill={selectedBill} onSuccess={handleCreateSuccess} />
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>

      {/* Bill Detail Modal */}
      {viewMode === 'view' && selectedBill && (
        <BillDetail bill={selectedBill} onClose={() => setViewMode('list')} />
      )}
    </div>
  );
}
