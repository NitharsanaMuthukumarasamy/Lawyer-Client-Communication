const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const User = require('../models/User');
const LawyerProfile = require('../models/LawyerProfile');
const Complaint = require('../models/Complaint');
const CaseResponse = require('../models/CaseResponse');
const LawyerSelection = require('../models/LawyerSelection');
const AvailabilitySlot = require('../models/AvailabilitySlot');
const Appointment = require('../models/Appointment');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');

const seedData = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/lawyer_client_db';
    console.log(`Connecting to MongoDB at ${mongoUri}...`);
    await mongoose.connect(mongoUri);
    console.log('Connected! Purging existing collections for clean seed...');

    await Promise.all([
      User.deleteMany(),
      LawyerProfile.deleteMany(),
      Complaint.deleteMany(),
      CaseResponse.deleteMany(),
      LawyerSelection.deleteMany(),
      AvailabilitySlot.deleteMany(),
      Appointment.deleteMany(),
      Notification.deleteMany(),
      AuditLog.deleteMany(),
    ]);

    console.log('Creating Admin Account...');
    const admin = await User.create({
      name: 'System Administrator',
      email: 'admin@lawyerclient.local',
      phone: '+91 98765 00001',
      password: 'Admin@123456',
      role: 'admin',
    });

    console.log('Creating Client Accounts...');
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

    console.log('Creating Lawyers and Lawyer Profiles...');

    // Lawyer 1: Criminal Law (Approved)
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
      bio: 'Senior Criminal Defense Counsel with 14 years of High Court and Sessions Court trial experience. Specializes in economic offenses, white-collar defense, anticipatory bail, and cyber forensic litigation.',
      verificationStatus: 'approved',
      verifiedAt: new Date(),
      verifiedBy: admin._id,
      isAvailable: true,
    });

    // Lawyer 2: Family Law (Approved)
    const lawyerUser2 = await User.create({
      name: 'Adv. Meera Nambiar',
      email: 'meera.lawyer@jurislink.legal',
      phone: '+91 98450 77889',
      password: 'Lawyer@123456',
      role: 'lawyer',
    });
    const lawyer2 = await LawyerProfile.create({
      user: lawyerUser2._id,
      barRegistrationNumber: 'KAR/589/2015',
      qualifications: 'LL.B (NLSIU Bengaluru), Certified Family Mediator',
      specialization: 'Family Law',
      yearsOfExperience: 9,
      location: { city: 'Bengaluru', state: 'Karnataka' },
      consultationFee: 1800,
      bio: 'Compassionate and resolute family law advocate with extensive track record in matrimonial disputes, mutual consent divorces, child custody disputes, maintenance petitions, and mediation.',
      verificationStatus: 'approved',
      verifiedAt: new Date(),
      verifiedBy: admin._id,
      isAvailable: true,
    });

    // Lawyer 3: Property Disputes (Approved)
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
      bio: 'Over 16 years handling complex land title disputes, RERA complaints against defaulting developers, ancestral property partition suits, builder-buyer disputes, and tenancy litigation in Delhi NCR.',
      verificationStatus: 'approved',
      verifiedAt: new Date(),
      verifiedBy: admin._id,
      isAvailable: true,
    });

    // Lawyer 4: Cybercrime (Approved)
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
      qualifications: 'B.Tech (Comp Sci), LL.B (Symbiosis Pune), Certified Ethical Hacker (CEH)',
      specialization: 'Cybercrime',
      yearsOfExperience: 7,
      location: { city: 'Pune', state: 'Maharashtra' },
      consultationFee: 1500,
      bio: 'Unique dual-qualified technologist advocate focusing on digital identity theft, banking and UPI fraud recovery, data protection compliance, and online defamation defense under the IT Act.',
      verificationStatus: 'approved',
      verifiedAt: new Date(),
      verifiedBy: admin._id,
      isAvailable: true,
    });

    // Lawyer 5: Business and Contract Law (Approved)
    const lawyerUser5 = await User.create({
      name: 'Adv. Ananya Roy',
      email: 'ananya.lawyer@jurislink.legal',
      phone: '+91 98300 66778',
      password: 'Lawyer@123456',
      role: 'lawyer',
    });
    const lawyer5 = await LawyerProfile.create({
      user: lawyerUser5._id,
      barRegistrationNumber: 'WB/902/2013',
      qualifications: 'B.Com, LL.M (Corporate & Commercial Law)',
      specialization: 'Business and Contract Law',
      yearsOfExperience: 11,
      location: { city: 'Kolkata', state: 'West Bengal' },
      consultationFee: 2200,
      bio: 'Advises startups, MSMEs, and commercial enterprises on shareholder contracts, vendor dispute resolutions, arbitration claims, intellectual property licensing, and regulatory compliance.',
      verificationStatus: 'approved',
      verifiedAt: new Date(),
      verifiedBy: admin._id,
      isAvailable: true,
    });

    // Lawyer 6: Pending Verification Lawyer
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
      bio: 'Young dynamic litigator specializing in district consumer forums, insurance claim rejections, and deficient services by e-commerce portals and telecom providers.',
      verificationStatus: 'pending',
      isAvailable: true,
    });

    console.log('Generating Future Availability Slots for Lawyers...');
    const lawyersList = [lawyer1, lawyer2, lawyer3, lawyer4, lawyer5];
    const today = new Date();

    for (const lawyer of lawyersList) {
      for (let dayOffset = 1; dayOffset <= 4; dayOffset++) {
        const slotDate = new Date(today);
        slotDate.setDate(today.getDate() + dayOffset);
        const dateStr = slotDate.toISOString().slice(0, 10);

        await AvailabilitySlot.create([
          {
            lawyer: lawyer._id,
            date: dateStr,
            startTime: '10:00',
            endTime: '11:00',
            isBooked: false,
          },
          {
            lawyer: lawyer._id,
            date: dateStr,
            startTime: '14:30',
            endTime: '15:30',
            isBooked: false,
          },
          {
            lawyer: lawyer._id,
            date: dateStr,
            startTime: '16:30',
            endTime: '17:30',
            isBooked: false,
          },
        ]);
      }
    }

    console.log('Creating Realistic Sample Complaints & Lawyer Responses...');

    // Complaint 1 by Sunita: Property Dispute
    const complaint1 = await Complaint.create({
      referenceId: 'CMP-20251019-1082',
      client: client1._id,
      title: 'Illegal Encroachment and Boundary Demolition of Ancestral Plot',
      legalCategory: 'Property Disputes',
      description: 'The adjacent plot owner has demolished our boundary pillar while we were out of town and commenced unauthorized RCC pillar foundation inside our registered 240 sq yard survey boundary. We possess the registered conveyance deed dated 1998 and revenue tax receipts.',
      city: 'New Delhi',
      state: 'Delhi',
      urgency: 'high',
      incidentDate: new Date('2025-10-12'),
      supportingDocuments: [
        {
          filename: 'conveyance_deed_1998.pdf',
          originalName: 'Registered_Sale_Deed_1998.pdf',
          path: '/uploads/sample_deed.pdf',
          mimeType: 'application/pdf',
          size: 1420500,
        },
      ],
      consentGiven: true,
      status: 'responses_pending',
      responseCount: 2,
    });

    // Both Adv. Vikramaditya Sen (Property specialist) and Adv. Rajesh Sharma accepted this complaint!
    await CaseResponse.create({
      complaint: complaint1._id,
      lawyer: lawyer3._id,
      status: 'accepted',
      note: 'I have reviewed your conveyance deed summary. We should immediately file a suit for perpetual injunction accompanied by an Order 39 Rule 1 & 2 application before the Senior Civil Judge to obtain an ad-interim status quo order against construction.',
      respondedAt: new Date(),
    });

    await CaseResponse.create({
      complaint: complaint1._id,
      lawyer: lawyer1._id,
      status: 'accepted',
      note: 'Along with civil injunction proceedings, demolition of a boundary wall accompanied by criminal trespass attracts Section 329(3) and Section 447 of IPC/BNS. A formal police complaint under Section 156(3) can also be filed.',
      respondedAt: new Date(),
    });

    // Complaint 2 by Amit: Cybercrime
    const complaint2 = await Complaint.create({
      referenceId: 'CMP-20251018-4421',
      client: client2._id,
      title: 'Unauthorized NetBanking Phishing Transfer of ₹3,40,000',
      legalCategory: 'Cybercrime',
      description: 'On Oct 17th, an imposter posing as a bank relationship officer initiated an unauthorized RTGS debit of ₹3,40,000 from my savings account. I have the SMS alert logs and have informed the bank cyber cell within 2 hours, but no credit reversal has been issued.',
      city: 'Pune',
      state: 'Maharashtra',
      urgency: 'critical',
      incidentDate: new Date('2025-10-17'),
      consentGiven: true,
      status: 'responses_pending',
      responseCount: 1,
    });

    await CaseResponse.create({
      complaint: complaint2._id,
      lawyer: lawyer4._id,
      status: 'accepted',
      note: 'Under RBI Zero-Liability guidelines for third-party cyber breaches notified within 3 working days, the bank is mandated to credit the amount shadow-reversed within 10 days. We will issue a legal notice to the Nodal Grievance Officer and file before Banking Ombudsman.',
      respondedAt: new Date(),
    });

    // Notifications
    await Notification.create([
      {
        user: client1._id,
        title: '2 Lawyers Accepted Your Complaint!',
        message: 'Adv. Vikramaditya Sen and Adv. Rajesh Sharma have accepted your property dispute case. Use the AI Comparison tool to compare their proposals and book a consultation.',
        type: 'lawyer_accepted',
        data: { complaintId: complaint1._id, referenceId: complaint1.referenceId },
      },
      {
        user: admin._id,
        title: 'Pending Lawyer Verification',
        message: 'Adv. Rohan Verma (D/4901/2021) has registered and requires Bar verification.',
        type: 'system',
        data: { lawyerId: lawyer6._id },
      },
    ]);

    // Audit logs
    await AuditLog.create([
      {
        performedBy: admin._id,
        action: 'SYSTEM_SEEDED',
        targetType: 'System',
        targetId: 'INIT',
        details: { status: 'Database successfully populated with seed test fixtures' },
        ipAddress: '127.0.0.1',
      },
      {
        performedBy: lawyerUser3._id,
        action: 'LAWYER_ACCEPTED_COMPLAINT',
        targetType: 'Complaint',
        targetId: complaint1._id,
        details: { referenceId: complaint1.referenceId, lawyerName: 'Adv. Vikramaditya Sen' },
        ipAddress: '127.0.0.1',
      },
    ]);

    console.log('\n======================================================');
    console.log('✅ DATABASE SEEDING COMPLETED SUCCESSFULLY!');
    console.log('======================================================');
    console.log('Seed Accounts Ready:');
    console.log('1. Admin:   admin@lawyerclient.local        / Admin@123456');
    console.log('2. Client:  sunita.client@gmail.com         / Client@123456');
    console.log('3. Client:  amit.client@gmail.com           / Client@123456');
    console.log('4. Lawyer:  vikram.lawyer@jurislink.legal   / Lawyer@123456 (Property Disputes - Approved)');
    console.log('5. Lawyer:  rajesh.lawyer@jurislink.legal   / Lawyer@123456 (Criminal Law - Approved)');
    console.log('6. Lawyer:  meera.lawyer@jurislink.legal    / Lawyer@123456 (Family Law - Approved)');
    console.log('7. Lawyer:  priya.lawyer@jurislink.legal    / Lawyer@123456 (Cybercrime - Approved)');
    console.log('8. Lawyer:  rohan.lawyer@jurislink.legal    / Lawyer@123456 (Pending Verification)');
    console.log('======================================================\n');

    process.exit(0);
  } catch (err) {
    console.error('Error during database seed:', err);
    process.exit(1);
  }
};

seedData();
