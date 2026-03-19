// "use server";

// import { currentUser } from "@clerk/nextjs/server";
// import { StreamClient } from "@stream-io/node-sdk";

// export const streamTokenProvider = async () => {
//   const user = await currentUser();

//   if (!user) throw new Error("User not authenticated");

//   const streamClient = new StreamClient(
//     process.env.NEXT_PUBLIC_STREAM_API_KEY!,
//     process.env.STREAM_SECRET_KEY!
//   );

//   const token = streamClient.generateUserToken({ user_id: user.id });

//   return token;
// };

// "use server";

// import { currentUser } from "@clerk/nextjs/server";
// import jwt from "jsonwebtoken";

// export const streamTokenProvider = async () => {
//   const user = await currentUser();

//   if (!user) throw new Error("User not authenticated");

//   const token = jwt.sign(
//     { user_id: user.id },
//     process.env.STREAM_SECRET_KEY!,
//     {
//       algorithm: "HS256",
//       expiresIn: "1h",
//       issuer: process.env.NEXT_PUBLIC_STREAM_API_KEY!,
//       subject: user.id,
//     }
//   );

//   return token;
// };

"use server";

import { currentUser } from "@clerk/nextjs/server";
import { createHmac } from "crypto";

function base64url(data: string | Buffer): string {
  const buf = typeof data === "string" ? Buffer.from(data) : data;
  return buf.toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

export const streamTokenProvider = async () => {
  const user = await currentUser();
  if (!user) throw new Error("User not authenticated");

  const header = base64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));

  const payload = base64url(JSON.stringify({
    user_id: user.id,
    sub: user.id,
    iss: process.env.NEXT_PUBLIC_STREAM_API_KEY!,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 3600,
  }));

  const signature = base64url(
    createHmac("sha256", process.env.STREAM_SECRET_KEY!)
      .update(`${header}.${payload}`)
      .digest()
  );

  return `${header}.${payload}.${signature}`;
};