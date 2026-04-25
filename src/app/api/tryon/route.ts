import { NextResponse } from "next/server";

const ARK_API_KEY = process.env.ARK_API_KEY;
const ARK_ENDPOINT = process.env.ARK_ENDPOINT || "https://ark.cn-beijing.volces.com/api/v3/images/generations";

interface TryOnRequest {
  modelImage: string;
  clothingImage: string;
  category: "top" | "bottom" | "dress";
}

export async function POST(request: Request) {
  try {
    const body: TryOnRequest = await request.json();
    const { modelImage, clothingImage } = body;

    if (!modelImage || !clothingImage) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    if (!ARK_API_KEY) {
      return NextResponse.json({ error: "API Key not configured" }, { status: 500 });
    }

    // 调用火山引擎 Ark API
    const response = await fetch(ARK_ENDPOINT, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${ARK_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "doubao-seedream-5-0-260128",
        prompt: "将图1的服装换为图2的服装",
        image: [modelImage, clothingImage],
        sequential_image_generation: "disabled",
        response_format: "url",
        size: "2K",
        stream: false,
        watermark: false,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error("Ark API error:", error);
      return NextResponse.json({ error: "AI generation failed" }, { status: 500 });
    }

    const data = await response.json();
    const resultImage = data.data?.[0]?.url;

    if (!resultImage) {
      return NextResponse.json({ error: "No result image generated" }, { status: 500 });
    }

    return NextResponse.json({ resultImage });
  } catch (error) {
    console.error("TryOn error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}