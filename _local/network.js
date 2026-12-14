/* Dados da comunidade BB Network (/network): festas recentes e DJs, tirados da agenda do site.
   Gera dist/network-data.json. Nada aqui é inventado: festa, clube, data e line-up vêm de src/data/events-2026.json. */
module.exports = ({ events, alias = {}, slugify, fotoDJ, hoje }) => {
  const DIAS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  const slugDJ = nome => { const s = slugify(nome); return alias[s] || s; };
  const dia = iso => { const [y, m, d] = iso.split("-").map(Number); const dt = new Date(Date.UTC(y, m - 1, d)); return { dd: String(d).padStart(2, "0"), mes: MESES[m - 1], semana: DIAS[dt.getUTCDay()] }; };
  const desde = new Date(Date.parse(hoje) - 45 * 86400000).toISOString().slice(0, 10);

  const passadas = events.filter(e => e.date <= hoje && e.date >= desde && e.lineup && e.lineup.length >= 2)
    .sort((a, b) => b.date.localeCompare(a.date) || b.lineup.length - a.lineup.length);
  // no máximo 4 festas por clube e por noite, para a lista não virar só um clube
  const porClubeDia = {}, escolhidas = [];
  for (const e of passadas) { const k = e.venue + e.date; porClubeDia[k] = (porClubeDia[k] || 0) + 1; if (porClubeDia[k] <= 2) escolhidas.push(e); if (escolhidas.length >= 48) break; }

  const festas = escolhidas.map(e => ({
    id: e.id, nome: e.name, clube: e.venue, clubeSlug: slugify(e.venue), iso: e.date, ...dia(e.date),
    lineup: e.lineup.map(n => ({ nome: n, slug: slugDJ(n), foto: fotoDJ(slugDJ(n)) })),
  }));
  const proximas = events.filter(e => e.date > hoje).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 6)
    .map(e => ({ id: e.id, nome: e.name, clube: e.venue, iso: e.date, ...dia(e.date), lineup: (e.lineup || []).slice(0, 3).map(n => n) }));

  const contagem = {};
  festas.forEach(f => f.lineup.forEach(d => { (contagem[d.slug] ||= { nome: d.nome, slug: d.slug, foto: d.foto, festas: 0 }).festas++; }));
  const djs = Object.values(contagem).sort((a, b) => (b.foto ? 1 : 0) - (a.foto ? 1 : 0) || b.festas - a.festas || a.nome.localeCompare(b.nome));

  const clubesN = {}; festas.forEach(f => { clubesN[f.clube] = (clubesN[f.clube] || 0) + 1; });
  const clubes = Object.entries(clubesN).sort((a, b) => b[1] - a[1]).map(([nome, n]) => ({ nome, slug: slugify(nome), n }));
  return { hoje, desde, clubes, festas, proximas, djs };
};
