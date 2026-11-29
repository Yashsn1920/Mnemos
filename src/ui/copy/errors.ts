export const errorCopy: Record<
  string,
  { title: string; body: string; action: string }
> = {
  "handler-error": {
    title: "Search didn't finish",
    body: "Something failed inside the extension. Try again.",
    action: "Try again",
  },
  "invalid-message": {
    title: "Search didn't finish",
    body: "The extension could not read this request.",
    action: "Try again",
  },
  forbidden: {
    title: "Search didn't finish",
    body: "This extension page could not access the search service.",
    action: "Try again",
  },
  unknown: {
    title: "Search didn't finish",
    body: "Something failed inside the extension. Try again.",
    action: "Try again",
  },
};
