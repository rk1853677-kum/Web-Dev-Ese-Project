import express from 'express';
import { Account, ROLES } from '../models/Account.js';

const router = express.Router();

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

router.get('/', async (req, res, next) => {
  try {
    const filter = { role: ROLES.DOCTOR };
    const specialty = typeof req.query.specialty === 'string' ? req.query.specialty.trim() : '';
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';

    if (specialty && specialty !== 'all') {
      filter.specialty = new RegExp(`^${escapeRegex(specialty)}$`, 'i');
    }

    if (q) {
      const regex = new RegExp(escapeRegex(q), 'i');
      filter.$or = [
        { fullName: regex },
        { specialty: regex },
        { degree: regex },
        { clinic: regex },
        { address: regex },
      ];
    }

    const doctors = await Account.find(filter)
      .select('fullName email specialty degree clinic phone address')
      .sort({ fullName: 1 });

    return res.json({ doctors });
  } catch (err) {
    return next(err);
  }
});

export default router;
