import { NextResponse } from "next/server";
import { loginAction } from "@/app/actions/auth";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    name?: string;
    email?: string;
    password?: string;
  };

  const result = await loginAction({
    email: body.email || "",
    password: body.password || "",
    name: body.name || "",
  });

  if (result && "error" in result && result.error) {
    return NextResponse.json({ error: result.error }, { status: 401 });
  }

  return NextResponse.json({ ok: true });
}
