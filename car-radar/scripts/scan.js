// Jednorazowy skan z terminala: npm run scan
import { runScan } from '../src/pipeline.js';

const r = await runScan('terminal');
if (!r) console.log('Inny skan już trwa.');
else console.log(JSON.stringify(r, null, 2));
process.exit(r?.ok ? 0 : 1);
