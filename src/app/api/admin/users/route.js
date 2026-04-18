import { NextResponse } from 'next/server'
import clientPromise from '@/lib/mongodb'


export async function GET() {
  try {
    const client = await clientPromise
    const db = client.db(process.env.MONGODB_DB)
    const users = await db.collection('users')
      .find({}, { projection: { password: 0 } })
      .sort({ createdAt: -1 })
      .toArray()

    return NextResponse.json(users, { status: 200 })
  } catch (error) {
    console.error('GET users error:', error)
    return NextResponse.json({ error: 'Gagal mengambil data user' }, { status: 500 })
  }
}

export async function PATCH(request) {
  try {
    const { id, role } = await request.json()

    if (!id || !role) {
      return NextResponse.json({ error: 'id dan role wajib diisi' }, { status: 400 })
    }

    const validRoles = ['user', 'dokter', 'admin']
    if (!validRoles.includes(role)) {
      return NextResponse.json({ error: 'Role tidak valid' }, { status: 400 })
    }

    const { ObjectId } = await import('mongodb')
    const client = await clientPromise
    const db = client.db(process.env.MONGODB_DB)

    await db.collection('users').updateOne(
      { _id: new ObjectId(id) },
      { $set: { role, updatedAt: new Date() } }
    )

    return NextResponse.json({ message: 'Role berhasil diupdate' }, { status: 200 })
  } catch (error) {
    console.error('PATCH role error:', error)
    return NextResponse.json({ error: 'Gagal update role' }, { status: 500 })
  }
}