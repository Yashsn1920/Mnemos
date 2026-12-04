export type FaqItem = { question: string; answer: string }

export function createFaqItems(browserSupport: string): FaqItem[] {
  return [
    { question: "Is it really free?", answer: "Yes. No paid tier, no account, no trial." },
    {
      question: "Where is my data stored?",
      answer: "On your device, inside your browser's extension storage. There's no Mnemos server.",
    },
    {
      question: "Does it use AI or send my pages anywhere?",
      answer: "No. Search runs on your device and no page text is sent to any AI service or server.",
    },
    {
      question: "What gets captured?",
      answer: "Pages you spend real time on, online PDFs, and YouTube video titles, descriptions and chapters.",
    },
    { question: "Can I exclude sites or pause capturing?", answer: "Yes." },
    {
      question: "How do I delete what Mnemos has stored?",
      answer: "You can clear everything from the extension.",
    },
    {
      question: "Will it slow my browser down?",
      answer: "It works in the background and only indexes pages you actually read.",
    },
    { question: "Which browsers work?", answer: browserSupport },
    {
      question: "Why \"Mnemos\"?",
      answer: "Mnemosyne is the Greek goddess of memory. Mnemos is the short version.",
    },
  ]
}
