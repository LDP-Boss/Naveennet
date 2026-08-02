import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySessionToken } from "./session";

export function isAdminAuthed() {
  const token = cookies().get(SESSION_COOKIE)?.value;
  return verifySessionToken(token);
}
