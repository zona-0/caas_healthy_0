import { NextResponse } from 'next/server'
import clientPromise from '@/lib/mongodb'

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const userId   = searchParams.get('userId')
    const dokterId = searchParams.get('dokterId')

    const client = await clientPromise
    const db     = client.db(process.env.MONGODB_DB)

    let query = {}
    if (userId) {
      query.userId = userId
    }
    if (dokterId) {
      query.$or = [
        { dokterId },       
        { dokterEmail: dokterId }, 
        { dokter: dokterId },   
      ]
    }

    const bookings = await db.collection('bookings')
      .find(query)
      .sort({ createdAt: -1 })
      .toArray()

    const normalized = bookings.map(b => ({
      ...b,
      _id: b._id.toString(),
    }))

    return NextResponse.json(normalized, { status: 200 })
  } catch (error) {
    console.error('GET bookings error:', error)
    return NextResponse.json({ error: 'Gagal mengambil data booking' }, { status: 500 })
  }
}

export async function POST(request) {
  try {
    const body = await request.json()

    const {
      userId, nama, spesialis, dokter, dokterId,
      tanggal, jam, jenis, keluhan, status, createdAt,
    } = body

    if (!userId || !dokter || !tanggal || !jam || !keluhan) {
      return NextResponse.json(
        { success: false, error: 'Field tidak lengkap' },
        { status: 400 }
      )
    }

    const client = await clientPromise
    const db     = client.db(process.env.MONGODB_DB)

    const dataInsert = {
      userId,
      nama:      nama      || '',
      spesialis: spesialis || '',
      dokter,
      dokterId:  dokterId  || '',
      tanggal,
      jam,
      jenis:     jenis     || 'Online',
      keluhan,
      status:    status    || 'Menunggu Pembayaran',
      createdAt: createdAt ? new Date(createdAt) : new Date(),
    }

    const result = await db.collection('bookings').insertOne(dataInsert)

    return NextResponse.json(
      { success: true, data: { insertedId: result.insertedId.toString() } },
      { status: 201 }
    )
  } catch (error) {
    console.error('POST bookings error:', error)
    return NextResponse.json(
      { success: false, error: 'Gagal menyimpan booking' },
      { status: 500 }
    )
  }
}