import { authErrorResponse, assertPermission, requireUser } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/db";

export async function GET(request, { params }) {
  try {
    const user = await requireUser();
    assertPermission(user, "events:read");

    const { id } = await params;
    const db = await readDb();
    const messages = (db.messages || []).filter((m) => m.eventId === id);

    return Response.json({ messages });
  } catch (error) {
    return authErrorResponse(error);
  }
}

export async function POST(request, { params }) {
  try {
    const user = await requireUser();
    // Assuming anyone who can read events can participate in chat for now,
    // unless they need moderation permissions.
    assertPermission(user, "events:read");

    const { id } = await params;
    const { text } = await request.json();

    if (!text) {
      return Response.json({ error: "Message text is required" }, { status: 400 });
    }

    const db = await readDb();
    const message = {
      id: `msg_${Date.now()}`,
      eventId: id,
      userId: user.id,
      userName: user.name,
      text,
      timestamp: new Date().toISOString()
    };

    db.messages = db.messages || [];
    db.messages.push(message);
    await writeDb(db);

    return Response.json({ message }, { status: 201 });
  } catch (error) {
    return authErrorResponse(error);
  }
}
