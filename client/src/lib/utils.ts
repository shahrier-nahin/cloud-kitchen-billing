import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Convert number to words in Bengali currency format
const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
const scales = ['', 'Thousand', 'Lakh', 'Crore'];

function convertTwoDigits(num: number): string {
  if (num === 0) return '';
  if (num < 10) return ones[num];
  if (num < 20) return teens[num - 10];
  const ten = Math.floor(num / 10);
  const one = num % 10;
  return tens[ten] + (one > 0 ? ' ' + ones[one] : '');
}

function convertThreeDigits(num: number): string {
  if (num === 0) return '';
  const hundred = Math.floor(num / 100);
  const remainder = num % 100;
  
  let result = '';
  if (hundred > 0) {
    result += ones[hundred] + ' Hundred';
  }
  
  if (remainder > 0) {
    if (result) result += ' ';
    result += convertTwoDigits(remainder);
  }
  
  return result;
}

export function numberToWords(num: number): string {
  if (num === 0) return 'BDT Zero Only';
  
  const parts: string[] = [];
  let scaleIndex = 0;
  
  while (num > 0 && scaleIndex < scales.length) {
    const remainder = num % 1000;
    if (remainder > 0) {
      const part = convertThreeDigits(remainder);
      if (scales[scaleIndex]) {
        parts.unshift(part + ' ' + scales[scaleIndex]);
      } else {
        parts.unshift(part);
      }
    }
    num = Math.floor(num / 1000);
    scaleIndex++;
  }
  
  return 'BDT ' + parts.join(' ') + ' Only';
}

// Generate unique ID
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Generate bill ID
export function generateBillId(type: 'Corporate' | 'Event'): string {
  const prefix = type === 'Corporate' ? 'CORP' : 'EVT';
  const timestamp = Date.now().toString().slice(-4);
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `${prefix}-${timestamp}${random}`;
}

// Format date for display
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-GB', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

// Format currency
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-BD', {
    style: 'currency',
    currency: 'BDT',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}
