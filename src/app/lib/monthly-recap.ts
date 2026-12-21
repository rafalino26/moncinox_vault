import type { Pemasukan, Transaction } from '@prisma/client';
import { calendarDateKey } from './dates';

export function monthKey(date: Date) {
  return calendarDateKey(date).slice(0, 7);
}

export function shiftMonth(key: string, delta: number) {
  const [year, month] = key.split('-').map(Number);
  return monthKey(new Date(year, month - 1 + delta, 1));
}

export function monthlyRecap(key: string, transactions: Transaction[], income: Pemasukan[]) {
  const previousKey = shiftMonth(key, -1);
  const savings = { Saya: 0, Pacar_Saya: 0 };
  const days = new Map<string, number>();
  let received = 0, spent = 0, previousSpent = 0, previousReceived = 0, previousSaved = 0;
  let largest: Transaction | null = null;
  let count = 0;
  for (const row of transactions) {
    const day = calendarDateKey(row.tanggal);
    const month = day.slice(0, 7);
    if (month === previousKey) {
      if (row.tipe === 'pengeluaran') previousSpent += row.jumlah;
      else previousSaved += row.jumlah;
    }
    if (month !== key) continue;
    count++;
    if (row.tipe === 'tabungan') {
      savings[row.sumber] += row.jumlah;
    } else {
      spent += row.jumlah;
      days.set(day, (days.get(day) ?? 0) + row.jumlah);
      if (!largest || row.jumlah > largest.jumlah) largest = row;
    }
  }
  for (const row of income) {
    const month = monthKey(new Date(row.createdAt));
    if (month === key) { received += row.jumlah; count++; }
    if (month === previousKey) previousReceived += row.jumlah;
  }
  let peak = '', peakAmount = 0;
  for (const [day, amount] of days) {
    if (amount > peakAmount || (amount === peakAmount && day < peak)) { peak = day; peakAmount = amount; }
  }
  return { received, spent, saved: savings.Saya + savings.Pacar_Saya, savings, largest, peak, peakAmount,
    previousSpent, previousReceived, previousSaved, previousKey, count };
}

export type MonthlyRecap = ReturnType<typeof monthlyRecap>;
