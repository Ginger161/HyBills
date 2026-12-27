import type { Recipient } from '../demo/types';

export interface Bank {
  code: string;
  name: string;
  short: string;
  popular: number;
}

/** CBN codes (3-digit) for deposit banks; 6-digit NIP codes for fintechs and MFBs. `popular` orders suggestions. */
export const BANKS: Bank[] = [
  { code: '100004', name: 'OPay Digital Services', short: 'OPay', popular: 100 },
  { code: '058', name: 'Guaranty Trust Bank', short: 'GTBank', popular: 95 },
  { code: '090405', name: 'Moniepoint MFB', short: 'Moniepoint', popular: 92 },
  { code: '044', name: 'Access Bank', short: 'Access', popular: 90 },
  { code: '100033', name: 'PalmPay', short: 'PalmPay', popular: 88 },
  { code: '057', name: 'Zenith Bank', short: 'Zenith', popular: 87 },
  { code: '011', name: 'First Bank of Nigeria', short: 'First Bank', popular: 86 },
  { code: '090267', name: 'Kuda Microfinance Bank', short: 'Kuda', popular: 84 },
  { code: '033', name: 'United Bank for Africa', short: 'UBA', popular: 83 },
  { code: '035', name: 'Wema Bank', short: 'Wema', popular: 70 },
  { code: '070', name: 'Fidelity Bank', short: 'Fidelity', popular: 68 },
  { code: '214', name: 'First City Monument Bank', short: 'FCMB', popular: 66 },
  { code: '032', name: 'Union Bank', short: 'Union', popular: 60 },
  { code: '232', name: 'Sterling Bank', short: 'Sterling', popular: 58 },
  { code: '221', name: 'Stanbic IBTC Bank', short: 'Stanbic IBTC', popular: 56 },
  { code: '050', name: 'Ecobank Nigeria', short: 'Ecobank', popular: 54 },
  { code: '076', name: 'Polaris Bank', short: 'Polaris', popular: 50 },
  { code: '082', name: 'Keystone Bank', short: 'Keystone', popular: 46 },
  { code: '215', name: 'Unity Bank', short: 'Unity', popular: 40 },
  { code: '301', name: 'Jaiz Bank', short: 'Jaiz', popular: 38 },
];
export const bankByCode = (code: string) => BANKS.find((b) => b.code === code);

export const digitsOnly = (s: string) => s.replace(/\D/g, '');

/** CBN NUBAN check digit over the 6-digit (3-digit codes padded with 000) bank code + 9-digit serial, weights 3,7,3 repeating. */
function checkDigit(code: string, serial: string): number {
  const s = code.padStart(6, '0') + serial;
  let sum = 0;
  for (let i = 0; i < s.length; i++) sum += Number(s[i]) * [3, 7, 3][i % 3];
  return (10 - (sum % 10)) % 10;
}
export function nubanValid(account: string, code: string): boolean {
  const a = digitsOnly(account);
  return a.length === 10 && Number(a[9]) === checkDigit(code, a.slice(0, 9));
}
export function makeNuban(code: string, serial: string): string {
  return serial + checkDigit(code, serial);
}

export function banksFor(account: string): Bank[] {
  const a = digitsOnly(account);
  return a.length === 10 ? BANKS.filter((b) => nubanValid(a, b.code)) : [];
}

export function rankBanks(
  account: string,
  recipients: Recipient[],
): { bank: Bank; sentBefore: boolean }[] {
  const a = digitsOnly(account);
  return banksFor(a)
    .map((bank) => ({
      bank,
      sentBefore: recipients.some((r) => r.account === a && r.bankCode === bank.code),
    }))
    .sort((x, y) => Number(y.sentBefore) - Number(x.sentBefore) || y.bank.popular - x.bank.popular);
}

const FIRST = [
  'ADEOLA',
  'CHIOMA',
  'IBRAHIM',
  'NGOZI',
  'TUNDE',
  'FATIMA',
  'EMEKA',
  'BLESSING',
  'OLUWASEUN',
  'HALIMA',
  'CHUKWUEMEKA',
  'YETUNDE',
  'MUSA',
  'AMAKA',
  'SEGUN',
  'ZAINAB',
];
const LAST = [
  'ADEYEMI',
  'OKONKWO',
  'BELLO',
  'EZE',
  'OGUNLEYE',
  'ABUBAKAR',
  'NWOSU',
  'BALOGUN',
  'OKAFOR',
  'YUSUF',
  'ADEBAYO',
  'UCHE',
  'DANJUMA',
  'ONYEKA',
];

/** Simulated name enquiry (~600ms): a known recipient returns their name; any other account a stable made-up name. */
export async function lookupName(
  account: string,
  code: string,
  recipients: Recipient[],
): Promise<string> {
  await new Promise((r) => setTimeout(r, 600));
  const a = digitsOnly(account);
  const known = recipients.find((r) => r.account === a && r.bankCode === code);
  if (known) return known.name.toUpperCase();
  let h = 2166136261;
  for (const c of a + code) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return `${FIRST[h % FIRST.length]} ${LAST[(h >>> 8) % LAST.length]}`;
}
