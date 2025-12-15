import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { addCorporateBill, updateCorporateBill } from '@/store/slices/billingSlice';
import { RootState } from '@/store';
import type { CorporateBill, CorporateLineItem, PackageTypeId } from '@/types';
import { generateId, numberToWords } from '@/lib/utils';
import { Trash2, Plus } from 'lucide-react';
import { toast } from 'sonner';

interface CorporateBillFormProps {
  bill?: CorporateBill;
  onSuccess?: () => void;
}

export function CorporateBillForm({ bill, onSuccess }: CorporateBillFormProps) {
  const dispatch = useDispatch();
  const packageTypes = useSelector((state: RootState) => state.packages.packageTypes);
  
  const [formData, setFormData] = useState({
    corporateName: bill?.corporateName || '',
    contactPerson: bill?.contactPerson || '',
    contactNo: bill?.contactNo || '',
    billingDate: bill?.billingDate || new Date().toISOString().split('T')[0],
    totalPackages: bill?.totalPackages || 0,
    lineItems: bill?.lineItems || [],
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const totalAmount = formData.lineItems.reduce((sum, item) => sum + item.lineTotal, 0);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.corporateName.trim()) newErrors.corporateName = 'Corporate name is required';
    if (!formData.contactPerson.trim()) newErrors.contactPerson = 'Contact person is required';
    if (!formData.contactNo.trim()) newErrors.contactNo = 'Contact number is required';
    if (!formData.billingDate) newErrors.billingDate = 'Billing date is required';
    if (formData.lineItems.length === 0) newErrors.lineItems = 'At least one line item is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddLineItem = () => {
    const newItem: CorporateLineItem = {
      id: generateId(),
      serviceDate: new Date().toISOString().split('T')[0],
      packageType: 'standard',
      persons: 0,
      unitPrice: 250,
      lineTotal: 0,
    };
    setFormData({
      ...formData,
      lineItems: [...formData.lineItems, newItem],
    });
  };

  const handleUpdateLineItem = (id: string, updates: Partial<CorporateLineItem>) => {
    setFormData({
      ...formData,
      lineItems: formData.lineItems.map(item => {
        if (item.id === id) {
          const updated = { ...item, ...updates };
          // Auto-calculate line total
          updated.lineTotal = updated.persons * updated.unitPrice;
          return updated;
        }
        return item;
      }),
    });
  };

  const handleRemoveLineItem = (id: string) => {
    setFormData({
      ...formData,
      lineItems: formData.lineItems.filter(item => item.id !== id),
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fill in all required fields');
      return;
    }

    const billData = {
      corporateName: formData.corporateName,
      contactPerson: formData.contactPerson,
      contactNo: formData.contactNo,
      billingDate: formData.billingDate,
      billingType: 'Corporate' as const,
      totalPackages: formData.lineItems.reduce((sum, item) => sum + item.persons, 0),
      lineItems: formData.lineItems,
    };

    if (bill) {
      dispatch(updateCorporateBill({
        ...bill,
        ...billData,
      }));
      toast.success('Corporate bill updated successfully');
    } else {
      dispatch(addCorporateBill(billData));
      toast.success('Corporate bill created successfully');
    }
    
    onSuccess?.();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Information */}
      <Card className="p-6 card-shadow">
        <h3 className="text-lg font-semibold mb-4 text-foreground">Corporate Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="corporateName">Corporate Name *</Label>
            <Input
              id="corporateName"
              value={formData.corporateName}
              onChange={(e) => setFormData({ ...formData, corporateName: e.target.value })}
              className={errors.corporateName ? 'border-destructive' : ''}
              placeholder="e.g., X Ltd"
            />
            {errors.corporateName && <p className="text-sm text-destructive mt-1">{errors.corporateName}</p>}
          </div>

          <div>
            <Label htmlFor="contactPerson">Contact Person *</Label>
            <Input
              id="contactPerson"
              value={formData.contactPerson}
              onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
              className={errors.contactPerson ? 'border-destructive' : ''}
              placeholder="e.g., XYZ"
            />
            {errors.contactPerson && <p className="text-sm text-destructive mt-1">{errors.contactPerson}</p>}
          </div>

          <div>
            <Label htmlFor="contactNo">Contact Number *</Label>
            <Input
              id="contactNo"
              value={formData.contactNo}
              onChange={(e) => setFormData({ ...formData, contactNo: e.target.value })}
              className={errors.contactNo ? 'border-destructive' : ''}
              placeholder="e.g., 0178888"
            />
            {errors.contactNo && <p className="text-sm text-destructive mt-1">{errors.contactNo}</p>}
          </div>

          <div>
            <Label htmlFor="billingDate">Billing Date *</Label>
            <Input
              id="billingDate"
              type="date"
              value={formData.billingDate}
              onChange={(e) => setFormData({ ...formData, billingDate: e.target.value })}
              className={errors.billingDate ? 'border-destructive' : ''}
            />
            {errors.billingDate && <p className="text-sm text-destructive mt-1">{errors.billingDate}</p>}
          </div>
        </div>
      </Card>

      {/* Line Items */}
      <Card className="p-6 card-shadow">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-foreground">Line Items (Dates-wise Consumption)</h3>
          <Button
            type="button"
            onClick={handleAddLineItem}
            variant="outline"
            size="sm"
            className="gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Row
          </Button>
        </div>

        {errors.lineItems && <p className="text-sm text-destructive mb-4">{errors.lineItems}</p>}

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-2 font-semibold text-foreground">Service Date</th>
                <th className="text-left py-3 px-2 font-semibold text-foreground">Package Type</th>
                <th className="text-left py-3 px-2 font-semibold text-foreground">Persons</th>
                <th className="text-left py-3 px-2 font-semibold text-foreground">Unit Price (BDT)</th>
                <th className="text-left py-3 px-2 font-semibold text-foreground">Line Total (BDT)</th>
                <th className="text-left py-3 px-2 font-semibold text-foreground">Action</th>
              </tr>
            </thead>
            <tbody>
              {formData.lineItems.map((item) => (
                <tr key={item.id} className="border-b border-border hover:bg-muted/30 transition-colors">
                  <td className="py-3 px-2">
                    <Input
                      type="date"
                      value={item.serviceDate}
                      onChange={(e) => handleUpdateLineItem(item.id, { serviceDate: e.target.value })}
                      className="text-sm"
                    />
                  </td>
                  <td className="py-3 px-2">
                    <Select value={item.packageType} onValueChange={(value) => handleUpdateLineItem(item.id, { packageType: value as PackageTypeId })}>
                      <SelectTrigger className="text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {packageTypes.map((pkg) => (
                          <SelectItem key={pkg.id} value={pkg.id}>
                            {pkg.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="py-3 px-2">
                    <Input
                      type="number"
                      min="0"
                      value={item.persons}
                      onChange={(e) => handleUpdateLineItem(item.id, { persons: parseInt(e.target.value) || 0 })}
                      className="text-sm"
                    />
                  </td>
                  <td className="py-3 px-2">
                    <Input
                      type="number"
                      min="0"
                      value={item.unitPrice}
                      onChange={(e) => handleUpdateLineItem(item.id, { unitPrice: parseInt(e.target.value) || 0 })}
                      className="text-sm"
                    />
                  </td>
                  <td className="py-3 px-2 font-semibold text-foreground">
                    {item.lineTotal.toLocaleString('en-BD')}
                  </td>
                  <td className="py-3 px-2">
                    <Button
                      type="button"
                      onClick={() => handleRemoveLineItem(item.id)}
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Summary */}
      <Card className="p-6 card-shadow bg-primary/5 border-primary/20">
        <div className="space-y-3">
          <div className="flex justify-between items-center text-lg">
            <span className="font-semibold text-foreground">Total Amount:</span>
            <span className="font-bold text-primary text-xl">{totalAmount.toLocaleString('en-BD')} BDT</span>
          </div>
          <div className="flex justify-between items-start">
            <span className="font-semibold text-foreground">Amount in Words:</span>
            <span className="text-sm text-foreground text-right">{numberToWords(totalAmount)}</span>
          </div>
        </div>
      </Card>

      {/* Submit Button */}
      <div className="flex gap-3 justify-end">
        <Button
          type="submit"
          className="gap-2 bg-primary hover:bg-primary/90"
        >
          {bill ? 'Update Bill' : 'Create Bill'}
        </Button>
      </div>
    </form>
  );
}
