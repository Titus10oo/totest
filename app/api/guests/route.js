import { authErrorResponse, assertPermission, requireUser } from "@/lib/auth";
import { readDb } from "@/lib/db";

export async function GET(request) {
  try {
    const user = await requireUser();
    assertPermission(user, "users:read");

    const { searchParams } = new URL(request.url);
    const query = (searchParams.get("query") || "").toLowerCase();
    const segment = searchParams.get("segment");
    const status = searchParams.get("status");
    const event = searchParams.get("event");

    const db = await readDb();
    let guests = db.guests || [];

    if (query) {
      guests = guests.filter((g) => g.some((val) => String(val).toLowerCase().includes(query)));
    }

    if (segment) {
      guests = guests.filter((g) => g[2] === segment);
    }

    if (status) {
      guests = guests.filter((g) => g[3] === status);
    }

    if (event) {
      guests = guests.filter((g) => g[4] === event);
    }

    return Response.json({ guests });
  } catch (error) {
    return authErrorResponse(error);
  }
}
