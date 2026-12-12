import { MinusIcon, SquareIcon, XIcon } from "lucide-react";
import { Window } from "@wailsio/runtime";

import { Button } from "@/components/ui/button";

function closeButton() {
  return Window.Close();
}

function minimiseButton() {
  return Window.Minimise();
}

function maximiseButton() {
  return Window.ToggleMaximise();
}

export function WindowTitleBar() {
  return (
    <header
      className="wails-draggable flex h-10 shrink-0 items-center justify-between border-b border-border/60 bg-background/90 px-4 backdrop-blur"
      onDoubleClick={maximiseButton}
    >
      <div className="pointer-events-none select-none text-xs font-medium tracking-wide text-muted-foreground">
        Wails · shadcn/ui · Base UI
      </div>

      <div className="wails-no-drag flex items-center gap-1">
        <Button
          aria-label="Minimise window"
          variant="ghost"
          size="icon-xs"
          className="rounded-full"
          onClick={minimiseButton}
        >
          <MinusIcon />
        </Button>
        <Button
          aria-label="Maximise window"
          variant="ghost"
          size="icon-xs"
          className="rounded-full"
          onClick={maximiseButton}
        >
          <SquareIcon />
        </Button>
        <Button
          aria-label="Close window"
          variant="ghost"
          size="icon-xs"
          className="rounded-full hover:bg-destructive/15 hover:text-destructive"
          onClick={closeButton}
        >
          <XIcon />
        </Button>
      </div>
    </header>
  );
}
