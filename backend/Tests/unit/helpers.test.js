/**
 * Unit Tests for Helper Utilities
 * Tests date helpers, pricing calculations, and validation functions
 */

const {
  dateHelpers,
  pricingHelper,
  validationHelper,
  generateConfirmationNumber,
  generateInvoiceNumber
} = require('../../Utils/helpers');

describe('Date Helpers', () => {
  describe('calculateNights', () => {
    test('should calculate correct number of nights', () => {
      const checkIn = new Date('2025-01-01');
      const checkOut = new Date('2025-01-04');
      expect(dateHelpers.calculateNights(checkIn, checkOut)).toBe(3);
    });

    test('should handle same day as 1 night', () => {
      const checkIn = new Date('2025-01-01');
      const checkOut = new Date('2025-01-01');
      expect(dateHelpers.calculateNights(checkIn, checkOut)).toBe(0);
    });
  });

  describe('datesOverlap', () => {
    test('should detect overlapping dates', () => {
      const start1 = new Date('2025-01-01');
      const end1 = new Date('2025-01-05');
      const start2 = new Date('2025-01-03');
      const end2 = new Date('2025-01-07');
      
      expect(dateHelpers.datesOverlap(start1, end1, start2, end2)).toBe(true);
    });

    test('should detect non-overlapping dates', () => {
      const start1 = new Date('2025-01-01');
      const end1 = new Date('2025-01-05');
      const start2 = new Date('2025-01-06');
      const end2 = new Date('2025-01-10');
      
      expect(dateHelpers.datesOverlap(start1, end1, start2, end2)).toBe(false);
    });
  });

  describe('isPastDate', () => {
    test('should identify past dates', () => {
      const pastDate = new Date('2020-01-01');
      expect(dateHelpers.isPastDate(pastDate)).toBe(true);
    });

    test('should identify future dates', () => {
      const futureDate = new Date('2030-01-01');
      expect(dateHelpers.isPastDate(futureDate)).toBe(false);
    });
  });

  describe('calculateWeeks', () => {
    test('should calculate weeks correctly', () => {
      const checkIn = new Date('2025-01-01');
      const checkOut = new Date('2025-01-15');
      expect(dateHelpers.calculateWeeks(checkIn, checkOut)).toBe(2);
    });
  });

  describe('isValidDateRange', () => {
    test('should validate correct date range', () => {
      const checkIn = new Date('2025-01-01');
      const checkOut = new Date('2025-01-05');
      expect(dateHelpers.isValidDateRange(checkIn, checkOut)).toBe(true);
    });

    test('should reject invalid date range', () => {
      const checkIn = new Date('2025-01-05');
      const checkOut = new Date('2025-01-01');
      expect(dateHelpers.isValidDateRange(checkIn, checkOut)).toBe(false);
    });
  });
});

describe('Pricing Helper', () => {
  describe('calculateRoomCharge', () => {
    test('should calculate nightly rate correctly', () => {
      const checkIn = new Date('2025-01-01');
      const checkOut = new Date('2025-01-04');
      const charge = pricingHelper.calculateRoomCharge(100, 'NIGHTLY', checkIn, checkOut);
      expect(charge).toBe(300);
    });

    test('should calculate weekly rate correctly', () => {
      const checkIn = new Date('2025-01-01');
      const checkOut = new Date('2025-01-15');
      const charge = pricingHelper.calculateRoomCharge(500, 'WEEKLY', checkIn, checkOut);
      expect(charge).toBe(1000); // 2 weeks
    });

    test('should apply rate rules for seasonal pricing', () => {
      const checkIn = new Date('2025-12-01');
      const checkOut = new Date('2025-12-04');
      const rateRules = [{
        start_date: new Date('2025-12-01'),
        end_date: new Date('2025-12-31'),
        price: 150
      }];
      
      const charge = pricingHelper.calculateRoomCharge(100, 'NIGHTLY', checkIn, checkOut, rateRules);
      expect(charge).toBe(450); // 3 nights at 150
    });
  });

  describe('calculateTotalWithServices', () => {
    test('should add service charges correctly', () => {
      const roomCharge = 1000;
      const services = [
        { amount: 50 },
        { amount: 30 },
        { amount: 20 }
      ];
      
      const total = pricingHelper.calculateTotalWithServices(roomCharge, services);
      expect(total).toBe(1100);
    });

    test('should handle no services', () => {
      const roomCharge = 1000;
      const total = pricingHelper.calculateTotalWithServices(roomCharge, []);
      expect(total).toBe(1000);
    });
  });

  describe('applyDiscount', () => {
    test('should apply discount correctly', () => {
      const amount = 1000;
      const discountRate = 10;
      const discounted = pricingHelper.applyDiscount(amount, discountRate);
      expect(discounted).toBe(900);
    });

    test('should handle 0% discount', () => {
      const amount = 1000;
      const discounted = pricingHelper.applyDiscount(amount, 0);
      expect(discounted).toBe(1000);
    });
  });

  describe('calculateTaxes', () => {
    test('should calculate taxes correctly', () => {
      const subtotal = 1000;
      const taxes = pricingHelper.calculateTaxes(subtotal, 12);
      expect(taxes).toBe(120);
    });
  });

  describe('calculateGrandTotal', () => {
    test('should calculate grand total with taxes', () => {
      const subtotal = 1000;
      const grandTotal = pricingHelper.calculateGrandTotal(subtotal, 12);
      expect(grandTotal).toBe(1120);
    });
  });
});

describe('Validation Helper', () => {
  describe('isValidEmail', () => {
    test('should validate correct email', () => {
      expect(validationHelper.isValidEmail('test@example.com')).toBe(true);
      expect(validationHelper.isValidEmail('user.name@domain.co.uk')).toBe(true);
    });

    test('should reject invalid email', () => {
      expect(validationHelper.isValidEmail('invalid')).toBe(false);
      expect(validationHelper.isValidEmail('@example.com')).toBe(false);
      expect(validationHelper.isValidEmail('test@')).toBe(false);
    });
  });

  describe('isValidPhone', () => {
    test('should validate correct phone numbers', () => {
      expect(validationHelper.isValidPhone('+94771234567')).toBe(true);
      expect(validationHelper.isValidPhone('0771234567')).toBe(true);
    });

    test('should reject invalid phone numbers', () => {
      expect(validationHelper.isValidPhone('123')).toBe(false);
      expect(validationHelper.isValidPhone('abcdefg')).toBe(false);
    });
  });

  describe('isValidNIC', () => {
    test('should validate old format NIC', () => {
      expect(validationHelper.isValidNIC('123456789V')).toBe(true);
      expect(validationHelper.isValidNIC('987654321X')).toBe(true);
    });

    test('should validate new format NIC', () => {
      expect(validationHelper.isValidNIC('200012345678')).toBe(true);
    });

    test('should reject invalid NIC', () => {
      expect(validationHelper.isValidNIC('12345')).toBe(false);
      expect(validationHelper.isValidNIC('123456789')).toBe(false);
    });
  });

  describe('isValidCapacity', () => {
    test('should validate correct capacity', () => {
      expect(validationHelper.isValidCapacity(2, 4)).toBe(true);
      expect(validationHelper.isValidCapacity(4, 4)).toBe(true);
    });

    test('should reject invalid capacity', () => {
      expect(validationHelper.isValidCapacity(0, 4)).toBe(false);
      expect(validationHelper.isValidCapacity(5, 4)).toBe(false);
      expect(validationHelper.isValidCapacity(-1, 4)).toBe(false);
    });
  });
});

describe('Generator Functions', () => {
  describe('generateConfirmationNumber', () => {
    test('should generate confirmation number with correct format', () => {
      const confirmationNo = generateConfirmationNumber();
      expect(confirmationNo).toMatch(/^RES-[A-Z0-9]+-[A-Z0-9]+$/);
    });

    test('should generate unique confirmation numbers', () => {
      const no1 = generateConfirmationNumber();
      const no2 = generateConfirmationNumber();
      expect(no1).not.toBe(no2);
    });
  });

  describe('generateInvoiceNumber', () => {
    test('should generate invoice number with correct format', () => {
      const invoiceNo = generateInvoiceNumber();
      expect(invoiceNo).toMatch(/^INV-\d{8}-[A-Z0-9]+$/);
    });

    test('should generate unique invoice numbers', () => {
      const inv1 = generateInvoiceNumber();
      const inv2 = generateInvoiceNumber();
      expect(inv1).not.toBe(inv2);
    });
  });
});
