import { NextResponse } from 'next/server'
import clientPromise from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

/**
 * POST /api/payment/update
 * Body: { id: string, berhasil: boolean }
 *
 * Logika:
 *  - Cek dulu apakah booking masih dalam window 60 detik (opsional, bisa dilepas)
 *  - Jika berhasil  → booking.status = 'Berhasil',  payments.status = 'Berhasil'
 *  - Jika gagal     → booking.status = 'Batal',     payments.status = 'Gagal'
 */
export async function POST(req) {
  try {
    const { id, berhasil } = await req.json()

    if (!id) {
      return NextResponse.json({ error: 'id wajib diisi' }, { status: 400 })
    }

    const client = await clientPromise
    const db     = client.db(process.env.MONGODB_DB)

    // Ambil booking
    let filter
    try   { filter = { _id: new ObjectId(id) } }
    catch { filter = { _id: id } }

    const booking = await db.collection('bookings').findOne(filter)

    if (!booking) {
      return NextResponse.json({ error: 'Booking tidak ditemukan' }, { status: 404 })
    }

    // (Opsional) Cek window waktu 60 detik — aktifkan jika ingin strict timeout
    // const createdAt = new Date(booking.createdAt)
    // const expired   = (Date.now() - createdAt.getTime()) > 60_000
    // if (expired) {
    //   await db.collection('bookings').updateOne(filter, { $set: { status: 'Batal', updatedAt: new Date() } })
    //   return NextResponse.json({ expired: true })
    // }

    const bookingStatus = berhasil ? 'Berhasil' : 'Batal'
    const paymentStatus = berhasil ? 'Berhasil' : 'Gagal'

    // Update booking
    await db.collection('bookings').updateOne(filter, {
      $set: { status: bookingStatus, updatedAt: new Date() },
    })

    // Update payments (jika ada record payment terpisah)
    await db.collection('payments').updateOne(
      { bookingId: id },
      { $set: { status: paymentStatus, updatedAt: new Date() } },
    )

    return NextResponse.json({ success: true, bookingStatus, paymentStatus })
  } catch (err) {
    console.error('POST payment/update error:', err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}