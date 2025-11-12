import { prisma } from "@/app/utils/db";
import { getServerSession } from "next-auth";

import { NextResponse } from "next/server";
import { authOptions } from "../../auth/[...nextauth]/route";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const body = await req.json();

  await prisma.doctor.create({
    data: {
      name: body.name,
      specialization: body.specialization,
      experience: Number(body.experience),
      contact: body.contact,
      user: { connect: { email: session!.user!.email! } },
    },
  });

  return NextResponse.json({ success: true });
}
