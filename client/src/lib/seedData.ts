import type { CorporateBill, EventBill } from '@/types';

export const sampleCorporateBills: CorporateBill[] = [
  {
    id: 'CORP-0001',
    corporateName: 'X Ltd',
    contactPerson: 'XYZ',
    contactNo: '0178888',
    billingDate: '2025-01-04',
    billingType: 'Corporate',
    totalPackages: 60,
    lineItems: [
      {
        id: '1',
        serviceDate: '2025-01-01',
        packageType: 'standard',
        persons: 50,
        unitPrice: 200,
        lineTotal: 10000,
      },
      {
        id: '2',
        serviceDate: '2025-01-03',
        packageType: 'economy',
        persons: 10,
        unitPrice: 100,
        lineTotal: 1000,
      },
    ],
    totalAmount: 11000,
    amountInWords: 'BDT Eleven Thousand Only',
  },
];

export const sampleEventBills: EventBill[] = [
  {
    id: 'EVT-0001',
    eventName: 'X Event',
    contactPerson: 'XYZ',
    contactNo: '0178888',
    eventDate: '2025-01-04',
    billingType: 'Event',
    totalPackages: 40,
    packages: [
      {
        id: '1',
        packageName: 'Package-1',
        packageType: 'economy',
        foodItems: 'Rice, Chicken, Salad',
        persons: 30,
        unitPrice: 200,
        lineTotal: 6000,
      },
      {
        id: '2',
        packageName: 'Package-2',
        packageType: 'premium',
        foodItems: 'Beef, Prawn, Dessert',
        persons: 10,
        unitPrice: 400,
        lineTotal: 4000,
      },
    ],
    totalAmount: 10000,
    amountInWords: 'BDT Ten Thousand Only',
  },
];
