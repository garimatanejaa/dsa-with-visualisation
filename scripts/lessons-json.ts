import { writeFileSync } from 'node:fs';
import { LESSONS } from '../src/practice/lessons';

writeFileSync(process.argv[2] ?? 'lessons.json', JSON.stringify(LESSONS));
console.log(`${LESSONS.length} lessons written`);
