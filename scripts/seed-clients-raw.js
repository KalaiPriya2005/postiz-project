/**
 * Raw SQL seed script: creates the 4 initial client organizations (ISI, FASA, RM, TAM)
 * using raw PostgreSQL queries through Prisma. Useful if types are temporarily out of sync.
 *
 * Run with:  node scripts/seed-clients-raw.js
 *
 * Requires DATABASE_URL and JWT_SECRET in .env.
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

// Simple base64 for seeding (matches fixedEncryption fallbacks in some dev builds)
function fixedEncryption(value) {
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
  console.log('🌱  Seeding client environments via raw SQL…\n');

  for (const client of CLIENTS) {
    // 1. Check if slug exists
    const existing = await prisma.$queryRaw`SELECT id FROM "Organization" WHERE "clientSlug" = ${client.slug}`;
    if (existing.length > 0) {
      console.log(`⚠️   Client "${client.name}" (${client.slug}) already exists — skipping.`);
      continue;
    }

    try {
      const orgId = crypto.randomUUID();
      const apiKey = fixedEncryption(makeId(20));

      // 2. Create organization
      await prisma.$executeRaw`
        INSERT INTO "Organization" (id, name, "clientSlug", "clientColor", "apiKey", "allowTrial", "isTrailing", "updatedAt")
        VALUES (${orgId}, ${client.name}, ${client.slug}, ${client.color}, ${apiKey}, false, false, now())
      `;

      // 3. Create user
      const userId = crypto.randomUUID();
      const hashedPass = hashPassword(client.adminPassword);
      await prisma.$executeRaw`
        INSERT INTO "User" (id, email, password, "providerName", activated, timezone, "updatedAt")
        VALUES (${userId}, ${client.adminEmail}, ${hashedPass}, 'LOCAL', true, 0, now())
      `;

      // 4. Link user to organization with SUPERADMIN role
      await prisma.$executeRaw`
        INSERT INTO "UserOrganization" (id, "userId", "organizationId", role, "updatedAt")
        VALUES (${crypto.randomUUID()}, ${userId}, ${orgId}, 'SUPERADMIN', now())
      `;

      console.log(`✅  Created client "${client.name}" (${client.slug})  →  id: ${orgId}`);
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
