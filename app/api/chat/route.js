import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { message } = await req.json();
    const query = message.toLowerCase();

    let reply = "I'm here to help you manage your Amanchi events. You can ask me to navigate the interface or generate a flier!";
    let action = null;
    let target = null;
    let image = null;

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
    } else if (query.includes("flier") || query.includes("flyer") || query.includes("generate")) {
      reply = "I've generated a flier for your event based on your branding. How does this look?";
      image = "https://images.unsplash.com/photo-1540575861501-7cf05a4b125a?w=800&q=80";
    } else if (query.includes("hello") || query.includes("hi")) {
      reply = "Hi there! I'm your Amanchi AI assistant. I can help you manage registrations, design fliers, and navigate this dashboard.";
    }

    return NextResponse.json({ reply, action, target, image });
  } catch (error) {
    return NextResponse.json({ error: "Failed to process message" }, { status: 500 });
  }
}
