import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req) {
  try {
    const { searchParams, origin } = new URL(req.url);
    const id = searchParams.get("id")?.trim();
    const s = searchParams.get("s") || "0";

    if (!id || !/^[a-f0-9]{24}$/i.test(id)) {
      return NextResponse.json(
        { owner: "MATUOS-3MK", code: 400, msg: "يرجى اضافة id فصل صالح" },
        { status: 400 }
      );
    }

    const url = `https://api.mangaslayers.com/chapter/${id}/pages?s=${encodeURIComponent(s)}`;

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
        { owner: "MATUOS-3MK", code: response.status, msg: "فشل الاتصال بخادم الصفحات" },
        { status: response.status }
      );
    }

    const data = await response.json();
    const files = Array.isArray(data?.files) ? data.files : [];

    if (!files.length || !data.sub || !data.base) {
      return NextResponse.json(
        { owner: "MATUOS-3MK", code: 404, msg: "لا توجد صفحات لهذا الفصل" },
        { status: 404 }
      );
    }

    const host = `https://${data.sub}solo.mangalik.net`;

    const pages = files.map((file, i) => {
      const direct = `${host}/${data.base}${file}`;
      return {
        page: i + 1,
        file,
        url: direct,
        proxy: `${origin}/api/mangaslayer4?url=${encodeURIComponent(direct)}`,
      };
    });

    return NextResponse.json({
      owner: "MATUOS-3MK",
      code: 0,
      msg: "success",
      total: pages.length,
      data: pages,
    });
  } catch (err) {
    return NextResponse.json(
      { owner: "MATUOS-3MK", code: 500, msg: "حدث خطأ داخلي في السيرفر", error: err.message },
      { status: 500 }
    );
  }
}
