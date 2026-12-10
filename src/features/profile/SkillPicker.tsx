"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { allSkills, skillGroups } from "./skills";

interface Props {
  value: string[];
  onChange: (skills: string[]) => void;
  label?: string;
}

export function SkillPicker({ value, onChange, label = "Skills and technologies" }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const uid = useId();
  const buttonId = `${uid}-btn`;
  const panelId = `${uid}-panel`;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const q = query.trim().toLowerCase();
  const selected = useMemo(() => new Set(value.map((s) => s.toLowerCase())), [value]);
  const groups = useMemo(
    () => skillGroups.map((g) => ({ ...g, skills: g.skills.filter((s) => s.toLowerCase().includes(q)) })).filter((g) => g.skills.length > 0),
    [q],
  );

  const custom = query.trim().replace(/,/g, "").slice(0, 40);
  const canAddCustom =
    custom !== "" && !selected.has(custom.toLowerCase()) && !allSkills.some((s) => s.toLowerCase() === custom.toLowerCase());

  const toggle = (skill: string) =>
    selected.has(skill.toLowerCase())
      ? onChange(value.filter((v) => v.toLowerCase() !== skill.toLowerCase()))
      : onChange([...value, skill]);

  const addCustom = () => {
    if (!canAddCustom) return;
    onChange([...value, custom]);
    setQuery("");
  };

  return (
    <div className="pb-picker" ref={rootRef}>
      <label htmlFor={buttonId}>{label}</label>
      <button
        id={buttonId}
        type="button"
        className="pb-picker-btn"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
      >
        <span>{value.length === 0 ? "Choose your skills" : `${value.length} selected`}</span>
        <span aria-hidden="true">{open ? "▴" : "▾"}</span>
      </button>

      {value.length > 0 && (
        <ul className="dev-chips pb-selected" aria-label="Selected skills">
          {value.map((s) => (
            <li key={s} className="dev-chip">
              {s}
              <button type="button" className="pb-chip-x" aria-label={`Remove ${s}`} onClick={() => toggle(s)}>×</button>
            </li>
          ))}
        </ul>
      )}

      {open && (
        <div id={panelId} className="pb-panel">
          <input
            type="search"
            className="pb-panel-search"
            placeholder="Search skills, or type your own and press Enter"
            aria-label="Search skills"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addCustom();
              }
            }}
            autoFocus
          />
          {canAddCustom && (
            <button type="button" className="pb-add-custom" onClick={addCustom}>+ Add &ldquo;{custom}&rdquo;</button>
          )}
          {groups.map((g) => (
            <fieldset key={g.label} className="pb-group">
              <legend>{g.label}</legend>
              <div className="pb-checks">
                {g.skills.map((s) => (
                  <label key={s} className="pb-check">
                    <input type="checkbox" checked={selected.has(s.toLowerCase())} onChange={() => toggle(s)} />
                    <span>{s}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          {groups.length === 0 && !canAddCustom && <p className="pb-help">No matching skills.</p>}
        </div>
      )}
    </div>
  );
}
