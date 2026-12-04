import { NextResponse } from "next/server";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("query")?.trim();
    const page = searchParams.get("page") || "1";
    const size = searchParams.get("size") || "30";

    if (!query) {
      return NextResponse.json(
        {
          owner: "MATUOS-3MK",
          code: 400,
          msg: "يرجى اضافة كلمة بحث صالحة في query",
        },
        { status: 400 }
      );
    }

    const url = `https://api.mangaslayers.com/manga/search?page=${encodeURIComponent(page)}&size=${encodeURIComponent(size)}`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "User-Agent": "okhttp/5.0.0-alpha.12",
        "Content-Type": "application/json; charset=UTF-8",
        "authorization": "",
        "x-api-key": "dd2eb612-b6df-4db6-a90c-3fe484270750",
      },
      body: JSON.stringify({
        genres: [],
        query,
      }),
    });

    const rawText = await response.text();
    let parsedData;
    try {
      parsedData = JSON.parse(rawText);
    } catch {
      parsedData = rawText;
    }

    return NextResponse.json({
      owner: "MATUOS-3MK",
      code: response.ok ? 0 : response.status,
      msg: response.ok ? "success" : "upstream error",
      upstreamStatus: response.status,
      data: parsedData,
    });
  } catch (err) {
    return NextResponse.json(
      {
        owner: "MATUOS-3MK",
        code: 500,
        msg: "حدث خطأ داخلي في السيرفر",
        error: err.message,
      },
      { status: 500 }
    );
  }
}
