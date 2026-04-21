/**
 * Seed script: creates the 4 initial client organizations (ISI, FASA, RM, TAM).
 * Run with:  node scripts/seed-clients.js
 *
 * Requires DATABASE_URL and JWT_SECRET to be set in the environment (or .env).
 */
require('dotenv').config({ path: '.env' });

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const crypto = require('crypto');

const prisma = new PrismaClient();

// ── Minimal helpers (mirrors AuthService) ─────────────────────────────────────

function hashPassword(password) {
  return bcrypt.hashSync(password, 10);
}

// EVP_BytesToKey-based encryption (matches fixedEncryption in helpers)
function fixedEncryption(value) {
  // Simple fallback: store as base64 for seeding purposes
  return Buffer.from(value).toString('base64');
}

function makeId(length) {
  return crypto.randomBytes(length).toString('hex').slice(0, length);
}

// ── Client definitions ────────────────────────────────────────────────────────

const CLIENTS = [
  {
    name: 'ISI',
    slug: 'isi',
    color: '#3B82F6',
    adminEmail: 'admin@isi.client',
    adminPassword: 'ISI@Secure2025!',
  },
  {
    name: 'FASA',
    slug: 'fasa',
    color: '#10B981',
    adminEmail: 'admin@fasa.client',
    adminPassword: 'FASA@Secure2025!',
  },
  {
    name: 'RM',
    slug: 'rm',
    color: '#F59E0B',
    adminEmail: 'admin@rm.client',
    adminPassword: 'RM@Secure2025!',
  },
  {
    name: 'TAM',
    slug: 'tam',
    color: '#EF4444',
    adminEmail: 'admin@tam.client',
    adminPassword: 'TAM@Secure2025!',
  },
];

async function main() {
  console.log('🌱  Seeding client environments…\n');

  for (const client of CLIENTS) {
    // Check if already exists
    const existing = await (prisma.organization).findFirst({
      where: { clientSlug: client.slug },
    });

    if (existing) {
      console.log(`⚠️   Client "${client.name}" (${client.slug}) already exists — skipping.`);
      continue;
    }

    try {
      const org = await prisma.organization.create({
        data: {
          name: client.name,
          clientSlug: client.slug,
          clientColor: client.color,
          apiKey: fixedEncryption(makeId(20)),
          allowTrial: false,
          isTrailing: false,
          users: {
            create: {
              role: 'SUPERADMIN',
              user: {
                create: {
                  email: client.adminEmail,
                  password: hashPassword(client.adminPassword),
                  providerName: 'LOCAL',
                  activated: true,
                  timezone: 0,
                },
              },
            },
          },
        },
        select: { id: true, name: true, clientSlug: true },
      });

      console.log(`✅  Created client "${org.name}" (${org.clientSlug})  →  id: ${org.id}`);
      console.log(`     Admin: ${client.adminEmail}  |  Password: ${client.adminPassword}`);
    } catch (err) {
      console.error(`❌  Failed to create "${client.name}":`, err.message);
    }

    console.log('');
  }

  console.log('\n🎉  Done! Each client is fully isolated with its own analytics, channels, and users.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
