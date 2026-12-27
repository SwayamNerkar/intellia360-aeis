'use client';

import Link from 'next/link';
import { ArrowRight, Lock, Calculator, BookOpen, type LucideIcon } from 'lucide-react';
import Reveal from '@/components/ui/Reveal';
import SectionHeading from '@/components/ui/SectionHeading';
import AvailabilityBadge from '@/components/catalogue/AvailabilityBadge';
import {
  catalogue, levelsByStage, getSubjectsForLevel, getModulesFor,
} from '@/data/catalogue';
import type { LearningLevel, LearningSubject } from '@/data/catalogue/types';

/** Homepage catalogue — levels first, subjects nested under each. */
const subjectIcons: Record<string, LucideIcon> = {
  mathematics: Calculator,
  english: BookOpen,
};

const stageTitle: Record<'primary' | 'secondary', string> = {
  primary: 'Primary school',
  secondary: 'Secondary school',
};

const stageSubtitle: Record<'primary' | 'secondary', string> = {
  primary: 'Admission levels P2 to P5',
  secondary: 'Admission levels Sec 1 to Sec 3',
};

export default function LevelsCatalogue() {
  const grouped = levelsByStage();

  return (
    <section id="catalogue" aria-labelledby="catalogue-title" className="section bg-mist">
      <div className="container-page">
        <SectionHeading
          id="catalogue-title"
          align="center"
          eyebrow="Our Catalogue"
          title="Browse by AEIS admission level"
          description="Pick the level your child is preparing for — each level opens its own set of subject modules. Levels are labelled honestly as Available, Coming soon or Planned."
        />

        <div className="mt-14 space-y-12">
          {grouped.map(({ stage, items }) => (
            <div key={stage}>
              <div className="mb-5 flex items-end justify-between gap-4 border-b border-line/70 pb-3">
                <div>
                  <h3 className="text-xl font-extrabold text-ink">{stageTitle[stage]}</h3>
                  <p className="text-sm text-muted">{stageSubtitle[stage]}</p>
                </div>
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-muted">
                  {items.length} levels
                </span>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {items.map((level, i) => (
                  <LevelCatalogueCard key={level.id} level={level} index={i} />
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Honest scope note */}
        <Reveal className="mx-auto mt-12 max-w-3xl">
          <div className="rounded-2xl border border-line bg-white p-5 text-[13px] leading-relaxed text-muted">
            <strong className="text-ink">Grade and target are separate.</strong>{' '}
            The level on a module describes the learning content, not an admission guarantee.
            The AEIS Primary admissions test assesses the level immediately below the one being
            applied for — confirm the right level with official{' '}
            <a href="https://www.moe.gov.sg" target="_blank" rel="noopener noreferrer" className="text-royal underline">MOE</a>{' '}and{' '}
            <a href="https://www.seab.gov.sg" target="_blank" rel="noopener noreferrer" className="text-royal underline">SEAB</a>{' '}guidance.
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------- */

function LevelCatalogueCard({ level, index }: { level: LearningLevel; index: number }) {
  const subjects = getSubjectsForLevel(level.id);
  const available = level.availability === 'available';

  return (
    <Reveal delay={index * 0.06} className="h-full">
      <article
        className="group relative flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-line bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift motion-reduce:hover:translate-y-0"
      >
        {/* Status strip + code chip row */}
        <div className="flex items-center justify-between gap-2 border-b border-line/70 px-5 py-4">
          <span className="inline-flex items-center gap-2">
            <span className="grid size-10 place-items-center rounded-xl bg-mist text-sm font-extrabold text-deep">
              {level.code}
            </span>
            <span className="text-[15px] font-extrabold text-ink">{level.label}</span>
          </span>
          <AvailabilityBadge availability={level.availability} />
        </div>

        {/* Subjects list */}
        <div className="flex flex-1 flex-col gap-2 p-5">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-muted">
            Subjects
          </p>
          {subjects.length === 0 ? (
            <p className="text-sm text-muted">No subjects yet.</p>
          ) : (
            <ul className="flex flex-1 flex-col gap-2">
              {subjects.map((subject) => (
                <li key={subject.id}>
                  <SubjectRow
                    level={level}
                    subject={subject}
                    moduleCount={getModulesFor(level.id, subject.id).length}
                    availableCount={
                      getModulesFor(level.id, subject.id).filter((m) => m.availability === 'available').length
                    }
                  />
                </li>
              ))}
            </ul>
          )}

          <Link
            href={`/learn/${level.id}`}
            className={`mt-4 inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full px-4 text-sm font-semibold transition-colors ${
              available
                ? 'bg-royal text-white hover:bg-royal-dark shadow-[0_10px_24px_-10px_rgb(106_60_240/0.6)]'
                : 'border border-line text-muted hover:border-royal/50 hover:text-royal'
            }`}
            aria-label={`Open ${level.label} catalogue`}
          >
            {available ? (
              <>
                Open {level.code}
                <ArrowRight aria-hidden size={15} className="transition-transform duration-300 group-hover:translate-x-0.5" />
              </>
            ) : (
              <>
                <Lock aria-hidden size={13} />
                {level.availability === 'planned' ? 'Planned' : 'Coming soon'}
              </>
            )}
          </Link>
        </div>
      </article>
    </Reveal>
  );
}

function SubjectRow({
  level, subject, moduleCount, availableCount,
}: {
  level: LearningLevel;
  subject: LearningSubject;
  moduleCount: number;
  availableCount: number;
}) {
  const Icon = subjectIcons[subject.id] ?? BookOpen;
  const launchable = availableCount > 0;

  const content = (
    <div
      className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 transition-colors ${
        launchable
          ? 'border-line bg-white hover:border-royal/60'
          : 'border-line/70 bg-mist text-muted'
      }`}
      style={launchable ? { borderColor: `${subject.color}33` } : {}}
    >
      <span
        className="grid size-7 shrink-0 place-items-center rounded-lg text-white"
        style={{ backgroundColor: launchable ? subject.color : '#8a85a3' }}
      >
        <Icon aria-hidden size={14} />
      </span>
      <span className="flex-1 text-[13px] font-semibold text-ink">{subject.label}</span>
      <span className="text-[11px] font-semibold tabular-nums text-muted">
        {availableCount} / {moduleCount}
      </span>
    </div>
  );

  return launchable ? (
    <Link href={`/learn/${level.id}/${subject.id}`} aria-label={`${subject.label} for ${level.label}`}>
      {content}
    </Link>
  ) : (
    content
  );
}
