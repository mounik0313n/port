import { isAdmin } from "@/lib/auth";

export async function GET() {
  return Response.json({
    admin: await isAdmin(),
    configured: Boolean(process.env.ADMIN_PASSWORD),
    publishing: process.env.GITHUB_TOKEN ? "github" : "local",
  });
}
