"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Image from "next/image";

const stories = [
  { id: "study", label: "Учёба", title: "Баллы становятся монетами", alt: "Студент отмечает задание в тетради, рядом лежит медная монета" },
  { id: "collection", label: "Коллекция", title: "Собери свою коллекцию", alt: "Студент кладёт монету с книгой в коробку с другими медалями" },
  { id: "campus", label: "Группа", title: "Найди своих в рейтинге", alt: "Одногруппники обсуждают самодельного робота в мастерской" },
];

export function CampusStories() {
  const [index, setIndex] = useState(0);
  const story = stories[index];
  const move = (direction: number) => setIndex((current) => (current + direction + stories.length) % stories.length);

  return (
    <section className="mc-stories" aria-label="Как работает MireaCoin">
      <div className="mc-story-controls" role="group" aria-label="Иллюстрации">
        {stories.map(({ id, label }, position) => (
          <button key={id} type="button" onClick={() => setIndex(position)} aria-pressed={position === index}>{label}</button>
        ))}
      </div>
      <figure className="mc-story" aria-live="polite">
        <div className="mc-story-image">
          <Image key={story.id} src={`/illustrations/${story.id}.webp`} alt={story.alt} width={960} height={720} sizes="(max-width: 700px) 94vw, 560px" loading={index === 0 ? "eager" : undefined} />
        </div>
        <figcaption>
          <span>{story.title}</span>
          <span className="mc-story-arrows">
            <button type="button" onClick={() => move(-1)} aria-label="Предыдущая иллюстрация"><ArrowLeft size={17} /></button>
            <button type="button" onClick={() => move(1)} aria-label="Следующая иллюстрация"><ArrowRight size={17} /></button>
          </span>
        </figcaption>
      </figure>
    </section>
  );
}
