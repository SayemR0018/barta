import { fetchPublicPage, PASTE_INSTEAD } from "@/lib/fetchPublicPage";
import { ApiError } from "@/lib/http";

type Receiver = {
  name: string;
  role: string;
  company: string;
  profileText: string;
  url: string;
  recentPost: string;
  shared: string;
};

export async function receiverProfileForModel(receiver: Receiver | undefined): Promise<{
  profile?: {
    name: string;
    role: string;
    company: string;
    profileText: string;
    recentPost: string;
    shared: string;
    pageText: string;
  };
  warning?: string;
}> {
  if (!receiver) return {};
  let pageText = "";
  let warning: string | undefined;
  if (receiver.url) {
    const page = await fetchPublicPage(receiver.url);
    if (!page.ok) {
      if (page.error === PASTE_INSTEAD) throw new ApiError(400, PASTE_INSTEAD);
      warning = page.error;
    } else {
      pageText = page.text;
    }
  }
  return {
    profile: {
      name: receiver.name,
      role: receiver.role,
      company: receiver.company,
      profileText: receiver.profileText,
      recentPost: receiver.recentPost,
      shared: receiver.shared,
      pageText,
    },
    warning,
  };
}
