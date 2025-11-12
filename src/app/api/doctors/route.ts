
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/utils/db";


export async function GET(req: NextRequest) {
  try {
    // query params
    const url = new URL(req.url);
    const specialization = url.searchParams.get("specialization");
    const name = url.searchParams.get("name");
    const experienceMin = url.searchParams.get("experienceMin");
    const availableDate = url.searchParams.get("availableDate"); // YYYY-MM-DD
    const session = url.searchParams.get("session"); // MORNING|NOON|EVENING

    
    const doctorWhere: any = {};
    if (specialization) doctorWhere.specialization = { contains: specialization, mode: "insensitive" };
    if (name) doctorWhere.name = { contains: name, mode: "insensitive" };
    if (experienceMin) doctorWhere.experience = { gte: parseInt(experienceMin, 10) };

    
    const includeAvailability = Boolean(availableDate || session);

    const doctors = await prisma.doctor.findMany({
      where: doctorWhere,
      select: {
        id: true,
        name: true,
        specialization: true,
        experience: true,
        contact: true,
        availability: includeAvailability
          ? {
              where: {
                isAvailable: true,
                ...(session ? { session: session as any } : {}),
                ...(availableDate
                  ? {
                      availableDate: new Date(availableDate + "T00:00:00.000Z"),
                    }
                  : {}),
              },
              orderBy: { startTime: "asc" },
              select: {
                id: true,
                availableDate: true,
                session: true,
                startTime: true,
                endTime: true,
                isAvailable: true,
              },
            }
          : false,
      },
      orderBy: { name: "asc" },
      take: 100,
    });

    return NextResponse.json({ data: doctors }, { status: 200 });
  } catch (err) {
    console.error("GET /api/v1/doctors error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
