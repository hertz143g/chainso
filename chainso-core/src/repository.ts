import { cleanUrl, pruneMedia, type Demo } from "./model.ts";
import { refreshDemoCopy } from "./demo-copy.ts";
import { createDemo } from "./seed.ts";

const key = "chainso-core-demo:v1";
const defaultUrl = (() => {
  try { return cleanUrl(import.meta.env.VITE_LOVE_URL || "http://localhost:3000/"); }
  catch { return "http://localhost:3000/"; }
})();

export const freshDemo = () => refreshDemoCopy(createDemo(defaultUrl));
export function loadDemo(): Demo {
  try {
    const serialized = localStorage.getItem(key);
    const data = serialized && JSON.parse(serialized);
    return data?.version === 1 && data.account && Array.isArray(data.memories) ? refreshDemoCopy(data) : freshDemo();
  } catch { return freshDemo(); }
}
export function saveDemo(data: Demo): Demo {
  const cleaned = pruneMedia(data);
  localStorage.setItem(key, JSON.stringify(cleaned));
  return cleaned;
}
