import { NextResponse } from 'next/server'
import clientPromise from '@/lib/mongodb'

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json({ error: 'userId wajib diisi' }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db(process.env.MONGODB_DB)

    const bookings = await db.collection('bookings')
      .find({ userId })
      .sort({ createdAt: -1 })
      .toArray()

    const normalized = bookings.map(b => ({
      ...b,
      _id: b._id.toString(),
    }))

    return NextResponse.json(normalized, { status: 200 })
  } catch (error) {
    console.error('GET my bookings error:', error)
    return NextResponse.json({ error: 'Gagal mengambil data booking' }, { status: 500 })
  }
}