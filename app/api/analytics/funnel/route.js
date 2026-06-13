import { authErrorResponse, assertPermission, requireUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await requireUser();
    assertPermission(user, "analytics:read");

    // Mock funnel data based on the requirements in instruction.md
    const funnel = [
      { label: "Page views", value: 31240, percentage: 100 },
      { label: "Registration starts", value: 8410, percentage: 64 },
      { label: "Questions completed", value: 7530, percentage: 57 },
      { label: "Checkout completed", value: 3560, percentage: 42 }
    ];

    return Response.json({ funnel });
  } catch (error) {
    return authErrorResponse(error);
  }
}
