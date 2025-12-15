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
import { addEventBill, updateEventBill } from '@/store/slices/billingSlice';
import { RootState } from '@/store';
import type { EventBill, EventPackage, PackageTypeId } from '@/types';
import { generateId, numberToWords } from '@/lib/utils';
import { Trash2, Plus } from 'lucide-react';
import { toast } from 'sonner';

interface EventBillFormProps {
  bill?: EventBill;
  onSuccess?: () => void;
}

export function EventBillForm({ bill, onSuccess }: EventBillFormProps) {
  const dispatch = useDispatch();
  const packageTypes = useSelector((state: RootState) => state.packages.packageTypes);
  
  const [formData, setFormData] = useState({
    eventName: bill?.eventName || '',
    contactPerson: bill?.contactPerson || '',
    contactNo: bill?.contactNo || '',
    eventDate: bill?.eventDate || new Date().toISOString().split('T')[0],
    totalPackages: bill?.totalPackages || 0,
    packages: bill?.packages || [],
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const totalAmount = formData.packages.reduce((sum, pkg) => sum + pkg.lineTotal, 0);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.eventName.trim()) newErrors.eventName = 'Event name is required';
    if (!formData.contactPerson.trim()) newErrors.contactPerson = 'Contact person is required';
    if (!formData.contactNo.trim()) newErrors.contactNo = 'Contact number is required';
    if (!formData.eventDate) newErrors.eventDate = 'Event date is required';
    if (formData.packages.length === 0) newErrors.packages = 'At least one package is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddPackage = () => {
    const newPackage: EventPackage = {
      id: generateId(),
      packageName: `Package-${formData.packages.length + 1}`,
      packageType: 'standard',
      foodItems: '',
      persons: 0,
      unitPrice: 250,
      lineTotal: 0,
    };
    setFormData({
      ...formData,
      packages: [...formData.packages, newPackage],
    });
  };

  const handleUpdatePackage = (id: string, updates: Partial<EventPackage>) => {
    setFormData({
      ...formData,
      packages: formData.packages.map(pkg => {
        if (pkg.id === id) {
          const updated = { ...pkg, ...updates };
          // Auto-calculate line total
          updated.lineTotal = updated.persons * updated.unitPrice;
          return updated;
        }
        return pkg;
      }),
    });
  };

  const handleRemovePackage = (id: string) => {
    setFormData({
      ...formData,
      packages: formData.packages.filter(pkg => pkg.id !== id),
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fill in all required fields');
      return;
    }

    const billData = {
      eventName: formData.eventName,
      contactPerson: formData.contactPerson,
      contactNo: formData.contactNo,
      eventDate: formData.eventDate,
      billingType: 'Event' as const,
      totalPackages: formData.packages.reduce((sum, pkg) => sum + pkg.persons, 0),
      packages: formData.packages,
    };

    if (bill) {
      dispatch(updateEventBill({
        ...bill,
        ...billData,
      }));
      toast.success('Event bill updated successfully');
    } else {
      dispatch(addEventBill(billData));
      toast.success('Event bill created successfully');
    }
    
    onSuccess?.();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Information */}
      <Card className="p-6 card-shadow">
        <h3 className="text-lg font-semibold mb-4 text-foreground">Event Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="eventName">Event Name *</Label>
            <Input
              id="eventName"
              value={formData.eventName}
              onChange={(e) => setFormData({ ...formData, eventName: e.target.value })}
              className={errors.eventName ? 'border-destructive' : ''}
              placeholder="e.g., X Event"
            />
            {errors.eventName && <p className="text-sm text-destructive mt-1">{errors.eventName}</p>}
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
            <Label htmlFor="eventDate">Event Date *</Label>
            <Input
              id="eventDate"
              type="date"
              value={formData.eventDate}
              onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })}
              className={errors.eventDate ? 'border-destructive' : ''}
            />
            {errors.eventDate && <p className="text-sm text-destructive mt-1">{errors.eventDate}</p>}
          </div>
        </div>
      </Card>

      {/* Packages */}
      <Card className="p-6 card-shadow">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-foreground">Packages</h3>
          <Button
            type="button"
            onClick={handleAddPackage}
            variant="outline"
            size="sm"
            className="gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Package
          </Button>
        </div>

        {errors.packages && <p className="text-sm text-destructive mb-4">{errors.packages}</p>}

        <div className="space-y-4">
          {formData.packages.map((pkg, index) => (
            <div key={pkg.id} className="p-4 border border-border rounded-lg hover:bg-muted/30 transition-colors">
              <div className="flex justify-between items-start mb-4">
                <h4 className="font-semibold text-foreground">Package {index + 1}</h4>
                <Button
                  type="button"
                  onClick={() => handleRemovePackage(pkg.id)}
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor={`packageName-${pkg.id}`}>Package Name</Label>
                  <Input
                    id={`packageName-${pkg.id}`}
                    value={pkg.packageName}
                    onChange={(e) => handleUpdatePackage(pkg.id, { packageName: e.target.value })}
                    placeholder="e.g., Package-1"
                  />
                </div>

                <div>
                  <Label htmlFor={`packageType-${pkg.id}`}>Package Type</Label>
                  <Select value={pkg.packageType} onValueChange={(value) => {
                    const selected = packageTypes.find(p => p.id === value);
                    handleUpdatePackage(pkg.id, {
                      packageType: value as PackageTypeId,
                      unitPrice: selected?.defaultUnitPrice || pkg.unitPrice
                    });
                  }}>
                    <SelectTrigger id={`packageType-${pkg.id}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {packageTypes.map((pt) => (
                        <SelectItem key={pt.id} value={pt.id}>
                          {pt.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="md:col-span-2">
                  <Label htmlFor={`foodItems-${pkg.id}`}>Food Items Description</Label>
                  <Input
                    id={`foodItems-${pkg.id}`}
                    value={pkg.foodItems}
                    onChange={(e) => handleUpdatePackage(pkg.id, { foodItems: e.target.value })}
                    placeholder="e.g., Rice, Chicken, Salad"
                  />
                </div>

                <div>
                  <Label htmlFor={`persons-${pkg.id}`}>Number of Persons</Label>
                  <Input
                    id={`persons-${pkg.id}`}
                    type="number"
                    min="0"
                    value={pkg.persons}
                    onChange={(e) => handleUpdatePackage(pkg.id, { persons: parseInt(e.target.value) || 0 })}
                  />
                </div>

                <div>
                  <Label htmlFor={`unitPrice-${pkg.id}`}>Unit Price (BDT)</Label>
                  <Input
                    id={`unitPrice-${pkg.id}`}
                    type="number"
                    min="0"
                    value={pkg.unitPrice}
                    onChange={(e) => handleUpdatePackage(pkg.id, { unitPrice: parseInt(e.target.value) || 0 })}
                  />
                </div>

                <div>
                  <Label className="text-muted-foreground">Line Total (BDT)</Label>
                  <div className="flex items-center h-10 px-3 border border-border rounded-md bg-muted/50">
                    <span className="font-semibold text-foreground">{pkg.lineTotal.toLocaleString('en-BD')}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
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
