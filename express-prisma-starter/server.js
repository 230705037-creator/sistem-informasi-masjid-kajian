const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');

const app = express();
const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error('JWT_SECRET must be configured before starting the API.');
}

app.use(cors());
app.use(express.json());

function auth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Token tidak ditemukan' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(403).json({ error: 'Token tidak valid' });
  }
}

const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user?.role)) {
    return res.status(403).json({ error: 'Akses ditolak' });
  }
  next();
};

app.get('/api/kajian', async (req, res) => {
  const { city, theme } = req.query;
  const data = await prisma.kajian.findMany({
    where: {
      status: 'ACTIVE',
      masjid: { status: 'VERIFIED', ...(city ? { city } : {}) },
      ...(theme ? { theme: { contains: theme, mode: 'insensitive' } } : {}),
    },
    include: { masjid: { select: { name: true, city: true, address: true } } },
    orderBy: { dateTime: 'asc' },
  });
  res.json(data);
});

app.post('/api/donasi', async (req, res) => {
  const { masjidId, donorName, amount, campaignTitle, paymentMethod } = req.body;
  const donasi = await prisma.donasi.create({
    data: {
      masjidId: Number(masjidId),
      donorName: donorName || 'Hamba Allah',
      amount,
      campaignTitle,
      paymentMethod: paymentMethod || 'QRIS',
      paymentStatus: 'PENDING',
    },
  });
  res.status(201).json(donasi);
});

app.post('/api/admin/kajian', auth, requireRole('ADMIN_MASJID'), async (req, res) => {
  if (!req.user.masjidId) {
    return res.status(400).json({ error: 'Akun belum terhubung ke masjid' });
  }
  const { title, ustadzName, theme, dateTime, locationDetail, materiFileUrl } = req.body;
  const kajian = await prisma.kajian.create({
    data: {
      masjidId: req.user.masjidId,
      title,
      ustadzName,
      theme,
      dateTime: new Date(dateTime),
      locationDetail,
      materiFileUrl,
    },
  });
  res.status(201).json(kajian);
});

app.get('/api/admin/donasi', auth, requireRole('ADMIN_MASJID'), async (req, res) => {
  const list = await prisma.donasi.findMany({
    where: { masjidId: req.user.masjidId },
    orderBy: { createdAt: 'desc' },
  });
  const totalSuccess = list
    .filter((d) => d.paymentStatus === 'SUCCESS')
    .reduce((acc, d) => acc + Number(d.amount), 0);

  res.json({ totalSuccess, transactions: list });
});

app.patch('/api/super/masjid/:id/verify', auth, requireRole('SUPER_ADMIN'), async (req, res) => {
  const { status } = req.body;
  const updated = await prisma.masjid.update({
    where: { id: Number(req.params.id) },
    data: { status },
  });
  res.json(updated);
});

app.patch('/api/super/kajian/:id/moderate', auth, requireRole('SUPER_ADMIN'), async (req, res) => {
  const { status } = req.body;
  const updated = await prisma.kajian.update({
    where: { id: Number(req.params.id) },
    data: { status },
  });
  res.json(updated);
});

app.listen(4000, () => console.log('API berjalan di http://localhost:4000'));
