import { themeAt, type Theme } from "./salon-calendar";
import {
  Link,
  useLocation,
  useNavigate,
  type MetaFunction,
} from "react-router";
import { createElement, useEffect, useState, useRef } from "react";
import { publicCatalog } from "@sofa/shared/public-routes";
import { Lounge, Decor } from "./lounge";
import type { Preview, loadSender } from "./room-cast";
import s from "./lounge.module.css";

const copy = {
  fr: {
    home: [
      "Jeux de soirée sur TV avec vos smartphones",
      "Transformez votre salon en plateau de jeu. Un écran partagé, un téléphone par joueur et un code à six chiffres pour jouer entre amis sans application.",
    ],
    catalog: [
      "Jeux de soirée",
      "Retrouvez les jeux multijoueurs à partager sur votre téléviseur et choisissez votre prochaine soirée.",
    ],
    quiz: [
      "Quiz Sabotage",
      "Un quiz compétitif sur grand écran. Répondez sur votre téléphone, remportez les mini-jeux et surprenez vos adversaires avec vos objets.",
    ],
    murder: [
      "Murder Party",
      "Prochainement disponible. Une enquête à résoudre ensemble. Fouillez les lieux, croisez vos indices et méfiez-vous des alibis trop parfaits.",
    ],
    cast: [
      "Jouer sur la télé",
      "Votre téléphone pilote la soirée. La télé affiche le plateau et les questions. Chaque joueur garde ses réponses et ses objets sur son téléphone.",
    ],
    faq: [
      "Questions fréquentes",
      "Pass soirée, invitations, diffusion sur la télé et reconnexion. Retrouvez les réponses pour organiser votre soirée Sofa So Fun.",
    ],
    pass: [
      "Paiement",
      "Pass soirée · Pendant les essais, vous pouvez jouer en invité sans carte bancaire. Aucun paiement réel n’est ouvert.",
    ],
    login: [
      "Connexion",
      "Les comptes personnels arrivent plus tard. En attendant, créez un salon avec votre pseudo ou retrouvez votre partie sur le même navigateur.",
    ],
    qa: [
      [
        "Tous les joueurs doivent-ils payer ?",
        "Non. Une seule personne achète le pass soirée pour tout le groupe. Les autres rejoignent le salon gratuitement en tant qu’invités. Pendant les essais, personne ne paie.",
      ],
      [
        "Combien de temps dure le pass soirée ?",
        "Le pass est prévu pour 24 heures consécutives à partir de la création du premier salon, même si vous l’achetez à l’avance. Les pauses ne prolongent pas sa durée. Vous pourrez terminer une partie déjà commencée à son expiration.",
      ],
      [
        "Peut-on enchaîner plusieurs parties ?",
        "Oui. Un pass permet d’organiser plusieurs parties pendant sa durée de validité, avec un seul salon actif à la fois.",
      ],
      [
        "Que faut-il pour jouer ensemble ?",
        "Prévoyez un smartphone par joueur, un écran commun et une connexion Internet. Les invités ouvrent le site dans leur navigateur, sans application à installer ni compte à créer.",
      ],
      [
        "Comment afficher le salon sur la télé ?",
        "Sur le même Wi-Fi que votre téléviseur compatible Google Cast, choisissez « Diffuser » et sélectionnez votre appareil. Vous pouvez aussi ouvrir le lien TV sur un ordinateur relié à la télé.",
      ],
      [
        "Comment rejoindre le salon ?",
        "Scannez le QR code à l’écran, ouvrez le lien partagé par l’hôte ou saisissez le code à six chiffres dans « Rejoindre un salon ». Choisissez votre pseudo. Selon les réglages, l’hôte doit accepter votre demande ou vous communiquer un PIN à quatre chiffres.",
      ],
      [
        "Peut-on changer d’hôte ?",
        "Oui. L’hôte peut passer la main à un autre participant. Le pass reste lié à son acheteur et sa durée ne change pas.",
      ],
      [
        "Que faire si mon téléphone se déconnecte ?",
        "Rouvrez le site sur le même téléphone, dans le même navigateur, pour retrouver votre place. Si la partie est en pause, chaque joueur doit confirmer qu’il est prêt pour reprendre.",
      ],
    ],
    join: "Rejoindre un salon",
    host: "Créer un salon",

    rules: "Règles du quiz",
    back: "Retour aux jeux",
    castLabel: "Diffuser",
    soon: "Prochainement",
    steps: [
      "Connectez le téléphone et la TV au même Wi-Fi. Pour Google Cast, ouvrez le site en HTTPS dans Chrome sur Android.",
      "Touchez Diffuser puis sélectionnez la TV. Choisissez le buzzer Quiz Sabotage et créez le salon.",
      "Sans Cast, créez le salon, touchez Associer l’écran TV et ouvrez le lien TV sur un ordinateur relié à la télé dans les deux minutes.",
    ],
  },
  en: {
    home: [
      "Party games on TV with your phones",
      "Turn your living room into a game show. Share one screen, grab a phone each and join with a six-digit code. No app needed.",
    ],
    catalog: [
      "Party games",
      "Browse multiplayer games for your TV and pick your next game night.",
    ],
    quiz: [
      "Quiz Sabotage",
      "A competitive big-screen quiz. Answer on your phone, win mini-games and surprise your rivals with items.",
    ],
    murder: [
      "Murder Party",
      "Coming soon. Solve a mystery together. Search the scene, compare clues and watch out for suspiciously neat alibis.",
    ],
    cast: [
      "Play on TV",
      "Control the evening from your phone. The TV shows the stage and questions. Answers and items stay on each player’s phone.",
    ],
    faq: [
      "Frequently asked questions",
      "Learn about party passes, inviting guests, sharing a TV screen and reconnecting to your Sofa So Fun room.",
    ],
    pass: [
      "Payment",
      "Party pass · During testing, play as a guest without a card. Live payments are not available.",
    ],
    login: [
      "Sign in",
      "Personal accounts are coming later. For now, start a room with your nickname or resume a session in the same browser.",
    ],
    qa: [
      [
        "Does everyone have to pay?",
        "No. One person buys a party pass for the whole group. Everyone else joins for free as a guest. During testing, nobody pays.",
      ],
      [
        "How long does a party pass last?",
        "The pass is designed to last 24 consecutive hours from the time you create your first room, even if you buy it in advance. Pauses do not extend it. You can finish a game already in progress when the pass expires.",
      ],
      [
        "Can we play several games?",
        "Yes. You can play multiple games while your pass is valid, with one active room at a time.",
      ],
      [
        "What do we need to play together?",
        "Bring one smartphone per player, a shared screen and an internet connection. Guests can use their browser without installing an app or creating an account.",
      ],
      [
        "How do I show the room on a TV?",
        "Connect to the same Wi-Fi as your Google Cast device, tap Cast and select the device. You can also open the TV link on a computer connected to your TV.",
      ],
      [
        "How do I join a room?",
        "Scan the QR code on the shared screen, open the host’s invitation link or enter the six-digit code under Join a room. Choose a nickname. Depending on the room settings, you may need host approval or a four-digit PIN from the host.",
      ],
      [
        "Can we change hosts?",
        "Yes. The host can hand over to another player. The pass stays with the buyer and its expiry time stays the same.",
      ],
      [
        "What if my phone disconnects?",
        "Reopen the site on the same phone in the same browser to recover your place. If the game is paused, each player must confirm they are ready to resume.",
      ],
    ],
    join: "Join a room",
    host: "Create a room",

    rules: "Quiz rules",
    back: "Back to games",
    castLabel: "Cast",
    soon: "Coming soon",
    steps: [
      "Connect your phone and TV to the same Wi-Fi. For Google Cast, use Chrome on Android over HTTPS.",
      "Tap Cast and pick your TV. Select the Quiz Sabotage buzzer and create a room.",
      "Without Cast, create a room and pair your screen. Open the TV link on a computer connected to the TV within two minutes.",
    ],
  },
};
function pageFor(pathname: string) {
  const lang = /^\/en(?:\/|$)/.test(pathname) ? "en" : "fr";
  const paths = publicCatalog[lang];
  const page =
    (Object.keys(paths) as (keyof typeof paths)[]).find(
      (k) => paths[k] === pathname.replace(/\/$/, ""),
    ) ?? "home";
  return {
    lang,
    page,
    paths,
    w: copy[lang],
    other: lang === "fr" ? "en" : "fr",
  } as const;
}
export const meta: MetaFunction = ({ location }) => {
  const { lang, page, paths, w } = pageFor(location.pathname);
  const origin = import.meta.env.VITE_PUBLIC_ORIGIN;
  const [title, description] = w[page];
  const hidden = ["murder", "pass", "login"].includes(page);
  return [
    { title: title + " | Sofa So Fun" },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    ...(hidden ? [{ name: "robots", content: "noindex" }] : []),
    ...(origin && !hidden
      ? [
          {
            tagName: "link" as const,
            rel: "canonical",
            href: new URL(paths[page], origin).href,
          },
          { property: "og:url", content: new URL(paths[page], origin).href },
          ...Object.entries(publicCatalog).map(([code, p]) => ({
            tagName: "link" as const,
            rel: "alternate",
            hrefLang: code,
            href: new URL(p[page], origin).href,
          })),
          {
            "script:ld+json": {
              "@context": "https://schema.org",
              "@type":
                page === "quiz"
                  ? "VideoGame"
                  : page === "home"
                    ? "WebSite"
                    : "WebPage",
              name: page === "home" ? "Sofa So Fun" : title,
              description,
              inLanguage: lang,
              url: new URL(paths[page], origin).href,
            },
          },
        ]
      : []),
  ];
};

function Cast({ preview }: { preview: Preview }) {
  const { lang } = preview,
    w = copy[lang],
    path = publicCatalog[lang].cast;
  const [context, setContext] =
    useState<Awaited<ReturnType<typeof loadSender>>>();
  const [active, setActive] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const id = import.meta.env.VITE_CAST_RECEIVER_ID;
    if (!id || !window.isSecureContext) return;
    let live = true;
    let stop: (() => void) | undefined;
    void import("./room-cast")
      .then(async (m) => {
        const c = await m.loadSender(id);
        if (live)
          stop = m.observeLauncher(c, (connected) => {
            setActive(connected);
            if (connected) sessionStorage.setItem("sofa.preview", "1");
            else sessionStorage.removeItem("sofa.preview");
          });
        return c;
      })
      .then((c) => {
        if (live) {
          setContext(c);
          setActive(
            !!c.getCurrentSession() &&
              sessionStorage.getItem("sofa.preview") === "1",
          );
        }
      })
      .catch(() => setFailed(true));
    return () => {
      live = false;
      stop?.();
    };
  }, []);
  const latest = useRef(preview);
  useEffect(() => {
    latest.current = preview;
  }, [preview]);
  const [sample, setSample] = useState(preview);
  useEffect(() => {
    if (!active) return;
    setSample(latest.current);
    const timer = setInterval(() => setSample(latest.current), 100);
    return () => clearInterval(timer);
  }, [active]);
  useEffect(() => {
    if (!active || !context) return;
    void import("./room-cast")
      .then((m) => m.showPreview(context, sample))
      .catch(() => {
        setActive(false);
        setFailed(true);
        sessionStorage.removeItem("sofa.preview");
      });
  }, [active, context, sample]);
  if (context && !failed && /Android/i.test(navigator.userAgent))
    return (
      <div className={s.cast}>
        {createElement("google-cast-launcher", {
          className: s.launcher,
          "aria-label": w.castLabel,
        })}
        {w.castLabel}
      </div>
    );
  const icon = (
    <svg
      width="22"
      height="20"
      viewBox="0 0 24 22"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path d="M2 7V3h20v16H12M1 10a10 10 0 0 1 10 10M1 14a6 6 0 0 1 6 6M1 18a2 2 0 0 1 2 2" />
    </svg>
  );
  return context && !failed ? (
    <button
      className={s.cast}
      aria-pressed={active}
      onClick={() => {
        void context
          .requestSession()
          .then(() => {
            sessionStorage.setItem("sofa.preview", "1");
            setActive(true);
          })
          .catch(() => setFailed(true));
      }}
    >
      {icon}
      {w.castLabel}
    </button>
  ) : (
    <Link className={s.cast} to={path}>
      {icon}
      {w.castLabel}
    </Link>
  );
}

function TestPayment({ lang }: { lang: Preview["lang"] }) {
  const fr = lang === "fr";
  const [status, setStatus] = useState("offline");
  const result = new URLSearchParams(useLocation().search).get("checkout");
  useEffect(() => {
    const abort = new AbortController();
    void fetch("/api/pass", { signal: abort.signal })
      .then(async (res) => {
        if (res.ok && (await res.json()).enabled) setStatus("ready");
      })
      .catch(() => {});
    return () => abort.abort();
  }, []);
  async function pay() {
    setStatus("busy");
    try {
      const response = await fetch("/api/pass/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lang }),
      });
      if (response.ok) {
        const { url } = await response.json();
        if (new URL(url).origin === "https://checkout.stripe.com") {
          location.assign(url);
          return;
        }
      }
    } catch {
      /* Retry from the same screen. */
    }
    setStatus("error");
  }
  return status === "offline" ? null : (
    <>
      {result === "return" && (
        <p role="status">
          {fr
            ? "Retour du paiement test. La confirmation est vérifiée par le serveur."
            : "Back from test checkout. Confirmation is checked on the server."}
        </p>
      )}
      {result === "cancel" && (
        <p role="status">{fr ? "Essai annulé." : "Test cancelled."}</p>
      )}
      {status === "error" && (
        <p role="alert">
          {fr
            ? "Stripe indisponible. Réessayez plus tard."
            : "Stripe unavailable. Try again later."}
        </p>
      )}
      <button
        className={s.primary}
        disabled={status === "busy"}
        onClick={() => void pay()}
      >
        {fr ? "Tester le paiement Stripe" : "Try Stripe test checkout"}
      </button>
    </>
  );
}
export default function PublicPage() {
  const { pathname } = useLocation();
  return <PublicScene key={pathname} />;
}
function PublicScene() {
  const { pathname, hash, key } = useLocation(),
    navigate = useNavigate();
  const { lang, w, other, page, paths } = pageFor(pathname);
  const [side, turn] = useState<-1 | 0 | 1>(0);
  const [launch, setLaunch] = useState("");
  const detail = page === "quiz" || page === "murder";
  const [theme, setTheme] = useState<Theme>();
  useEffect(() => {
    const refresh = () => setTheme(themeAt(new Date()));
    refresh();
    const timer = window.setInterval(refresh, 60000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  const [progress, setProgress] = useState(0);
  const home = page === "home",
    catalog = page === "catalog",
    fr = lang === "fr";
  const [title, description] = w[page];
  const guide = "/jouer?guide=quiz&lang=" + lang;
  const join = "/jouer?lang=" + lang,
    host = "/hote?game=quiz-sabotage&lang=" + lang;
  useEffect(() => {
    if (!launch) return;
    window.scrollTo(0, 0);
    const timer = setTimeout(
      () => {
        sessionStorage.setItem("sofa.start", launch);
        void navigate(host);
      },
      matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1650,
    );
    return () => clearTimeout(timer);
  }, [launch, host, navigate]);
  const travel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (pathname === "/") {
      const preferred =
        localStorage.getItem("sofa-language") ??
        navigator.language.split("-")[0];
      if (preferred === "en") {
        void navigate("/en" + hash, { replace: true });
        return;
      }
    }
    if (pathname !== "/") localStorage.setItem("sofa-language", lang);
    if (
      home &&
      (hash === "#jeux" || sessionStorage.getItem("sofa.return") === key)
    )
      window.scrollTo(0, document.documentElement.scrollHeight);
    else window.scrollTo(0, 0);
    if (!home) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const portrait = window.matchMedia("(max-aspect-ratio: 1/1)");
    let shown = -1;
    let target = 0;
    let request = 0;
    let nextFrame = 0;
    function display(progress: number) {
      if (progress === shown) return;
      if (progress === 1) sessionStorage.setItem("sofa.return", key);
      else if (shown === 1 || shown < 0) {
        turn(0);
        if (sessionStorage.getItem("sofa.return") === key)
          sessionStorage.removeItem("sofa.return");
      }
      shown = progress;
      setProgress(progress);
    }
    // A flick can cross most of a shot in a single scroll event. Advance at
    // most one rendered view per tick and follow the newest scroll position.
    function advance(now: number) {
      request = 0;
      const count = portrait.matches ? 24 : 36;
      const goal = Math.round(target * count);
      let index = Math.round(shown * count);
      if (now + 1 >= nextFrame && index !== goal) {
        index += Math.sign(goal - index);
        const interval = 800 / count;
        // Allow for sub-millisecond jitter on 60/120 Hz screens without a catch-up burst.
        nextFrame =
          (now - nextFrame > interval / 2 ? now : nextFrame) + interval;
        display(index / count);
      }
      if (index !== goal) request = requestAnimationFrame(advance);
      else display(goal / count);
    }
    function move() {
      const node = travel.current;
      if (!node) return;
      target = Math.min(
        1,
        Math.max(
          0,
          window.scrollY / Math.max(1, node.offsetHeight - window.innerHeight),
        ),
      );
      if (shown < 0 || reduced.matches) {
        cancelAnimationFrame(request);
        request = 0;
        display(Math.round(target * 2) / 2);
      } else if (!request) request = requestAnimationFrame(advance);
    }

    // Snap stops handle touch and keyboard. Normalize wheel deltas so one
    // mouse notch and one long trackpad gesture both advance one shot.
    let lastWheel = -Infinity;
    let destination: number | undefined;
    function wheel(event: WheelEvent) {
      if (
        event.ctrlKey ||
        event.metaKey ||
        Math.abs(event.deltaX) >= Math.abs(event.deltaY) ||
        !event.cancelable ||
        (event.target instanceof Element &&
          event.target.closest("details[open]"))
      )
        return;
      const node = travel.current;
      if (!node) return;
      event.preventDefault();
      const now = performance.now();
      const moving =
        destination !== undefined && Math.abs(window.scrollY - destination) > 1;
      const inertia =
        event.deltaMode === 0 &&
        Math.abs(event.deltaY) < 80 &&
        now - lastWheel < 130;
      const recent = now - lastWheel < 800;
      lastWheel = now;
      if ((moving && recent) || inertia) return;
      const distance = (node.offsetHeight - window.innerHeight) / 2;
      if (distance <= 0) return;
      const next =
        Math.round(window.scrollY / distance) + Math.sign(event.deltaY);
      destination = Math.round(Math.max(0, Math.min(2, next)) * distance);
      window.scrollTo({
        top: destination,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
    }
    move();
    window.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("scroll", move, { passive: true });
    window.addEventListener("resize", move);
    return () => {
      cancelAnimationFrame(request);
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("scroll", move);
      window.removeEventListener("resize", move);
    };
  }, [home, pathname, hash, navigate, lang, key]);
  const preview: Preview = {
    theme,
    scene: launch
      ? "start"
      : side === 1
        ? "right"
        : side === -1
          ? "left"
          : page === "quiz" || page === "murder" || catalog
            ? page
            : "home",
    lang,
    progress: home ? progress : 1,
  };
  const menu = (
    <>
      <Link to={paths.faq}>FAQ</Link>
      <Link to={paths.pass}>{w.pass[0]}</Link>
      <Link to={paths.login}>{w.login[0]}</Link>
    </>
  );
  const selecting = catalog || progress === 1;
  return (
    <main className={s.site}>
      <header className={s.bar}>
        <Link
          className={s.brand}
          to={paths.home}
          onClick={() => window.scrollTo(0, 0)}
        >
          Sofa <b>So Fun</b>
        </Link>
        <nav className={s.nav}>{menu}</nav>
        <Cast preview={preview} />
        <Link
          className={s.lang}
          aria-label={fr ? "English" : "Français"}
          lang={other}
          to={publicCatalog[other][page] + (home && selecting ? "#jeux" : "")}
          onClick={() => localStorage.setItem("sofa-language", other)}
        >
          <svg aria-hidden="true" viewBox="0 0 30 20">
            {fr ? (
              <>
                <path fill="#fff" d="M0 0H30V20H0Z" />
                <path fill="#1645a1" d="M0 0H10V20H0Z" />
                <path fill="#fa4356" d="M20 0H30V20H20Z" />
              </>
            ) : (
              <>
                <path fill="#103987" d="M0 0H30V20H0Z" />
                <path stroke="white" strokeWidth="4" d="M0 0L30 20M30 0L0 20" />
                <path
                  stroke="#de2042"
                  strokeWidth="1.7"
                  d="M0 0L30 20M30 0L0 20"
                />
                <path stroke="white" strokeWidth="7" d="M15 0V20M0 10H30" />
                <path stroke="#de2042" strokeWidth="4" d="M15 0V20M0 10H30" />
              </>
            )}
          </svg>
        </Link>
        <details className={s.mobile} key={pathname}>
          <summary aria-label="Menu">☰</summary>
          <nav>
            {menu}
            <Link to={paths.cast}>{w.cast[0]}</Link>
          </nav>
        </details>
      </header>
      {home || catalog ? (
        <div ref={travel} className={home ? s.travel : s.fixed}>
          <h1 className={s.sr}>{title}</h1>
          <p className={s.sr}>{description}</p>
          {home &&
            [0, 1, 2].map((n) => (
              <div
                key={n}
                aria-hidden="true"
                className={s.stop}
                style={{ top: (n * 100) / 3 + "%" }}
              />
            ))}
          <Lounge preview={preview} onTurn={turn} />
          <noscript>
            <a
              style={{ position: "fixed", bottom: "5%", left: "40%" }}
              href={paths.catalog}
            >
              {w.catalog[0]}
            </a>
          </noscript>
        </div>
      ) : (
        <>
          {detail ? (
            <div className={s.frame}>
              <Lounge preview={preview} />
            </div>
          ) : (
            <div className={s.backdrop}>
              <Decor theme={theme} />
            </div>
          )}
          {page === "quiz" && !launch && <div className={s.spot} />}{" "}
          {!launch && (
            <section className={s.wrap}>
              <article
                className={[
                  s.panel,
                  page === "quiz"
                    ? s.card
                    : page === "murder"
                      ? s.fileCard
                      : "",
                ].join(" ")}
              >
                {page !== "faq" && (
                  <Link className={s.back} to={paths.home + "#jeux"}>
                    ← {w.back}
                  </Link>
                )}
                {page === "murder" && (
                  <strong className={s.stamp}>
                    {fr ? "CLASSÉ CONFIDENTIEL" : "CLASSIFIED"}
                  </strong>
                )}
                <h1>{title}</h1>
                <p>{description}</p>
                {page === "pass" && <TestPayment lang={lang} />}
                {page === "faq" &&
                  w.qa.map(([q, a]) => (
                    <details key={q}>
                      <summary>{q}</summary>
                      <p>{a}</p>
                    </details>
                  ))}
                {page === "cast" && (
                  <ol>
                    {w.steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                )}
                {page === "quiz" ? (
                  <>
                    <form
                      onSubmit={(event) => {
                        event.preventDefault();
                        setLaunch(
                          String(
                            new FormData(event.currentTarget).get("name"),
                          ).trim() || (fr ? "Hôte" : "Host"),
                        );
                      }}
                    >
                      <label>
                        {fr ? "Pseudo" : "Nickname"}
                        <input
                          name="name"
                          autoComplete="nickname"
                          maxLength={24}
                          placeholder={fr ? "Hôte" : "Host"}
                        />
                      </label>
                      <button className={s.primary}>
                        {fr ? "Jouer" : "Play"}
                      </button>
                    </form>
                    <div className={s.actions}>
                      <Link to={guide}>{w.rules}</Link>
                      <Link to={paths.cast}>{w.cast[0]}</Link>
                    </div>
                  </>
                ) : (
                  page !== "murder" &&
                  page !== "faq" && (
                    <div className={s.actions}>
                      <Link
                        className={s.primary}
                        to={page === "pass" ? paths.quiz : host}
                      >
                        {page === "pass" ? "Quiz Sabotage" : w.host} →
                      </Link>
                      <Link to={join}>{w.join}</Link>

                      {page !== "cast" && (
                        <Link to={paths.cast}>{w.cast[0]}</Link>
                      )}
                    </div>
                  )
                )}
              </article>
            </section>
          )}
        </>
      )}
    </main>
  );
}
