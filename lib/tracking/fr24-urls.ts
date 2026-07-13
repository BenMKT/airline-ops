export const FR24_HOME_URL = "https://www.flightradar24.com/";

export const STATIONS: Record<string, { name: string; lat: number; lon: number; iata: string }> = {
  EBB: { name: "Entebbe International", lat: 0.0424, lon: 32.4435, iata: "EBB" },
  NBO: { name: "Jomo Kenyatta", lat: -1.3192, lon: 36.9278, iata: "NBO" },
  JNB: { name: "O.R. Tambo", lat: -26.1367, lon: 28.2411, iata: "JNB" },
  DXB: { name: "Dubai International", lat: 25.2532, lon: 55.3657, iata: "DXB" },
};

export function normalizeCallsign(flightNumber: string): string {
  return flightNumber.trim().toLowerCase().replace(/\s+/g, "");
}

export function buildFr24FlightUrl(flightNumber: string): string {
  return `https://www.flightradar24.com/data/flights/${normalizeCallsign(flightNumber)}`;
}

export function buildFr24MapUrl(lat: number, lon: number, zoom = 10): string {
  return `https://www.flightradar24.com/${lat},${lon},${zoom}`;
}

export function buildFr24AirportUrl(iata: string): string {
  return `https://www.flightradar24.com/data/airports/${iata.toLowerCase()}`;
}

export function resolveFr24Url(options: {
  flight?: string | null;
  station?: string | null;
}): string {
  if (options.flight) return buildFr24FlightUrl(options.flight);
  const stationKey = (options.station || "EBB").toUpperCase();
  const station = STATIONS[stationKey] || STATIONS.EBB;
  return buildFr24MapUrl(station.lat, station.lon);
}
