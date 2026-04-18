import { NextResponse } from 'next/server'
import clientPromise from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const conversationId = searchParams.get('conversationId')
    const userId         = searchParams.get('userId')

    if (!conversationId) {
      return NextResponse.json({ error: 'conversationId wajib diisi' }, { status: 400 })
    }

    const client = await clientPromise
    const db     = client.db(process.env.MONGODB_DB)

    const messages = await db.collection('messages')
      .find({ conversationId })
      .sort({ createdAt: 1 })
      .toArray()

    if (userId) {
      await db.collection('messages').updateMany(
        { conversationId, dariId: { $ne: userId }, dibaca: false },
        { $set: { dibaca: true } }
      )
    }

    return NextResponse.json(messages.map(m => ({ ...m, _id: m._id.toString() })), { status: 200 })
  } catch (error) {
    console.error('GET messages error:', error)
    return NextResponse.json({ error: 'Gagal mengambil pesan' }, { status: 500 })
  }
}

export async function POST(request) {
  try {
    const { conversationId, dariId, darNama, teks } = await request.json()

    if (!conversationId || !dariId || !teks?.trim()) {
      return NextResponse.json({ error: 'Field tidak lengkap' }, { status: 400 })
    }

    const client = await clientPromise
    const db     = client.db(process.env.MONGODB_DB)

    const now   = new Date()
    const pesan = {
      conversationId,
      dariId,
      darNama: darNama || dariId,
      teks:    teks.trim(),
      dibaca:  false,
      createdAt: now,
    }

    const result = await db.collection('messages').insertOne(pesan)

    try {
      await db.collection('conversations').updateOne(
        { _id: new ObjectId(conversationId) },
        { $set: { updatedAt: now } }
      )
    } catch (_) {}

    return NextResponse.json({ ...pesan, _id: result.insertedId.toString() }, { status: 201 })
  } catch (error) {
    console.error('POST messages error:', error)
    return NextResponse.json({ error: 'Gagal mengirim pesan' }, { status: 500 })
  }
}