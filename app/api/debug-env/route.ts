import { NextResponse } from "next/server";

// ⚠️ مسار تشخيصي مؤقت لحل مشكلة الاتصال بقاعدة البيانات فقط.
// لا يكشف كلمة المرور أو الرابط الكامل — فقط معلومات آمنة عن شكل القيمة.
// يجب حذف هذا الملف بعد انتهاء التشخيص لأسباب أمنية.
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const raw = process.env.DATABASE_URL;
  const checkedAt = new Date().toISOString();

  if (raw === undefined) {
    return json({
      checkedAt,
      status: "غير موجود إطلاقًا",
      message: "متغير DATABASE_URL غير معرّف في بيئة التشغيل الحالية."
    });
  }

  const basic = {
    checkedAt,
    status: "موجود",
    length: raw.length,
    hasLeadingWhitespace: raw.length !== raw.trimStart().length,
    hasTrailingWhitespace: raw.length !== raw.trimEnd().length,
    startsWithQuote: raw.startsWith('"') || raw.startsWith("'"),
    endsWithQuote: raw.endsWith('"') || raw.endsWith("'"),
    startsWithMysqlProtocol: raw.startsWith("mysql://"),
    containsNewline: raw.includes("\n") || raw.includes("\r"),
    atSignCount: (raw.match(/@/g) || []).length,
    containsRawExclamation: raw.includes("!"),
    containsEncodedExclamation: raw.includes("%21")
  };

  // نحاول تفكيك الرابط تمامًا كما يفعل Prisma داخليًا،
  // لنكشف الاسم/العنوان/القاعدة المُفسَّرة فعليًا — بدون طباعة كلمة المرور أبدًا
  let parsed: Record<string, unknown>;
  try {
    const url = new URL(raw);
    parsed = {
      parseSucceeded: true,
      parsedProtocol: url.protocol,
      parsedUsername: url.username,
      parsedPasswordLength: url.password.length,
      parsedPasswordFirst2Chars: JSON.stringify(url.password.slice(0, 2)),
      parsedPasswordLast2Chars: JSON.stringify(url.password.slice(-2)),
      parsedHostname: url.hostname,
      parsedPort: url.port,
      parsedDatabaseName: url.pathname.replace(/^\//, "")
    };
  } catch (err) {
    parsed = {
      parseSucceeded: false,
      parseError: err instanceof Error ? err.message : String(err)
    };
  }

  return json({ ...basic, ...parsed });
}

function json(data: Record<string, unknown>) {
  return NextResponse.json(
    { success: true, data },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
        Pragma: "no-cache",
        Expires: "0"
      }
    }
  );
}
