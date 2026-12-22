export interface TournamentInfo {
  name: string;
  shortName: string;
  countryCode: string;
  city: string;
  location?: string;
  playerCount?: number;
  type: "regional" | "city_challenge" | "worlds" | "online" | "other";
  date?: string;
  set?: "Origins" | "Unleashed" | "Spiritforged" | "Vendetta" | "Radiance";
  format?: "Conquest" | "Standard";
  hidden?: boolean;
}

export const TOURNAMENTS: Record<string, TournamentInfo> = {
  "Guangzhou Regional Open": {
    name: "Guangzhou Regional Open",
    shortName: "Guangzhou RO",
    countryCode: "CN",
    city: "Guangzhou",
    location: "Guangzhou, Chine",
    playerCount: 506,
    type: "regional",
    date: "2025-08-24",
    set: "Origins",
    format: "Conquest",
  },
  "Chongqing Regional Open": {
    name: "Chongqing Regional Open",
    shortName: "Chongqing RO",
    countryCode: "CN",
    city: "Chongqing",
    location: "Chongqing, Chine",
    playerCount: 507,
    type: "regional",
    date: "2025-09-07",
    set: "Origins",
    format: "Conquest",
  },
  "Beijing Regional Open": {
    name: "Beijing Regional Open",
    shortName: "Beijing RO",
    countryCode: "CN",
    city: "Beijing",
    location: "Beijing, Chine",
    playerCount: 509,
    type: "regional",
    date: "2025-08-31",
    set: "Origins",
    format: "Conquest",
  },
  "Beijing Regional Open Day 1": {
    name: "Beijing Regional Open Day 1",
    shortName: "Beijing RO D1",
    countryCode: "CN",
    city: "Beijing",
    location: "Beijing, Chine",
    playerCount: 512,
    type: "regional",
    date: "2025-08-30",
    set: "Origins",
    format: "Conquest",
    hidden: true,
  },
  "Shanghai National Open": {
    name: "Shanghai National Open",
    shortName: "Shanghai NO",
    countryCode: "CN",
    city: "Shanghai",
    location: "Shanghai, Chine",
    playerCount: 2048,
    type: "regional",
    date: "2025-11-02",
    set: "Origins",
    format: "Conquest",
  },
  "Shanghai City Challenge": {
    name: "Shanghai City Challenge",
    shortName: "Shanghai CC",
    countryCode: "CN",
    city: "Shanghai",
    location: "Shanghai, Chine",
    playerCount: 128,
    type: "city_challenge",
    date: "2025-11-23",
    set: "Origins",
    format: "Standard",
  },
  "Houston Regional Qualifier": {
    name: "Houston Regional Qualifier 2025",
    shortName: "Houston RQ",
    countryCode: "US",
    city: "Houston",
    location: "Houston, TX, USA",
    playerCount: 1347,
    type: "regional",
    date: "2025-12-07",
    set: "Origins",
    format: "Conquest",
  },
  "Bologna Regional Qualifier": {
    name: "Bologna Regional Qualifier 2026",
    shortName: "Bologna RQ",
    countryCode: "IT",
    city: "Bologna",
    location: "Bologna, Italie",
    playerCount: 1719,
    type: "regional",
    date: "2026-02-21",
    set: "Spiritforged",
    format: "Conquest",
  },
  "Las Vegas Regional Qualifier": {
    name: "Las Vegas Regional Qualifier 2026",
    shortName: "Vegas RQ",
    countryCode: "US",
    city: "Las Vegas",
    location: "Las Vegas, NV, USA",
    playerCount: 1670,
    type: "regional",
    date: "2026-03-01",
    set: "Spiritforged",
    format: "Conquest",
  },
  "Shenzhen National Open S2": {
    name: "Shenzhen National Open S2",
    shortName: "Shenzhen NO S2",
    countryCode: "CN",
    city: "Shenzhen",
    location: "Shenzhen, Chine",
    playerCount: 2048,
    type: "regional",
    date: "2026-03-22",
    set: "Spiritforged",
    format: "Conquest",
  },
  "Sydney RQ 2026": {
    name: "Sydney Regional Qualifier 2026",
    shortName: "Sydney RQ",
    countryCode: "AU",
    city: "Sydney",
    location: "Sydney, Australie",
    playerCount: 1405,
    type: "regional",
    date: "2026-03-22",
    set: "Unleashed",
    format: "Conquest",
  },
  "Lille Regional Qualifier": {
    name: "Lille Regional Qualifier 2026",
    shortName: "Lille RQ",
    countryCode: "FR",
    city: "Lille",
    location: "Lille, France",
    playerCount: 1949,
    type: "regional",
    date: "2026-04-18",
    set: "Spiritforged",
    format: "Conquest",
  },
  "Atlanta Regional Qualifier": {
    name: "Atlanta Regional Qualifier 2026",
    shortName: "Atlanta RQ",
    countryCode: "US",
    city: "Atlanta",
    location: "Atlanta, USA",
    playerCount: 1832,
    type: "regional",
    date: "2026-04-25",
    set: "Spiritforged",
    format: "Conquest",
  },
  "Xi'an Regional Open S3": {
    name: "Xi'an Regional Open S3",
    shortName: "Xi'an RO S3",
    countryCode: "CN",
    city: "Xi'an",
    location: "Xi'an, Chine",
    playerCount: 640,
    type: "regional",
    date: "2026-05-24",
    set: "Unleashed",
    format: "Conquest",
  },
  "Fuzhou Regional Qualifier": {
    name: "Fuzhou Regional Qualifier",
    shortName: "Fuzhou RQ",
    countryCode: "CN",
    city: "Fuzhou",
    location: "Fuzhou, Chine",
    playerCount: 800,
    type: "regional",
    date: "2026-01-15",
    set: "Spiritforged",
    format: "Conquest",
  },
  "Suzhou Regional Qualifier": {
    name: "Suzhou Regional Qualifier",
    shortName: "Suzhou RQ",
    countryCode: "CN",
    city: "Suzhou",
    location: "Suzhou, Chine",
    playerCount: 800,
    type: "regional",
    date: "2026-05-10",
    set: "Unleashed",
    format: "Conquest",
  },
  "S3 Tianjin Regional Open (2026-06-07)": {
    name: "S3 Tianjin Regional Open",
    shortName: "Tianjin RO S3",
    countryCode: "CN",
    city: "Tianjin",
    location: "Tianjin, Chine",
    playerCount: 640,
    type: "regional",
    date: "2026-06-07",
    set: "Unleashed",
    format: "Conquest",
  },
  "S3 Changsha Regional Open (2026-06-14)": {
    name: "S3 Changsha Regional Open",
    shortName: "Changsha RO S3",
    countryCode: "CN",
    city: "Changsha",
    location: "Changsha, Chine",
    playerCount: 640,
    type: "regional",
    date: "2026-06-14",
    set: "Unleashed",
    format: "Conquest",
  },
  "RQ Utrecht 2026": {
    name: "Utrecht Regional Qualifier 2026",
    shortName: "Utrecht RQ",
    countryCode: "NL",
    city: "Utrecht",
    location: "Utrecht, Pays-Bas",
    playerCount: 1953,
    type: "regional",
    date: "2026-06-13",
    set: "Unleashed",
    format: "Conquest",
  },
  "RQ Vancouver 2026": {
    name: "Vancouver Regional Qualifier 2026",
    shortName: "Vancouver RQ",
    countryCode: "CA",
    city: "Vancouver",
    location: "Vancouver, Canada",
    playerCount: 1833,
    type: "regional",
    date: "2026-05-30",
    set: "Unleashed",
    format: "Conquest",
  },
  "S3 National Open (2026-07-19)": {
    name: "S3 National Open",
    shortName: "National Open S3",
    countryCode: "CN",
    city: "Chine",
    location: "Chine",
    playerCount: 2048,
    type: "regional",
    date: "2026-07-19",
    set: "Unleashed",
    format: "Conquest",
  },
  "RQ Hartford 2026": {
    name: "Hartford Regional Qualifier 2026",
    shortName: "Hartford RQ",
    countryCode: "US",
    city: "Hartford",
    location: "Hartford, CT, USA",
    playerCount: 1953,
    type: "regional",
    date: "2026-06-20",
    set: "Unleashed",
    format: "Conquest",
  },

  // ── 25 tournois CN Spiritforged scrapés le 31 mai (clé = tournamentContext exact, nom unique avec date) ──
  "S2 Regional Open Chengdu (2026-01-25)": { name: "S2 Regional Open Chengdu", shortName: "Chengdu RO S2", countryCode: "CN", city: "Chengdu", location: "Chengdu, Chine", playerCount: 512, type: "regional", date: "2026-01-25", set: "Spiritforged", format: "Conquest" },
  "S2 Regional Open - Dalian (2026-02-01)": { name: "S2 Regional Open Dalian", shortName: "Dalian RO S2", countryCode: "CN", city: "Dalian", location: "Dalian, Chine", playerCount: 510, type: "regional", date: "2026-02-01", set: "Spiritforged", format: "Conquest" },
  "S2 Regional Open - Nanjing (2026-02-08)": { name: "S2 Regional Open Nanjing", shortName: "Nanjing RO S2", countryCode: "CN", city: "Nanjing", location: "Nanjing, Chine", playerCount: 508, type: "regional", date: "2026-02-08", set: "Spiritforged", format: "Conquest" },
  "S2 Shanghai City Challenge (2026-03-15)": { name: "S2 Shanghai City Challenge (15 mars)", shortName: "Shanghai CC", countryCode: "CN", city: "Shanghai", location: "Shanghai, Chine", playerCount: 128, type: "city_challenge", date: "2026-03-15", set: "Spiritforged", format: "Standard" },
  "S2 Hangzhou City Challenge (2026-03-08)": { name: "S2 Hangzhou City Challenge", shortName: "Hangzhou CC", countryCode: "CN", city: "Hangzhou", location: "Hangzhou, Chine", playerCount: 128, type: "city_challenge", date: "2026-03-08", set: "Spiritforged", format: "Standard" },
  "S2 Guangzhou City Challenge (2026-03-08)": { name: "S2 Guangzhou City Challenge", shortName: "Guangzhou CC", countryCode: "CN", city: "Guangzhou", location: "Guangzhou, Chine", playerCount: 128, type: "city_challenge", date: "2026-03-08", set: "Spiritforged", format: "Standard" },
  "S2 Shanghai City Challenge (2026-03-07)": { name: "S2 Shanghai City Challenge (7 mars)", shortName: "Shanghai CC", countryCode: "CN", city: "Shanghai", location: "Shanghai, Chine", playerCount: 128, type: "city_challenge", date: "2026-03-07", set: "Spiritforged", format: "Standard" },
  "Guangzhou City Challenge (2026-02-07)": { name: "Guangzhou City Challenge (7 fév)", shortName: "Guangzhou CC", countryCode: "CN", city: "Guangzhou", location: "Guangzhou, Chine", playerCount: 128, type: "city_challenge", date: "2026-02-07", set: "Spiritforged", format: "Standard" },
  "Shanghai City Challenge (2026-01-31)": { name: "Shanghai City Challenge (31 jan)", shortName: "Shanghai CC", countryCode: "CN", city: "Shanghai", location: "Shanghai, Chine", playerCount: 128, type: "city_challenge", date: "2026-01-31", set: "Spiritforged", format: "Standard" },
  "Shanghai City Challenge (2026-01-24)": { name: "Shanghai City Challenge (24 jan)", shortName: "Shanghai CC", countryCode: "CN", city: "Shanghai", location: "Shanghai, Chine", playerCount: 128, type: "city_challenge", date: "2026-01-24", set: "Spiritforged", format: "Standard" },
  "Guangzhou City Challenge (2026-01-11)": { name: "Guangzhou City Challenge (11 jan)", shortName: "Guangzhou CC", countryCode: "CN", city: "Guangzhou", location: "Guangzhou, Chine", playerCount: 128, type: "city_challenge", date: "2026-01-11", set: "Spiritforged", format: "Standard" },
  "Shenyang City Challenge (2026-01-10)": { name: "Shenyang City Challenge", shortName: "Shenyang CC", countryCode: "CN", city: "Shenyang", location: "Shenyang, Chine", playerCount: 128, type: "city_challenge", date: "2026-01-10", set: "Spiritforged", format: "Standard" },
  "Shanghai City Challenge (2026-01-02)": { name: "Shanghai City Challenge (2 jan)", shortName: "Shanghai CC", countryCode: "CN", city: "Shanghai", location: "Shanghai, Chine", playerCount: 128, type: "city_challenge", date: "2026-01-02", set: "Spiritforged", format: "Standard" },
  "Fuzhou City Challenge (2026-01-02)": { name: "Fuzhou City Challenge (2 jan)", shortName: "Fuzhou CC", countryCode: "CN", city: "Fuzhou", location: "Fuzhou, Chine", playerCount: 128, type: "city_challenge", date: "2026-01-02", set: "Spiritforged", format: "Standard" },
  "Shenzhen City Challenge (2026-01-01)": { name: "Shenzhen City Challenge (1 jan)", shortName: "Shenzhen CC", countryCode: "CN", city: "Shenzhen", location: "Shenzhen, Chine", playerCount: 128, type: "city_challenge", date: "2026-01-01", set: "Spiritforged", format: "Standard" },
  "Wuhan City Challenge (2025-12-27)": { name: "Wuhan City Challenge", shortName: "Wuhan CC", countryCode: "CN", city: "Wuhan", location: "Wuhan, Chine", playerCount: 128, type: "city_challenge", date: "2025-12-27", set: "Spiritforged", format: "Standard" },
  "Shanghai City Challenge (2025-12-27)": { name: "Shanghai City Challenge (27 déc)", shortName: "Shanghai CC", countryCode: "CN", city: "Shanghai", location: "Shanghai, Chine", playerCount: 128, type: "city_challenge", date: "2025-12-27", set: "Spiritforged", format: "Standard" },
  "Fuzhou City Challenge (2025-12-27)": { name: "Fuzhou City Challenge (27 déc)", shortName: "Fuzhou CC", countryCode: "CN", city: "Fuzhou", location: "Fuzhou, Chine", playerCount: 128, type: "city_challenge", date: "2025-12-27", set: "Spiritforged", format: "Standard" },
  "Shenzhen City Challenge (2025-12-27)": { name: "Shenzhen City Challenge (27 déc)", shortName: "Shenzhen CC", countryCode: "CN", city: "Shenzhen", location: "Shenzhen, Chine", playerCount: 128, type: "city_challenge", date: "2025-12-27", set: "Spiritforged", format: "Standard" },
  "Guangzhou City Challenge (2025-12-28)": { name: "Guangzhou City Challenge (28 déc)", shortName: "Guangzhou CC", countryCode: "CN", city: "Guangzhou", location: "Guangzhou, Chine", playerCount: 128, type: "city_challenge", date: "2025-12-28", set: "Spiritforged", format: "Standard" },
  "Nanjing City Challenge (2025-12-28)": { name: "Nanjing City Challenge", shortName: "Nanjing CC", countryCode: "CN", city: "Nanjing", location: "Nanjing, Chine", playerCount: 128, type: "city_challenge", date: "2025-12-28", set: "Spiritforged", format: "Standard" },
  "Shanghai City Challenge (2025-12-20)": { name: "Shanghai City Challenge (20 déc)", shortName: "Shanghai CC", countryCode: "CN", city: "Shanghai", location: "Shanghai, Chine", playerCount: 128, type: "city_challenge", date: "2025-12-20", set: "Spiritforged", format: "Standard" },
  "Hangzhou City Challenge (2025-12-20)": { name: "Hangzhou City Challenge", shortName: "Hangzhou CC", countryCode: "CN", city: "Hangzhou", location: "Hangzhou, Chine", playerCount: 128, type: "city_challenge", date: "2025-12-20", set: "Spiritforged", format: "Standard" },
  "Shenzhen City Challenge (2025-12-21)": { name: "Shenzhen City Challenge (21 déc)", shortName: "Shenzhen CC", countryCode: "CN", city: "Shenzhen", location: "Shenzhen, Chine", playerCount: 128, type: "city_challenge", date: "2025-12-21", set: "Spiritforged", format: "Standard" },
  "Guangzhou City Challenge (2025-12-20)": { name: "Guangzhou City Challenge (20 déc)", shortName: "Guangzhou CC", countryCode: "CN", city: "Guangzhou", location: "Guangzhou, Chine", playerCount: 128, type: "city_challenge", date: "2025-12-20", set: "Spiritforged", format: "Standard" },

  // ── 47 tournois ajoutés v3 (25 S3 Unleashed + Hangzhou RO + 21 CC Origins) ──
  "S3 Guangzhou City Challenge (2026-05-30)": { name: "S3 Guangzhou City Challenge (2026-05-30)", shortName: "Guangzhou CC", countryCode: "CN", city: "Guangzhou", location: "Guangzhou, Chine", playerCount: 128, type: "city_challenge", date: "2026-05-30", set: "Unleashed", format: "Standard" },
  "S3 Shanghai City Challenge (2026-05-24)": { name: "S3 Shanghai City Challenge (2026-05-24)", shortName: "Shanghai CC", countryCode: "CN", city: "Shanghai", location: "Shanghai, Chine", playerCount: 128, type: "city_challenge", date: "2026-05-24", set: "Unleashed", format: "Standard" },
  "S3 Guangzhou City Challenge (2026-05-17)": { name: "S3 Guangzhou City Challenge (2026-05-17)", shortName: "Guangzhou CC", countryCode: "CN", city: "Guangzhou", location: "Guangzhou, Chine", playerCount: 128, type: "city_challenge", date: "2026-05-17", set: "Unleashed", format: "Standard" },
  "S3 Shenzhen City Challenge (2026-05-16)": { name: "S3 Shenzhen City Challenge (2026-05-16)", shortName: "Shenzhen CC", countryCode: "CN", city: "Shenzhen", location: "Shenzhen, Chine", playerCount: 128, type: "city_challenge", date: "2026-05-16", set: "Unleashed", format: "Standard" },
  "S3 Shanghai City Challenge (2026-05-10)": { name: "S3 Shanghai City Challenge (2026-05-10)", shortName: "Shanghai CC", countryCode: "CN", city: "Shanghai", location: "Shanghai, Chine", playerCount: 128, type: "city_challenge", date: "2026-05-10", set: "Unleashed", format: "Standard" },
  "S3 Shenzhen City Challenge (2026-05-05)": { name: "S3 Shenzhen City Challenge (2026-05-05)", shortName: "Shenzhen CC", countryCode: "CN", city: "Shenzhen", location: "Shenzhen, Chine", playerCount: 128, type: "city_challenge", date: "2026-05-05", set: "Unleashed", format: "Standard" },
  "S3 Guangzhou City Challenge (2026-05-04)": { name: "S3 Guangzhou City Challenge (2026-05-04)", shortName: "Guangzhou CC", countryCode: "CN", city: "Guangzhou", location: "Guangzhou, Chine", playerCount: 128, type: "city_challenge", date: "2026-05-04", set: "Unleashed", format: "Standard" },
  "S3 Shenzhen City Challenge (2026-05-04)": { name: "S3 Shenzhen City Challenge (2026-05-04)", shortName: "Shenzhen CC", countryCode: "CN", city: "Shenzhen", location: "Shenzhen, Chine", playerCount: 128, type: "city_challenge", date: "2026-05-04", set: "Unleashed", format: "Standard" },
  "S3 Shanghai City Challenge (2026-05-04)": { name: "S3 Shanghai City Challenge (2026-05-04)", shortName: "Shanghai CC", countryCode: "CN", city: "Shanghai", location: "Shanghai, Chine", playerCount: 128, type: "city_challenge", date: "2026-05-04", set: "Unleashed", format: "Standard" },
  "S3 Beijing City Challenge (2026-05-03)": { name: "S3 Beijing City Challenge (2026-05-03)", shortName: "Beijing CC", countryCode: "CN", city: "Beijing", location: "Beijing, Chine", playerCount: 128, type: "city_challenge", date: "2026-05-03", set: "Unleashed", format: "Standard" },
  "S3 Shanghai City Challenge (2026-05-02)": { name: "S3 Shanghai City Challenge (2026-05-02)", shortName: "Shanghai CC", countryCode: "CN", city: "Shanghai", location: "Shanghai, Chine", playerCount: 128, type: "city_challenge", date: "2026-05-02", set: "Unleashed", format: "Standard" },
  "S3 Fuzhou City Challenge (2026-04-26)": { name: "S3 Fuzhou City Challenge (2026-04-26)", shortName: "Fuzhou CC", countryCode: "CN", city: "Fuzhou", location: "Fuzhou, Chine", playerCount: 128, type: "city_challenge", date: "2026-04-26", set: "Unleashed", format: "Standard" },
  "S3 Beijing City Challenge (2026-04-25)": { name: "S3 Beijing City Challenge (2026-04-25)", shortName: "Beijing CC", countryCode: "CN", city: "Beijing", location: "Beijing, Chine", playerCount: 128, type: "city_challenge", date: "2026-04-25", set: "Unleashed", format: "Standard" },
  "S3 Guangzhou City Challenge (2026-04-25)": { name: "S3 Guangzhou City Challenge (2026-04-25)", shortName: "Guangzhou CC", countryCode: "CN", city: "Guangzhou", location: "Guangzhou, Chine", playerCount: 128, type: "city_challenge", date: "2026-04-25", set: "Unleashed", format: "Standard" },
  "S3 Shanghai City Challenge (2026-04-25)": { name: "S3 Shanghai City Challenge (2026-04-25)", shortName: "Shanghai CC", countryCode: "CN", city: "Shanghai", location: "Shanghai, Chine", playerCount: 128, type: "city_challenge", date: "2026-04-25", set: "Unleashed", format: "Standard" },
  "S3 Chengdu City Challenge (2026-04-25)": { name: "S3 Chengdu City Challenge (2026-04-25)", shortName: "Chengdu CC", countryCode: "CN", city: "Chengdu", location: "Chengdu, Chine", playerCount: 128, type: "city_challenge", date: "2026-04-25", set: "Unleashed", format: "Standard" },
  "S3 Changzhou City Challenge (2026-04-25)": { name: "S3 Changzhou City Challenge (2026-04-25)", shortName: "Changzhou CC", countryCode: "CN", city: "Changzhou", location: "Changzhou, Chine", playerCount: 128, type: "city_challenge", date: "2026-04-25", set: "Unleashed", format: "Standard" },
  "S3 Wuhan City Challenge (2026-04-25)": { name: "S3 Wuhan City Challenge (2026-04-25)", shortName: "Wuhan CC", countryCode: "CN", city: "Wuhan", location: "Wuhan, Chine", playerCount: 128, type: "city_challenge", date: "2026-04-25", set: "Unleashed", format: "Standard" },
  "S3 Shenyang City Challenge (2026-04-26)": { name: "S3 Shenyang City Challenge (2026-04-26)", shortName: "Shenyang CC", countryCode: "CN", city: "Shenyang", location: "Shenyang, Chine", playerCount: 128, type: "city_challenge", date: "2026-04-26", set: "Unleashed", format: "Standard" },
  "S3 Hangzhou City Challenge (2026-04-19)": { name: "S3 Hangzhou City Challenge (2026-04-19)", shortName: "Hangzhou CC", countryCode: "CN", city: "Hangzhou", location: "Hangzhou, Chine", playerCount: 128, type: "city_challenge", date: "2026-04-19", set: "Unleashed", format: "Standard" },
  "S3 Guangzhou City Challenge (2026-04-19)": { name: "S3 Guangzhou City Challenge (2026-04-19)", shortName: "Guangzhou CC", countryCode: "CN", city: "Guangzhou", location: "Guangzhou, Chine", playerCount: 128, type: "city_challenge", date: "2026-04-19", set: "Unleashed", format: "Standard" },
  "S3 Tianjin City Challenge (2026-04-19)": { name: "S3 Tianjin City Challenge (2026-04-19)", shortName: "Tianjin CC", countryCode: "CN", city: "Tianjin", location: "Tianjin, Chine", playerCount: 128, type: "city_challenge", date: "2026-04-19", set: "Unleashed", format: "Standard" },
  "S3 Shanghai City Challenge (2026-04-19)": { name: "S3 Shanghai City Challenge (2026-04-19)", shortName: "Shanghai CC", countryCode: "CN", city: "Shanghai", location: "Shanghai, Chine", playerCount: 128, type: "city_challenge", date: "2026-04-19", set: "Unleashed", format: "Standard" },
  "S3 Nanjing City Challenge (2026-04-18)": { name: "S3 Nanjing City Challenge (2026-04-18)", shortName: "Nanjing CC", countryCode: "CN", city: "Nanjing", location: "Nanjing, Chine", playerCount: 128, type: "city_challenge", date: "2026-04-18", set: "Unleashed", format: "Standard" },
  "S3 Shenzhen City Challenge (2026-04-18)": { name: "S3 Shenzhen City Challenge (2026-04-18)", shortName: "Shenzhen CC", countryCode: "CN", city: "Shenzhen", location: "Shenzhen, Chine", playerCount: 128, type: "city_challenge", date: "2026-04-18", set: "Unleashed", format: "Standard" },

  // S4, les premiers tournois joués en Vendetta. Le set est relevé sur la page
  // riftdecks de chaque tournoi (champ « META »), pas déduit de la date : six
  // tournois s'étaient retrouvés dans le mauvais set en juillet pour l'avoir
  // deviné, ce qui fausse toutes les tier lists.
  "S4 Fuzhou City Challenge (2026-08-09)": { name: "S4 Fuzhou City Challenge", shortName: "Fuzhou CC", countryCode: "CN", city: "Fuzhou", location: "Fuzhou, Chine", playerCount: 128, type: "city_challenge", date: "2026-08-09", set: "Vendetta", format: "Standard" },
  "S4 Hangzhou City Challenge (2026-08-09)": { name: "S4 Hangzhou City Challenge", shortName: "Hangzhou CC", countryCode: "CN", city: "Hangzhou", location: "Hangzhou, Chine", playerCount: 124, type: "city_challenge", date: "2026-08-09", set: "Vendetta", format: "Standard" },
  "S4 Guangzhou City Challenge (2026-08-09)": { name: "S4 Guangzhou City Challenge", shortName: "Guangzhou CC", countryCode: "CN", city: "Guangzhou", location: "Guangzhou, Chine", playerCount: 128, type: "city_challenge", date: "2026-08-09", set: "Vendetta", format: "Standard" },
  "S4 Chengdu City Challenge (2026-08-08)": { name: "S4 Chengdu City Challenge", shortName: "Chengdu CC", countryCode: "CN", city: "Chengdu", location: "Chengdu, Chine", playerCount: 128, type: "city_challenge", date: "2026-08-08", set: "Vendetta", format: "Standard" },
  "S4 Beijing City Challenge (2026-08-08)": { name: "S4 Beijing City Challenge", shortName: "Beijing CC", countryCode: "CN", city: "Beijing", location: "Pékin, Chine", playerCount: 128, type: "city_challenge", date: "2026-08-08", set: "Vendetta", format: "Standard" },
  "S4 Shanghai City Challenge (2026-08-08)": { name: "S4 Shanghai City Challenge", shortName: "Shanghai CC", countryCode: "CN", city: "Shanghai", location: "Shanghai, Chine", playerCount: 128, type: "city_challenge", date: "2026-08-08", set: "Vendetta", format: "Standard" },
  "S4 Shenzhen City Challenge (2026-08-08)": { name: "S4 Shenzhen City Challenge", shortName: "Shenzhen CC", countryCode: "CN", city: "Shenzhen", location: "Shenzhen, Chine", playerCount: 128, type: "city_challenge", date: "2026-08-08", set: "Vendetta", format: "Standard" },
  "S4 Wuhan City Challenge (2026-08-08)": { name: "S4 Wuhan City Challenge", shortName: "Wuhan CC", countryCode: "CN", city: "Wuhan", location: "Wuhan, Chine", playerCount: 114, type: "city_challenge", date: "2026-08-08", set: "Vendetta", format: "Standard" },
  "S4 Nanjing City Challenge (2026-08-15)": { name: "S4 Nanjing City Challenge", shortName: "Nanjing CC", countryCode: "CN", city: "Nanjing", location: "Nanjing, Chine", playerCount: 128, type: "city_challenge", date: "2026-08-15", set: "Vendetta", format: "Standard" },
  "S4 Beijing City Challenge (2026-08-15)": { name: "S4 Beijing City Challenge", shortName: "Beijing CC", countryCode: "CN", city: "Beijing", location: "Pékin, Chine", playerCount: 128, type: "city_challenge", date: "2026-08-15", set: "Vendetta", format: "Standard" },
  "S4 Shanghai City Challenge (2026-08-16)": { name: "S4 Shanghai City Challenge", shortName: "Shanghai CC", countryCode: "CN", city: "Shanghai", location: "Shanghai, Chine", playerCount: 128, type: "city_challenge", date: "2026-08-16", set: "Vendetta", format: "Standard" },
  "S4 Shenyang City Challenge (2026-08-16)": { name: "S4 Shenyang City Challenge", shortName: "Shenyang CC", countryCode: "CN", city: "Shenyang", location: "Shenyang, Chine", playerCount: 128, type: "city_challenge", date: "2026-08-16", set: "Vendetta", format: "Standard" },
  "S4 Qingdao City Challenge (2026-08-16)": { name: "S4 Qingdao City Challenge", shortName: "Qingdao CC", countryCode: "CN", city: "Qingdao", location: "Qingdao, Chine", playerCount: 115, type: "city_challenge", date: "2026-08-16", set: "Vendetta", format: "Standard" },
  "S4 Tianjin City Challenge (2026-08-16)": { name: "S4 Tianjin City Challenge", shortName: "Tianjin CC", countryCode: "CN", city: "Tianjin", location: "Tianjin, Chine", playerCount: 101, type: "city_challenge", date: "2026-08-16", set: "Vendetta", format: "Standard" },
  // Relevés sur hexgate.cn le 24 août, seule source qui les publie. `playerCount`
  // est le nombre d'inscrits annoncé par la source ; le site publie moins de
  // listes, celles dont le Champion désigné est identifiable.
  "S4 Beijing City Challenge (2026-08-23)": { name: "S4 Beijing City Challenge", shortName: "Beijing CC", countryCode: "CN", city: "Beijing", location: "Pékin, Chine", playerCount: 123, type: "city_challenge", date: "2026-08-23", set: "Vendetta", format: "Standard" },
  "S4 Shenzhen City Challenge (2026-08-23)": { name: "S4 Shenzhen City Challenge", shortName: "Shenzhen CC", countryCode: "CN", city: "Shenzhen", location: "Shenzhen, Chine", playerCount: 128, type: "city_challenge", date: "2026-08-23", set: "Vendetta", format: "Standard" },
  "S4 Guangzhou City Challenge (2026-08-16)": { name: "S4 Guangzhou City Challenge", shortName: "Guangzhou CC", countryCode: "CN", city: "Guangzhou", location: "Guangzhou, Chine", playerCount: 128, type: "city_challenge", date: "2026-08-16", set: "Vendetta", format: "Standard" },
  "S4 Shanghai City Challenge (2026-08-22)": { name: "S4 Shanghai City Challenge", shortName: "Shanghai CC", countryCode: "CN", city: "Shanghai", location: "Shanghai, Chine", playerCount: 128, type: "city_challenge", date: "2026-08-22", set: "Vendetta", format: "Standard" },
  "S4 Shanghai City Challenge (2026-09-05)": { name: "S4 Shanghai City Challenge", shortName: "Shanghai CC", countryCode: "CN", city: "Shanghai", location: "Shanghai, Chine", playerCount: 128, type: "city_challenge", date: "2026-09-05", set: "Vendetta", format: "Standard" },
  "S4 Guangzhou City Challenge (2026-09-05)": { name: "S4 Guangzhou City Challenge", shortName: "Guangzhou CC", countryCode: "CN", city: "Guangzhou", location: "Guangzhou, Chine", playerCount: 128, type: "city_challenge", date: "2026-09-05", set: "Vendetta", format: "Standard" },
  "S4 Guangzhou City Challenge (2026-08-22)": { name: "S4 Guangzhou City Challenge", shortName: "Guangzhou CC", countryCode: "CN", city: "Guangzhou", location: "Guangzhou, Chine", playerCount: 128, type: "city_challenge", date: "2026-08-22", set: "Vendetta", format: "Standard" },
  "S4 Suzhou City Challenge (2026-08-23)": { name: "S4 Suzhou City Challenge", shortName: "Suzhou CC", countryCode: "CN", city: "Suzhou", location: "Suzhou, Chine", playerCount: 110, type: "city_challenge", date: "2026-08-23", set: "Vendetta", format: "Standard" },
  // Pas une City Challenge : une épreuve de boutique relevée sur hexgate, gardée
  // parce qu'elle fait 109 joueurs, dans la fourchette des City Challenge publiées
  // (101 à 128). Les quatre autres épreuves chinoises absentes du site font 64 à
  // 93 joueurs et restent dehors.
  "Dongguan Manbo Cup (2026-08-08)": { name: "Dongguan Manbo Cup", shortName: "Dongguan Manbo Cup", countryCode: "CN", city: "Dongguan", location: "Dongguan, Chine", playerCount: 109, type: "city_challenge", date: "2026-08-08", set: "Vendetta", format: "Standard" },
  "Riftbound Showdown Ottawa (2026-08-08)": { name: "Riftbound Showdown Ottawa", shortName: "Ottawa Showdown", countryCode: "CA", city: "Ottawa", location: "Ottawa, Canada", playerCount: 594, type: "regional", date: "2026-08-08", set: "Vendetta", format: "Standard" },
  // Les deux premiers tournois Radiance du site. Effectifs relevés sur la page
  // riftdecks (« N Players »), pas le nombre de listes publiées.
  "Riftbound Showdown Sacramento (2026-10-24)": { name: "Riftbound Showdown Sacramento", shortName: "Sacramento Showdown", countryCode: "US", city: "Sacramento", location: "Sacramento, CA, USA", playerCount: 755, type: "regional", date: "2026-10-24", set: "Radiance", format: "Standard" },
  "Riftbound Showdown Melbourne (2026-10-23)": { name: "Riftbound Showdown Melbourne", shortName: "Melbourne Showdown", countryCode: "AU", city: "Melbourne", location: "Melbourne, Australie", playerCount: 251, type: "regional", date: "2026-10-23", set: "Radiance", format: "Standard" },
  // Repéré le 19 novembre dans la tier list de riftbound.gg : il manquait au site.
  "Riftbound Showdown Orlando (2026-11-01)": { name: "Riftbound Showdown Orlando", shortName: "Orlando Showdown", countryCode: "US", city: "Orlando", location: "Orlando, FL, USA", playerCount: 556, type: "regional", date: "2026-11-01", set: "Radiance", format: "Standard" },
  // Relevés le 30 novembre, les premiers Showdowns joués après le ban du 23.
  "Riftbound Showdown Manila (2026-11-27)": { name: "Riftbound Showdown Manila", shortName: "Manila Showdown", countryCode: "PH", city: "Manila", location: "Manille, Philippines", playerCount: 513, type: "regional", date: "2026-11-27", set: "Radiance", format: "Standard" },
  "Riftbound Showdown Budapest (2026-11-28)": { name: "Riftbound Showdown Budapest", shortName: "Budapest Showdown", countryCode: "HU", city: "Budapest", location: "Budapest, Hongrie", playerCount: 545, type: "regional", date: "2026-11-28", set: "Radiance", format: "Standard" },
  // Les quatre premières City Challenge S5 (Radiance) de hexgate, le 31 octobre.
  "S5 Shenyang City Challenge (2026-10-31)": { name: "S5 Shenyang City Challenge", shortName: "Shenyang CC", countryCode: "CN", city: "Shenyang", location: "Shenyang, Chine", playerCount: 111, type: "city_challenge", date: "2026-10-31", set: "Radiance", format: "Standard" },
  "S5 Suzhou City Challenge (2026-10-31)": { name: "S5 Suzhou City Challenge", shortName: "Suzhou CC", countryCode: "CN", city: "Suzhou", location: "Suzhou, Chine", playerCount: 128, type: "city_challenge", date: "2026-10-31", set: "Radiance", format: "Standard" },
  "S5 Shenzhen City Challenge (2026-10-31)": { name: "S5 Shenzhen City Challenge", shortName: "Shenzhen CC", countryCode: "CN", city: "Shenzhen", location: "Shenzhen, Chine", playerCount: 128, type: "city_challenge", date: "2026-10-31", set: "Radiance", format: "Standard" },
  "S5 Fuzhou City Challenge (2026-10-31)": { name: "S5 Fuzhou City Challenge", shortName: "Fuzhou CC", countryCode: "CN", city: "Fuzhou", location: "Fuzhou, Chine", playerCount: 115, type: "city_challenge", date: "2026-10-31", set: "Radiance", format: "Standard" },
  // Relevé du 7 novembre : 295 à 297. Xi'an (294, 72 joueurs) reste dehors.
  "S5 Beijing City Challenge (2026-10-31)": { name: "S5 Beijing City Challenge", shortName: "Beijing CC", countryCode: "CN", city: "Beijing", location: "Beijing, Chine", playerCount: 128, type: "city_challenge", date: "2026-10-31", set: "Radiance", format: "Standard" },
  "S5 Shanghai City Challenge (2026-11-01)": { name: "S5 Shanghai City Challenge", shortName: "Shanghai CC", countryCode: "CN", city: "Shanghai", location: "Shanghai, Chine", playerCount: 128, type: "city_challenge", date: "2026-11-01", set: "Radiance", format: "Standard" },
  "S5 Guangzhou City Challenge (2026-11-01)": { name: "S5 Guangzhou City Challenge", shortName: "Guangzhou CC", countryCode: "CN", city: "Guangzhou", location: "Guangzhou, Chine", playerCount: 128, type: "city_challenge", date: "2026-11-01", set: "Radiance", format: "Standard" },
  // Relevé du 8 novembre : 298 et 301. Foshan (299, 71 joueurs) et Tianjin (300, 85) restent dehors.
  "S5 Shanghai City Challenge (2026-11-07)": { name: "S5 Shanghai City Challenge", shortName: "Shanghai CC", countryCode: "CN", city: "Shanghai", location: "Shanghai, Chine", playerCount: 128, type: "city_challenge", date: "2026-11-07", set: "Radiance", format: "Standard" },
  "S5 Hangzhou City Challenge (2026-11-07)": { name: "S5 Hangzhou City Challenge", shortName: "Hangzhou CC", countryCode: "CN", city: "Hangzhou", location: "Hangzhou, Chine", playerCount: 128, type: "city_challenge", date: "2026-11-07", set: "Radiance", format: "Standard" },
  "S5 Beijing City Challenge (2026-11-08)": { name: "S5 Beijing City Challenge", shortName: "Beijing CC", countryCode: "CN", city: "Beijing", location: "Beijing, Chine", playerCount: 128, type: "city_challenge", date: "2026-11-08", set: "Radiance", format: "Standard" },
  "S5 Guangzhou City Challenge (2026-11-08)": { name: "S5 Guangzhou City Challenge", shortName: "Guangzhou CC", countryCode: "CN", city: "Guangzhou", location: "Guangzhou, Chine", playerCount: 128, type: "city_challenge", date: "2026-11-08", set: "Radiance", format: "Standard" },
  "S5 Chengdu City Challenge (2026-11-07)": { name: "S5 Chengdu City Challenge", shortName: "Chengdu CC", countryCode: "CN", city: "Chengdu", location: "Chengdu, Chine", playerCount: 122, type: "city_challenge", date: "2026-11-07", set: "Radiance", format: "Standard" },
  "S5 Wuhan City Challenge (2026-11-08)": { name: "S5 Wuhan City Challenge", shortName: "Wuhan CC", countryCode: "CN", city: "Wuhan", location: "Wuhan, Chine", playerCount: 128, type: "city_challenge", date: "2026-11-08", set: "Radiance", format: "Standard" },
  // Relevé du 18 novembre : 310, 312, 315, 318. Changsha (311, 75), Pékin (313, 85),
  // Harbin (314, 65) et Jinan (316, 86) restent dehors.
  "S5 Nanjing City Challenge (2026-11-14)": { name: "S5 Nanjing City Challenge", shortName: "Nanjing CC", countryCode: "CN", city: "Nanjing", location: "Nanjing, Chine", playerCount: 105, type: "city_challenge", date: "2026-11-14", set: "Radiance", format: "Standard" },
  "S5 Shanghai City Challenge (2026-11-15)": { name: "S5 Shanghai City Challenge", shortName: "Shanghai CC", countryCode: "CN", city: "Shanghai", location: "Shanghai, Chine", playerCount: 128, type: "city_challenge", date: "2026-11-15", set: "Radiance", format: "Standard" },
  "S5 Guangzhou City Challenge (2026-11-15)": { name: "S5 Guangzhou City Challenge", shortName: "Guangzhou CC", countryCode: "CN", city: "Guangzhou", location: "Guangzhou, Chine", playerCount: 105, type: "city_challenge", date: "2026-11-15", set: "Radiance", format: "Standard" },
  "S5 Shenzhen City Challenge (2026-11-14)": { name: "S5 Shenzhen City Challenge", shortName: "Shenzhen CC", countryCode: "CN", city: "Shenzhen", location: "Shenzhen, Chine", playerCount: 124, type: "city_challenge", date: "2026-11-14", set: "Radiance", format: "Standard" },
  // Relayé par hexgate (317, source topdeck). Tier A, choix d'Allan du 18 novembre :
  // une invitation à 92 joueurs n'est pas un Regional.
  "CCS Houston Riftbound Invitational (2026-11-14)": { name: "CCS Houston Riftbound Invitational", shortName: "CCS Houston", countryCode: "US", city: "Houston", location: "Houston, TX, USA", playerCount: 92, type: "other", date: "2026-11-14", set: "Radiance", format: "Standard" },
  // Relevé du 22 novembre : 330. La JHM Cup de Ningbo (329, 212 joueurs) est une épreuve
  // de boutique (`rune_competition`), elle reste dehors.
  "S5 Ningbo Regional Open (2026-11-21)": { name: "S5 Ningbo Regional Open", shortName: "Ningbo RO S5", countryCode: "CN", city: "Ningbo", location: "Ningbo, Chine", playerCount: 1280, type: "regional", date: "2026-11-21", set: "Radiance", format: "Standard" },
  // Relevé du 30 novembre : 331, 333, 339, 340, 344. Restent dehors l'annexe B de
  // Ningbo (334) et Shenyang (341), 91 joueurs chacun, choix d'Allan ; l'annexe C (335),
  // Suzhou (338) et l'annexe A « 第四赛季 » (336, trois listes publiées) ; 332, épreuve
  // de boutique.
  "S5 Ningbo Regional Open Side Event A (2026-11-22)": { name: "S5 Ningbo Regional Open Side Event A", shortName: "Ningbo Side Event A", countryCode: "CN", city: "Ningbo", location: "Ningbo, Chine", playerCount: 101, type: "city_challenge", date: "2026-11-22", set: "Radiance", format: "Standard" },
  "S5 Hangzhou City Challenge (2026-11-28)": { name: "S5 Hangzhou City Challenge", shortName: "Hangzhou CC", countryCode: "CN", city: "Hangzhou", location: "Hangzhou, Chine", playerCount: 99, type: "city_challenge", date: "2026-11-28", set: "Radiance", format: "Standard" },
  "S5 Shanghai City Challenge (2026-11-28)": { name: "S5 Shanghai City Challenge", shortName: "Shanghai CC", countryCode: "CN", city: "Shanghai", location: "Shanghai, Chine", playerCount: 128, type: "city_challenge", date: "2026-11-28", set: "Radiance", format: "Standard" },
  "S5 Beijing City Challenge (2026-11-29)": { name: "S5 Beijing City Challenge", shortName: "Beijing CC", countryCode: "CN", city: "Beijing", location: "Beijing, Chine", playerCount: 100, type: "city_challenge", date: "2026-11-29", set: "Radiance", format: "Standard" },
  "S5 Guangzhou City Challenge (2026-11-29)": { name: "S5 Guangzhou City Challenge", shortName: "Guangzhou CC", countryCode: "CN", city: "Guangzhou", location: "Guangzhou, Chine", playerCount: 128, type: "city_challenge", date: "2026-11-29", set: "Radiance", format: "Standard" },
  "S5 Chengdu City Challenge (2026-11-29)": { name: "S5 Chengdu City Challenge", shortName: "Chengdu CC", countryCode: "CN", city: "Chengdu", location: "Chengdu, Chine", playerCount: 112, type: "city_challenge", date: "2026-11-29", set: "Radiance", format: "Standard" },
  // Relevé du 7 décembre : 350. riftdecks le republie (« S5 Qingdao Regional Open »,
  // 20681) : ne pas l'importer une seconde fois.
  "S5 Qingdao Regional Open (2026-12-05)": { name: "S5 Qingdao Regional Open", shortName: "Qingdao RO S5", countryCode: "CN", city: "Qingdao", location: "Qingdao, Chine", playerCount: 1240, type: "regional", date: "2026-12-05", set: "Radiance", format: "Standard" },
  // Relevé du 14 décembre : 352 à 355, 358, 360. Restent dehors, sous la centaine de
  // joueurs : Pékin (356, 88), Hefei (357, 64), Zibo (359, 66) et Baltimore (361, 64).
  // Convergence V (351, en ligne) attend la règle des tournois en ligne.
  "S5 Qingdao Regional Open Side Event A (2026-12-06)": { name: "S5 Qingdao Regional Open Side Event A", shortName: "Qingdao Side Event A", countryCode: "CN", city: "Qingdao", location: "Qingdao, Chine", playerCount: 121, type: "city_challenge", date: "2026-12-06", set: "Radiance", format: "Standard" },
  "S5 Qingdao Regional Open Side Event B (2026-12-06)": { name: "S5 Qingdao Regional Open Side Event B", shortName: "Qingdao Side Event B", countryCode: "CN", city: "Qingdao", location: "Qingdao, Chine", playerCount: 124, type: "city_challenge", date: "2026-12-06", set: "Radiance", format: "Standard" },
  "S5 Qingdao Regional Open Side Event C (2026-12-06)": { name: "S5 Qingdao Regional Open Side Event C", shortName: "Qingdao Side Event C", countryCode: "CN", city: "Qingdao", location: "Qingdao, Chine", playerCount: 104, type: "city_challenge", date: "2026-12-06", set: "Radiance", format: "Standard" },
  "S5 Shanghai City Challenge (2026-12-12)": { name: "S5 Shanghai City Challenge", shortName: "Shanghai CC", countryCode: "CN", city: "Shanghai", location: "Shanghai, Chine", playerCount: 128, type: "city_challenge", date: "2026-12-12", set: "Radiance", format: "Standard" },
  "S5 Shenzhen City Challenge (2026-12-12)": { name: "S5 Shenzhen City Challenge", shortName: "Shenzhen CC", countryCode: "CN", city: "Shenzhen", location: "Shenzhen, Chine", playerCount: 128, type: "city_challenge", date: "2026-12-12", set: "Radiance", format: "Standard" },
  "S5 Guangzhou City Challenge (2026-12-12)": { name: "S5 Guangzhou City Challenge", shortName: "Guangzhou CC", countryCode: "CN", city: "Guangzhou", location: "Guangzhou, Chine", playerCount: 106, type: "city_challenge", date: "2026-12-12", set: "Radiance", format: "Standard" },
  // 2 224 inscrits, 2 131 classés : le compte relevé sur la page riftdecks, pas
  // le nombre de listes publiées (118 seulement, dont 88 complètes).
  "Barcelona Regional Qualifier": { name: "Barcelona Regional Qualifier 2026", shortName: "Barcelone RQ", countryCode: "ES", city: "Barcelone", location: "Barcelone, Espagne", playerCount: 2224, type: "regional", date: "2026-08-23", set: "Vendetta", format: "Standard" },
  // 1 893 classés : le classement riftdecks et la somme de la colonne « jour 1 »
  // de l'article officiel tombent sur le même chiffre. 303 joueurs le dimanche.
  "Los Angeles Regional Qualifier": { name: "Los Angeles Regional Qualifier 2026", shortName: "Los Angeles RQ", countryCode: "US", city: "Los Angeles", location: "Los Angeles, CA, USA", playerCount: 2165, type: "regional", date: "2026-09-26", set: "Vendetta", format: "Standard" },
  // Sur invitation (Top 64 d'un Regional Qualifier), du 6 au 8 novembre. hexgate le
  // relaie aussi (tournoi 309), avec 43 listes toutes présentes chez riftdecks :
  // une seule source, sinon il compte deux fois.
  "Europe Regional Championship": { name: "Europe Regional Championship 2026", shortName: "RC Europe", countryCode: "DE", city: "Stuttgart", location: "Stuttgart, Allemagne", playerCount: 315, type: "regional", date: "2026-11-08", set: "Radiance", format: "Standard" },
  // Las Vegas, du 11 au 13 décembre : 390 inscrits, 373 classés. Seules les listes de
  // l'article de Riot sont en base : riftdecks cache les cartes derrière un contrôle humain.
  "North America Regional Championship": { name: "North America Regional Championship 2026", shortName: "RC Amérique du Nord", countryCode: "US", city: "Las Vegas", location: "Las Vegas, NV, USA", playerCount: 390, type: "regional", date: "2026-12-13", set: "Radiance", format: "Standard" },
  // Classement seul, aucune liste en base au 22 décembre. riftdecks ne donne pas la ville.
  "Riftbound Showdown Mexico (2026-12-19)": { name: "Riftbound Showdown Mexico", shortName: "Mexico Showdown", countryCode: "MX", city: "Mexique", location: "Mexique", playerCount: 519, type: "regional", date: "2026-12-19", set: "Radiance", format: "Standard" },
  "Singapore Regional Qualifier": { name: "Singapore Regional Qualifier 2026", shortName: "Singapour RQ", countryCode: "SG", city: "Singapour", location: "Singapour", playerCount: 1893, type: "regional", date: "2026-09-06", set: "Vendetta", format: "Standard" },
  "Hangzhou Regional Open (2025-09-14)": { name: "Hangzhou Regional Open (2025-09-14)", shortName: "Hangzhou RO", countryCode: "CN", city: "Hangzhou", location: "Hangzhou, Chine", playerCount: 510, type: "regional", date: "2025-09-14", set: "Origins", format: "Conquest" },
  // 1 280 joueurs classés ET 1 280 listes publiées : hexgate publie tout le champ,
  // là où riftdecks n'a que ce que les joueurs envoient (118 listes sur 2 224 à
  // Barcelone). On en garde 1 161, les autres sont partielles ou jouent deux
  // Champions du même personnage sans dire lequel est désigné.
  // `format` suit les autres épreuves S4 de la table : hexgate ne le publie pas,
  // et chaque joueur n'a qu'une liste, ce que Conquest ne donnerait pas.
  "S4 Wuhan Regional Open (2026-08-29)": { name: "S4 Wuhan Regional Open", shortName: "Wuhan RO S4", countryCode: "CN", city: "Wuhan", location: "Wuhan, Chine", playerCount: 1280, type: "regional", date: "2026-08-29", set: "Vendetta", format: "Standard" },
  // Même source et même règle que Wuhan : 1 080 listes gardées sur 1 188 publiées.
  "S4 Shenyang Regional Open (2026-09-12)": { name: "S4 Shenyang Regional Open", shortName: "Shenyang RO S4", countryCode: "CN", city: "Shenyang", location: "Shenyang, Chine", playerCount: 1191, type: "regional", date: "2026-09-12", set: "Vendetta", format: "Standard" },
  // Épreuve annexe du Regional Open, le lendemain de Shenyang : hexgate ne donne aucune ville.
  "S4 Regional Open Side Event A (2026-09-13)": { name: "S4 Regional Open Side Event A", shortName: "RO Side Event A", countryCode: "CN", city: "RO Side Event A", location: "Chine", playerCount: 94, type: "city_challenge", date: "2026-09-13", set: "Vendetta", format: "Standard" },
  "S4 Regional Open Side Event B (2026-09-13)": { name: "S4 Regional Open Side Event B", shortName: "RO Side Event B", countryCode: "CN", city: "RO Side Event B", location: "Chine", playerCount: 93, type: "city_challenge", date: "2026-09-13", set: "Vendetta", format: "Standard" },
  "S4 Regional Open Side Event C (2026-09-13)": { name: "S4 Regional Open Side Event C", shortName: "RO Side Event C", countryCode: "CN", city: "RO Side Event C", location: "Chine", playerCount: 94, type: "city_challenge", date: "2026-09-13", set: "Vendetta", format: "Standard" },
  "S4 Shanghai City Challenge (2026-09-19)": { name: "S4 Shanghai City Challenge", shortName: "Shanghai CC", countryCode: "CN", city: "Shanghai", location: "Shanghai, Chine", playerCount: 128, type: "city_challenge", date: "2026-09-19", set: "Vendetta", format: "Standard" },
  "S4 Guangzhou City Challenge (2026-09-19)": { name: "S4 Guangzhou City Challenge", shortName: "Guangzhou CC", countryCode: "CN", city: "Guangzhou", location: "Guangzhou, Chine", playerCount: 128, type: "city_challenge", date: "2026-09-19", set: "Vendetta", format: "Standard" },
  // Sous la borne de 128 joueurs : depuis le 22 septembre, une City Challenge qui
  // approche les 100 joueurs entre aussi. Wuhan, Foshan et Fuzhou avaient été
  // laissées dehors le 8 septembre pour cette seule raison.
  "S4 Hangzhou City Challenge (2026-09-19)": { name: "S4 Hangzhou City Challenge", shortName: "Hangzhou CC", countryCode: "CN", city: "Hangzhou", location: "Hangzhou, Chine", playerCount: 120, type: "city_challenge", date: "2026-09-19", set: "Vendetta", format: "Standard" },
  "S4 Fuzhou City Challenge (2026-09-06)": { name: "S4 Fuzhou City Challenge", shortName: "Fuzhou CC", countryCode: "CN", city: "Fuzhou", location: "Fuzhou, Chine", playerCount: 122, type: "city_challenge", date: "2026-09-06", set: "Vendetta", format: "Standard" },
  "S4 Foshan City Challenge (2026-09-06)": { name: "S4 Foshan City Challenge", shortName: "Foshan CC", countryCode: "CN", city: "Foshan", location: "Foshan, Chine", playerCount: 99, type: "city_challenge", date: "2026-09-06", set: "Vendetta", format: "Standard" },
  "S4 Chongqing City Challenge (2026-09-26)": { name: "S4 Chongqing City Challenge", shortName: "Chongqing CC", countryCode: "CN", city: "Chongqing", location: "Chongqing, Chine", playerCount: 95, type: "city_challenge", date: "2026-09-26", set: "Vendetta", format: "Standard" },
  "S4 Nanjing City Challenge (2026-09-26)": { name: "S4 Nanjing City Challenge", shortName: "Nanjing CC", countryCode: "CN", city: "Nanjing", location: "Nanjing, Chine", playerCount: 101, type: "city_challenge", date: "2026-09-26", set: "Vendetta", format: "Standard" },
  "S4 Guangzhou City Challenge (2026-09-27)": { name: "S4 Guangzhou City Challenge", shortName: "Guangzhou CC", countryCode: "CN", city: "Guangzhou", location: "Guangzhou, Chine", playerCount: 105, type: "city_challenge", date: "2026-09-27", set: "Vendetta", format: "Standard" },
  "S4 Fuzhou City Challenge (2026-09-27)": { name: "S4 Fuzhou City Challenge", shortName: "Fuzhou CC", countryCode: "CN", city: "Fuzhou", location: "Fuzhou, Chine", playerCount: 98, type: "city_challenge", date: "2026-09-27", set: "Vendetta", format: "Standard" },
  "S4 Shanghai City Challenge (2026-09-27)": { name: "S4 Shanghai City Challenge", shortName: "Shanghai CC", countryCode: "CN", city: "Shanghai", location: "Shanghai, Chine", playerCount: 128, type: "city_challenge", date: "2026-09-27", set: "Vendetta", format: "Standard" },
  "S4 Guangzhou City Challenge (2026-10-01)": { name: "S4 Guangzhou City Challenge", shortName: "Guangzhou CC", countryCode: "CN", city: "Guangzhou", location: "Guangzhou, Chine", playerCount: 111, type: "city_challenge", date: "2026-10-01", set: "Vendetta", format: "Standard" },
  "S4 Chengdu City Challenge (2026-10-02)": { name: "S4 Chengdu City Challenge", shortName: "Chengdu CC", countryCode: "CN", city: "Chengdu", location: "Chengdu, Chine", playerCount: 120, type: "city_challenge", date: "2026-10-02", set: "Vendetta", format: "Standard" },
  "S4 Shanghai City Challenge (2026-10-03)": { name: "S4 Shanghai City Challenge", shortName: "Shanghai CC", countryCode: "CN", city: "Shanghai", location: "Shanghai, Chine", playerCount: 114, type: "city_challenge", date: "2026-10-03", set: "Vendetta", format: "Standard" },
  "S4 Shanghai City Challenge (2026-10-07)": { name: "S4 Shanghai City Challenge", shortName: "Shanghai CC", countryCode: "CN", city: "Shanghai", location: "Shanghai, Chine", playerCount: 104, type: "city_challenge", date: "2026-10-07", set: "Vendetta", format: "Standard" },
  "S4 Chengdu National Open (2026-10-10)": { name: "S4 Chengdu National Open", shortName: "National Open S4", countryCode: "CN", city: "Chengdu", location: "Chengdu, Chine", playerCount: 1835, type: "regional", date: "2026-10-10", set: "Vendetta", format: "Standard" },
  "S4 Chengdu National Open Side Event A (2026-10-11)": { name: "S4 Chengdu National Open Side Event A", shortName: "Chengdu Side Event A", countryCode: "CN", city: "Chengdu", location: "Chengdu, Chine", playerCount: 128, type: "city_challenge", date: "2026-10-11", set: "Vendetta", format: "Standard" },
  "S4 Chengdu National Open Side Event B (2026-10-11)": { name: "S4 Chengdu National Open Side Event B", shortName: "Chengdu Side Event B", countryCode: "CN", city: "Chengdu", location: "Chengdu, Chine", playerCount: 128, type: "city_challenge", date: "2026-10-11", set: "Vendetta", format: "Standard" },
  "S4 Wuhan City Challenge (2026-09-05)": { name: "S4 Wuhan City Challenge", shortName: "Wuhan CC", countryCode: "CN", city: "Wuhan", location: "Wuhan, Chine", playerCount: 92, type: "city_challenge", date: "2026-09-05", set: "Vendetta", format: "Standard" },
  "Fuzhou City Challenge (2025-09-27)": { name: "Fuzhou City Challenge (2025-09-27)", shortName: "Fuzhou CC", countryCode: "CN", city: "Fuzhou", location: "Fuzhou, Chine", playerCount: 128, type: "city_challenge", date: "2025-09-27", set: "Origins", format: "Standard" },
  "Shenzhen City Challenge (2025-09-27)": { name: "Shenzhen City Challenge (2025-09-27)", shortName: "Shenzhen CC", countryCode: "CN", city: "Shenzhen", location: "Shenzhen, Chine", playerCount: 128, type: "city_challenge", date: "2025-09-27", set: "Origins", format: "Standard" },
  "Shanghai City Challenge (2025-09-27)": { name: "Shanghai City Challenge (2025-09-27)", shortName: "Shanghai CC", countryCode: "CN", city: "Shanghai", location: "Shanghai, Chine", playerCount: 128, type: "city_challenge", date: "2025-09-27", set: "Origins", format: "Standard" },
  "Beijing City Challenge (2025-09-27)": { name: "Beijing City Challenge (2025-09-27)", shortName: "Beijing CC", countryCode: "CN", city: "Beijing", location: "Beijing, Chine", playerCount: 128, type: "city_challenge", date: "2025-09-27", set: "Origins", format: "Standard" },
  "Guangzhou City Challenge (2025-09-27)": { name: "Guangzhou City Challenge (2025-09-27)", shortName: "Guangzhou CC", countryCode: "CN", city: "Guangzhou", location: "Guangzhou, Chine", playerCount: 128, type: "city_challenge", date: "2025-09-27", set: "Origins", format: "Standard" },
  "Guangzhou City Challenge (2025-10-06)": { name: "Guangzhou City Challenge (2025-10-06)", shortName: "Guangzhou CC", countryCode: "CN", city: "Guangzhou", location: "Guangzhou, Chine", playerCount: 128, type: "city_challenge", date: "2025-10-06", set: "Origins", format: "Standard" },
  "Beijing City Challenge (2025-10-06)": { name: "Beijing City Challenge (2025-10-06)", shortName: "Beijing CC", countryCode: "CN", city: "Beijing", location: "Beijing, Chine", playerCount: 128, type: "city_challenge", date: "2025-10-06", set: "Origins", format: "Standard" },
  "Shenzhen City Challenge (2025-10-07)": { name: "Shenzhen City Challenge (2025-10-07)", shortName: "Shenzhen CC", countryCode: "CN", city: "Shenzhen", location: "Shenzhen, Chine", playerCount: 128, type: "city_challenge", date: "2025-10-07", set: "Origins", format: "Standard" },
  "Shanghai City Challenge (2025-10-07)": { name: "Shanghai City Challenge (2025-10-07)", shortName: "Shanghai CC", countryCode: "CN", city: "Shanghai", location: "Shanghai, Chine", playerCount: 128, type: "city_challenge", date: "2025-10-07", set: "Origins", format: "Standard" },
  "Hangzhou City Challenge (2025-10-07)": { name: "Hangzhou City Challenge (2025-10-07)", shortName: "Hangzhou CC", countryCode: "CN", city: "Hangzhou", location: "Hangzhou, Chine", playerCount: 128, type: "city_challenge", date: "2025-10-07", set: "Origins", format: "Standard" },
  "Shanghai City Challenge (2025-10-12)": { name: "Shanghai City Challenge (2025-10-12)", shortName: "Shanghai CC", countryCode: "CN", city: "Shanghai", location: "Shanghai, Chine", playerCount: 128, type: "city_challenge", date: "2025-10-12", set: "Origins", format: "Standard" },
  "Nanjing City Challenge (2025-10-12)": { name: "Nanjing City Challenge (2025-10-12)", shortName: "Nanjing CC", countryCode: "CN", city: "Nanjing", location: "Nanjing, Chine", playerCount: 128, type: "city_challenge", date: "2025-10-12", set: "Origins", format: "Standard" },
  "Beijing City Challenge (2025-10-12)": { name: "Beijing City Challenge (2025-10-12)", shortName: "Beijing CC", countryCode: "CN", city: "Beijing", location: "Beijing, Chine", playerCount: 128, type: "city_challenge", date: "2025-10-12", set: "Origins", format: "Standard" },
  "Shenyang City Challenge (2025-10-12)": { name: "Shenyang City Challenge (2025-10-12)", shortName: "Shenyang CC", countryCode: "CN", city: "Shenyang", location: "Shenyang, Chine", playerCount: 128, type: "city_challenge", date: "2025-10-12", set: "Origins", format: "Standard" },
  "Wuhan City Challenge (2025-10-12)": { name: "Wuhan City Challenge (2025-10-12)", shortName: "Wuhan CC", countryCode: "CN", city: "Wuhan", location: "Wuhan, Chine", playerCount: 128, type: "city_challenge", date: "2025-10-12", set: "Origins", format: "Standard" },
  "Guangzhou City Challenge (2025-10-12)": { name: "Guangzhou City Challenge (2025-10-12)", shortName: "Guangzhou CC", countryCode: "CN", city: "Guangzhou", location: "Guangzhou, Chine", playerCount: 128, type: "city_challenge", date: "2025-10-12", set: "Origins", format: "Standard" },
  "Chengdu City Challenge (2025-10-12)": { name: "Chengdu City Challenge (2025-10-12)", shortName: "Chengdu CC", countryCode: "CN", city: "Chengdu", location: "Chengdu, Chine", playerCount: 128, type: "city_challenge", date: "2025-10-12", set: "Origins", format: "Standard" },
  "Shenzhen City Challenge (2025-10-12)": { name: "Shenzhen City Challenge (2025-10-12)", shortName: "Shenzhen CC", countryCode: "CN", city: "Shenzhen", location: "Shenzhen, Chine", playerCount: 128, type: "city_challenge", date: "2025-10-12", set: "Origins", format: "Standard" },
  "Guangzhou City Challenge (2025-10-18)": { name: "Guangzhou City Challenge (2025-10-18)", shortName: "Guangzhou CC", countryCode: "CN", city: "Guangzhou", location: "Guangzhou, Chine", playerCount: 128, type: "city_challenge", date: "2025-10-18", set: "Origins", format: "Standard" },
  "Shanghai City Challenge (2025-11-08)": { name: "Shanghai City Challenge (2025-11-08)", shortName: "Shanghai CC", countryCode: "CN", city: "Shanghai", location: "Shanghai, Chine", playerCount: 128, type: "city_challenge", date: "2025-11-08", set: "Origins", format: "Standard" },
  "Chengdu City Challenge (2025-11-09)": { name: "Chengdu City Challenge (2025-11-09)", shortName: "Chengdu CC", countryCode: "CN", city: "Chengdu", location: "Chengdu, Chine", playerCount: 128, type: "city_challenge", date: "2025-11-09", set: "Origins", format: "Standard" },
};

export function getTournamentInfo(tournamentContext: string): TournamentInfo | null {
  const lower = tournamentContext.toLowerCase();
  const entries = Object.entries(TOURNAMENTS);
  for (const [key, info] of entries) {
    if (lower === key.toLowerCase()) return info;
  }
  const sorted = [...entries].sort((a, b) => b[0].length - a[0].length);
  for (const [key, info] of sorted) {
    if (lower.includes(key.toLowerCase())) return info;
  }
  for (const [, info] of sorted) {
    if (lower.includes(info.shortName.toLowerCase())) return info;
  }
  for (const [, info] of entries) {
    if (lower.includes(info.city.toLowerCase())) return info;
  }
  return null;
}

// Tier des tournois : S = tous les Regional (Open + Qualifier, toutes régions),
// A = le reste (City Challenges, online, etc.)
export function getTournamentTier(tournamentContext: string): "S" | "A" {
  const info = getTournamentInfo(tournamentContext);
  if (info && info.type === "regional") return "S";
  return "A";
}

export function getTournamentCountryCode(tournamentContext: string): string | null {
  const info = getTournamentInfo(tournamentContext);
  if (info) return info.countryCode;
  const lower = tournamentContext.toLowerCase();
  if (lower.includes("sydney")) return "AU";
  if (lower.includes("atlanta")) return "US";
  if (lower.includes("hartford")) return "US";
  if (lower.includes("vancouver")) return "CA";
  if (lower.includes("utrecht")) return "NL";
  if (lower.includes("chine") || lower.includes("china") || lower.includes("changsha") || lower.includes("tianjin")) return "CN";
  if (lower.includes("online") || lower.includes("en ligne")) return "ONLINE";
  return null;
}

export function isTournamentHidden(tournamentContext: string): boolean {
  const info = getTournamentInfo(tournamentContext);
  return info?.hidden === true;
}
