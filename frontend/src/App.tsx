import { useCallback, useEffect, useRef, useState } from "react";
import { Events } from "@wailsio/runtime";
import { Button, Toast, toast } from "@heroui/react";
import { GreetService } from "../bindings/changeme";

// Show the actual Wails version this project was generated against.
const wailsVersion = "v3.1.0";

function App() {
  const [name, setName] = useState<string>("");
  const [time, setTime] = useState<string>("Listening for Time event...");

  const titleNameRef = useRef<HTMLSpanElement | null>(null);

  // Crossfade the framework word in the heading ("Wails + React") to the name
  // the user entered ("Wails + <name>"): the old word fades out while the new
  // one fades in over the same spot.
  const swapTitleName = (value: string) => {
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
    // Force a reflow so the transitions run from the starting state.
    void incoming.offsetWidth;
    incoming.classList.remove("is-entering");
    current.classList.add("is-leaving");
    current.addEventListener("transitionend", () => current.remove(), { once: true });
  };

  const doGreet = useCallback(() => {
    const value = name || "anonymous";
    swapTitleName(value);
    GreetService.Greet(value)
      .then((message) => toast.success("From Go", { description: message, timeout: 4000 }))
      .catch((error) => toast.danger("Greet failed", { description: String(error) }));
  }, [name]);

  useEffect(() => {
    const cancel = Events.On("time", (timeValue: any) => {
      // On a narrow screen the full RFC1123 stamp is too wide for the footer, so
      // show just the clock time there.
      const full = timeValue.data;
      const compact = (full.match(/\d{1,2}:\d{2}:\d{2}/) || [full])[0];
      setTime(window.matchMedia("(max-width: 640px)").matches ? compact : full);
    });
    return cancel;
  }, []);

  return (
    <div className="wails-draggable min-h-dvh flex flex-col">
      <main className="flex-1 flex flex-col justify-center items-start text-left w-full max-w-[540px] px-[max(var(--s-4),env(safe-area-inset-right))] py-[max(var(--s-4),env(safe-area-inset-top))] pl-[max(var(--s-5),env(safe-area-inset-left))]">
        <header className="flex items-center gap-(--s-2) mb-(--s-4)">
          <a
            className="wails-no-drag inline-flex items-center justify-center cursor-pointer transition-[transform,filter] duration-200 hover:-translate-y-0.5 hover:golden-glow"
            data-wml-openURL="https://v3.wails.io"
            aria-label="Wails website"
          >
            <img src="/wails.png" className="h-(--s-5) w-auto object-contain" alt="Wails logo" />
          </a>
          <a
            className="wails-no-drag inline-flex items-center justify-center cursor-pointer transition-[transform,filter] duration-200 hover:-translate-y-0.5 hover:golden-glow"
            data-wml-openURL="https://react.dev"
            aria-label="React"
          >
            <img
              src="/react.svg"
              className="h-[calc(var(--s-5)/1.272)] w-auto object-contain"
              alt="React logo"
            />
          </a>
        </header>

        <h1 className="text-[clamp(2.5rem,7.5vw,3.7rem)] leading-[1.05] font-extrabold tracking-[-0.02em] mb-(--s-2) overflow-wrap-anywhere">
          <span className="bg-clip-text text-transparent bg-[linear-gradient(135deg,#ff5a4d_0%,#ff2d72_100%)]">
            Wails +
          </span>{" "}
          <span className="title-name" ref={titleNameRef}>
            <span className="title-name-text">React 19</span>
          </span>
        </h1>
        <p className="text-(--muted) text-[clamp(1.05rem,2.9vw,1.2rem)] leading-[1.55] max-w-[32rem] mb-(--s-5)">
          Build beautiful cross-platform apps with Go, React 19 and HeroUI.
        </p>

        <div className="w-[62%] max-sm:w-[86%] w-full sm:w-[62%]">
          <form
            className="wails-no-drag flex items-center gap-[7px] w-full p-[4px_5px_4px_11px] rounded-(--radius) border border-(--glass-border) bg-(--glass) backdrop-blur-xl transition-colors duration-200 focus-within:border-[rgba(255,77,77,0.55)]"
            onSubmit={(e) => {
              e.preventDefault();
              doGreet();
            }}
          >
            <svg
              className="w-[23px] h-[23px] shrink-0 text-(--muted)"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            <input
              aria-label="input"
              className="flex-1 min-w-0 bg-transparent border-none outline-none text-white text-base py-[5px] px-[2px] placeholder:text-[rgba(154,166,192,0.7)] [-webkit-user-select:text] [user-select:text]"
              value={name}
              onChange={(e) => setName(e.target.value)}
              type="text"
              placeholder="Your name"
              autoComplete="off"
            />
            <Button
              className="shrink-0 gap-[5px] px-[15px] py-[6px] text-white text-sm font-semibold bg-[linear-gradient(135deg,#ff5a4d_0%,#ff2d72_100%)] shadow-[0_6px_18px_rgba(255,45,114,0.35)] hover:shadow-[0_8px_24px_rgba(255,45,114,0.5)] active:scale-[0.97]"
              onPress={doGreet}
              type="submit"
            >
              Greet
              <svg
                className="w-[17px] h-[17px]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </Button>
          </form>
        </div>
      </main>

      <hr className="w-full border-t border-white/10 m-0" />
      <footer className="grid grid-cols-[1fr_auto_1fr] items-center w-full pb-[max(11px,env(safe-area-inset-bottom))] pr-[max(0.5rem,env(safe-area-inset-right))] text-[12.5px] text-(--muted)">
        <span className="justify-self-start inline-flex items-center gap-[7px] whitespace-nowrap">
          <span>{wailsVersion}</span>
        </span>
        <span className="justify-self-center inline-flex items-center gap-[7px]">
          <svg
            className="w-[19px] h-[19px] opacity-85"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          <span>{time}</span>
        </span>
        <a
          className="wails-no-drag justify-self-end inline-flex items-center gap-[5px] no-underline cursor-pointer whitespace-nowrap transition-colors duration-200 hover:text-white"
          data-wml-openURL="https://v3.wails.io"
          aria-label="Wails documentation"
        >
          Docs
          <svg
            className="w-[17px] h-[17px]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="7" y1="17" x2="17" y2="7" />
            <polyline points="7 7 17 7 17 17" />
          </svg>
        </a>
      </footer>

      {/* HeroUI v3 toast stack: render the provider once at the root; toast() is
          called imperatively from anywhere. */}
      <Toast.Provider placement="top end" />
    </div>
  );
}

export default App;
