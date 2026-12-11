import React, { useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import { COUNTRY_LIST, CountryCode, RegionFilter } from '../data/dingData';
import { CountryFlag } from './BrandVisuals';

interface CountriesViewProps {
  onBack: () => void;
  onPickCountry: (code: CountryCode) => void;
}

const REGIONS: Array<{ id: RegionFilter; label: string }> = [
  { id: 'all', label: 'All Regions' },
  { id: 'africa', label: 'Africa' },
  { id: 'americas', label: 'Americas' },
  { id: 'asia', label: 'Asia' },
  { id: 'europe', label: 'Europe' },
];

export const CountriesView: React.FC<CountriesViewProps> = ({ onBack, onPickCountry }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<RegionFilter>('all');

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredCountries = COUNTRY_LIST.filter((c) => {
    const matchesRegion = regionFilter === 'all' || c.region === regionFilter;
    const matchesSearch = !normalizedQuery || c.searchTerms.includes(normalizedQuery);
    return matchesRegion && matchesSearch;
  });

  return (
    <section className="py-12 bg-light-surface flex-1">
      <div className="max-w-[1200px] mx-auto px-6 flex flex-col gap-6">
        <button
          type="button"
          onClick={onBack}
          className="self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-primary font-label text-label-sm hover:bg-light-surface-variant transition-colors duration-150 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back</span>
        </button>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <span className="self-start px-3 py-1 rounded-full bg-light-surface-variant text-light-primary font-label text-label-sm">
              150+ Countries · 700+ Operators
            </span>
            <h1 className="font-display text-headline-lg text-light-on-surface">
              Send mobile top-up worldwide
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Search by country or operator and click any card to start an instant recharge.
            </p>
          </div>

          <div className="w-full md:w-80 relative flex items-center">
            <Search
              className="w-5 h-5 text-light-on-surface-variant absolute left-3 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search country or operator..."
              aria-label="Search country or operator"
              className="w-full rounded-full bg-light-surface-container-lowest border border-light-outline-variant pl-10 pr-4 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {REGIONS.map((region) => {
            const active = regionFilter === region.id;
            return (
              <button
                key={region.id}
                type="button"
                aria-pressed={active}
                onClick={() => setRegionFilter(region.id)}
                className={`px-3 py-1.5 rounded-full font-label text-label-sm transition-colors duration-150 cursor-pointer ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low'
                }`}
              >
                {region.label}
              </button>
            );
          })}
        </div>

        {filteredCountries.length === 0 ? (
          <div className="rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant p-8 text-center flex flex-col items-center gap-3">
            <p className="font-title text-title-md text-light-on-surface">
              No countries match "{searchQuery}"
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setRegionFilter('all');
              }}
              className="px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
            {filteredCountries.map((country) => (
              <button
                key={country.id}
                type="button"
                onClick={() => onPickCountry(country.id)}
                className="h-full rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant p-4 flex items-center justify-between gap-3 hover:border-light-primary transition-colors duration-150 text-left cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <CountryFlag code={country.id} />
                  <div className="flex flex-col min-w-0">
                    <span className="font-title text-title-md text-light-on-surface truncate">
                      {country.name}
                    </span>
                    <span className="font-body text-body-md text-light-on-surface-variant truncate">
                      {country.operatorsSummary}
                    </span>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full font-label text-label-sm tabular-nums shrink-0 ${
                    country.id === 'ET'
                      ? 'bg-ding-lime text-ding-lime-ink'
                      : 'bg-light-surface-variant text-light-primary'
                  }`}
                >
                  {country.code}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
