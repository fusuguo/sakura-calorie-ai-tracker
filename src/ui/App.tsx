/** The shell: header, navigation (a bottom bar on phones), and the current view. */
import { useEffect, useState } from "react";
import { modelLabel } from "../ai/settings";
import { useI18n } from "../data/i18n";
import { Coach } from "./Coach";
import { Day } from "./Day";
import { Edit } from "./Edit";
import { Goals } from "./Goals";
import { Icon, type IconName, Spinner } from "./kit";
import { Log } from "./Log";
import { href, type Route, useRoute } from "./router";
import { Settings } from "./Settings";
import { useApp } from "./state";
import { Week } from "./Week";

const NAV: {
  route: Route;
  label: { zh: string; en: string };
  icon: IconName;
  match: Route["name"][];
}[] = [
  { route: { name: "day" }, label: { zh: "今天", en: "Today" }, icon: "today", match: ["day", "edit"] },
  { route: { name: "week" }, label: { zh: "本周", en: "Week" }, icon: "week", match: ["week"] },
  { route: { name: "log" }, label: { zh: "记录", en: "Log" }, icon: "plus", match: ["log"] },
  { route: { name: "goals" }, label: { zh: "目标", en: "Goals" }, icon: "target", match: ["goals"] },
  { route: { name: "coach" }, label: { zh: "教练", en: "Coach" }, icon: "chat", match: ["coach"] },
];

/**
 * The header pig is still most of the time and wiggles for a moment now and
 * then: 7s of the first-frame PNG, 3s of the GIF (30%). Each play remounts the
 * image so the GIF starts from its first frame, and it is warmed in the cache
 * so the swap does not blink. Reduced-motion keeps it permanently still.
 */
function HeaderPig() {
  const [playing, setPlaying] = useState(false);
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const warm = new Image();
    warm.src = "./pig.gif";
    let timer: ReturnType<typeof setTimeout>;
    const play = () => {
      setRun((n) => n + 1);
      setPlaying(true);
      timer = setTimeout(() => {
        setPlaying(false);
        timer = setTimeout(play, 7000);
      }, 3000);
    };
    // Starts still (the initial state), so the first wiggle waits 7s, not 14s.
    timer = setTimeout(play, 7000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <img
      key={`${playing ? "gif" : "still"}-${run}`}
      src={playing ? "./pig.gif" : "./pig-still.png"}
      alt=""
      className="h-8 w-auto"
    />
  );
}

function View({ route }: { route: Route }) {
  switch (route.name) {
    case "log":
      return <Log key={route.date ?? "today"} date={route.date} />;
    case "edit":
      return <Edit key={route.id} id={route.id} />;
    case "week":
      return <Week date={route.date} />;
    case "goals":
      return <Goals />;
    case "coach":
      return <Coach ask={route.ask} />;
    case "settings":
      return <Settings />;
    default:
      // Not keyed by date: flipping days keeps the calendar's open state,
      // so nothing jumps or snaps back.
      return <Day date={route.date} />;
  }
}

export function App() {
  const route = useRoute();
  const { ready, settings } = useApp();
  const { lang, t } = useI18n();

  return (
    <div className="min-h-dvh pb-24 sm:pb-8">
      {/* Petals drifting behind everything (sakura techo). */}
      <div className="petal-field" aria-hidden="true" />
      {/* A floating nav pill (Mastercard), docked below the top of the paper. */}
      <header className="sticky top-0 z-20 px-3 pt-3">
        <div className="mx-auto flex h-13 max-w-3xl items-center gap-3 rounded-full border border-hairline bg-card/90 px-4 shadow-[0_4px_24px_rgb(216_140_160/0.14)] backdrop-blur">
          <a
            href={href({ name: "day" })}
            aria-label={t("回到今天", "Back to today")}
            className="grid size-9 shrink-0 place-items-center"
          >
            <HeaderPig />
          </a>
          <nav className="hidden flex-1 items-center gap-1 sm:flex" aria-label={t("主导航", "Main navigation")}>
            {NAV.map((n) => (
              <a
                key={n.route.name}
                href={href(n.route)}
                aria-current={n.match.includes(route.name) ? "page" : undefined}
                className="rounded-full px-3 py-1.5 text-sm font-medium text-stone-600 transition hover:bg-paper-deep/70 aria-[current=page]:bg-ink aria-[current=page]:text-paper"
              >
                {n.label[lang]}
              </a>
            ))}
          </nav>
          <a
            href={href({ name: "settings" })}
            aria-current={route.name === "settings" ? "page" : undefined}
            className="ml-auto flex max-w-[50%] items-center gap-2 rounded-full border border-hairline bg-paper px-3 py-1 text-xs text-stone-600 transition hover:border-brand-400"
            title={t("AI 设置", "AI settings")}
          >
            <span
              className={`size-2 shrink-0 rounded-full ${settings ? "bg-emerald-500" : "bg-amber-500"}`}
            />
            <span className="truncate">{settings ? modelLabel(settings) : t("连接模型", "Connect a model")}</span>
            <Icon name="gear" className="size-4 shrink-0" />
          </a>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-3xl px-4 pt-6">
        {ready ? (
          <View route={route} />
        ) : (
          <div className="grid place-items-center py-24 text-stone-400">
            <Spinner className="size-6" />
          </div>
        )}
      </main>

      <nav
        className="fixed inset-x-0 bottom-0 z-20 border-t border-hairline bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden"
        aria-label={t("主导航", "Main navigation")}
      >
        <div className="grid grid-cols-5">
          {NAV.map((n) => {
            const active = n.match.includes(route.name);
            const log = n.route.name === "log";
            return (
              <a
                key={n.route.name}
                href={href(n.route)}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${active ? "text-brand-700" : "text-stone-500"}`}
              >
                {log ? (
                  <span className="btn-ink -mt-5 grid size-12 place-items-center rounded-full bg-ink text-paper shadow-lg ring-4 ring-paper">
                    <Icon name="plus" className="size-6" />
                  </span>
                ) : (
                  <Icon name={n.icon} />
                )}
                {n.label[lang]}
              </a>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
