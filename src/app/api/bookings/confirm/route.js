import { NextResponse } from 'next/server'
import clientPromise from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

export async function PATCH(request) {
  try {
    const { bookingId, action } = await request.json()

    if (!bookingId || !action) {
      return NextResponse.json({ error: 'bookingId dan action wajib diisi' }, { status: 400 })
    }

    const statusMap = {
      konfirmasi: 'Konfirmasi',
      tolak:      'Batal',
      gagal:      'Gagal',
      berhasil:   'Berhasil',
    }

    const statusBaru = statusMap[action]
    if (!statusBaru) {
      return NextResponse.json({ error: 'Action tidak valid. Gunakan: konfirmasi | tolak | gagal | berhasil' }, { status: 400 })
    }

    const client = await clientPromise
    const db     = client.db(process.env.MONGODB_DB)

    let filter
    try   { filter = { _id: new ObjectId(bookingId) } }
    catch { filter = { _id: bookingId } }

    const result = await db.collection('bookings').updateOne(
      filter,
      { $set: { status: statusBaru, updatedAt: new Date() } }
    )

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: 'Booking tidak ditemukan' }, { status: 404 })
    }

    return NextResponse.json({ success: true, status: statusBaru })
  } catch (error) {
    console.error('PATCH bookings/confirm error:', error)
    return NextResponse.json({ error: 'Gagal mengkonfirmasi booking' }, { status: 500 })
  }
}