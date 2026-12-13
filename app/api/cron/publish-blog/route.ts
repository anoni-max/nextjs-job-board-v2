import { NextResponse } from "next/server";
import { publishDueScheduled } from "@/app/api/blog/publish/route";

export async function GET(req: Request) {
  const token = req.headers.get("authorization");
  if (token !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const count = await publishDueScheduled();
  return NextResponse.json({ published: count });
}
