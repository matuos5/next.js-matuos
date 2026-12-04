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

    const encodedPage = encodeURIComponent(page);
    const encodedSize = encodeURIComponent(size);
    const url = `https://api.mangaslayers.com/manga/search?page=${encodedPage}&size=${encodedSize}`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "User-Agent": "okhttp/5.0.0-alpha.12",
        "Accept-Encoding": "gzip",
        "Content-Type": "application/json; charset=UTF-8",
        "authorization": "",
        "x-api-key": "dd2eb612-b6df-4db6-a90c-3fe484270750",
      },
      body: JSON.stringify({
        genres: [],
        query,
      }),
    });

    if (!response.ok) {
      return NextResponse.json(
        {
          owner: "MATUOS-3MK",
          code: response.status,
          msg: "فشل الاتصال بخادم البحث",
        },
        { status: response.status }
      );
    }

    const data = await response.json();
    const results = Array.isArray(data?.hits) ? data.hits : [];

    if (!results.length) {
      return NextResponse.json(
        {
          owner: "MATUOS-3MK",
          code: 404,
          msg: "لم يتم العثور على نتائج مطابقة",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      owner: "MATUOS-3MK",
      code: 0,
      msg: "success",
      data: results,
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
