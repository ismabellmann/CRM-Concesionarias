import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3400/api";
const BACKEND_ORIGIN = API_URL.replace(/\/api\/?$/, "");

export const dynamic = "force-static";

export async function GET(request: NextRequest) {
  const urlParam = request.nextUrl.searchParams.get("url");

  if (!urlParam) {
    return new NextResponse("Missing 'url' query parameter", { status: 400 });
  }

  if (!urlParam.startsWith(BACKEND_ORIGIN)) {
    return new NextResponse("Proxying not allowed for this origin", {
      status: 403,
    });
  }

  try {
    const response = await fetch(urlParam);

    if (!response.ok) {
      return new NextResponse("Failed to fetch image", {
        status: response.status,
      });
    }

    const blob = await response.blob();
    const contentType = response.headers.get("content-type") || "image/jpeg";

    return new NextResponse(blob, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch {
    return new NextResponse("Failed to fetch image", { status: 502 });
  }
}
