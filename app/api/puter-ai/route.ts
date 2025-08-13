import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { prompt, options } = await request.json()

    if (!prompt) {
      return NextResponse.json({ error: "Missing prompt" }, { status: 400 })
    }

    // Этот endpoint будет использоваться для клиентских запросов к Puter.js
    // Основная логика находится в клиентском коде через usePuter хук
    
    return NextResponse.json({ 
      message: "Use client-side Puter.js integration",
      prompt 
    })
  } catch (error) {
    console.error("Error in puter-ai route:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
