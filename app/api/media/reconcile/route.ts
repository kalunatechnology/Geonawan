import { NextRequest, NextResponse } from "next/server";
import { AuthError, requirePermission } from "@/lib/auth/session";
import { runMediaReconciliation } from "@/lib/media/reconciler";

export async function POST(req: NextRequest) {
  try {
    await requirePermission("MANAGE_MAINTENANCE");
    const body = await req.json().catch(() => ({}));
    const purgeExpired = Boolean((body as { purgeExpired?: boolean }).purgeExpired);

    const report = await runMediaReconciliation({ purgeExpired });
    return NextResponse.json({ report });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("[POST /api/media/reconcile]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
