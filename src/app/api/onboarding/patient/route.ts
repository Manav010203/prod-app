import { prisma } from "@/app/utils/db";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const body = await req.json();

  await prisma.patient.create({
    data: {
      name: body.name,
      phone: body.phone,
      gender: body.gender,
      age: Number(body.age),
      // complaint: body.complaint,
      user: { connect: { email: session!.user!.email! } },
    },
  });

  return NextResponse.json({ success: true });
}
