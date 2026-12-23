import { Component, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

/** When a screen breaks, it says so and offers a way back, in place of an empty page. */
export class Broken extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false };

  static getDerivedStateFromError() {
    return { broken: true };
  }

  render() {
    if (!this.state.broken) return this.props.children;
    return (
      <main role="alert" className="grid min-h-dvh content-center justify-items-start gap-5 px-5 sm:px-[60px]">
        <h1 className="title">Something broke on this page.</h1>
        <p className="text-[17px] text-quiet">What you saved is safe.</p>
        <Button onClick={() => window.location.reload()}>Load it again</Button>
      </main>
    );
  }
}
