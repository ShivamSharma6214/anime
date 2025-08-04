import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"

export async function GET(
  request: Request,
  { params }: { params: { userId: string; mangaId: string } }
) {
  const session = await auth()

  if (!session || session.user.id !== params.userId) {
    return new NextResponse("Unauthorized", { status: 401 })
  }

  try {
    const response = await fetch(
      `https://server.animatrixx.in/api/users/${params.userId}/reading-progress/${params.mangaId}`,
      {
        headers: {
          Authorization: `Bearer ${session.user.accessToken}`,
        },
      }
    )

    if (!response.ok) {
      throw new Error("Failed to fetch reading progress")
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error("Error fetching reading progress:", error)
    return new NextResponse("Internal Server Error", { status: 500 })
  }
}

export async function POST(
  request: Request,
  { params }: { params: { userId: string; mangaId: string } }
) {
  const session = await auth()

  if (!session || session.user.id !== params.userId) {
    return new NextResponse("Unauthorized", { status: 401 })
  }

  try {
    const body = await request.json()
    const { chapterNumber, totalChapters } = body

    const response = await fetch(
      `https://server.animatrixx.in/api/users/${params.userId}/reading-progress/${params.mangaId}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session.user.accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          chapterNumber,
          totalChapters,
        }),
      }
    )

    if (!response.ok) {
      throw new Error("Failed to update reading progress")
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error("Error updating reading progress:", error)
    return new NextResponse("Internal Server Error", { status: 500 })
  }
} 