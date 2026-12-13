#!/usr/bin/env node
/**
 * Controle TLS des domaines publics.
 *
 * Verifie, pour chaque hote, le certificat REELLEMENT servi : chaine valide,
 * emetteur public, nom couvert, date d'expiration. Sort en erreur si un
 * certificat est auto-signe, expire, ou proche de l'expiration.
 *
 * A lancer apres tout changement DNS ou d'hebergement, et une fois par mois :
 *   npm run check:tls
 *
 * Pourquoi ce script existe : un certificat auto-signe peut rester en place des
 * semaines sans que personne ne le voie, tant qu'un proxy devant l'origine
 * presente le sien. Ici on regarde ce que voit le visiteur, et on refuse tout
 * certificat qui ne vient pas d'une autorite publique.
 */
import tls from 'node:tls';

const HOSTS = process.env.TLS_HOSTS
  ? process.env.TLS_HOSTS.split(',').map((h) => h.trim()).filter(Boolean)
  : ['optibilan.com', 'www.optibilan.com', 'app.optibilan.com'];

/** Emetteurs acceptes : autorites publiques, jamais un certificat auto-signe. */
const PUBLIC_ISSUERS = [
  'Google Trust Services',
  'Let\'s Encrypt',
  'DigiCert',
  'Sectigo',
  'GlobalSign',
  'Amazon',
  'ZeroSSL',
  'Buypass',
  'Microsoft',
];

const WARN_DAYS = 21;

function inspect(host) {
  return new Promise((resolve) => {
    const socket = tls.connect(
      { host, port: 443, servername: host, rejectUnauthorized: false, timeout: 15000 },
      () => {
        const cert = socket.getPeerCertificate();
        const result = {
          host,
          authorized: socket.authorized,
          authorizationError: socket.authorizationError ? String(socket.authorizationError) : null,
          subject: cert?.subject?.CN || null,
          issuer: cert?.issuer?.O || cert?.issuer?.CN || null,
          issuerCN: cert?.issuer?.CN || null,
          validFrom: cert?.valid_from || null,
          validTo: cert?.valid_to || null,
          altNames: cert?.subjectaltname || null,
          selfSigned: !cert || JSON.stringify(cert?.issuer) === JSON.stringify(cert?.subject),
        };
        socket.end();
        resolve(result);
      },
    );
    socket.on('timeout', () => { socket.destroy(); resolve({ host, error: 'timeout' }); });
    socket.on('error', (error) => resolve({ host, error: String(error.message || error) }));
  });
}

const problems = [];
const warnings = [];
const rows = [];

for (const host of HOSTS) {
  const info = await inspect(host);

  if (info.error) {
    problems.push(`${host} : connexion impossible (${info.error})`);
    rows.push([host, 'ERREUR', info.error, '-']);
    continue;
  }

  const expires = info.validTo ? new Date(info.validTo) : null;
  const daysLeft = expires ? Math.floor((expires.getTime() - Date.now()) / 86_400_000) : null;
  const covered = info.altNames ? info.altNames.split(', ').some((n) => n.replace('DNS:', '') === host) : info.subject === host;
  const issuerPublic = info.issuer ? PUBLIC_ISSUERS.some((name) => String(info.issuer).toLowerCase().includes(name.toLowerCase())) : false;

  if (!info.authorized) problems.push(`${host} : chaine non valide (${info.authorizationError || 'inconnu'})`);
  if (info.selfSigned) problems.push(`${host} : certificat auto-signe`);
  if (!issuerPublic) problems.push(`${host} : emetteur non public (${info.issuer || 'inconnu'})`);
  if (!covered) problems.push(`${host} : le certificat ne couvre pas ce nom`);
  if (daysLeft === null) problems.push(`${host} : date d'expiration illisible`);
  else if (daysLeft < 0) problems.push(`${host} : certificat expire depuis ${Math.abs(daysLeft)} jour(s)`);
  else if (daysLeft < WARN_DAYS) warnings.push(`${host} : expire dans ${daysLeft} jour(s)`);

  rows.push([
    host,
    info.authorized ? 'OK' : 'INVALIDE',
    `${info.issuer || '?'} (${info.issuerCN || '?'})`,
    daysLeft === null ? '?' : `${daysLeft} j`,
  ]);
}

const widths = [0, 0, 0, 0];
for (const row of rows) row.forEach((cell, i) => { widths[i] = Math.max(widths[i], String(cell).length); });
for (const row of rows) {
  console.log(row.map((cell, i) => String(cell).padEnd(widths[i])).join('  '));
}

if (warnings.length) {
  console.log(`\n${warnings.length} avertissement(s) :`);
  for (const w of warnings) console.log(`  ~ ${w}`);
}

if (problems.length) {
  console.log(`\n${problems.length} erreur(s) :`);
  for (const p of problems) console.log(`  x ${p}`);
  process.exit(1);
}

console.log('\nOK : certificats publics valides sur tous les hotes.');
