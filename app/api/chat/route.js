import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";
import { requireUser } from "@/lib/auth";

export async function POST(req) {
  try {
    const user = await requireUser();
    const { message } = await req.json();
    const query = message.toLowerCase();

    let reply = "I'm here to help you manage your Amanchi events. You can ask me to navigate, create events, draft emails, or generate fliers!";
    let action = null;
    let target = null;
    let image = null;
    let dataPayload = null;

    // Intent: Navigation
    if (query.includes("navigate") || query.includes("go to") || query.includes("show me")) {
      if (query.includes("guest")) {
        reply = "Sure! Taking you to the Guest CRM.";
        action = "navigate";
        target = "guests";
      } else if (query.includes("event")) {
        reply = "Navigating to your Events dashboard.";
        action = "navigate";
        target = "events";
      } else if (query.includes("campaign")) {
        reply = "Opening your Campaigns.";
        action = "navigate";
        target = "campaigns";
      } else if (query.includes("analytics")) {
        reply = "Checking your Analytics.";
        action = "navigate";
        target = "analytics";
      } else if (query.includes("overview")) {
        reply = "Back to the Overview.";
        action = "navigate";
        target = "overview";
      }
    }
    // Intent: Create Event
    else if (query.includes("create") && (query.includes("event") || query.includes("breakfast") || query.includes("meetup"))) {
      const db = await readDb();
      const newEvent = {
        id: `evt_${Math.random().toString(36).substr(2, 9)}`,
        title: query.includes("breakfast") ? "Founder Breakfast" : "New AI Event",
        format: "In-person",
        date: new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0],
        city: "Lagos",
        status: "Draft",
        registrations: 0,
        capacity: 100,
        revenue: 0,
        price: 0,
        approval: "Manual review",
        waitlist: 0,
        sessions: 1,
        conversion: 0,
        source: "AI Assistant",
        createdBy: user.id,
        coverImageUrl: "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=800&q=80"
      };
      db.events.unshift(newEvent);
      await writeDb(db);

      reply = `I've created a new event draft: "${newEvent.title}". You can see it in your events list.`;
      action = "refresh-events";
    }
    // Intent: Draft/Send Email
    else if (query.includes("email") || query.includes("mail") || query.includes("notify")) {
      reply = "I've drafted an announcement email for your latest event. Would you like me to send it to all approved guests?";
      action = "draft-email";
      dataPayload = {
        subject: "Upcoming Event: Join us!",
        body: "Hello! We are excited to invite you to our next event. Check the dashboard for details."
      };
    }
    // Intent: Flier Generation
    else if (query.includes("flier") || query.includes("flyer") || query.includes("generate")) {
      reply = "I've generated a flier for your event based on your branding. How does this look?";
      image = "https://images.unsplash.com/photo-1540575861501-7cf05a4b125a?w=800&q=80";
    }
    // Intent: General Greeting
    else if (query.includes("hello") || query.includes("hi")) {
      reply = `Hi ${user.name.split(' ')[0]}! I'm your Amanchi AI assistant. I can help you manage your workspace, create events, draft emails, and design fliers.`;
    }

    return NextResponse.json({ reply, action, target, image, data: dataPayload });
  } catch (error) {
    return NextResponse.json({ error: "Failed to process message" }, { status: 500 });
  }
}
