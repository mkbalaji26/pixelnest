import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const {
  PIXELNEST_CONFIG,
  sanitizePhone,
  buildWhatsAppUrl,
  buildMailtoUrl,
  validateInquiry,
  formatInquiryMessage,
  findActiveSection,
  calculateScrollProgress,
} = require('../script.js');

test('PIXELNEST_CONFIG holds exact PDF contacts and StepShift URL', () => {
  assert.equal(PIXELNEST_CONFIG.stepShiftUrl, 'https://www.stepshift.site');
  assert.equal(PIXELNEST_CONFIG.contacts.mani.whatsappNumber, '919385634008');
  assert.equal(PIXELNEST_CONFIG.contacts.mani.email, 'mkbalaji150@gmail.com');
  assert.equal(PIXELNEST_CONFIG.contacts.harish.whatsappNumber, '916369319087');
  assert.equal(PIXELNEST_CONFIG.contacts.harish.email, 'harishmugunthann@gmail.com');
});

test('sanitizePhone strips non-numeric characters cleanly', () => {
  assert.equal(sanitizePhone('+91 93856 34008'), '919385634008');
  assert.equal(sanitizePhone(''), '');
});

test('buildWhatsAppUrl encodes greeting text and phone number', () => {
  assert.equal(
    buildWhatsAppUrl('+91 93856 34008', 'Hello PixelNest'),
    'https://wa.me/919385634008?text=Hello%20PixelNest'
  );
  assert.equal(
    buildWhatsAppUrl('916369319087', 'Hi Harish'),
    'https://wa.me/916369319087?text=Hi%20Harish'
  );
});

test('buildMailtoUrl encodes subject and body parameters', () => {
  assert.equal(
    buildMailtoUrl('mkbalaji150@gmail.com', 'Project Inquiry', 'Hi Mani'),
    'mailto:mkbalaji150@gmail.com?subject=Project%20Inquiry&body=Hi%20Mani'
  );
});

test('validateInquiry rejects empty or too-short fields and accepts valid input', () => {
  const emptyName = validateInquiry({ name: ' ', details: 'Need a business website' });
  assert.equal(emptyName.valid, false);
  assert.equal(emptyName.field, 'name');

  const shortDetails = validateInquiry({ name: 'Priya', details: 'Hi' });
  assert.equal(shortDetails.valid, false);
  assert.equal(shortDetails.field, 'details');

  const ok = validateInquiry({ name: 'Priya', details: 'Need a responsive portfolio website.' });
  assert.equal(ok.valid, true);
  assert.equal(ok.error, null);
});

test('formatInquiryMessage includes optional contact and chosen package', () => {
  const msg = formatInquiryMessage({
    name: 'Priya',
    contact: '+91 90000 11111',
    packageName: 'Standard (₹9,999)',
    details: 'Looking for a business website.',
  });
  assert.match(msg, /Name: Priya/);
  assert.match(msg, /Contact: \+91 90000 11111/);
  assert.match(msg, /Package \/ Service: Standard \(₹9,999\)/);
  assert.match(msg, /Looking for a business website\./);
});

test('findActiveSection returns null on Hero and tracks scrolled sections', () => {
  const sections = [
    { id: 'about', top: 600 },
    { id: 'services', top: 1200 },
    { id: 'work', top: 1900 },
    { id: 'packages', top: 2600 },
  ];
  assert.equal(findActiveSection(0, 140, sections), null);
  assert.equal(findActiveSection(500, 140, sections), 'about');
  assert.equal(findActiveSection(1100, 140, sections), 'services');
  assert.equal(findActiveSection(2500, 140, sections), 'packages');
});

test('calculateScrollProgress clamps ratio cleanly between 0 and 1', () => {
  assert.equal(calculateScrollProgress(0, 3000, 900), 0);
  assert.equal(calculateScrollProgress(1050, 3000, 900), 0.5);
  assert.equal(calculateScrollProgress(2500, 3000, 900), 1);
  assert.equal(calculateScrollProgress(100, 800, 900), 0);
});
