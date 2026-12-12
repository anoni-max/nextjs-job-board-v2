import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { generateReference, ALLOWED_CV_TYPES, CV_MAX_SIZE } from "@/lib/cvrevamp";
import { notifyAdmin } from "@/lib/mail";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let session: any = null;
  try { session = await auth(); } catch {}
  const userId = session?.user?.id || null;
  const sessionEmail = session?.user?.email || null;

  const body = await req.json().catch(() => ({}));

  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const packageSlug = String(body.packageSlug || "").trim();
  const targetRole = String(body.targetRole || "").trim();
  const targetCountry = String(body.targetCountry || "").trim();
  const linkedin = String(body.linkedin || "").trim();
  const instructions = String(body.instructions || "").trim();
  const consent = body.consent === true;
  const fileName = String(body.fileName || "").trim();
  const mimeType = String(body.mimeType || "").trim();
  const data = String(body.data || "");

  if (!name || !email || !packageSlug) {
    return NextResponse.json({ error: "name, email and package are required" }, { status: 400 });
  }
  if (!consent) return NextResponse.json({ error: "Consent is required" }, { status: 400 });
  if (!data || !fileName || !mimeType) {
    return NextResponse.json({ error: "Please attach your CV" }, { status: 400 });
  }
  if (!ALLOWED_CV_TYPES.includes(mimeType)) {
    return NextResponse.json({ error: "Only PDF or DOC/DOCX files are allowed" }, { status: 400 });
  }

  let size: number;
  try { size = Buffer.from(data, "base64").length; }
  catch { return NextResponse.json({ error: "Invalid file data" }, { status: 400 }); }
  if (size > CV_MAX_SIZE) return NextResponse.json({ error: "File too large (max 5 MB)" }, { status: 400 });

  const pkg = await prisma.cvRevampPackage.findUnique({ where: { slug: packageSlug } });
  if (!pkg || !pkg.active) return NextResponse.json({ error: "Selected package is unavailable" }, { status: 400 });

  const reference = generateReference();

  const order = await prisma.cvRevampOrder.create({
    data: {
      reference,
      userId,
      name,
      email: sessionEmail || email,
      packageId: pkg.id,
      packageName: pkg.name,
      priceCents: pkg.priceCents, // never trust client price
      currency: pkg.currency,
      targetRole: targetRole || null,
      targetCountry: targetCountry || null,
      linkedin: linkedin || null,
      instructions: instructions || null,
      consentGiven: true,
      consentAt: new Date(),
      cvFileName: fileName,
      cvMimeType: mimeType,
      cvSize: size,
      cvData: data,
      events: {
        create: { type: "Order Placed", note: `Order received for ${pkg.name}`, actor: name },
      },
    },
  });

  await notifyAdmin(
    `New CV Revamp order ${reference}`,
    `Customer: ${name} <${order.email}>\nPackage: ${pkg.name}\nTarget role: ${targetRole || "—"}\n\nReview at /admin/cv-revamp`
  ).catch(() => {});

  return NextResponse.json({ success: true, reference: order.reference }, { status: 201 });
}
