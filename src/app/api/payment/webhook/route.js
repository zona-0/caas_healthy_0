import { NextResponse } from 'next/server'
import clientPromise from '@/lib/mongodb'

export async function POST(request) {
  try {
    const body = await request.json()

    const orderId = body.order_id
    const status = body.transaction_status

    const client = await clientPromise
    const db = client.db(process.env.MONGODB_DB)

    if (status === 'settlement') {
      await db.collection('payments').updateOne(
        { orderId },
        { $set: { status: 'Berhasil', paidAt: new Date() } }
      )
    }

    if (status === 'expire' || status === 'cancel') {
      await db.collection('payments').updateOne(
        { orderId },
        { $set: { status: 'Gagal' } }
      )
    }

    return NextResponse.json({ received: true })
  } catch (err) {
    return NextResponse.json({ error: 'Webhook error' }, { status: 500 })
  }
}