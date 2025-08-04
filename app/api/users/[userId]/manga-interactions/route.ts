import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"

export async function GET(
  request: Request,
  { params }: { params: { userId: string } }
) {
  const session = await auth()

  if (!session || session.user.id !== params.userId) {
    return new NextResponse("Unauthorized", { status: 401 })
  }

  try {
    const response = await fetch(`https://server.animatrixx.in/api/users/${params.userId}/manga-interactions`, {
      headers: {
        Authorization: `Bearer ${session.user.accessToken}`,
      },
    })

    if (!response.ok) {
      throw new Error("Failed to fetch manga interactions")
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error("Error fetching manga interactions:", error)
    return new NextResponse("Internal Server Error", { status: 500 })
  }
} 