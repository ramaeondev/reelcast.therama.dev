import {
  deleteCookie,
  getCookie,
  getRequestProtocol,
  setCookie,
} from "@tanstack/react-start/server";

const COOKIE_NAME = "reelcast_admin_session";
const SESSION_SECONDS = 8 * 60 * 60;
const encoder = new TextEncoder();
const secureCookie = () =>
  process.env.NODE_ENV === "production" || getRequestProtocol() === "https";

function credentials() {
  const username = process.env.ADMIN_USERNAME ?? "";
  const password = process.env.ADMIN_PASSWORD ?? "";
  const sessionSecret = process.env.ADMIN_SESSION_SECRET ?? "";
  return {
    username,
    password,
    sessionSecret,
    configured: Boolean(username && password && sessionSecret.length >= 32),
  };
}

function constantTimeEqual(left: string, right: string) {
  const a = encoder.encode(left);
  const b = encoder.encode(right);
  let difference = a.length ^ b.length;
  const length = Math.max(a.length, b.length);
  for (let i = 0; i < length; i++) difference |= (a[i] ?? 0) ^ (b[i] ?? 0);
  return difference === 0;
}

function base64Url(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function fromBase64Url(value: string) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(base64 + "=".repeat((4 - (base64.length % 4)) % 4));
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function signingKey(secret: string) {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

export function isAdminLoginConfigured() {
  return credentials().configured;
}

export function verifyAdminCredentials(username: string, password: string) {
  const config = credentials();
  return (
    config.configured &&
    constantTimeEqual(username, config.username) &&
    constantTimeEqual(password, config.password)
  );
}

export async function createAdminSession() {
  const config = credentials();
  const payload = base64Url(
    encoder.encode(
      JSON.stringify({
        username: config.username,
        expiresAt: Date.now() + SESSION_SECONDS * 1000,
      }),
    ),
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    await signingKey(config.sessionSecret),
    encoder.encode(payload),
  );
  setCookie(COOKIE_NAME, `${payload}.${base64Url(new Uint8Array(signature))}`, {
    httpOnly: true,
    secure: secureCookie(),
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

export async function isAdminSessionValid() {
  const config = credentials();
  const token = getCookie(COOKIE_NAME);
  if (!config.configured || !token) return false;
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra !== undefined) return false;
  try {
    const valid = await crypto.subtle.verify(
      "HMAC",
      await signingKey(config.sessionSecret),
      fromBase64Url(signature),
      encoder.encode(payload),
    );
    if (!valid) return false;
    const value = JSON.parse(new TextDecoder().decode(fromBase64Url(payload))) as {
      username?: unknown;
      expiresAt?: unknown;
    };
    return (
      value.username === config.username &&
      typeof value.expiresAt === "number" &&
      value.expiresAt > Date.now()
    );
  } catch {
    return false;
  }
}

export function clearAdminSession() {
  deleteCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: secureCookie(),
    sameSite: "strict",
    path: "/",
  });
}
