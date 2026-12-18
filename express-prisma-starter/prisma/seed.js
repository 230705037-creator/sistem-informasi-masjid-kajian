const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  const seedPassword = process.env.SEED_PASSWORD;
  if (!seedPassword) {
    throw new Error('SEED_PASSWORD must be configured before seeding.');
  }
  const pass = await bcrypt.hash(seedPassword, 10);

  await prisma.user.upsert({
    where: { email: 'superadmin@masjid.id' },
    update: {},
    create: {
      name: 'Super Admin Pusat',
      email: 'superadmin@masjid.id',
      passwordHash: pass,
      role: 'SUPER_ADMIN',
    },
  });

  const masjid = await prisma.masjid.create({
    data: {
      name: 'Masjid Al-Ikhlas',
      city: 'Jakarta Selatan',
      address: 'Jl. Kemang Raya No. 12',
      bankInfo: 'BSI 7123456789 a.n DKM Al-Ikhlas',
      status: 'VERIFIED',
    },
  });

  await prisma.user.upsert({
    where: { email: 'admin@alikhlas.id' },
    update: {},
    create: {
      name: 'Pengurus Al-Ikhlas',
      email: 'admin@alikhlas.id',
      passwordHash: pass,
      role: 'ADMIN_MASJID',
      masjidId: masjid.id,
    },
  });

  await prisma.user.upsert({
    where: { email: 'jamaah@masjid.id' },
    update: {},
    create: {
      name: 'Ahmad Jamaah',
      email: 'jamaah@masjid.id',
      passwordHash: pass,
      role: 'USER',
    },
  });

  console.log('Seed berhasil. Password akun dummy menggunakan SEED_PASSWORD.');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
