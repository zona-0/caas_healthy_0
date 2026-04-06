import { NextResponse } from 'next/server'
import { ObjectId } from 'mongodb'
import clientPromise from '@/lib/mongodb'

export async function PATCH(request) {
  try {
    const { id, dokterStatus, spesialisasi } = await request.json()

    if (!id) {
      return NextResponse.json({ error: 'id wajib diisi' }, { status: 400 })
    }

    if (!dokterStatus && spesialisasi === undefined) {
      return NextResponse.json({ error: 'Tidak ada field yang diupdate' }, { status: 400 })
    }

    const validStatus = ['Aktif', 'Cuti', 'Nonaktif']
    if (dokterStatus && !validStatus.includes(dokterStatus)) {
      return NextResponse.json({ error: 'Status tidak valid' }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db(process.env.MONGODB_DB)

    const updateFields = { updatedAt: new Date() }
    if (dokterStatus)            updateFields.dokterStatus  = dokterStatus
    if (spesialisasi !== undefined) updateFields.spesialisasi = spesialisasi

    await db.collection('users').updateOne(
      { _id: new ObjectId(id), role: 'dokter' },
      { $set: updateFields }
    )

    return NextResponse.json({ message: 'Data dokter berhasil diupdate' }, { status: 200 })
  } catch (error) {
    console.error('PATCH dokterStatus error:', error)
    return NextResponse.json({ error: 'Gagal update data dokter' }, { status: 500 })
  }
}