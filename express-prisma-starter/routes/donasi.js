const express = require('express');
const { PrismaClient } = require('@prisma/client');
const router = express.Router();
const prisma = new PrismaClient();

router.post('/webhook', async (req, res) => {
  const { donasiId, transactionStatus } = req.body;

  let paymentStatus = 'PENDING';
  if (['settlement', 'capture', 'PAID', 'SUCCESS'].includes(transactionStatus)) {
    paymentStatus = 'SUCCESS';
  } else if (['deny', 'cancel', 'expire', 'FAILED'].includes(transactionStatus)) {
    paymentStatus = 'FAILED';
  }

  const updated = await prisma.donasi.update({
    where: { id: Number(donasiId) },
    data: { paymentStatus },
  });

  res.json({ received: true, status: updated.paymentStatus });
});

router.get('/export', async (req, res) => {
  const masjidId = req.user.masjidId;
  const data = await prisma.donasi.findMany({
    where: { masjidId },
    orderBy: { createdAt: 'desc' },
  });

  const header = 'ID,Nama Donatur,Program,Nominal,Metode,Status,Tanggal\n';
  const rows = data
    .map((d) =>
      [
        d.id,
        `"${d.donorName}"`,
        `"${d.campaignTitle}"`,
        d.amount,
        d.paymentMethod,
        d.paymentStatus,
        d.createdAt.toISOString(),
      ].join(',')
    )
    .join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="laporan-donasi-masjid-${masjidId}.csv"`);
  res.send(header + rows);
});

module.exports = router;
