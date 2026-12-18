const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const { z } = require('zod');
const { PrismaClient } = require('@prisma/client');

const router = express.Router();
const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error('JWT_SECRET must be configured before starting the API.');
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['.pdf', '.ppt', '.pptx', '.jpg', '.jpeg', '.png', '.webp'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) cb(null, true);
    else cb(new Error('Format file tidak didukung'));
  },
});

const registerSchema = z.object({
  name: z.string().min(3),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(['USER', 'ADMIN_MASJID']).default('USER'),
  masjidName: z.string().optional(),
  masjidCity: z.string().optional(),
  masjidAddress: z.string().optional(),
});

router.post('/register', async (req, res) => {
  try {
    const body = registerSchema.parse(req.body);
    const exists = await prisma.user.findUnique({ where: { email: body.email } });
    if (exists) return res.status(409).json({ error: 'Email sudah terdaftar' });

    const passwordHash = await bcrypt.hash(body.password, 10);

    const result = await prisma.$transaction(async (tx) => {
      let masjidId = null;
      if (body.role === 'ADMIN_MASJID') {
        const masjid = await tx.masjid.create({
          data: {
            name: body.masjidName || `Masjid ${body.name}`,
            city: body.masjidCity || 'Belum diisi',
            address: body.masjidAddress || 'Belum diisi',
            status: 'PENDING',
          },
        });
        masjidId = masjid.id;
      }

      return tx.user.create({
        data: {
          name: body.name,
          email: body.email,
          passwordHash,
          role: body.role,
          masjidId,
        },
        select: { id: true, name: true, email: true, role: true, masjidId: true },
      });
    });

    res.status(201).json({ message: 'Registrasi berhasil', user: result });
  } catch (err) {
    res.status(400).json({ error: err.errors || err.message });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.isActive) {
    return res.status(401).json({ error: 'Akun tidak ditemukan atau dinonaktifkan' });
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) return res.status(401).json({ error: 'Password salah' });

  const token = jwt.sign(
    { id: user.id, role: user.role, masjidId: user.masjidId },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role, masjidId: user.masjidId },
  });
});

router.post('/upload', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Tidak ada file diunggah' });
  res.json({ url: `/uploads/${req.file.filename}`, originalName: req.file.originalname });
});

module.exports = router;
