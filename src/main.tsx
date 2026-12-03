import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Orbit,
  Network,
  UsersRound,
  LibraryBig,
  BookOpen,
  Search,
  Globe2,
  ChevronDown,
  List,
  ExternalLink,
  X,
  Compass,
  Menu,
  GitCompareArrows,
  Quote,
} from "lucide-react";
import { corpus, book, person, normalize, type Lang } from "./model";
import { SkyMap } from "./Map";
import "@fontsource/amiri/arabic-400.css";
import "@fontsource/noto-sans-arabic/arabic-400.css";
import "@fontsource/dm-sans/latin-400.css";
import "./style.css";
const entries = corpus.occurrences;
function App() {
  const [url, U] = useState(() => new URL(location.href)),
    [q, Q] = useState(""),
    [menu, M] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const back = () => {
      U(new URL(location.href));
      M(false);
    };
    addEventListener("popstate", back);
    return () => removeEventListener("popstate", back);
  }, []);
  const [, locale, section, slug] = url.pathname.split("/"),
    l: Lang = locale === "en" || locale === "fr" ? locale : "ar",
    view = section || "atlas";
  const t = (a: string, f: string, e: string) => ({ ar: a, fr: f, en: e })[l];
  const entry = entries.find((x) => x.id === slug) || entries[0],
    params = url.searchParams;
  function go(path: string, p = new URLSearchParams()) {
    const next = new URL("/" + path + (p.size ? "?" + p : ""), location.origin);
    history.pushState(null, "", next);
    U(next);
    M(false);
  }
  function setParam(k: string, v: string) {
    const p = new URLSearchParams(params);
    v ? p.set(k, v) : p.delete(k);
    go([l, view, slug].filter(Boolean).join("/"), p);
  }
  const pick = (id: string) => setParam("person", id),
    read = (id: string) => go(l + "/atlas/" + id);
  const selected = corpus.people.find((p) => p.id === params.get("person"));
  useEffect(() => {
    document.documentElement.dir = l === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = l;
    document.title = t(
      "مدار الإسناد",
      "Atlas des transmissions",
      "Transmission Atlas",
    );
  }, [l]);
  useEffect(() => {
    if (selected && !dialog.current?.open) dialog.current?.showModal();
    else if (!selected) dialog.current?.close();
  }, [selected]);
  const list = params.get("mode")
    ? params.get("mode") === "list"
    : matchMedia("(max-width:640px)").matches;
  const variants = entries.filter(
      (x) => x.theme === entry.theme && x.id !== entry.id,
    ),
    other = variants.find((x) => x.id === params.get("compare")) || variants[0],
    compare = params.has("compare") && other;
  const nav = [
    {
      id: "atlas",
      icon: Orbit,
      label: t("أطلس الإسناد", "Atlas des chaînes", "Chain atlas"),
    },
    {
      id: "hadiths",
      icon: BookOpen,
      label: t("الأحاديث", "Hadiths", "Hadiths"),
    },
    {
      id: "narrators",
      icon: UsersRound,
      label: t("الرواة", "Rapporteurs", "Narrators"),
    },
    {
      id: "books",
      icon: LibraryBig,
      label: t("المصنفات", "Ouvrages", "Collections"),
    },
  ];
  const page = nav.find((x) => x.id === view) || nav[0];
  const digits = (n: number | string) =>
    typeof n === "number"
      ? n.toLocaleString(l === "ar" ? "ar-EG" : l)
      : String(n);
  const refText = (x: typeof entry) =>
    book(x.book).name[l] + " · " + digits(x.number);
  function changeView(v: string) {
    Q("");
    go(l + "/" + v);
  }
  const search = (s: string) => normalize(s).includes(normalize(q));
  const related = selected
    ? entries.filter((x) => x.chain.includes(selected.id))
    : [];
  return (
    <div className="shell">
      <header>
        <div className="brand">
          <div className="sigil">
            <Compass size={39} strokeWidth={1} />
          </div>
          <div>
            <strong>مدار الإسناد</strong>
            <small>MADAR AL-ISNAD</small>
          </div>
        </div>
        <div className="top">
          <div className="crumb">
            <button
              className="mobile"
              onClick={() => M(!menu)}
              aria-label={t("التنقل", "Navigation", "Navigation")}
            >
              <Menu />
            </button>
            <Compass size={16} />
            {t("الموسوعة", "Encyclopédie", "Encyclopedia")}
            <span>/</span>
            <b>{page.label}</b>
          </div>
          <div className="language">
            <Globe2 size={16} />
            <select
              aria-label="Language · اللغة"
              value={l}
              onChange={(e) =>
                go(
                  [e.target.value, view, slug].filter(Boolean).join("/"),
                  new URLSearchParams(params),
                )
              }
            >
              <option value="ar">العربية</option>
              <option value="fr">Français</option>
              <option value="en">English</option>
            </select>
            <ChevronDown size={13} />
          </div>
        </div>
      </header>
      <aside className={menu ? "open" : ""}>
        <p className="side-label">
          {t("مساحة الاستكشاف", "EXPLORATION", "EXPLORE")}
        </p>
        {nav.map(({ id, icon: I, label }) => (
          <button
            className={"nav " + (view === id ? "active" : "")}
            key={id}
            onClick={() => changeView(id)}
          >
            <I size={19} />
            {label}
          </button>
        ))}
        <div className="side-foot">
          <div className="side-label">
            {t("المكتبة", "BIBLIOTHÈQUE", "LIBRARY")}
          </div>
          {corpus.books.map((b) => (
            <button
              key={b.id}
              className="book-link"
              onClick={() => {
                Q("");
                go(l + "/books/" + b.id);
              }}
            >
              <span />
              {b.name[l]}
            </button>
          ))}
        </div>
      </aside>
      <main>
        <div className="heading">
          <div className="eyebrow">
            <span />{" "}
            {t(
              "موسوعة الحديث التفاعلية",
              "ENCYCLOPÉDIE INTERACTIVE",
              "INTERACTIVE ENCYCLOPEDIA",
            )}
          </div>
          <h1>
            {view === "atlas"
              ? t(
                  "أطلس الإسناد",
                  "Atlas des transmissions",
                  "Transmission atlas",
                )
              : page.label}
          </h1>
          <p>
            {view === "atlas"
              ? t(
                  "تتبّع رحلة الحديث عبر نجوم سلسلة الرواة.",
                  "Suivez la transmission d’un hadith, de rapporteur en rapporteur.",
                  "Trace the journey of a hadith through its chain of narrators.",
                )
              : t(
                  "استكشف مداخل الموسوعة ومصادرها.",
                  "Explorez les entrées et leurs sources.",
                  "Explore the entries and their sources.",
                )}
          </p>
        </div>
        {view === "atlas" ? (
          <>
            <section className="map-panel">
              <div className="panelbar">
                <div className="paneltitle">
                  <Network size={20} />
                  <h2>
                    {t(
                      "خريطة الإسناد",
                      "Carte de transmission",
                      "Transmission map",
                    )}
                  </h2>
                </div>
                <div className="switch">
                  {[
                    [false, Network, t("خريطة", "Carte", "Map")],
                    [true, List, t("قائمة", "Liste", "List")],
                  ].map(([v, I, label]: any) => (
                    <button
                      key={label}
                      className={list === v ? "on" : ""}
                      onClick={() => setParam("mode", v ? "list" : "map")}
                    >
                      <I size={15} />
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="map-info">
                <div className="entryselect">
                  <span className="gold-dot" />
                  <select
                    aria-label={t(
                      "اختر الحديث",
                      "Choisir le hadith",
                      "Choose hadith",
                    )}
                    value={entry.id}
                    onChange={(e) => read(e.target.value)}
                  >
                    {entries.map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.title[l]} · {refText(x)}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={14} />
                </div>
                {other && (
                  <button
                    className={"compare " + (compare ? "chosen" : "")}
                    aria-pressed={!!compare}
                    onClick={() => setParam("compare", compare ? "" : other.id)}
                  >
                    <GitCompareArrows size={16} />
                    {t("مقارنة الطرق", "Comparer", "Compare chains")}
                  </button>
                )}
              </div>
              {list ? (
                <div className="chain-list">
                  {[entry, ...(compare ? [compare] : [])].map((x) => (
                    <div key={x.id}>
                      <b>{refText(x)}</b>
                      <ol>
                        {x.chain.map((id) => (
                          <li key={id}>
                            <button onClick={() => pick(id)}>
                              {person(id).name[l]}
                            </button>
                          </li>
                        ))}
                      </ol>
                    </div>
                  ))}
                </div>
              ) : (
                <SkyMap
                  entry={entry}
                  other={compare || undefined}
                  l={l}
                  onPick={pick}
                />
              )}
              <div className="map-footer">
                <span>
                  <i /> {refText(entry)}
                </span>
                {compare && (
                  <span className="second">
                    ┄{" "}
                    <select
                      aria-label={t(
                        "الرواية المقارنة",
                        "Version comparée",
                        "Comparison entry",
                      )}
                      value={compare.id}
                      onChange={(e) => setParam("compare", e.target.value)}
                    >
                      {variants.map((x) => (
                        <option key={x.id} value={x.id}>
                          {refText(x)}
                        </option>
                      ))}
                    </select>
                  </span>
                )}
                <span>
                  <UsersRound size={15} />
                  {digits(entry.chain.length)}{" "}
                  {t("رواة", "rapporteurs", "narrators")}
                </span>
              </div>
            </section>
            <div className="reading-grid">
              <article className="quote-card">
                <div className="paneltitle">
                  <Quote size={18} />
                  <h2>
                    {t("من متن الحديث", "Extrait du hadith", "Hadith excerpt")}
                  </h2>
                </div>
                <blockquote dir="rtl" lang="ar">
                  « {entry.text.ar} »
                </blockquote>
                {l !== "ar" && <p>{entry.text[l]}</p>}
                <small>
                  {l === "ar"
                    ? refText(entry)
                    : t("", "Traduction de l’Atlas", "Atlas translation")}
                </small>
              </article>
              <article className="source-card">
                <div className="paneltitle">
                  <LibraryBig size={18} />
                  <h2>{t("مرجع الحديث", "Référence", "Source reference")}</h2>
                </div>
                <strong>{book(entry.book).name[l]}</strong>
                <p>{entry.chapter[l]}</p>
                <small>Sunnah.com</small>
                <a href={entry.source} target="_blank" rel="noreferrer">
                  {t("الحديث", "Hadith", "Hadith")}{" "}
                  <bdi>{digits(entry.number)}</bdi>
                  <ExternalLink size={14} />
                </a>
              </article>
            </div>
          </>
        ) : (
          <section className="catalog">
            <label className="search">
              <Search size={18} />
              <input
                value={q}
                placeholder={t(
                  "ابحث في هذه الصفحة…",
                  "Rechercher sur cette page…",
                  "Search this page…",
                )}
                onChange={(e) => Q(e.target.value)}
              />
            </label>
            {view === "narrators" ? (
              corpus.people
                .filter((p) =>
                  search(
                    [p.name.ar, p.name.en, p.name.fr, ...p.aliases].join(" "),
                  ),
                )
                .map((p) => (
                  <button className="row" key={p.id} onClick={() => pick(p.id)}>
                    <UsersRound />
                    {p.name[l]}
                    <small>
                      {entries.filter((x) => x.chain.includes(p.id)).length}{" "}
                      {t("روايات", "occurrences", "entries")}
                    </small>
                  </button>
                ))
            ) : view === "books" && !slug ? (
              corpus.books
                .filter((b) => search(b.name[l]))
                .map((b) => (
                  <button
                    className="row"
                    key={b.id}
                    onClick={() => {
                      Q("");
                      go(l + "/books/" + b.id);
                    }}
                  >
                    <LibraryBig />
                    {b.name[l]}
                    <small>
                      {entries.filter((x) => x.book === b.id).length}{" "}
                      {t("روايات", "occurrences", "entries")}
                    </small>
                  </button>
                ))
            ) : (
              <>
                {view === "books" && slug && <h2>{book(slug)?.name[l]}</h2>}
                {view === "hadiths" && (
                  <div className="filters">
                    {[
                      [
                        "book",
                        t(
                          "جميع المصنفات",
                          "Tous les ouvrages",
                          "All collections",
                        ),
                        corpus.books,
                      ],
                      [
                        "narrator",
                        t(
                          "جميع الرواة",
                          "Tous les rapporteurs",
                          "All narrators",
                        ),
                        corpus.people,
                      ],
                    ].map(([key, title, items]: any) => (
                      <select
                        key={key}
                        aria-label={title}
                        value={params.get(key) || ""}
                        onChange={(e) => setParam(key, e.target.value)}
                      >
                        <option value="">{title}</option>
                        {items.map((o: any) => (
                          <option key={o.id} value={o.id}>
                            {o.name[l]}
                          </option>
                        ))}
                      </select>
                    ))}
                  </div>
                )}
                {entries
                  .filter(
                    (x) =>
                      (view !== "books" || x.book === slug) &&
                      (!params.get("book") || x.book === params.get("book")) &&
                      (!params.get("narrator") ||
                        x.chain.includes(params.get("narrator")!)) &&
                      search(
                        [x.title[l], x.text[l], x.number, x.chapter[l]].join(
                          " ",
                        ),
                      ),
                  )
                  .map((x) => (
                    <button
                      className="row"
                      key={x.id}
                      onClick={() => read(x.id)}
                    >
                      <BookOpen />
                      <div>
                        {x.title[l]}
                        <small>{x.chapter[l]}</small>
                      </div>
                      <small>{refText(x)}</small>
                    </button>
                  ))}
              </>
            )}
            <p className="empty">
              {t("لا توجد نتائج", "Aucun résultat", "No results")}
            </p>
          </section>
        )}
      </main>
      <dialog
        ref={dialog}
        onCancel={(e) => {
          e.preventDefault();
          setParam("person", "");
        }}
      >
        {selected && (
          <>
            <div className="panelbar">
              <span className="paneltitle">
                <UsersRound />
                {t("بطاقة الراوي", "Fiche du rapporteur", "Narrator profile")}
              </span>
              <button
                aria-label={t("إغلاق", "Fermer", "Close")}
                onClick={() => setParam("person", "")}
              >
                <X />
              </button>
            </div>
            <div className="profile">
              <h2>{selected.name[l]}</h2>
              {l !== "ar" && <p dir="rtl">{selected.name.ar}</p>}
              <h3>
                {t("أقوال النقاد", "Appréciations", "Critical assessments")}
              </h3>
              {selected.assessment ? (
                <p>
                  {selected.assessment[l]}{" "}
                  <a
                    href={selected.assessment.source}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {t("المصدر", "Source", "Source")}
                  </a>
                </p>
              ) : (
                <p>
                  {t(
                    "لم يُدرج حكم موثّق في هذه النسخة.",
                    "Aucune appréciation sourcée dans cette édition.",
                    "No sourced assessment in this edition.",
                  )}
                </p>
              )}
              <h3>
                {t(
                  "الأحاديث التي رواها",
                  "Hadiths transmis",
                  "Transmitted hadiths",
                )}
              </h3>
              <button
                className="narrator-hadiths"
                onClick={() => {
                  Q("");
                  go(
                    l + "/hadiths",
                    new URLSearchParams({ narrator: selected.id }),
                  );
                }}
              >
                <BookOpen size={16} />{" "}
                {t(
                  "عرض جميع الروايات في الموسوعة",
                  "Voir toutes ses occurrences dans le corpus",
                  "View all entries for this narrator",
                )}
              </button>
              {related.map((x) => {
                const i = x.chain.indexOf(selected.id);
                return (
                  <div className="relation" key={x.id}>
                    <button onClick={() => read(x.id)}>
                      {x.title[l]} · {refText(x)}
                    </button>
                    {[
                      [i + 1, t("روى عن", "Rapporte de", "Narrates from")],
                      [i - 1, t("روى عنه", "A transmis à", "Transmitted to")],
                    ].map(
                      ([j, title]: any) =>
                        x.chain[j] && (
                          <p key={j}>
                            {title}{" "}
                            <button onClick={() => pick(x.chain[j])}>
                              {person(x.chain[j]).name[l]}
                            </button>
                          </p>
                        ),
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </dialog>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
