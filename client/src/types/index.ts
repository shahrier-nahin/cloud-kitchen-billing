// Package types
export type PackageTypeId = 'economy' | 'standard' | 'premium';

export interface PackageType {
  id: PackageTypeId;
  name: string;
  defaultUnitPrice: number;
}

// Corporate bill line item
export interface CorporateLineItem {
  id: string;
  serviceDate: string;
  packageType: PackageTypeId;
  persons: number;
  unitPrice: number;
  lineTotal: number;
}

// Corporate bill
export interface CorporateBill {
  id: string;
  corporateName: string;
  contactPerson: string;
  contactNo: string;
  billingDate: string;
  billingType: 'Corporate';
  totalPackages: number;
  lineItems: CorporateLineItem[];
  totalAmount: number;
  amountInWords: string;
}

// Event package
export interface EventPackage {
  id: string;
  packageName: string;
  packageType: PackageTypeId | string;
  foodItems: string;
  persons: number;
  unitPrice: number;
  lineTotal: number;
}

// Event bill
export interface EventBill {
  id: string;
  eventName: string;
  contactPerson: string;
  contactNo: string;
  eventDate: string;
  billingType: 'Event';
  totalPackages: number;
  packages: EventPackage[];
  totalAmount: number;
  amountInWords: string;
}

// Union type for bills
export type Bill = CorporateBill | EventBill;

// Billing state
export interface BillingState {
  corporateBills: CorporateBill[];
  eventBills: EventBill[];
  currentBillingType: 'Corporate' | 'Event';
}

// Packages state
export interface PackagesState {
  packageTypes: PackageType[];
}
