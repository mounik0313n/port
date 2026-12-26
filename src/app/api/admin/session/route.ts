import { isAdmin, passwordTooWeak, usernameRequired } from "@/lib/auth";

export async function GET() {
  return Response.json({
    admin: await isAdmin(),
    configured: Boolean(process.env.ADMIN_PASSWORD),
    needsUser: usernameRequired(),
    weak: passwordTooWeak(),
    publishing: process.env.GITHUB_TOKEN ? "github" : "local",
  });
}
