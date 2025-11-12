
import { prisma } from "@/app/utils/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session)
    return Response.json({ error: "Not authenticated" }, { status: 401 });

  const emailId = session.user.email;
  const { role } = await req.json(); 

  if (!role || !["patient", "doctor"].includes(role)) {
    return Response.json({ error: "Invalid role" }, { status: 400 });
  }

 
  const user = await prisma.user.findUnique({
    where: { email:session.user.email || "" },
    select: { role: true },
  });


  if (user?.role) {
    return Response.json(
      { error: "Role already selected. You cannot change it." },
      { status: 403 }
    );
  }


  await prisma.user.update({
    where: { email:session.user.email || ""},
    data: { role },
  });

  
  if (role === "patient") {
    return Response.json({ next: "/onboarding/patient" });
  } else {
    return Response.json({ next: "/onboarding/doctor" });
  }
}
