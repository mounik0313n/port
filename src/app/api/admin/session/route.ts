import { canChangePassword, canRecover, githubReady, isAdmin, isConfigured, passwordTooWeak, usernameRequired } from "@/lib/auth";

export async function GET() {
  return Response.json({
    admin: await isAdmin(),
    configured: await isConfigured().catch(() => true),
    needsUser: usernameRequired(),
    weak: await passwordTooWeak().catch(() => false),
    canChangePassword: canChangePassword(),
    canRecover: canRecover(),
    github: githubReady(),
    publishing: process.env.GITHUB_TOKEN ? "github" : "local",
  });
}
