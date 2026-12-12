import { useCallback, useEffect, useRef, useState } from "react";
import { Events, WML } from "@wailsio/runtime";
import { ArrowRightIcon, Clock3Icon, ExternalLinkIcon, UserRoundIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldContent, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Toaster, toast } from "@/components/ui/toast";
import { WindowTitleBar } from "@/components/window-title-bar";
import { GreetService } from "../bindings/changeme";

const wailsVersion = "v3.1.0";

function App() {
  const [name, setName] = useState<string>("");
  const [time, setTime] = useState<string>("Listening for Time event...");
  const titleNameRef = useRef<HTMLSpanElement | null>(null);

  const swapTitleName = useCallback((value: string) => {
    const titleNameElement = titleNameRef.current;
    if (!titleNameElement) {
      return;
    }
    const current = titleNameElement.querySelector(".title-name-text:not(.is-outgoing)");
    if (!current || current.textContent === value) {
      return;
    }
    const incoming = document.createElement("span");
    incoming.className = "title-name-text is-entering";
    incoming.textContent = value;
    current.classList.add("is-outgoing");
    titleNameElement.appendChild(incoming);
    void incoming.offsetWidth;
    incoming.classList.remove("is-entering");
    current.classList.add("is-leaving");
    current.addEventListener("transitionend", () => current.remove(), { once: true });
  }, []);

  const doGreet = useCallback(() => {
    const value = name || "anonymous";
    swapTitleName(value);
    GreetService.Greet(value)
      .then((message) =>
        toast.add({ title: "From Go", description: message, type: "success", timeout: 4000 }),
      )
      .catch((error) =>
        toast.add({
          title: "Greet failed",
          description: String(error),
          type: "error",
          timeout: 4000,
        }),
      );
  }, [name, swapTitleName]);

  useEffect(() => {
    const cancel = Events.On("time", (timeValue: any) => {
      const full = String(timeValue.data);
      const compact = (full.match(/\d{1,2}:\d{2}:\d{2}/) || [full])[0];
      setTime(window.matchMedia("(max-width: 640px)").matches ? compact : full);
    });
    WML.Reload();
    return cancel;
  }, []);

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <WindowTitleBar />
      <main className="wails-draggable flex w-full max-w-[720px] flex-1 flex-col justify-center px-[max(var(--s-4),env(safe-area-inset-right))] py-[max(var(--s-4),env(safe-area-inset-top))] pl-[max(var(--s-5),env(safe-area-inset-left))]">
        <Card className="wails-no-drag rounded-4xl border-border/70 bg-card/80 shadow-xl shadow-black/20 backdrop-blur-sm">
          <CardHeader className="gap-5 pb-6">
            <div className="flex items-center gap-(--s-2)">
              <a
                className="inline-flex items-center justify-center transition-transform duration-200 hover:-translate-y-0.5"
                data-wml-openURL="https://v3.wails.io"
                aria-label="Wails website"
              >
                <img
                  src="/wails.png"
                  className="h-(--s-5) w-auto object-contain"
                  alt="Wails logo"
                />
              </a>
              <a
                className="inline-flex items-center justify-center transition-transform duration-200 hover:-translate-y-0.5"
                data-wml-openURL="https://react.dev"
                aria-label="React"
              >
                <img
                  src="/react.svg"
                  className="h-[calc(var(--s-5)/1.272)] w-auto object-contain"
                  alt="React logo"
                />
              </a>
              <Badge variant="secondary" className="ml-auto rounded-full">
                shadcn/ui · Luma
              </Badge>
            </div>

            <div className="space-y-2">
              <Badge variant="outline" className="rounded-full">
                Wails {wailsVersion}
              </Badge>
              <h1>
                <CardTitle className="text-[clamp(2.25rem,7vw,3.5rem)] leading-[1.05] font-extrabold tracking-[-0.03em]">
                  Wails +{" "}
                  <span className="title-name" ref={titleNameRef}>
                    <span className="title-name-text">shadcn</span>
                  </span>
                </CardTitle>
              </h1>
              <CardDescription className="max-w-[34rem] text-[clamp(1rem,2.6vw,1.15rem)] leading-relaxed">
                Build beautiful cross-platform apps with Go, React 19, Base UI and shadcn/ui.
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent>
            <form
              className="flex flex-col gap-4 sm:flex-row sm:items-end"
              onSubmit={(event) => {
                event.preventDefault();
                doGreet();
              }}
            >
              <Field orientation="responsive" className="sm:flex-1">
                <FieldLabel htmlFor="name">Your name</FieldLabel>
                <FieldContent>
                  <div className="relative">
                    <UserRoundIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="name"
                      aria-label="input"
                      className="pl-9"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      type="text"
                      placeholder="Your name"
                      autoComplete="off"
                    />
                  </div>
                </FieldContent>
              </Field>
              <Button type="submit" size="lg" className="w-full rounded-full sm:w-auto">
                Greet
                <ArrowRightIcon />
              </Button>
            </form>
          </CardContent>

          <CardFooter className="pt-2 text-sm text-muted-foreground">
            The greeting response arrives from the Go backend as a toast.
          </CardFooter>
        </Card>
      </main>

      <Separator className="w-full" />
      <footer className="wails-draggable grid w-full grid-cols-[1fr_auto_1fr] items-center px-[max(var(--s-4),env(safe-area-inset-right))] pt-3 pr-[max(0.5rem,env(safe-area-inset-right))] pb-[max(11px,env(safe-area-inset-bottom))] text-xs text-muted-foreground">
        <span className="justify-self-start whitespace-nowrap">Wails {wailsVersion}</span>
        <span className="inline-flex items-center justify-self-center gap-2">
          <Clock3Icon className="size-4 opacity-80" />
          <span>{time}</span>
        </span>
        <a
          className="wails-no-drag inline-flex items-center justify-self-end gap-1 whitespace-nowrap no-underline transition-colors hover:text-foreground"
          data-wml-openURL="https://v3.wails.io"
          aria-label="Wails documentation"
        >
          Docs
          <ExternalLinkIcon className="size-3.5" />
        </a>
      </footer>

      <Toaster />
    </div>
  );
}

export default App;
