import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';
import { formatDate, formatCurrency, numberToWords } from '@/lib/utils';
import type { Bill } from '@/types';

interface BillDetailProps {
  bill: Bill;
  onClose: () => void;
}

export function BillDetail({ bill, onClose }: BillDetailProps) {
  const isCorporate = bill.billingType === 'Corporate';

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto card-shadow">
        <div className="sticky top-0 bg-primary text-primary-foreground p-6 flex justify-between items-center border-b border-primary/20">
          <h2 className="text-2xl font-bold">Bill Details</h2>
          <Button
            onClick={onClose}
            variant="ghost"
            size="sm"
            className="text-primary-foreground hover:bg-primary/90"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        <div className="p-8 space-y-8">
          {/* Header Information */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <p className="text-sm text-muted-foreground font-semibold">Bill ID</p>
              <p className="text-lg font-mono font-bold text-primary mt-1">{bill.id}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-semibold">Billing Type</p>
              <p className="text-lg font-semibold text-foreground mt-1">{bill.billingType}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-semibold">Date</p>
              <p className="text-lg font-semibold text-foreground mt-1">
                {formatDate(isCorporate ? bill.billingDate : bill.eventDate)}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-semibold">Total Persons</p>
              <p className="text-lg font-semibold text-foreground mt-1">{bill.totalPackages}</p>
            </div>
          </div>

          <div className="gradient-divider"></div>

          {/* Contact Information */}
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-4">Contact Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <p className="text-sm text-muted-foreground font-semibold">
                  {isCorporate ? 'Corporate Name' : 'Event Name'}
                </p>
                <p className="text-base font-semibold text-foreground mt-2">
                  {isCorporate ? bill.corporateName : bill.eventName}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-semibold">Contact Person</p>
                <p className="text-base font-semibold text-foreground mt-2">{bill.contactPerson}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-semibold">Contact Number</p>
                <p className="text-base font-semibold text-foreground mt-2">{bill.contactNo}</p>
              </div>
            </div>
          </div>

          <div className="gradient-divider"></div>

          {/* Line Items / Packages */}
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-4">
              {isCorporate ? 'Line Items' : 'Packages'}
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="text-left py-3 px-4 font-semibold text-foreground">
                      {isCorporate ? 'Service Date' : 'Package Name'}
                    </th>
                    {isCorporate && (
                      <th className="text-left py-3 px-4 font-semibold text-foreground">Package Type</th>
                    )}
                    {!isCorporate && (
                      <th className="text-left py-3 px-4 font-semibold text-foreground">Food Items</th>
                    )}
                    <th className="text-left py-3 px-4 font-semibold text-foreground">Persons</th>
                    <th className="text-left py-3 px-4 font-semibold text-foreground">Unit Price</th>
                    <th className="text-right py-3 px-4 font-semibold text-foreground">Line Total</th>
                  </tr>
                </thead>
                <tbody>
                  {isCorporate ? (
                    bill.lineItems.map((item) => (
                      <tr key={item.id} className="border-b border-border hover:bg-muted/30">
                        <td className="py-3 px-4">{formatDate(item.serviceDate)}</td>
                        <td className="py-3 px-4 font-medium capitalize">{item.packageType}</td>
                        <td className="py-3 px-4">{item.persons}</td>
                        <td className="py-3 px-4">{formatCurrency(item.unitPrice)}</td>
                        <td className="py-3 px-4 text-right font-semibold">{formatCurrency(item.lineTotal)}</td>
                      </tr>
                    ))
                  ) : (
                    bill.packages.map((pkg) => (
                      <tr key={pkg.id} className="border-b border-border hover:bg-muted/30">
                        <td className="py-3 px-4 font-medium">{pkg.packageName}</td>
                        <td className="py-3 px-4 text-sm">{pkg.foodItems}</td>
                        <td className="py-3 px-4">{pkg.persons}</td>
                        <td className="py-3 px-4">{formatCurrency(pkg.unitPrice)}</td>
                        <td className="py-3 px-4 text-right font-semibold">{formatCurrency(pkg.lineTotal)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="gradient-divider"></div>

          {/* Summary */}
          <Card className="p-6 bg-primary/5 border-primary/20">
            <div className="space-y-4">
              <div className="flex justify-between items-center text-lg">
                <span className="font-semibold text-foreground">Total Amount:</span>
                <span className="font-bold text-primary text-2xl">{formatCurrency(bill.totalAmount)}</span>
              </div>
              <div className="flex justify-between items-start pt-4 border-t border-primary/20">
                <span className="font-semibold text-foreground">Amount in Words:</span>
                <span className="text-sm text-foreground text-right font-medium">{bill.amountInWords}</span>
              </div>
            </div>
          </Card>

          {/* Company Footer */}
          <div className="text-center pt-6 border-t border-border">
            <p className="text-sm text-muted-foreground">Cloud Kitchen Limited</p>
            <p className="text-xs text-muted-foreground">Dhaka, Bangladesh | +88017xxxxxxx</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
