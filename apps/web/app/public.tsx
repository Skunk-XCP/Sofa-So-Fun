import { Link, useLocation, type MetaFunction } from "react-router";
import { publicCatalog } from "@sofa/shared/public-routes";
import styles from "./app.module.css";

const copy = {
  fr: {
    home: [
      "Jouez ensemble sur le canapé.",
      "Une télé, des téléphones et des jeux de soirée à partager.",
    ],
    catalog: [
      "Jeux de soirée",
      "Découvrez les jeux multijoueurs de Sofa So Fun.",
    ],
    quiz: [
      "Quiz Sabotage",
      "Un quiz compétitif où les objets peuvent déstabiliser vos adversaires.",
    ],
    murder: [
      "Murder Party",
      "Prochainement disponible. Une enquête à résoudre ensemble.",
    ],
    tv: "Écran TV",
    host: "Créer un salon",
    player: "Rejoindre une partie",
  },
  en: {
    home: [
      "Play together on the sofa.",
      "A TV, your phones, and party games to play together.",
    ],
    catalog: ["Party games", "Discover Sofa So Fun’s multiplayer party games."],
    quiz: [
      "Quiz Sabotage",
      "A competitive quiz with items that can throw your rivals off their game.",
    ],
    murder: [
      "Murder Party",
      "Coming soon. An investigation to solve together.",
    ],
    tv: "TV screen",
    host: "Create a room",
    player: "Join a game",
  },
};
function pageFor(pathname: string) {
  const lang = /^\/en(?:\/|$)/.test(pathname) ? "en" : "fr";
  const paths = publicCatalog[lang];
  const page =
    (Object.keys(paths) as (keyof typeof paths)[]).find(
      (key) => paths[key] === pathname.replace(/\/$/, ""),
    ) ?? "home";
  return {
    paths,
    page,
    words: copy[lang],
    other: lang === "en" ? "fr" : "en",
  } as const;
}
export const meta: MetaFunction = ({ location }) => {
  const { page, words, paths } = pageFor(location.pathname);
  const origin = import.meta.env.VITE_PUBLIC_ORIGIN;
  return [
    { title: words[page][0] + " | Sofa So Fun" },
    { name: "description", content: words[page][1] },
    ...(page === "murder" ? [{ name: "robots", content: "noindex" }] : []),
    ...(origin && page !== "murder"
      ? [
          {
            tagName: "link" as const,
            rel: "canonical",
            href: new URL(paths[page], origin).href,
          },
          ...Object.entries(publicCatalog).map(([lang, localized]) => ({
            tagName: "link" as const,
            rel: "alternate",
            hrefLang: lang,
            href: new URL(localized[page], origin).href,
          })),
        ]
      : []),
  ];
};
export default function PublicPage() {
  const { paths, page, words, other } = pageFor(useLocation().pathname);
  return (
    <main className={styles.shell}>
      <header>
        <Link className={styles.brand} to={paths.home}>
          Sofa So Fun
        </Link>
        <nav>
          <Link to={paths.catalog}>{words.catalog[0]}</Link>
          <Link lang={other} to={publicCatalog[other][page]}>
            {other.toUpperCase()}
          </Link>
        </nav>
      </header>
      <section>
        <h1>{words[page][0]}</h1>
        <p>{words[page][1]}</p>
        {(page === "home" || page === "catalog") && (
          <ul>
            <li>
              <Link to={paths.quiz}>{words.quiz[0]}</Link>
            </li>
            <li>
              <Link to={paths.murder}>{words.murder[0]}</Link>
            </li>
          </ul>
        )}
        {page === "home" && (
          <div className={styles.actions}>
            <Link className={styles.primary} to="/tv">
              {words.tv}
            </Link>
            <Link to="/hote">{words.host}</Link>
            <Link to="/jouer">{words.player}</Link>
          </div>
        )}
      </section>
    </main>
  );
}
