import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id")?.trim();

    if (!id || !/^\d+$/.test(id)) {
      return NextResponse.json(
        { owner: "MATUOS-3MK", code: 400, msg: "يرجى اضافة id صالح للمانجا (أرقام فقط)" },
        { status: 400 }
      );
    }

    const url = `https://api.mangaslayers.com/manga/${id}/chapter`;

    const response = await fetch(url, {
      method: "GET",
      cache: "no-store",
      headers: {
        "User-Agent": "okhttp/5.0.0-alpha.12",
        "Accept": "application/json",
        "authorization": "",
        "x-api-key": "dd2eb612-b6df-4db6-a90c-3fe484270750",
      },
    });

    if (!response.ok) {
      return NextResponse.json(
        { owner: "MATUOS-3MK", code: response.status, msg: "فشل الاتصال بخادم الفصول" },
        { status: response.status }
      );
    }

    const data = await response.json();
    const list = Array.isArray(data) ? data : Array.isArray(data?.hits) ? data.hits : [];

    if (!list.length) {
      return NextResponse.json(
        { owner: "MATUOS-3MK", code: 404, msg: "لا توجد فصول لهذه المانجا" },
        { status: 404 }
      );
    }

    const chapters = list.map((ch) => ({
      id: ch.id,
      name: ch.name,
      chapter: ch.chapter,
      index: ch.index,
    }));

    return NextResponse.json({
      owner: "MATUOS-3MK",
      code: 0,
      msg: "success",
      total: chapters.length,
      data: chapters,
    });
  } catch (err) {
    return NextResponse.json(
      { owner: "MATUOS-3MK", code: 500, msg: "حدث خطأ داخلي في السيرفر", error: err.message },
      { status: 500 }
    );
  }
      }
