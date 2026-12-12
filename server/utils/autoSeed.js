const User = require('../models/User');
const LawyerProfile = require('../models/LawyerProfile');
const Complaint = require('../models/Complaint');
const CaseResponse = require('../models/CaseResponse');
const AvailabilitySlot = require('../models/AvailabilitySlot');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');

/**
 * Safely populates an empty database (e.g., fresh MongoDB Atlas cluster on first cloud boot)
 * with initial Admin, demo clients, approved/pending lawyers, and sample complaints.
 * Never deletes or modifies existing records if any users already exist.
 */
const autoSeedIfEmpty = async () => {
  try {
    if (process.env.NODE_ENV === 'test' || process.env.AUTO_SEED_EMPTY_DB === 'false') {
      return;
    }

    const userCount = await User.countDocuments();
    if (userCount > 0) {
      return;
    }

    console.log('Empty database detected — running initial non-destructive cloud seed...');

    const admin = await User.create({
      name: 'System Administrator',
      email: 'admin@lawyerclient.local',
      phone: '+91 98765 00001',
      password: process.env.ADMIN_SEED_PASSWORD || 'Admin@123456',
      role: 'admin',
    });

    const client1 = await User.create({
      name: 'Sunita Mehta',
      email: 'sunita.client@gmail.com',
      phone: '+91 98200 11223',
      password: 'Client@123456',
      role: 'client',
    });

    const client2 = await User.create({
      name: 'Amit Trivedi',
      email: 'amit.client@gmail.com',
      phone: '+91 98110 44556',
      password: 'Client@123456',
      role: 'client',
    });

    const lawyerUser1 = await User.create({
      name: 'Adv. Rajesh Sharma',
      email: 'rajesh.lawyer@jurislink.legal',
      phone: '+91 98201 55667',
      password: 'Lawyer@123456',
      role: 'lawyer',
    });
    const lawyer1 = await LawyerProfile.create({
      user: lawyerUser1._id,
      barRegistrationNumber: 'MAH/1042/2010',
      qualifications: 'B.A. LL.B (Hons), LL.M in Criminal Jurisprudence (Mumbai Univ)',
      specialization: 'Criminal Law',
      yearsOfExperience: 14,
      location: { city: 'Mumbai', state: 'Maharashtra' },
      consultationFee: 2500,
      bio: 'Senior Criminal Defense Counsel with 14 years of High Court and Sessions Court trial experience.',
      verificationStatus: 'approved',
      verifiedAt: new Date(),
      verifiedBy: admin._id,
      isAvailable: true,
    });

    const lawyerUser3 = await User.create({
      name: 'Adv. Vikramaditya Sen',
      email: 'vikram.lawyer@jurislink.legal',
      phone: '+91 98100 88990',
      password: 'Lawyer@123456',
      role: 'lawyer',
    });
    const lawyer3 = await LawyerProfile.create({
      user: lawyerUser3._id,
      barRegistrationNumber: 'D/741/2008',
      qualifications: 'B.Sc., LL.B (Campus Law Centre, Delhi), PG Diploma in Real Estate Law',
      specialization: 'Property Disputes',
      yearsOfExperience: 16,
      location: { city: 'New Delhi', state: 'Delhi' },
      consultationFee: 3000,
      bio: 'Over 16 years handling complex land title disputes, RERA complaints, and ancestral property litigation.',
      verificationStatus: 'approved',
      verifiedAt: new Date(),
      verifiedBy: admin._id,
      isAvailable: true,
    });

    const lawyerUser4 = await User.create({
      name: 'Adv. Priya Deshmukh',
      email: 'priya.lawyer@jurislink.legal',
      phone: '+91 98220 33445',
      password: 'Lawyer@123456',
      role: 'lawyer',
    });
    const lawyer4 = await LawyerProfile.create({
      user: lawyerUser4._id,
      barRegistrationNumber: 'MAH/2034/2017',
      qualifications: 'B.Tech (Comp Sci), LL.B (Symbiosis Pune), CEH',
      specialization: 'Cybercrime',
      yearsOfExperience: 7,
      location: { city: 'Pune', state: 'Maharashtra' },
      consultationFee: 1500,
      bio: 'Technologist advocate focusing on digital identity theft, UPI fraud recovery, and IT Act compliance.',
      verificationStatus: 'approved',
      verifiedAt: new Date(),
      verifiedBy: admin._id,
      isAvailable: true,
    });

    const lawyerUser6 = await User.create({
      name: 'Adv. Rohan Verma',
      email: 'rohan.lawyer@jurislink.legal',
      phone: '+91 98711 22334',
      password: 'Lawyer@123456',
      role: 'lawyer',
    });
    const lawyer6 = await LawyerProfile.create({
      user: lawyerUser6._id,
      barRegistrationNumber: 'D/4901/2021',
      qualifications: 'B.A. LL.B (Amity University)',
      specialization: 'Consumer Complaints',
      yearsOfExperience: 3,
      location: { city: 'New Delhi', state: 'Delhi' },
      consultationFee: 1000,
      bio: 'Litigator specializing in district consumer forums and insurance claim rejections.',
      verificationStatus: 'pending',
      isAvailable: true,
    });

    const today = new Date();
    for (const lawyer of [lawyer1, lawyer3, lawyer4]) {
      for (let dayOffset = 1; dayOffset <= 4; dayOffset++) {
        const slotDate = new Date(today);
        slotDate.setDate(today.getDate() + dayOffset);
        const dateStr = slotDate.toISOString().slice(0, 10);
        await AvailabilitySlot.create([
          { lawyer: lawyer._id, date: dateStr, startTime: '10:00', endTime: '11:00', isBooked: false },
          { lawyer: lawyer._id, date: dateStr, startTime: '14:30', endTime: '15:30', isBooked: false },
        ]);
      }
    }

    const complaint1 = await Complaint.create({
      referenceId: 'CMP-20261212-1082',
      client: client1._id,
      title: 'Illegal Encroachment and Boundary Demolition of Ancestral Plot',
      legalCategory: 'Property Disputes',
      description: 'The adjacent plot owner demolished our boundary pillar and began unauthorized construction inside our registered 240 sq yard survey boundary.',
      city: 'New Delhi',
      state: 'Delhi',
      urgency: 'high',
      consentGiven: true,
      status: 'responses_pending',
      responseCount: 2,
    });

    await CaseResponse.create({
      complaint: complaint1._id,
      lawyer: lawyer3._id,
      status: 'accepted',
      note: 'Recommended filing a suit for perpetual injunction with an Order 39 status quo application.',
      respondedAt: new Date(),
    });

    await CaseResponse.create({
      complaint: complaint1._id,
      lawyer: lawyer1._id,
      status: 'accepted',
      note: 'Along with civil injunction proceedings, criminal trespass proceedings may also apply.',
      respondedAt: new Date(),
    });

    const complaint2 = await Complaint.create({
      referenceId: 'CMP-20261212-4421',
      client: client2._id,
      title: 'Unauthorized NetBanking Phishing Transfer',
      legalCategory: 'Cybercrime',
      description: 'Imposter initiated unauthorized online transfer from savings account. Cyber cell notified promptly.',
      city: 'Pune',
      state: 'Maharashtra',
      urgency: 'critical',
      consentGiven: true,
      status: 'responses_pending',
      responseCount: 1,
    });

    await CaseResponse.create({
      complaint: complaint2._id,
      lawyer: lawyer4._id,
      status: 'accepted',
      note: 'Under RBI Zero-Liability guidelines, we can issue a formal Nodal Grievance notice and escalate to the Ombudsman.',
      respondedAt: new Date(),
    });

    await Notification.create([
      {
        user: client1._id,
        title: '2 Lawyers Accepted Your Complaint!',
        message: 'Adv. Vikramaditya Sen and Adv. Rajesh Sharma accepted your property dispute case.',
        type: 'lawyer_accepted',
        data: { complaintId: complaint1._id, referenceId: complaint1.referenceId },
      },
      {
        user: admin._id,
        title: 'Pending Lawyer Verification',
        message: 'Adv. Rohan Verma (D/4901/2021) requires Bar verification.',
        type: 'system',
        data: { lawyerId: lawyer6._id },
      },
    ]);

    await AuditLog.create({
      performedBy: admin._id,
      action: 'CLOUD_DATABASE_INITIALIZED',
      targetType: 'System',
      targetId: 'INIT',
      details: { status: 'Initial admin and demo dataset created on empty cloud DB' },
      ipAddress: '127.0.0.1',
    });

    console.log('Initial cloud seed completed successfully.');
  } catch (err) {
    console.error('Auto-seed warning (non-fatal):', err.message);
  }
};

module.exports = autoSeedIfEmpty;
