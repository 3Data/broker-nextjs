"use server";

import { sendTip } from "@/shared/api";

// The page's partner token: asking for a new one here (fetch isn't cached in server actions)
// would revoke the one the page and the iframe use
export async function tip({ roomId, type, amount, partnerToken }) {
  const { status, error } = await sendTip({
    roomId,
    type,
    amount,
    partnerToken,
  });
  return { status, error };
}
