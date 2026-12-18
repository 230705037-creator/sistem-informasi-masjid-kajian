const express = require('express');
const { PrismaClient } = require('@prisma/client');
const router = express.Router();
const prisma = new PrismaClient();

router.get('/stats', async (req, res) => {
  const [verifiedMasjid, pendingMasjid, activeKajian, totalDonasi] = await Promise.all([
    prisma.masjid.count({ where: { status: 'VERIFIED' } }),
    prisma.masjid.count({ where: { status: 'PENDING' } }),
    prisma.kajian.count({ where: { status: 'ACTIVE' } }),
    prisma.donasi.aggregate({
      where: { paymentStatus: 'SUCCESS' },
      _sum: { amount: true },
    }),
  ]);

  res.json({
    verifiedMasjid,
    pendingMasjid,
    activeKajian,
    totalDonasi: Number(totalDonasi._sum.amount || 0),
  });
});

router.patch('/users/:id/status', async (req, res) => {
  const { isActive } = req.body;
  const updated = await prisma.user.update({
    where: { id: Number(req.params.id) },
    data: { isActive: Boolean(isActive) },
    select: { id: true, name: true, email: true, role: true, isActive: true },
  });
  res.json(updated);
});

router.patch('/pengumuman/:id/moderate', async (req, res) => {
  const { status } = req.body;
  const updated = await prisma.pengumuman.update({
    where: { id: Number(req.params.id) },
    data: { status },
  });
  res.json(updated);
});

module.exports = router;
