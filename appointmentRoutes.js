import express from 'express';
import { Account, ROLES } from '../models/Account.js';
import { Appointment, APPOINTMENT_STATUS } from '../models/Appointment.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { HttpError } from '../middleware/errorHandler.js';

const router = express.Router();

router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const isPatient = req.account.role === ROLES.PATIENT;
    const query = isPatient
      ? { patient: req.account._id }
      : { doctor: req.account._id };

    const appointments = await Appointment.find(query)
      .populate('patient', 'fullName email phone')
      .populate('doctor', 'fullName email specialty degree clinic phone address')
      .sort({ appointmentAt: isPatient ? -1 : 1 });

    return res.json({ appointments });
  } catch (err) {
    return next(err);
  }
});

router.post('/', requireRole(ROLES.PATIENT), async (req, res, next) => {
  try {
    const doctorId = typeof req.body.doctorId === 'string' ? req.body.doctorId.trim() : '';
    const reason = typeof req.body.reason === 'string' ? req.body.reason.trim() : '';
    const rawDate = req.body.appointmentAt;

    if (!doctorId) {
      throw new HttpError(400, 'Please select a doctor.');
    }

    const appointmentDate = new Date(rawDate);
    if (!rawDate || Number.isNaN(appointmentDate.getTime()) || appointmentDate.getTime() <= Date.now()) {
      throw new HttpError(400, 'Please choose a future date and time.');
    }

    if (!reason || reason.length > 500) {
      throw new HttpError(400, 'Please describe the reason for your visit (max 500 characters).');
    }

    const doctor = await Account.findOne({ _id: doctorId, role: ROLES.DOCTOR });
    if (!doctor) {
      throw new HttpError(400, 'Please select a valid doctor.');
    }

    const created = await Appointment.create({
      patient: req.account._id,
      doctor: doctor._id,
      appointmentAt: appointmentDate,
      reason,
      status: APPOINTMENT_STATUS.PENDING,
    });

    const populated = await Appointment.findById(created._id)
      .populate('patient', 'fullName email phone')
      .populate('doctor', 'fullName email specialty degree clinic phone address');

    return res.status(201).json({
      message: 'Your appointment request has been sent.',
      appointment: populated,
    });
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id/review', requireRole(ROLES.DOCTOR), async (req, res, next) => {
  try {
    const { decision } = req.body;
    if (decision !== APPOINTMENT_STATUS.APPROVED && decision !== APPOINTMENT_STATUS.REJECTED) {
      throw new HttpError(400, 'Invalid appointment decision.');
    }

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      throw new HttpError(404, 'Appointment not found.');
    }

    if (appointment.doctor.toString() !== req.account._id.toString()) {
      throw new HttpError(403, 'You can only review appointments assigned to you.');
    }

    if (appointment.status !== APPOINTMENT_STATUS.PENDING) {
      throw new HttpError(400, 'This appointment has already been reviewed.');
    }

    appointment.status = decision;
    await appointment.save();

    const populated = await Appointment.findById(appointment._id)
      .populate('patient', 'fullName email phone')
      .populate('doctor', 'fullName email specialty degree clinic phone address');

    return res.json({
      message: 'Appointment updated.',
      appointment: populated,
    });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', requireRole(ROLES.PATIENT), async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      throw new HttpError(404, 'Appointment not found.');
    }

    if (appointment.patient.toString() !== req.account._id.toString()) {
      throw new HttpError(403, 'You can only cancel your own appointments.');
    }

    if (appointment.status !== APPOINTMENT_STATUS.PENDING) {
      throw new HttpError(400, 'Only pending appointments can be cancelled.');
    }

    await appointment.deleteOne();
    return res.json({ message: 'Appointment cancelled.' });
  } catch (err) {
    return next(err);
  }
});

export default router;
