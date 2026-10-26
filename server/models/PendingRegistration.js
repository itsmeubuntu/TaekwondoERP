/*const mongoose = require('mongoose');

const pendingRegistrationSchema = new mongoose.Schema({
  personal: {
    firstName: { type: String, required: true },
    middleName: { type: String },
    lastName: { type: String, required: true },
    nepaliName: { type: String },
    gender: { type: String, required: true, enum: ['Male', 'Female', 'Other'] },
    dob: { type: Date, required: true },
    bloodGroup: { type: String },
    phone: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    photoUrl: { type: String }
  },
  address: {
    permanent: { type: String, required: true },
    temporary: { type: String }
  },
  guardian: {
    name: { type: String, required: true },
    relation: { type: String, required: true },
    phone: { type: String, required: true },
    emergencyContact: { type: String, required: true }
  },
  medical: {
    details: { type: String, default: 'None' },
    allergies: { type: String, default: 'None' }
  },
  taekwondo: {
    previousAcademy: { type: String, default: 'None' },
    remarks: { type: String }
  },
  auth: {
    password: { type: String, required: true }
  },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected'],
    default: 'Pending'
  },
  agreementAccepted: { type: Boolean, required: true }
}, { timestamps: true });

module.exports = mongoose.model('PendingRegistration', pendingRegistrationSchema);*/