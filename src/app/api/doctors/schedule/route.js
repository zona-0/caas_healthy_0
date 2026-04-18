import { NextResponse } from 'next/server'
import clientPromise from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const email = searchParams.get('email')

    if (!email) {
      return NextResponse.json({ error: 'email wajib diisi' }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db(process.env.MONGODB_DB)

    const dokter = await db.collection('users').findOne(
      { email, role: 'dokter' },
      { projection: { password: 0 } }
    )

    if (!dokter) {
      return NextResponse.json({ error: 'Dokter tidak ditemukan' }, { status: 404 })
    }

    return NextResponse.json({
      _id:         dokter._id,
      name:        dokter.name,
      email:       dokter.email,
      spesialisasi: dokter.spesialisasi || '',
      jamPraktik:  dokter.jamPraktik   || [],
      hariPraktik: dokter.hariPraktik  || [],
    }, { status: 200 })
  } catch (error) {
    console.error('GET doctor schedule error:', error)
    return NextResponse.json({ error: 'Gagal mengambil data jadwal' }, { status: 500 })
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json()
    const { email, jamPraktik, hariPraktik, spesialisasi } = body

    if (!email) {
      return NextResponse.json({ error: 'email wajib diisi' }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db(process.env.MONGODB_DB)

    const updateData = { updatedAt: new Date() }
    if (Array.isArray(jamPraktik))  updateData.jamPraktik  = jamPraktik
    if (Array.isArray(hariPraktik)) updateData.hariPraktik = hariPraktik
    if (spesialisasi !== undefined)  updateData.spesialisasi = spesialisasi

    const result = await db.collection('users').updateOne(
      { email, role: 'dokter' },
      { $set: updateData }
    )

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: 'Dokter tidak ditemukan' }, { status: 404 })
    }

    return NextResponse.json({ success: true, message: 'Jadwal berhasil diperbarui' }, { status: 200 })
  } catch (error) {
    console.error('PATCH doctor schedule error:', error)
    return NextResponse.json({ error: 'Gagal memperbarui jadwal' }, { status: 500 })
  }
}