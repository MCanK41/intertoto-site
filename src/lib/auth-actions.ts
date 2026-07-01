"use server";

import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/session";

export interface LoginState {
  error?: string;
}

export async function loginAction(_prevState: LoginState, formData: FormData): Promise<LoginState> {
  const password = formData.get("password");

  if (typeof password !== "string" || password.length === 0) {
    return { error: "Şifre gerekli." };
  }

  if (password !== process.env.ADMIN_PASSWORD) {
    return { error: "Şifre yanlış." };
  }

  const session = await getAdminSession();
  session.isAdmin = true;
  await session.save();
  redirect("/admin");
}

export async function logoutAction() {
  const session = await getAdminSession();
  session.destroy();
  redirect("/admin/login");
}
