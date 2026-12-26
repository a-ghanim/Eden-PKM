import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Page } from "@/components/Page";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

/**
 * What the bookmark runs, on somebody else's page. It has none of Orchard's styles there, so it carries its own
 * paper and ink. A page's title is written as text, never as HTML.
 */
function bookmarkCode(origin: string, token: string): string {
  const paper = getComputedStyle(document.documentElement);
  const [ground, ink] = [paper.getPropertyValue("--paper").trim(), paper.getPropertyValue("--ink1").trim()];
  const look = `position:fixed;top:20px;right:20px;z-index:2147483647;max-width:320px;padding:14px 18px;background:${ground};color:${ink};border:1px solid ${ink};font:500 16px/1.4 system-ui,sans-serif`;
  // A refusal that an account would lift stays until it is closed, with the way to make one inside it.
  // Many sites let no other site's code in. From those, Orchard opens with the link filled in, or offers to when the browser stops that too.
  return `javascript:(function(){var d=document,s=d.createElement('script'),c='_orchard_'+Date.now();function say(t,h,a){var o=d.createElement(h?'a':'div');o.setAttribute('role','status');o.style.cssText='${look}';o.textContent=t;if(h){o.href=h;o.target='_blank';o.rel='noopener';o.onclick=function(){setTimeout(function(){o.remove()},0)}}if(a){var p=d.createElement('div'),l=d.createElement('a'),x=d.createElement('button');l.textContent='Create an account';l.href=a;l.target='_blank';l.rel='noopener';x.type='button';x.textContent='Close';l.style.cssText=x.style.cssText='display:inline-block;margin:8px 20px 0 0;padding:6px 0;border:0;background:none;color:inherit;font:inherit;text-decoration:underline;cursor:pointer';l.onclick=x.onclick=function(){setTimeout(function(){o.remove()},0)};p.appendChild(l);p.appendChild(x);o.appendChild(p)}d.body.appendChild(o);if(!a)setTimeout(function(){o.remove()},h?12000:4000)}function end(){delete window[c];s.remove()}function open2(){end();var h='${origin}/?save='+encodeURIComponent(location.href);if(!window.open(h,'_blank'))say('Press here to save this page to Orchard.',h)}window[c]=function(r){end();say(r.success?'Saved: '+r.item.title.slice(0,80):r.error||'Orchard could not save this page.',0,r.action==='signup'&&'${origin}/sign-up')};s.onerror=open2;try{s.src='${origin}/api/bookmarklet/save?token=${token}&callback='+c+'&url='+encodeURIComponent(location.href)+'&title='+encodeURIComponent(d.title);d.body.appendChild(s)}catch(e){open2()}})();`;
}

export default function BookmarkletPage() {
  const { toast } = useToast();
  const { data, isError, refetch } = useQuery<{ token: string }>({ queryKey: ["/api/auth/token"] });
  const [code, setCode] = useState("");
  /** The browser refused to copy, so the code is laid out to be copied by hand. */
  const [byHand, setByHand] = useState(false);
  const bookmark = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    if (data?.token) setCode(bookmarkCode(window.location.origin, data.token));
  }, [data?.token]);
  // React refuses to write a javascript: address, and that is what a bookmark that does something is.
  useEffect(() => {
    bookmark.current?.setAttribute("href", code);
  }, [code]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      toast({ title: "Copied." });
    } catch {
      setByHand(true);
    }
  };

  return (
    <Page title="Save from any page" note="A button for your browser’s bookmarks bar. Press it on any page and that page is in your library.">
      {isError ? (
        <div role="alert">
          <p className="mb-4 text-[17px]">Your button didn’t load.</p>
          <Button variant="outline" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : (
        <div className="border-t border-rule-strong">
          <p className="hidden max-w-[34em] border-b border-rule py-8 text-[17px] [@media(pointer:coarse)]:block">
            This is set up on a computer. Here, copy the page’s link, come back, press Save and paste it.
          </p>
          <section className="grid items-start gap-x-12 gap-y-5 border-b border-rule py-8 [@media(pointer:coarse)]:hidden md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
            <div>
              <h2 className="subtitle">Drag it up there</h2>
              <p className="mt-1.5 max-w-[30em] text-[16px] text-quiet">
                If you don’t see the bookmarks bar, press <kbd className="font-sans font-medium text-foreground">⌘ Shift B</kbd>, or <kbd className="font-sans font-medium text-foreground">Ctrl Shift B</kbd> on Windows.
              </p>
            </div>
            <div>
              <a
                ref={bookmark}
                onClick={(e) => {
                  e.preventDefault();
                  toast({ title: "Drag it to your bookmarks bar. It works from there." });
                }}
                draggable
                aria-disabled={!code}
                className="inline-flex min-h-12 cursor-grab items-center border border-dashed border-foreground px-6 text-[17px] font-medium transition-colors hover:bg-foreground hover:text-background active:cursor-grabbing"
                data-testid="link-bookmarklet-drag"
              >
                Save to Orchard
              </a>
            </div>
          </section>
          <section className="grid items-start gap-x-12 gap-y-5 border-b border-rule py-8 [@media(pointer:coarse)]:hidden md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
            <div>
              <h2 className="subtitle">Or by hand</h2>
              <p className="mt-1.5 max-w-[30em] text-[16px] text-quiet">Copy the code, make a new bookmark, and paste it where the address goes.</p>
            </div>
            <div className="min-w-0">
              <Button variant="outline" onClick={copy} disabled={!code} data-testid="button-copy-bookmarklet">
                Copy the code
              </Button>
              {byHand && (
                <div role="alert" className="mt-5">
                  <p className="mb-2 text-[16px]">The browser didn’t let Orchard copy it. Copy it from here:</p>
                  <Textarea readOnly autoFocus rows={5} value={code} aria-label="The code" className="text-[14px]" onFocus={(e) => e.currentTarget.select()} />
                </div>
              )}
              <p className="mt-5 max-w-[34em] text-[16px] text-quiet">The button is yours alone: whoever has it can save to your library. Don’t share it.</p>
            </div>
          </section>
        </div>
      )}
    </Page>
  );
}
