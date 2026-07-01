import { isAdminLoggedIn } from "@/lib/session";

export async function requireAdmin() {
  const ok = await isAdminLoggedIn();
  if (!ok) {
    throw new Error("Yetkisiz erişim.");
  }
}
