import { runMediaReconciliation } from "../lib/media/reconciler";
import { prisma } from "../lib/prisma";

async function main() {
  const purgeExpired = process.argv.includes("--purge");
  console.log(`[reconcile-worker] Starting reconciliation (purgeExpired=${purgeExpired})...`);
  const report = await runMediaReconciliation({ purgeExpired });
  console.log(JSON.stringify(report, null, 2));
  await prisma.$disconnect();
}

main().catch(async (err) => {
  console.error("[reconcile-worker] Failed:", err);
  await prisma.$disconnect();
  process.exit(1);
});
