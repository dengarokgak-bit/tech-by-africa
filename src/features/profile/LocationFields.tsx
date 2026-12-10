"use client";

import { useState } from "react";
import { COUNTRIES, citiesByCountry } from "./locations";

const OTHER = "__other";

interface Props {
  country: string;
  city: string;
  onChange: (country: string, city: string) => void;
}

export function LocationFields({ country, city, onChange }: Props) {
  const [countryOther, setCountryOther] = useState(false);
  const [cityOther, setCityOther] = useState(false);

  const countryIsOther = countryOther || (country !== "" && !COUNTRIES.includes(country));
  const cities = countryIsOther ? [] : citiesByCountry[country] ?? [];
  const cityIsOther = countryIsOther || cityOther || (city !== "" && !cities.includes(city));

  const pickCountry = (v: string) => {
    setCityOther(false);
    if (v === OTHER) {
      setCountryOther(true);
      onChange("", "");
    } else {
      setCountryOther(false);
      onChange(v, "");
    }
  };

  const pickCity = (v: string) => {
    if (v === OTHER) {
      setCityOther(true);
      onChange(country, "");
    } else {
      setCityOther(false);
      onChange(country, v);
    }
  };

  return (
    <>
      <div className="dev-field">
        <label htmlFor="pb-country">Country</label>
        <select id="pb-country" value={countryIsOther ? OTHER : country} onChange={(e) => pickCountry(e.target.value)}>
          <option value="">Choose a country</option>
          {COUNTRIES.map((c) => (<option key={c} value={c}>{c}</option>))}
          <option value={OTHER}>Other country (type it)</option>
        </select>
        {countryIsOther && (
          <input aria-label="Your country" placeholder="Type your country" value={country} onChange={(e) => onChange(e.target.value, city)} />
        )}
      </div>

      <div className="dev-field">
        <label htmlFor="pb-city">City</label>
        {countryIsOther ? (
          <input id="pb-city" placeholder="Type your city" value={city} onChange={(e) => onChange(country, e.target.value)} />
        ) : (
          <>
            <select id="pb-city" value={cityIsOther ? OTHER : city} disabled={country === ""} onChange={(e) => pickCity(e.target.value)}>
              <option value="">{country === "" ? "Choose a country first" : "Choose a city"}</option>
              {cities.map((c) => (<option key={c} value={c}>{c}</option>))}
              {country !== "" && <option value={OTHER}>Other city (type it)</option>}
            </select>
            {cityIsOther && country !== "" && (
              <input aria-label="Your city" placeholder="Type your city" value={city} onChange={(e) => onChange(country, e.target.value)} />
            )}
          </>
        )}
      </div>
    </>
  );
}
