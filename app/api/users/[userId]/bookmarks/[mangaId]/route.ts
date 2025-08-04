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
      `https://server.animatrixx.in/api/users/${params.userId}/bookmarks/${params.mangaId}`,
      {
        headers: {
          Authorization: `Bearer ${session.user.accessToken}`,
        },
      }
    )

    if (!response.ok) {
      throw new Error("Failed to check bookmark status")
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error("Error checking bookmark status:", error)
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
    const response = await fetch(
      `https://server.animatrixx.in/api/users/${params.userId}/bookmarks/${params.mangaId}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session.user.accessToken}`,
        },
      }
    )

    if (!response.ok) {
      throw new Error("Failed to toggle bookmark")
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error("Error toggling bookmark:", error)
    return new NextResponse("Internal Server Error", { status: 500 })
  }
} 