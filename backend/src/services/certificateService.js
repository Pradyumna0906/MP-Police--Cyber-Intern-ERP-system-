const PDFDocument = require('pdfkit');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const Certificate = require('../models/Certificate');
const Attendance = require('../models/Attendance');
const Submission = require('../models/Submission');
const logger = require('../utils/logger');

const UPLOADS_DIR = path.join(__dirname, '../../uploads/certificates');

const ensureDir = () => {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
};

const checkEligibility = async (studentId, batchId) => {
  const attendanceCount = await Attendance.countDocuments({
    student: studentId,
    batch: batchId,
    status: 'present',
  });

  const submissions = await Submission.find({
    student: studentId,
    batch: batchId,
  });

  const allTasksSubmitted =
    submissions.length >= 3 && submissions.every((s) => s.status === 'approved' || s.status === 'submitted');

  return {
    isEligible: attendanceCount >= 27 && allTasksSubmitted,
    attendanceDays: attendanceCount,
    tasksCompleted: allTasksSubmitted,
    submissionCount: submissions.length,
  };
};

const generateCertificatePdf = async (data) => {
  ensureDir();

  const filename = `certificate_${data.certificateId}.pdf`;
  const filepath = path.join(UPLOADS_DIR, filename);

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      layout: 'landscape',
      size: 'A4',
      margins: { top: 40, bottom: 40, left: 60, right: 60 },
    });

    const stream = fs.createWriteStream(filepath);
    doc.pipe(stream);

    // Border
    doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40).lineWidth(3).stroke('#1a237e');
    doc.rect(30, 30, doc.page.width - 60, doc.page.height - 60).lineWidth(1).stroke('#1a237e');

    // Header
    doc
      .fontSize(14)
      .fillColor('#1a237e')
      .text('CYBER HEADQUARTERS', 0, 60, { align: 'center' });

    doc
      .fontSize(12)
      .fillColor('#333')
      .text('Madhya Pradesh Police', 0, 80, { align: 'center' });

    // Divider line
    doc
      .moveTo(200, 110)
      .lineTo(doc.page.width - 200, 110)
      .lineWidth(2)
      .stroke('#1a237e');

    // Title
    doc
      .fontSize(32)
      .fillColor('#1a237e')
      .text('CERTIFICATE OF COMPLETION', 0, 130, { align: 'center' });

    // Subtitle
    doc
      .fontSize(14)
      .fillColor('#555')
      .text('Cyber Internship Program', 0, 175, { align: 'center' });

    // Body
    doc
      .fontSize(14)
      .fillColor('#333')
      .text('This is to certify that', 0, 220, { align: 'center' });

    doc
      .fontSize(24)
      .fillColor('#1a237e')
      .text(data.studentName, 0, 250, { align: 'center', underline: true });

    doc
      .fontSize(14)
      .fillColor('#333')
      .text('has successfully completed the', 0, 295, { align: 'center' });

    doc
      .fontSize(16)
      .fillColor('#1a237e')
      .text('MP Police Cyber Internship Program', 0, 320, { align: 'center' });

    doc
      .fontSize(12)
      .fillColor('#333')
      .text(`Batch: ${data.batchName}`, 0, 355, { align: 'center' });

    doc
      .fontSize(12)
      .text(`Duration: ${data.duration}`, 0, 375, { align: 'center' });

    // Divider
    doc
      .moveTo(200, 410)
      .lineTo(doc.page.width - 200, 410)
      .lineWidth(1)
      .stroke('#ccc');

    // Footer details
    doc
      .fontSize(10)
      .fillColor('#666')
      .text(`Certificate ID: ${data.certificateId}`, 80, 430);

    doc
      .fontSize(10)
      .text(`Issue Date: ${new Date(data.issueDate).toLocaleDateString('en-IN')}`, 80, 445);

    doc
      .fontSize(10)
      .text('Authorized Signatory', doc.page.width - 250, 450, { align: 'center', width: 200 });

    doc
      .moveTo(doc.page.width - 270, 445)
      .lineTo(doc.page.width - 80, 445)
      .stroke('#333');

    doc
      .fontSize(10)
      .fillColor('#1a237e')
      .text('Cyber Headquarters, MP Police', doc.page.width - 250, 460, {
        align: 'center',
        width: 200,
      });

    doc.end();

    stream.on('finish', () => {
      resolve({
        filename,
        filepath,
        url: `/uploads/certificates/${filename}`,
      });
    });

    stream.on('error', (err) => {
      logger.error(`Certificate PDF generation error: ${err.message}`);
      reject(err);
    });
  });
};

const generateCertificate = async (studentId, batchId, adminId, studentData, batchData) => {
  const eligibility = await checkEligibility(studentId, batchId);

  const certificateId = `MPCI-${batchData.year}-${String(batchData.month).padStart(2, '0')}-${uuidv4().slice(0, 8).toUpperCase()}`;

  const certData = {
    certificateId,
    studentName: studentData.name,
    batchName: batchData.name,
    duration: `${batchData.startDate.toLocaleDateString('en-IN')} - ${batchData.endDate.toLocaleDateString('en-IN')}`,
    issueDate: new Date(),
  };

  const pdfResult = await generateCertificatePdf(certData);

  const certificate = await Certificate.create({
    student: studentId,
    batch: batchId,
    certificateId,
    studentName: studentData.name,
    batchName: batchData.name,
    duration: certData.duration,
    issueDate: certData.issueDate,
    pdfUrl: pdfResult.url,
    isEligible: eligibility.isEligible,
    attendanceDays: eligibility.attendanceDays,
    tasksCompleted: eligibility.tasksCompleted,
    generatedBy: adminId,
  });

  return certificate;
};

module.exports = { checkEligibility, generateCertificate, generateCertificatePdf };
