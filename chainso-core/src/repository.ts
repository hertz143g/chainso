import { DEFAULT_LOVE_URL, cleanUrl, pruneMedia, resolveLoveUrl, type Demo } from "./model.ts";
import { refreshFamilyDemo } from "./family-demo.ts";
import { refreshDemoCopy } from "./demo-copy.ts";
import { createDemo } from "./seed.ts";

const key = "chainso-core-demo:v1";
const defaultUrl = (() => {
  try { return cleanUrl(import.meta.env.VITE_LOVE_URL || DEFAULT_LOVE_URL); }
  catch { return DEFAULT_LOVE_URL; }
})();

export const freshDemo = () => refreshFamilyDemo(refreshDemoCopy(createDemo(defaultUrl)));
export function loadDemo(): Demo {
  try {
    const serialized = localStorage.getItem(key);
    const data = serialized && JSON.parse(serialized);
    if (data?.version !== 1 || !data.account || !Array.isArray(data.memories)) return freshDemo();
    return { ...refreshFamilyDemo(refreshDemoCopy(data)), loveUrl: resolveLoveUrl(data, defaultUrl) };
  } catch { return freshDemo(); }
}
export function saveDemo(data: Demo): Demo {
  const cleaned = pruneMedia(data);
  localStorage.setItem(key, JSON.stringify(cleaned));
  return cleaned;
}
