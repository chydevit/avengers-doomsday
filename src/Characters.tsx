import { useState, type CSSProperties } from "react";
import { ArrowUpRight, ArrowRight, UsersRound, Check } from "lucide-react";
import { people, teams, type Person } from "./data";
import "./characters.css";

function faceURL(p: Person, width: number) {
  return "/cast/" + p.photo.id + "-" + width + ".webp";
}

function Portrait({ p, actor = false }: { p: Person; actor?: boolean }) {
  const { sizes, id } = p.photo;
  if (!actor)
    return (
      <img
        loading="lazy"
        src={"/characters/" + id + ".webp"}
        alt={p.name}
        width="600"
        height="800"
      />
    );
  return (
    <img
      className="face"
      loading="lazy"
      fetchPriority="low"
      alt={p.actor}
      src={faceURL(p, sizes[0])}
      srcSet={sizes.map((w) => faceURL(p, w) + " " + w + "w").join(", ")}
      sizes="(min-width:1024px) 22vw, (min-width:768px) 30vw, 46vw"
      onError={(e) => {
        e.currentTarget.removeAttribute("srcset");
      }}
    />
  );
}

function CharacterCard({ p, open }: { p: Person; open: () => void }) {
  return (
    <button
      type="button"
      className="card"
      aria-haspopup="dialog"
      aria-label={p.name + " · " + p.actor + " · View profile"}
      onClick={open}
    >
      <span className="pic" aria-hidden="true">
        <Portrait p={p} />
        <span
          className="headshot"
          style={{ "--face-width": p.photo.faceWidth + "%" } as CSSProperties}
        >
          <Portrait p={p} actor />
        </span>
      </span>
      <span className="caption">
        <span className="team">
          {p.team === "Doctor Doom" ? "Latveria" : p.team}
        </span>
        <span className="character-name">{p.name}</span>
        <span className="reveal">
          <span>
            <strong>{p.actor}</strong>
            <span className="abilities">{p.abilities}</span>
            <span className="profile-action">
              View Profile <ArrowRight size={16} />
            </span>
          </span>
        </span>
      </span>
      <span aria-hidden className="peek">
        <ArrowUpRight size={17} />
      </span>
    </button>
  );
}

export function Characters({
  team,
  choose,
  open,
}: {
  team: string;
  choose: (team: string) => void;
  open: (person: Person, showActor: boolean) => void;
}) {
  const [showCast, setShowCast] = useState(false);
  return (
    <section className="area" id="Characters">
      <div className="section-head">
        <h2>Characters</h2>
        <button
          type="button"
          className="chip"
          aria-pressed={showCast}
          onClick={() => setShowCast(!showCast)}
        >
          {showCast ? <Check size={17} /> : <UsersRound size={17} />}Show actors
        </button>
      </div>
      <div className="filters">
        {["All", ...teams].map((t) => (
          <button
            type="button"
            key={t}
            aria-pressed={t === team}
            onClick={() => choose(t)}
          >
            {t}
          </button>
        ))}
      </div>
      <div
        className={
          "roster grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-5" +
          (showCast ? " actors" : "")
        }
      >
        {people
          .filter((p) => team === "All" || p.team === team)
          .map((p) => (
            <CharacterCard key={p.name} p={p} open={() => open(p, showCast)} />
          ))}
      </div>
    </section>
  );
}

export function Profile({
  p,
  showActor = false,
}: {
  p: Person;
  showActor?: boolean;
}) {
  const [actor, show] = useState(showActor);
  const { author, source, url, license, art, sizes } = p.photo;
  const credit = art.split("/").pop()?.replaceAll("-", " ");
  return (
    <article className="profile">
      <div className="profile-photo">
        <Portrait key={String(actor)} p={p} actor={actor} />
        <button type="button" className="chip" onClick={() => show(!actor)}>
          <UsersRound size={16} />
          {actor ? "Show character" : "Show actor"}
        </button>
      </div>
      <div className="p-6 md:p-10">
        <div className="label">
          {p.team === "Doctor Doom" ? "Latveria" : p.team}
        </div>
        <h2>{p.name}</h2>
        <strong>{p.actor}</strong>
        <p>{p.bio}</p>
        <div className="label">Known abilities</div>
        <p>{p.abilities}</p>
        {actor && (
          <a
            href={faceURL(p, sizes[sizes.length - 1])}
            target="_blank"
            rel="noreferrer"
          >
            Open full portrait ↗
          </a>
        )}
        <div className="credits">
          <a href="https://movies.disney.com/avengers-doomsday">
            Film credits ↗
          </a>{" "}
          ·{" "}
          <a className="capitalize" href={art}>
            Art · {credit} ↗
          </a>
          <div>
            Actor photo by <a href={source}>{author}</a> ·{" "}
            <a href={url}>{license}</a> · Resized and styled
          </div>
        </div>
      </div>
    </article>
  );
}
