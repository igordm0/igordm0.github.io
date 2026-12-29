import { env } from './env.js';

const COLOR = { S: 0xffb020, A: 0xe8e6e1, warn: 0xe5484d };
const zl = (n) => `${n.toLocaleString('pl-PL')} zł`;

async function send(payload) {
  const res = await fetch(env.discordWebhook, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ username: 'Car Radar', allowed_mentions: { parse: [] }, ...payload }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Discord HTTP ${res.status}`);
}

export async function sendDigest(cars, cfg) {
  if (!env.discordWebhook || !cars.length) return false;
  const top = cars.slice(0, 10); // limit Discorda: 10 kart na wiadomość
  const link = env.panelUrl ? `\nPanel: ${env.panelUrl}` : '';
  const n = (t) => cars.filter((c) => c.tier === t).length;
  await send({
    content: `**Nowe w rankingu:** S: ${n('S')}, A: ${n('A')}${cars.length > 10 ? ` (poniżej 10 najlepszych)` : ''}${link}`,
    embeds: top.map((c) => {
      const flags = [
        ...c.flags.green.slice(0, 3).map((f) => `+ ${cfg.flags.green[f.type]?.label}`),
        ...c.flags.red.slice(0, 3).map((f) => `- ${cfg.flags.red[f.type]?.label}`),
      ];
      return {
        title: `${c.tier} ${Math.round(c.score)} · ${c.modelName} ${c.year}`.slice(0, 250),
        url: c.url,
        color: COLOR[c.tier],
        description: [
          `**${zl(c.price)}** · ${c.mileage ? `${Math.round(c.mileage / 1000)} tys. km` : 'przebieg?'} · ${c.city ?? '?'}${c.distance_km !== null ? `, ${c.distance_km} km` : ''}`,
          c.total_cost ? `Razem na start ok. ${zl(c.total_cost)} (z OC, formalnościami i naprawami)` : '',
          c.variant, c.summary, flags.length ? `\`\`\`diff\n${flags.join('\n')}\n\`\`\`` : '',
        ].filter(Boolean).join('\n').slice(0, 1500),
        ...(c.image ? { thumbnail: { url: c.image } } : {}),
      };
    }),
  });
  return true;
}

export async function sendWarning(lines) {
  if (!env.discordWebhook || !lines.length) return;
  await send({ embeds: [{ title: 'Car Radar: skan wymaga uwagi', color: COLOR.warn, description: lines.join('\n').slice(0, 1500) }] });
}
