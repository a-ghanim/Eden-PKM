import { useLayoutEffect } from "react";
import { useLocation } from "wouter";
import "@/components/reader/reader.css";
import "@/components/front/front.css";
import { FrontBar } from "@/components/front/FrontBar";

const MAIL = "orchard-reader-support@googlegroups.com";

const PARTS: { title: string; says: string[] }[] = [
  {
    title: "What Orchard keeps",
    says: [
      "Your email address, and your password in scrambled form. If you continue with Google, Orchard keeps your name, your email address and your Google account number, and nothing else from Google.",
      "If you open the demo, Orchard makes you a library with no name or email on it. The library and all you add to it are deleted within two days, or when you leave the demo.",
      "What you save: the text of each article, post or file, the pictures you add, the links, your highlights and questions, Claude’s answers, and where you stopped.",
    ],
  },
  {
    title: "Who else handles it",
    says: [
      "Claude, made by Anthropic, gets the text and the pictures you save, to summarise them and help you read them, and the questions you ask about it.",
      "Cloudflare runs Orchard and stores its data. Its technical logs can include the address of a page you save.",
      "The typefaces come from Google Fonts, so your browser asks Google for them. Reading aloud uses your browser’s own voice, and some browsers send the text to their maker to speak it.",
      "A saved video plays from its own site, such as YouTube, which then sees that you’re watching. Orchard asks sites like YouTube and X what a link is when you save one.",
      "Most pictures on the front page come from Wikimedia Commons, so your browser asks Wikimedia for them.",
      "Orchard doesn’t sell your data, show ads or use trackers.",
    ],
  },
  {
    title: "In your browser",
    says: [
      "One cookie keeps you signed in for seven days, and a few settings, like light or dark, stay in your browser. Links waiting in Save stay in that tab until they are saved or cleared, or you close it.",
      "To stop abuse, the network address behind a sign-up, a demo or a failed sign-in is kept for about two days. Cloudflare keeps request logs with network addresses for about a week. The person who runs Orchard can see how many requests came from each network address, with its city, internet provider and the kind of browser and device used, and keeps those counts for 90 days.",
    ],
  },
  {
    title: "Taking it out, or deleting it",
    says: ["You can delete any save, and what Claude wrote about it goes too. In Settings you can download everything you saved, apart from pictures, or delete it all. To delete your whole account, write to the address below. Cloudflare keeps a history of the database, so what is deleted can still be recovered there for up to 30 days."],
  },
];

export default function PrivacyPage() {
  const [, go] = useLocation();
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    document.title = "Privacy · Orchard";
    return () => {
      document.title = "Orchard: read what you save";
    };
  }, []);
  return (
    <div className="reader-page front">
      <FrontBar onHome={() => go("/")} />
      <main className="privacy">
        <h1>Privacy</h1>
        <div>
          {PARTS.map((part) => (
            <section key={part.title}>
              <h2>{part.title}</h2>
              <div>
                {part.says.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            </section>
          ))}
          <section>
            <h2>Questions</h2>
            <div>
              <p>
                Orchard is made by Abdou Ghanim. Write to <a href={`mailto:${MAIL}`}>{MAIL}</a>.
              </p>
              <p className="privacy-date">Last changed 26 December 2026.</p>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
