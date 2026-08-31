import fs from 'fs';

const csv = fs.readFileSync('raw_cards.csv', 'utf8');
const lines = csv.split('\n').filter(line => line.trim().length > 0);
const headers = lines[0].split(',');

const data = lines.slice(1).map(line => {
  // Regex to correctly parse CSV lines, handling commas inside quotes
  const values = line.match(/(?:\"([^\"]*)\")|([^\,]+)|(?<=\,)(?=\,)/g);
  if (!values) return null;
  
  return {
    id: values[0]?.replace(/^"|"$/g, ''),
    name: values[1]?.replace(/^"|"$/g, ''),
    rarity: values[2]?.replace(/^"|"$/g, ''),
    category: values[3]?.replace(/^"|"$/g, ''),
    mission: values[4]?.replace(/^"|"$/g, ''),
    quickWin: values[5]?.replace(/^"|"$/g, ''),
    successMetric: values[6]?.replace(/^"|"$/g, ''),
    status: values[7]?.replace(/^"|"$/g, ''),
    masteryXp: values[8]?.replace(/^"|"$/g, '')
  };
}).filter(Boolean);

const tsContent = `export interface Card {
  id: string;
  name: string;
  rarity: string;
  category: string;
  mission: string;
  quickWin: string;
  successMetric: string;
  status: string;
  masteryXp: string;
}

export const hustleCards: Card[] = ${JSON.stringify(data, null, 2)};
`;

fs.writeFileSync('src/data/cards.ts', tsContent);
console.log('Successfully wrote src/data/cards.ts');
