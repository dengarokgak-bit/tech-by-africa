"use client";

import { useMemo, useState } from "react";
import { availabilityLabels, experienceLabels } from "../../constants/developers";
import type { Developer, DeveloperFilters } from "../../types/developer";
import { DeveloperCard } from "./DeveloperCard";
import { emptyFilters, filterDevelopers, getFilterOptions } from "./filter";

export function DeveloperDirectory({ developers }: { developers: Developer[] }) {
  const [filters, setFilters] = useState<DeveloperFilters>(emptyFilters);
  const options = useMemo(() => getFilterOptions(developers), [developers]);
  const results = useMemo(() => filterDevelopers(developers, filters), [developers, filters]);

  const update = <K extends keyof DeveloperFilters>(key: K, value: DeveloperFilters[K]) =>
    setFilters((f) => ({ ...f, [key]: value }));

  const isFiltered = JSON.stringify(filters) !== JSON.stringify(emptyFilters);

  return (
    <>
      <form className="dev-filters" role="search" onSubmit={(e) => e.preventDefault()}>
        <div className="dev-field dev-field-wide">
          <label htmlFor="dev-q">Search</label>
          <input
            id="dev-q"
            type="search"
            placeholder="Name, skill, country or role"
            value={filters.query}
            onChange={(e) => update("query", e.target.value)}
          />
        </div>
        <div className="dev-field">
          <label htmlFor="dev-country">Country</label>
          <select id="dev-country" value={filters.country} onChange={(e) => update("country", e.target.value)}>
            <option value="all">All countries</option>
            {options.countries.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className="dev-field">
          <label htmlFor="dev-skill">Skill</label>
          <select id="dev-skill" value={filters.skill} onChange={(e) => update("skill", e.target.value)}>
            <option value="all">All skills</option>
            {options.skills.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div className="dev-field">
          <label htmlFor="dev-exp">Experience</label>
          <select
            id="dev-exp"
            value={filters.experience}
            onChange={(e) => update("experience", e.target.value as DeveloperFilters["experience"])}
          >
            <option value="all">Any experience</option>
            {Object.entries(experienceLabels).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
        <div className="dev-field">
          <label htmlFor="dev-avail">Availability</label>
          <select
            id="dev-avail"
            value={filters.availability}
            onChange={(e) => update("availability", e.target.value as DeveloperFilters["availability"])}
          >
            <option value="all">Any availability</option>
            {Object.entries(availabilityLabels).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
      </form>

      <div className="dev-results-bar">
        <p aria-live="polite">
          {results.length} {results.length === 1 ? "developer" : "developers"} found
        </p>
        {isFiltered && (
          <button type="button" className="text-link dev-clear" onClick={() => setFilters(emptyFilters)}>
            Clear filters
          </button>
        )}
      </div>

      {results.length > 0 ? (
        <div className="dev-grid">
          {results.map((d) => (
            <DeveloperCard key={d.id} developer={d} />
          ))}
        </div>
      ) : (
        <div className="project-placeholder">
          <h3>No developers match these filters</h3>
          <p>Try a different skill or country, or clear the filters to see everyone.</p>
          <button type="button" className="button-secondary" onClick={() => setFilters(emptyFilters)}>
            Clear filters
          </button>
        </div>
      )}
    </>
  );
}
