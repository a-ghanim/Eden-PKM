import { extractText, getDocumentProxy } from "unpdf";
import { stripUnstorable } from "./clean";

function isBookmarksFile(htmlContent: string): boolean {
  const lowerContent = htmlContent.toLowerCase();
  return lowerContent.includes("netscape-bookmark-file") || 
         (lowerContent.includes("<dt><a href=") && lowerContent.includes("<dl>")) ||
         (lowerContent.includes("<a href=") && lowerContent.includes("add_date="));
}

function extractBookmarkUrls(htmlContent: string): { url: string; title: string }[] {
  const bookmarks: { url: string; title: string }[] = [];
  const linkRegex = /<a\s+href=["']([^"']+)["'][^>]*>([^<]*)<\/a>/gi;
  let match;
  
  while ((match = linkRegex.exec(htmlContent)) !== null) {
    const url = match[1];
    const title = match[2].trim() || url;
    if (url.startsWith("http://") || url.startsWith("https://")) {
      bookmarks.push({ url, title });
    }
  }
  
  return bookmarks;
}

/** Something Orchard can't read, with the reason in words for the reader. */
export class Unreadable extends Error {}

export type ExtractedFile = { title: string; content: string; bookmarks?: { url: string; title: string }[] };

/** Whatever the file holds, the text that comes out is safe to store (no NUL characters). */
export async function extractContentFromFile(buffer: Buffer, filename: string, mimetype: string): Promise<ExtractedFile> {
  return stripUnstorable(await readFileContent(buffer, filename, mimetype));
}

async function readFileContent(buffer: Buffer, filename: string, mimetype: string): Promise<ExtractedFile> {
  const ext = filename.toLowerCase().split(".").pop() || "";
  
  if (mimetype === "application/pdf" || ext === "pdf") {
    const title = filename.replace(/\.pdf$/i, "");
    let textContent: string;
    try {
      const pdf = await getDocumentProxy(new Uint8Array(buffer));
      const { text } = await extractText(pdf, { mergePages: true });
      textContent = text.trim();
    } catch (error) {
      console.error(`[PDF] Error parsing ${filename}:`, error);
      throw new Unreadable("Orchard couldn’t open this PDF. It may be damaged or locked.");
    }
    if (textContent.length === 0) throw new Unreadable("There is no text in this PDF. It may be a scan.");
    return { title, content: textContent.slice(0, 50000) };
  }
  
  if (mimetype === "text/html" || ext === "html" || ext === "htm") {
    const htmlContent = buffer.toString("utf-8");
    
    if (isBookmarksFile(htmlContent)) {
      const bookmarkUrls = extractBookmarkUrls(htmlContent);
      if (bookmarkUrls.length > 0) {
        return {
          title: "Bookmarks Import",
          content: "",
          bookmarks: bookmarkUrls,
        };
      }
    }
    
    const titleMatch = htmlContent.match(/<title[^>]*>([^<]+)<\/title>/i);
    const title = titleMatch ? titleMatch[1].trim() : filename.replace(/\.(html|htm)$/i, "");
    const textContent = htmlContent
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
      .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    return {
      title,
      content: textContent.slice(0, 50000),
    };
  }
  
  if (mimetype === "text/plain" || mimetype === "text/markdown" || ext === "txt" || ext === "md") {
    const textContent = buffer.toString("utf-8");
    const name = filename.replace(/\.(txt|md)$/i, "");
    if (mimetype !== "text/markdown" && ext !== "md") return { title: name, content: textContent.slice(0, 50000) };
    // Markdown: the first heading is the title, and the marks come off so the reader shows only words.
    const heading = textContent.match(/^\s*#[ \t]+(.+?)[ \t#]*(?:\r?\n|$)/);
    const plain = (heading ? textContent.slice(heading[0].length) : textContent)
      .replace(/^#{1,6}[ \t]+/gm, "")
      .replace(/!?\[([^\]\n]*)\]\([^)\n]*\)/g, "$1")
      .replace(/(\*\*|__)(?=\S)(.+?)(?<=\S)\1/g, "$2")
      .trim();
    return { title: heading ? heading[1] : name, content: plain.slice(0, 50000) };
  }
  
  if (mimetype.includes("msword") || mimetype.includes("wordprocessingml") || ext === "doc" || ext === "docx") {
    // Saving a placeholder in place of the text would look like a save that worked.
    throw new Unreadable("Orchard can’t read Word files yet. Save it as a PDF and upload that.");
  }
  
  if (mimetype.startsWith("image/")) throw new Unreadable("Orchard can’t open this picture. Try PNG, JPEG, GIF or WebP.");
  throw new Unreadable("Orchard can’t read this kind of file.");
}
