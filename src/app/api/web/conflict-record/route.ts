import { NextResponse } from 'next/server';
import prisma from '@/app/lib/prisma';
import { RecordIdSchema } from '@/app/lib/validation';
import { incomeInput, transactionInput } from '@/app/lib/transaction-history';

export async function GET(request: Request) {
  const headers = { 'Cache-Control': 'no-store' };
  const params = new URL(request.url).searchParams;
  const id = RecordIdSchema.safeParse(params.get('id'));
  const entity = params.get('entity');
  if (!id.success || !['transaction', 'income'].includes(entity || '')) return NextResponse.json({ error: 'Catatan tidak valid.' }, { status: 400, headers });
  try {
    if (entity === 'income') {
      const record = await prisma.pemasukan.findUnique({ where: { id: id.data } });
      return NextResponse.json({ record: record ? incomeInput(record) : null }, { headers });
    }
    const record = await prisma.transaction.findUnique({ where: { id: id.data } });
    return NextResponse.json({ record: record ? transactionInput(record) : null }, { headers });
  } catch { return NextResponse.json({ error: 'Data server belum bisa dimuat. Coba lagi saat online.' }, { status: 503, headers }); }
}
