// Zodiac (rashi) → gemstone data for the Birthstone Finder. Content data.
export interface Rashi {
  sign: string;
  hindi: string;
  dates: string;
  stone: string;
  hindiStone: string;
  benefit: string;
  keyword: string;
}

export const RASHIS: Rashi[] = [
  {
    sign: "Aries",
    hindi: "Mesh",
    dates: "Mar 21 – Apr 19",
    stone: "Red Coral",
    hindiStone: "Moonga",
    benefit: "Courage, energy & confidence",
    keyword: "ruby",
  },
  {
    sign: "Taurus",
    hindi: "Vrishabha",
    dates: "Apr 20 – May 20",
    stone: "Diamond",
    hindiStone: "Heera",
    benefit: "Luxury, love & prosperity",
    keyword: "diamond",
  },
  {
    sign: "Gemini",
    hindi: "Mithun",
    dates: "May 21 – Jun 20",
    stone: "Emerald",
    hindiStone: "Panna",
    benefit: "Wisdom & communication",
    keyword: "emerald",
  },
  {
    sign: "Cancer",
    hindi: "Karka",
    dates: "Jun 21 – Jul 22",
    stone: "Pearl",
    hindiStone: "Moti",
    benefit: "Calm, intuition & emotional balance",
    keyword: "pearl",
  },
  {
    sign: "Leo",
    hindi: "Simha",
    dates: "Jul 23 – Aug 22",
    stone: "Ruby",
    hindiStone: "Manik",
    benefit: "Power, vitality & leadership",
    keyword: "ruby",
  },
  {
    sign: "Virgo",
    hindi: "Kanya",
    dates: "Aug 23 – Sep 22",
    stone: "Emerald",
    hindiStone: "Panna",
    benefit: "Clarity & intellect",
    keyword: "emerald",
  },
  {
    sign: "Libra",
    hindi: "Tula",
    dates: "Sep 23 – Oct 22",
    stone: "Diamond",
    hindiStone: "Heera",
    benefit: "Harmony, beauty & balance",
    keyword: "diamond",
  },
  {
    sign: "Scorpio",
    hindi: "Vrishchik",
    dates: "Oct 23 – Nov 21",
    stone: "Red Coral",
    hindiStone: "Moonga",
    benefit: "Passion & transformation",
    keyword: "ruby",
  },
  {
    sign: "Sagittarius",
    hindi: "Dhanu",
    dates: "Nov 22 – Dec 21",
    stone: "Yellow Sapphire",
    hindiStone: "Pukhraj",
    benefit: "Wisdom, fortune & growth",
    keyword: "gold",
  },
  {
    sign: "Capricorn",
    hindi: "Makar",
    dates: "Dec 22 – Jan 19",
    stone: "Blue Sapphire",
    hindiStone: "Neelam",
    benefit: "Discipline & protection",
    keyword: "sapphire",
  },
  {
    sign: "Aquarius",
    hindi: "Kumbha",
    dates: "Jan 20 – Feb 18",
    stone: "Blue Sapphire",
    hindiStone: "Neelam",
    benefit: "Innovation & insight",
    keyword: "sapphire",
  },
  {
    sign: "Pisces",
    hindi: "Meena",
    dates: "Feb 19 – Mar 20",
    stone: "Yellow Sapphire",
    hindiStone: "Pukhraj",
    benefit: "Spirituality & compassion",
    keyword: "gold",
  },
];
