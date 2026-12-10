"use client";

import { useMemo, useState } from "react";
import { projectTypeLabels, workTypeLabels } from "../hiring/constants";
import { ClientCard } from "./ClientCard";
import { emptyClientFilters, filterClients, getClientCountries } from "./filter";
import type { Client, ClientFilters } from "./types";

export function ClientDirectory({ clients }: { clients: Client[] }) {
  const [filters, setFilters] = useState<ClientFilters>(emptyClientFilters);
  const countries = useMemo(() => getClientCountries(clients), [clients]);
  const results = useMemo(() => filterClients(clients, filters), [clients, filters]);

  const update = <K extends keyof ClientFilters>(key: K, value: ClientFilters[K]) =>
    setFilters((f) => ({ ...f, [key]: value }));
  const isFiltered = JSON.stringify(filters) !== JSON.stringify(emptyClientFilters);

  return (
    <>
      <form className="dev-filters" role="search" onSubmit={(e) => e.preventDefault()}>
        <div className="dev-field dev-field-wide">
          <label htmlFor="cl-q">Search</label>
          <input
            id="cl-q"
            type="search"
            placeholder="Name, company, skill, country or what they need"
            value={filters.query}
            onChange={(e) => update("query", e.target.value)}
          />
        </div>
        <div className="dev-field">
          <label htmlFor="cl-country">Country</label>
          <select id="cl-country" value={filters.country} onChange={(e) => update("country", e.target.value)}>
            <option value="all">All countries</option>
            {countries.map((c) => (<option key={c} value={c}>{c}</option>))}
          </select>
        </div>
        <div className="dev-field">
          <label htmlFor="cl-type">Looking for</label>
          <select id="cl-type" value={filters.projectType} onChange={(e) => update("projectType", e.target.value as ClientFilters["projectType"])}>
            <option value="all">Anything</option>
            {Object.entries(projectTypeLabels).filter(([v]) => v !== "").map(([v, l]) => (<option key={v} value={v}>{l}</option>))}
          </select>
        </div>
        <div className="dev-field">
          <label htmlFor="cl-work">Arrangement</label>
          <select id="cl-work" value={filters.workType} onChange={(e) => update("workType", e.target.value as ClientFilters["workType"])}>
            <option value="all">Any arrangement</option>
            {Object.entries(workTypeLabels).filter(([v]) => v !== "any").map(([v, l]) => (<option key={v} value={v}>{l}</option>))}
          </select>
        </div>
      </form>

      <div className="dev-results-bar">
        <p aria-live="polite">{results.length} {results.length === 1 ? "client" : "clients"} found</p>
        {isFiltered && (
          <button type="button" className="text-link dev-clear" onClick={() => setFilters(emptyClientFilters)}>Clear filters</button>
        )}
      </div>

      {results.length > 0 ? (
        <div className="dev-grid">
          {results.map((c) => (<ClientCard key={c.id} client={c} />))}
        </div>
      ) : (
        <div className="project-placeholder">
          <h3>No clients match these filters</h3>
          <p>Try a different country or type of work, or clear the filters to see everyone.</p>
          <button type="button" className="button-secondary" onClick={() => setFilters(emptyClientFilters)}>Clear filters</button>
        </div>
      )}
    </>
  );
}
