import { NextResponse } from 'next/server'
import clientPromise from '@/lib/mongodb'

/**
 * POST /api/payment/history
 * Body: { userId: string }   ← userId = email user yang login
 *
 * Mengembalikan seluruh booking milik user, diurutkan terbaru dulu.
 */
export async function POST(req) {
  try {
    const { userId } = await req.json()

    if (!userId) {
      return NextResponse.json({ error: 'userId wajib diisi' }, { status: 400 })
    }

    const client = await clientPromise
    const db     = client.db(process.env.MONGODB_DB)

    const data = await db
      .collection('bookings')
      .find({ userId })
      .sort({ createdAt: -1 })
      .toArray()

    // Normalisasi _id → string agar aman di JSON
    const normalized = data.map(item => ({
      ...item,
      _id: item._id?.toString?.() ?? item._id,
    }))

    return NextResponse.json(normalized)
  } catch (error) {
    console.error('POST payment/history error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}