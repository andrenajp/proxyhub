"use client";

import { useState } from "react";
import Link from "next/link";

// Comprehensive locations data
const REGIONS: Record<string, { iso: string; country: string; cities: string[]; flag: string }[]> = {
  "North America": [
    { iso: "US", country: "United States", cities: ["New York", "Los Angeles", "Chicago", "Houston", "Phoenix", "Philadelphia", "San Antonio", "San Diego", "Dallas", "San Jose"], flag: "US" },
    { iso: "CA", country: "Canada", cities: ["Toronto", "Montreal", "Vancouver", "Calgary", "Ottawa"], flag: "CA" },
    { iso: "MX", country: "Mexico", cities: ["Mexico City", "Guadalajara", "Monterrey"], flag: "MX" },
  ],
  "Europe": [
    { iso: "GB", country: "United Kingdom", cities: ["London", "Manchester", "Birmingham", "Leeds", "Glasgow", "Liverpool", "Bristol", "Edinburgh", "Sheffield", "Newcastle"], flag: "GB" },
    { iso: "DE", country: "Germany", cities: ["Berlin", "Munich", "Frankfurt", "Hamburg", "Cologne", "Stuttgart", "Dusseldorf", "Leipzig"], flag: "DE" },
    { iso: "FR", country: "France", cities: ["Paris", "Lyon", "Marseille", "Toulouse", "Nice", "Bordeaux"], flag: "FR" },
    { iso: "NL", country: "Netherlands", cities: ["Amsterdam", "Rotterdam", "The Hague", "Utrecht"], flag: "NL" },
    { iso: "IT", country: "Italy", cities: ["Rome", "Milan", "Naples", "Turin", "Florence"], flag: "IT" },
    { iso: "ES", country: "Spain", cities: ["Madrid", "Barcelona", "Valencia", "Seville"], flag: "ES" },
    { iso: "PL", country: "Poland", cities: ["Warsaw", "Krakow", "Lodz"], flag: "PL" },
    { iso: "SE", country: "Sweden", cities: ["Stockholm", "Gothenburg", "Malmo"], flag: "SE" },
    { iso: "CH", country: "Switzerland", cities: ["Zurich", "Geneva", "Basel"], flag: "CH" },
    { iso: "AT", country: "Austria", cities: ["Vienna", "Graz"], flag: "AT" },
    { iso: "BE", country: "Belgium", cities: ["Brussels", "Antwerp"], flag: "BE" },
    { iso: "PT", country: "Portugal", cities: ["Lisbon", "Porto"], flag: "PT" },
    { iso: "IE", country: "Ireland", cities: ["Dublin", "Cork"], flag: "IE" },
    { iso: "NO", country: "Norway", cities: ["Oslo", "Bergen"], flag: "NO" },
    { iso: "DK", country: "Denmark", cities: ["Copenhagen"], flag: "DK" },
    { iso: "FI", country: "Finland", cities: ["Helsinki"], flag: "FI" },
  ],
  "Asia Pacific": [
    { iso: "JP", country: "Japan", cities: ["Tokyo", "Osaka", "Yokohama", "Nagoya", "Sapporo"], flag: "JP" },
    { iso: "AU", country: "Australia", cities: ["Sydney", "Melbourne", "Brisbane", "Perth", "Adelaide"], flag: "AU" },
    { iso: "SG", country: "Singapore", cities: ["Singapore"], flag: "SG" },
    { iso: "KR", country: "South Korea", cities: ["Seoul", "Busan", "Incheon"], flag: "KR" },
    { iso: "HK", country: "Hong Kong", cities: ["Hong Kong"], flag: "HK" },
    { iso: "IN", country: "India", cities: ["Mumbai", "Delhi", "Bangalore", "Chennai", "Hyderabad"], flag: "IN" },
    { iso: "ID", country: "Indonesia", cities: ["Jakarta", "Surabaya"], flag: "ID" },
    { iso: "TH", country: "Thailand", cities: ["Bangkok"], flag: "TH" },
    { iso: "PH", country: "Philippines", cities: ["Manila"], flag: "PH" },
    { iso: "VN", country: "Vietnam", cities: ["Ho Chi Minh City", "Hanoi"], flag: "VN" },
    { iso: "MY", country: "Malaysia", cities: ["Kuala Lumpur"], flag: "MY" },
    { iso: "NZ", country: "New Zealand", cities: ["Auckland", "Wellington"], flag: "NZ" },
  ],
  "South America": [
    { iso: "BR", country: "Brazil", cities: ["Sao Paulo", "Rio de Janeiro", "Brasilia", "Salvador"], flag: "BR" },
    { iso: "AR", country: "Argentina", cities: ["Buenos Aires", "Cordoba"], flag: "AR" },
    { iso: "CL", country: "Chile", cities: ["Santiago"], flag: "CL" },
    { iso: "CO", country: "Colombia", cities: ["Bogota", "Medellin"], flag: "CO" },
    { iso: "PE", country: "Peru", cities: ["Lima"], flag: "PE" },
  ],
  "Middle East & Africa": [
    { iso: "AE", country: "UAE", cities: ["Dubai", "Abu Dhabi"], flag: "AE" },
    { iso: "IL", country: "Israel", cities: ["Tel Aviv", "Jerusalem"], flag: "IL" },
    { iso: "ZA", country: "South Africa", cities: ["Johannesburg", "Cape Town"], flag: "ZA" },
    { iso: "SA", country: "Saudi Arabia", cities: ["Riyadh", "Jeddah"], flag: "SA" },
    { iso: "TR", country: "Turkey", cities: ["Istanbul", "Ankara"], flag: "TR" },
    { iso: "EG", country: "Egypt", cities: ["Cairo"], flag: "EG" },
  ],
};

export default function LocationsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);

  // Calculate totals
  const allCountries = Object.values(REGIONS).flat();
  const totalCountries = allCountries.length;
  const totalCities = allCountries.reduce((sum, c) => sum + c.cities.length, 0);

  // Filter locations
  const filteredRegions = Object.entries(REGIONS).reduce((acc, [region, countries]) => {
    if (selectedRegion && selectedRegion !== region) return acc;

    const filtered = countries.filter(
      (c) =>
        c.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.iso.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.cities.some((city) => city.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    if (filtered.length > 0) {
      acc[region] = filtered;
    }
    return acc;
  }, {} as typeof REGIONS);

  return (
    <div className="min-h-screen bg-[var(--color-snow)] pt-20">
      {/* Hero Header */}
      <section className="relative bg-[var(--color-void)] grain overflow-hidden">
        <div className="absolute inset-0 grid-pattern opacity-50" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12 py-20 lg:py-28">
          <div className="max-w-3xl">
            <span className="inline-block text-[var(--color-accent)] font-display font-semibold text-sm uppercase tracking-wider mb-4">
              Coverage
            </span>
            <h1 className="font-display text-4xl md:text-6xl lg:text-7xl font-bold text-[var(--color-pure)] leading-[0.95] mb-6">
              Global
              <br />
              <span className="text-[var(--color-slate)]">Locations</span>
            </h1>
            <p className="text-xl text-[var(--color-fog)] max-w-xl mb-8">
              Access proxies from {totalCountries} countries and {totalCities}+ cities worldwide.
            </p>

            {/* Stats */}
            <div className="flex flex-wrap gap-8">
              <div>
                <div className="font-display text-4xl font-bold text-[var(--color-accent)]">{totalCountries}</div>
                <div className="text-[var(--color-fog)] text-sm uppercase tracking-wider">Countries</div>
              </div>
              <div>
                <div className="font-display text-4xl font-bold text-[var(--color-secondary)]">{totalCities}+</div>
                <div className="text-[var(--color-fog)] text-sm uppercase tracking-wider">Cities</div>
              </div>
              <div>
                <div className="font-display text-4xl font-bold text-[var(--color-success)]">50M+</div>
                <div className="text-[var(--color-fog)] text-sm uppercase tracking-wider">IP Addresses</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Search and Filter */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 py-8">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <svg
              className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-slate)]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              placeholder="Search by country, city, or ISO code..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-4 border-brutal bg-[var(--color-pure)] focus:outline-none focus:border-[var(--color-accent)] transition-colors"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 lg:pb-0">
            <button
              onClick={() => setSelectedRegion(null)}
              className={`px-5 py-4 font-display font-semibold text-sm whitespace-nowrap transition-colors border-brutal ${
                !selectedRegion
                  ? "bg-[var(--color-void)] text-[var(--color-pure)] border-[var(--color-accent)]"
                  : "bg-[var(--color-pure)] text-[var(--color-void)] hover:border-[var(--color-accent)]"
              }`}
            >
              All Regions
            </button>
            {Object.keys(REGIONS).map((region) => (
              <button
                key={region}
                onClick={() => setSelectedRegion(region)}
                className={`px-5 py-4 font-display font-semibold text-sm whitespace-nowrap transition-colors border-brutal ${
                  selectedRegion === region
                    ? "bg-[var(--color-void)] text-[var(--color-pure)] border-[var(--color-accent)]"
                    : "bg-[var(--color-pure)] text-[var(--color-void)] hover:border-[var(--color-accent)]"
                }`}
              >
                {region}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Locations Grid */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 pb-16 lg:pb-24">
        {Object.entries(filteredRegions).map(([region, countries]) => (
          <div key={region} className="mb-12">
            <h2 className="font-display text-2xl font-bold text-[var(--color-void)] mb-6 flex items-center">
              <span className="w-1.5 h-8 bg-[var(--color-accent)] mr-4"></span>
              {region}
              <span className="ml-4 text-sm font-normal text-[var(--color-slate)]">
                ({countries.length} countries)
              </span>
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {countries.map((country) => (
                <div
                  key={country.iso}
                  className="bg-[var(--color-pure)] border-brutal p-6 hover:border-[var(--color-accent)] transition-colors group"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <span className="font-display text-2xl font-bold text-[var(--color-accent)]">{country.iso}</span>
                      <div>
                        <h3 className="font-display font-semibold text-[var(--color-void)]">{country.country}</h3>
                      </div>
                    </div>
                    <span className="bg-[var(--color-mist)] text-[var(--color-void)] text-sm font-display font-semibold px-3 py-1">
                      {country.cities.length} cities
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {country.cities.slice(0, 5).map((city) => (
                      <span
                        key={city}
                        className="text-xs bg-[var(--color-snow)] text-[var(--color-slate)] px-2 py-1"
                      >
                        {city}
                      </span>
                    ))}
                    {country.cities.length > 5 && (
                      <span className="text-xs text-[var(--color-slate)] px-2 py-1">
                        +{country.cities.length - 5} more
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {Object.keys(filteredRegions).length === 0 && (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-[var(--color-mist)] flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-[var(--color-slate)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <p className="text-[var(--color-slate)] font-display">No locations found matching &quot;{searchQuery}&quot;</p>
          </div>
        )}
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-br from-[var(--color-accent)] to-[#9EF01A]">
        <div className="max-w-4xl mx-auto px-6 lg:px-12 py-16 lg:py-24 text-center">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-[var(--color-void)] mb-4">
            Need a specific location?
          </h2>
          <p className="text-[var(--color-void)]/70 mb-10 max-w-xl mx-auto">
            We&apos;re constantly expanding our network. Contact us if you need proxies from a
            location not listed here.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              href="/contact"
              className="inline-flex items-center justify-center px-8 py-4 bg-[var(--color-void)] text-[var(--color-pure)] font-display font-semibold border-brutal transition-all hover:translate-x-[-4px] hover:translate-y-[-4px]"
              style={{ boxShadow: "4px 4px 0 var(--color-charcoal)" }}
            >
              Contact Us
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center justify-center px-8 py-4 text-[var(--color-void)] font-display font-semibold border-brutal border-[var(--color-void)] hover:bg-[var(--color-void)] hover:text-[var(--color-pure)] transition-colors"
            >
              View Pricing
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
