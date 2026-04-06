import { NextResponse } from 'next/server'
import clientPromise from '@/lib/mongodb'

export async function GET() {
  try {
    const client = await clientPromise
    const db = client.db(process.env.MONGODB_DB)

    const doctors = await db.collection('users')
      .find(
        { role: 'dokter', dokterStatus: { $ne: 'Nonaktif' } },
        { projection: { password: 0 } }
      )
      .sort({ name: 1 })
      .toArray()

    const normalized = doctors.map(d => ({
      ...d,
      _id: d._id.toString(),
    }))

    return NextResponse.json(normalized, { status: 200 })
  } catch (error) {
    console.error('GET doctors error:', error)
    return NextResponse.json({ error: 'Gagal mengambil data dokter' }, { status: 500 })
  }
}