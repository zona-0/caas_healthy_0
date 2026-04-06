import { NextResponse } from 'next/server'
import clientPromise from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId') // bisa email pasien atau email dokter

    if (!userId) {
      return NextResponse.json({ error: 'userId wajib diisi' }, { status: 400 })
    }

    const client = await clientPromise
    const db     = client.db(process.env.MONGODB_DB)

    const conversations = await db.collection('conversations')
      .find({
        $or: [
          { pasienId: userId },
          { dokterId: userId },
          { dokterEmail: userId },
        ]
      })
      .sort({ updatedAt: -1 })
      .toArray()

    const result = await Promise.all(conversations.map(async (conv) => {
      const pesanTerakhir = await db.collection('messages')
        .findOne(
          { conversationId: conv._id.toString() },
          { sort: { createdAt: -1 } }
        )

      const unreadCount = await db.collection('messages').countDocuments({
        conversationId: conv._id.toString(),
        dariId:         { $ne: userId },
        dibaca:         false,
      })

      return {
        ...conv,
        _id:           conv._id.toString(),
        pesanTerakhir: pesanTerakhir
          ? { ...pesanTerakhir, _id: pesanTerakhir._id.toString() }
          : null,
        unreadCount,
      }
    }))

    return NextResponse.json(result, { status: 200 })
  } catch (error) {
    console.error('GET conversations error:', error)
    return NextResponse.json({ error: 'Gagal mengambil percakapan' }, { status: 500 })
  }
}

export async function POST(request) {
  try {
    const { pasienId, pasienNama, dokterId, dokterNama, dokterEmail } = await request.json()

    if (!pasienId || !dokterId) {
      return NextResponse.json({ error: 'pasienId dan dokterId wajib diisi' }, { status: 400 })
    }

    const client = await clientPromise
    const db     = client.db(process.env.MONGODB_DB)

    const existing = await db.collection('conversations').findOne({
      pasienId,
      $or: [{ dokterId }, { dokterEmail }],
    })

    if (existing) {
      return NextResponse.json({ ...existing, _id: existing._id.toString() }, { status: 200 })
    }

    const now  = new Date()
    const data = {
      pasienId,
      pasienNama: pasienNama || pasienId,
      dokterId,
      dokterNama: dokterNama || dokterId,
      dokterEmail: dokterEmail || dokterId,
      createdAt:  now,
      updatedAt:  now,
    }

    const result = await db.collection('conversations').insertOne(data)

    return NextResponse.json({ ...data, _id: result.insertedId.toString() }, { status: 201 })
  } catch (error) {
    console.error('POST conversations error:', error)
    return NextResponse.json({ error: 'Gagal membuat percakapan' }, { status: 500 })
  }
}