import { NextResponse } from "next/server";
import { prisma } from "@/app/utils/db";

// 📍 GET — Get all availability slots (with doctor info)
export async function GET() {
  try {
    const availability = await prisma.availability.findMany({
      include: {
        doctor: {
          select: { id: true, name: true, specialization: true },
        },
      },
      orderBy: { availableDate: "asc" },
    });

    return NextResponse.json(availability);
  } catch (error) {
    console.error("Error fetching availability:", error);
    return NextResponse.json(
      { error: "Failed to fetch availability" },
      { status: 500 }
    );
  }
}

// 📍 POST — Create new availability slot
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { doctorId, availableDate, session, startTime, endTime, isAvailable } = body;

    if (!doctorId || !availableDate || !session || !startTime || !endTime) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const newAvailability = await prisma.availability.create({
      data: {
        doctorId,
        availableDate: new Date(availableDate),
        session,
        startTime,
        endTime,
        isAvailable: isAvailable ?? true,
      },
    });

    return NextResponse.json(newAvailability, { status: 201 });
  } catch (error) {
    console.error("Error creating availability:", error);
    return NextResponse.json(
      { error: "Failed to create availability" },
      { status: 500 }
    );
  }
}

// 📍 PUT — Update an existing availability slot
export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { id, ...updateData } = body;

    if (!id) {
      return NextResponse.json({ error: "Missing availability ID" }, { status: 400 });
    }

    const updated = await prisma.availability.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating availability:", error);
    return NextResponse.json(
      { error: "Failed to update availability" },
      { status: 500 }
    );
  }
}

// 📍 DELETE — Delete an availability slot
export async function DELETE(req: Request) {
  try {
    const { id } = await req.json();

    if (!id) {
      return NextResponse.json({ error: "Missing availability ID" }, { status: 400 });
    }

    await prisma.availability.delete({ where: { id } });

    return NextResponse.json({ message: "Availability deleted successfully" });
  } catch (error) {
    console.error("Error deleting availability:", error);
    return NextResponse.json(
      { error: "Failed to delete availability" },
      { status: 500 }
    );
  }
}
