import { NextResponse } from 'next/server'
import midtransClient from 'midtrans-client'
import clientPromise from '@/lib/mongodb'

export async function POST(request) {
  try {
    const body = await request.json()

    const snap = new midtransClient.Snap({
      isProduction: false,
      serverKey: process.env.MIDTRANS_SERVER_KEY,
    })

    const orderId = 'ORDER-' + Date.now()

    const parameter = {
      transaction_details: {
        order_id: orderId,
        gross_amount: 155000,
      },
      customer_details: {
        first_name: body.name,
        email: body.email,
      },
    }

    const transaction = await snap.createTransaction(parameter)
    const client = await clientPromise
    const db = client.db(process.env.MONGODB_DB)

    await db.collection('payments').insertOne({
        orderId,
        dokter: data.dokter,
        jenis: data.jenis,
        tanggalBooking: data.tanggalBooking,
        jamBooking: data.jamBooking,
        status: data.status,
        createdAt: new Date()
    })

    return NextResponse.json({
      token: transaction.token,
      redirect_url: transaction.redirect_url,
    })

  } catch (err) {
    console.log(err)
    return NextResponse.json({ error: 'Payment error' }, { status: 500 })
  }
}