import { NextResponse } from 'next/server'
import clientPromise from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

export async function PATCH(request) {
  try {
    const { bookingId, status } = await request.json()

    if (!bookingId || !status) {
      return NextResponse.json(
        { error: 'bookingId dan status wajib diisi' },
        { status: 400 }
      )
    }

    const client = await clientPromise
    const db = client.db(process.env.MONGODB_DB)

    let filter
    try {
      filter = { _id: new ObjectId(bookingId) }
    } catch {
      filter = { _id: bookingId }
    }

    const result = await db.collection('bookings').updateOne(
      filter,
      { $set: { status, updatedAt: new Date() } }
    )

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: 'Booking tidak ditemukan' }, { status: 404 })
    }

    return NextResponse.json({ success: true }, { status: 200 })
  } catch (error) {
    console.error('PATCH booking status error:', error)
    return NextResponse.json({ error: 'Gagal update status' }, { status: 500 })
  }
}