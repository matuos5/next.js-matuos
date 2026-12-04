import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("query")?.trim();
    const page = searchParams.get("page") || "1";
    const size = searchParams.get("size") || "30";
    const debug = searchParams.get("debug") === "1";

    if (!query) {
      return NextResponse.json(
        { owner: "MATUOS-3MK", code: 400, msg: "يرجى اضافة كلمة بحث صالحة في query" },
        { status: 400 }
      );
    }

    const url = `https://api.mangaslayers.com/manga/search?page=${encodeURIComponent(page)}&size=${encodeURIComponent(size)}`;

    const response = await fetch(url, {
      method: "POST",
      cache: "no-store",
      headers: {
        "User-Agent": "okhttp/5.0.0-alpha.12",
        "Accept": "application/json",
        "Content-Type": "application/json; charset=UTF-8",
        "authorization": "",
        "x-api-key": "dd2eb612-b6df-4db6-a90c-3fe484270750",
      },
      body: JSON.stringify({ genres: [], query }),
    });

    const raw = await response.text();

    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      return NextResponse.json(
        {
          owner: "MATUOS-3MK",
          code: response.status,
          msg: "الرد ليس JSON",
          preview: raw.slice(0, 300),
        },
        { status: 502 }
      );
    }

    // وضع التشخيص: افتح الرابط مع &debug=1 لرؤية الرد الخام
    if (debug) {
      return NextResponse.json({
        status: response.status,
        keys: Array.isArray(data) ? "array" : Object.keys(data || {}),
        raw: data,
      });
    }

    const results = Array.isArray(data)
      ? data
      : Array.isArray(data?.hits)
      ? data.hits
      : Array.isArray(data?.data?.hits)
      ? data.data.hits
      : Array.isArray(data?.data)
      ? data.data
      : Array.isArray(data?.results)
      ? data.results
      : [];

    if (!response.ok) {
      return NextResponse.json(
        { owner: "MATUOS-3MK", code: response.status, msg: "فشل الاتصال بخادم البحث", upstream: data },
        { status: response.status }
      );
    }

    if (!results.length) {
      return NextResponse.json(
        { owner: "MATUOS-3MK", code: 404, msg: "لم يتم العثور على نتائج مطابقة", upstream: data },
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
      { owner: "MATUOS-3MK", code: 500, msg: "حدث خطأ داخلي في السيرفر", error: err.message, cause: err.cause?.message },
      { status: 500 }
    );
  }
            } 
