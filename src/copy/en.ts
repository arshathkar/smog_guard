// @req R-011, R-047
// English copy deck — composed from screen modules

import { commonCopy } from "@/copy/common";
import { setupCopy } from "@/copy/setup";
import { todayCopy } from "@/copy/today";
import { homeCopy } from "@/copy/home";
import { switchCopy } from "@/copy/switch";
import { impactCopy } from "@/copy/impact";
import { communityCopy } from "@/copy/community";
import { settingsCopy } from "@/copy/settings";
import { aboutCopy } from "@/copy/about";
import { askCopy } from "@/copy/ask";

export const en: Record<string, string> = {
  ...commonCopy,
  ...setupCopy,
  ...todayCopy,
  ...homeCopy,
  ...switchCopy,
  ...impactCopy,
  ...communityCopy,
  ...settingsCopy,
  ...aboutCopy,
  ...askCopy,
};

/**
 * Look up a copy key and replace {{var}} placeholders with values.
 * Returns the key itself if not found, so missing keys are visible.
 */
export function t(key: string, vars?: Record<string, string | number>): string {
  let text = en[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      text = text.replaceAll(`{{${k}}}`, String(v));
    }
  }
  return text;
}
