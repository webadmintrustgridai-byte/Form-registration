/**
 * ============================================================================
 * TRUSTGRID.AI - SDE/FDE Skill Acceleration Internship 2028 (GET-G3)
 * Enterprise Recruitment Backend (Google Apps Script)
 * ============================================================================
 * Spreadsheet ID: 1AguWswYGhJuXUwJgoXwJh6LKqstP_TlS8vaHCNf3ubw
 * Deploy as: Web App -> Execute as: Me -> Who has access: Anyone
 */

var CONFIG = {
  SPREADSHEET_ID: '1AguWswYGhJuXUwJgoXwJh6LKqstP_TlS8vaHCNf3ubw',
  SHEET_NAME: 'Applications',
  DETAILED_SHEET_NAME: 'Detailed Responses',
  SUMMARY_SHEET_NAME: 'Summary & Analytics',
  ADMIN_NOTIFICATION_EMAILS: ['poojasri.trustgrid@gmail.com', 'bv@trustflow.in'],
  PHOTO_FOLDER_NAME: 'TRUSTGRID_AI_2028_Photos',
  RESUME_FOLDER_NAME: 'TRUSTGRID_AI_2028_Resumes',
  GENERATED_PDF_FOLDER_NAME: 'TRUSTGRID_AI_2028_Candidate_PDFs',
  MAX_UNDERTAKING_PDF_BYTES: 2 * 1024 * 1024,
  PROGRAM_NAME: 'TRUSTGRID.AI SDE/FDE Skill Acceleration Internship 2028',
  POSITION: 'College Graduate Engineering Trainee (GET) - G3',
  ADMIN_API_KEY: 'TGAI-ADMIN-2028', // Match VITE_RECRUITER_ACCESS_KEY
  MAX_PHOTO_BYTES: 5 * 1024 * 1024,
  MAX_RESUME_BYTES: 10 * 1024 * 1024,
  RATE_LIMIT_SECONDS: 20,
};

var DETAILED_HEADERS = [
  'Application ID',
  'Timestamp',
  'Full Name',
  'Gender',
  'Date of Birth',
  'Email Address',
  'Mobile Number',
  'Alternate Mobile',
  'Current Address',
  'Permanent Address',
  'City',
  'State',
  'Country',
  'Pincode',
  'LinkedIn URL',
  'GitHub URL',
  'Portfolio URL',
  '10th School Name',
  '10th Board',
  '10th Passing Year',
  '10th Percentage',
  '12th/Diploma Institution',
  '12th Board',
  '12th Passing Year',
  '12th Percentage',
  'MPE CutOff',
  'UG College Name',
  'UG University',
  'UG Degree',
  'UG Branch',
  'UG CGPA',
  'UG Passing Year',
  'PG College Name',
  'PG University',
  'PG Degree',
  'PG Branch',
  'PG CGPA',
  'PG Passing Year',
  'Current Backlogs',
  'History of Backlogs',
  'Academic Gap',
  'Programming Languages',
  'Frontend Skills',
  'Backend Skills',
  'Database Skills',
  'Cloud Skills',
  'DevOps Skills',
  'AI/ML Skills',
  'Typed Custom Skills',
  'Frameworks Known',
  'Open Source Contributions',
  'Certifications',
  'LeetCode URL',
  'HackerRank URL',
  'CodeChef URL',
  'Codeforces URL',
  'Leadership Experience',
  'Clubs & Student Chapters',
  'Hackathons',
  'Technical Events',
  'Workshops',
  'Competitions',
  'Sports',
  'Volunteer Activities',
  'NSS / NCC',
  'Awards',
  'Research Publications',
  'Patents',
  'Additional Activities',
  'Projects',
  'Internships',
  'Work Experience',
  'Digital Signature',
  'Submission Date',
  'Agreement Status',
  'Undertaking Status',
  'Photo URL',
  'Resume URL',
  'Generated PDF URL',
  'Status',
  'Problem Solving Rating',
  'Preferred Domain',
  'Preferred Work Mode',
  'Available Joining Date',
];

var HEADERS = [
  'Application ID',
  'Timestamp',
  'Personal Details',
  'Academic Details',
  'Skills',
  'Projects',
  'Experience',
  'Photo URL',
  'Resume URL',
  'Assessment & Declaration',
  'Status',
];

var REQUIRED_SHEETS = {
  Projects: ['Application ID', 'Project Number', 'Title', 'Tech Stack', 'Duration', 'Role', 'GitHub URL', 'Live URL', 'Description'],
  Skills: ['Application ID', 'Programming Languages', 'Frontend Skills', 'Backend Skills', 'Database Skills', 'Cloud Skills', 'DevOps Skills', 'AI/ML Skills', 'Custom Skills', 'Frameworks Known', 'Open Source Contributions', 'Certifications', 'Coding Profiles'],
  Experience: ['Application ID', 'Experience Type', 'Company Name', 'Role / Designation', 'Duration'],
  'Audit Logs': ['Timestamp', 'Action', 'Application ID', 'Email', 'Details'],
  'Master Config': ['Key', 'Value'],
};

/**
 * HTTP GET handler: Health check & Recruiter Dashboard listing endpoint
 */
function doGet(e) {
  try {
    ensureRequiredSheets_();
    var params = (e && e.parameter) || {};
    var action = params.action || 'health';

    if (action === 'listApplications') {
      if (params.adminKey !== CONFIG.ADMIN_API_KEY) {
        return jsonResponse({ success: false, message: 'Unauthorized recruiter key.' });
      }
      var list = getAllApplicationsForDashboard_();
      return jsonResponse({ success: true, applications: list });
    }

    return jsonResponse({
      success: true,
      service: 'TRUSTGRID.AI GET-G3 Recruitment API',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return jsonResponse({
      success: false,
      message: err && err.message ? err.message : 'Unexpected server error.',
    });
  }
}

/**
 * HTTP POST handler: Candidate Application Submission
 * Accepts Content-Type: text/plain or application/json
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    ensureRequiredSheets_();
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ success: false, message: 'Empty request payload.' });
    }

    var body = JSON.parse(e.postData.contents);
    var action = body.action || 'submitApplication';

    if (action === 'deleteApplication') {
      if (body.adminKey !== CONFIG.ADMIN_API_KEY) {
        return jsonResponse({ success: false, message: 'Unauthorized admin key.' });
      }
      var deleted = deleteApplicationById_(body.applicationId);
      return jsonResponse({ success: true, deleted: deleted });
    }

    if (action === 'clearAllApplications') {
      if (body.adminKey !== CONFIG.ADMIN_API_KEY) {
        return jsonResponse({ success: false, message: 'Unauthorized admin key.' });
      }
      clearAllApplicationRows_();
      return jsonResponse({ success: true, message: 'All candidate rows cleared.' });
    }

    if (action === 'createApplicationDraft') {
      var details = body.personalDetails || {};
      var name = String(details.fullName || '').trim();
      var email = String(details.email || '').trim().toLowerCase();
      var phone = normalizePhone_(details.mobileNumber || '');
      if (name.length < 3 || name.length > 80 || !/^[A-Za-z]+(?: [A-Za-z]+)*$/.test(name)) {
        return jsonResponse({ success: false, message: 'Enter a valid full name.' });
      }
      if (!/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/.test(email)) {
        return jsonResponse({ success: false, message: 'Enter a valid email address.' });
      }
      if (!/^\d{10,15}$/.test(phone)) {
        return jsonResponse({ success: false, message: 'Mobile number must be 10–15 digits.' });
      }

      lock.waitLock(25000);
      var draftSheet = getOrInitSheet_();
      var draftRows = draftSheet.getDataRange().getValues();
      var duplicateErr = checkDuplicates_(draftRows, email, phone);
      if (duplicateErr) {
        return jsonResponse({ success: false, message: duplicateErr });
      }
      var existingDraft = findMatchingDraft_(draftRows, email, phone);
      if (existingDraft !== -1) {
        return jsonResponse({
          success: true,
          applicationId: String(draftRows[existingDraft][0]),
          timestamp: String(draftRows[existingDraft][1]),
        });
      }

      var draftId = generateUniqueId_(draftRows);
      var draftTimestamp = new Date().toISOString();
      draftSheet.appendRow([
        draftId,
        draftTimestamp,
        safeCell_(JSON.stringify({
          fullName: name,
          email: email,
          mobileNumber: phone,
        })),
        '{}',
        '{}',
        '[]',
        '{}',
        '',
        '',
        '{}',
        'Draft',
      ]);
      logAuditEvent_('Draft Created', draftId, email, 'Form Zero');
      return jsonResponse({
        success: true,
        applicationId: draftId,
        timestamp: draftTimestamp,
      });
    }

    if (action === 'sendUndertakingEmail') {
      var details = body.personalDetails || {};
      var applicationId = String(body.applicationId || '').trim();
      var candidateName = String(details.fullName || '').trim();
      var email = String(details.email || '').trim().toLowerCase();
      var phone = normalizePhone_(details.mobileNumber || '');
      if (!applicationId || !candidateName || !email || !phone) {
        return jsonResponse({
          success: false,
          message: 'Application ID and registered candidate details are required.',
        });
      }

      lock.waitLock(25000);
      var draftSheet = getOrInitSheet_();
      var draftRows = draftSheet.getDataRange().getValues();
      var draftRowIndex = findDraftRow_(draftRows, applicationId, email, phone);
      if (draftRowIndex < 1) {
        return jsonResponse({
          success: false,
          message: 'A matching application draft was not found. Please restart the application.',
        });
      }

      var emailProperties = PropertiesService.getScriptProperties();
      var emailPropertyKey = 'undertaking_email_' + applicationId;
      if (emailProperties.getProperty(emailPropertyKey) === 'accepted') {
        return jsonResponse({
          success: true,
          alreadySent: true,
          emailStatus: { accepted: true },
          message: 'The undertaking email request was already accepted.',
        });
      }

      var undertakingPdfBlob = createUndertakingPdfBlob_(body.undertakingPdf);
      undertakingPdfBlob.setName(applicationId + '_Undertaking-Consent.pdf');
      sendUndertakingAcceptanceEmail_({
        to: email,
        candidateName: candidateName,
        applicationId: applicationId,
        timestamp: new Date().toISOString(),
        undertakingPdfBlob: undertakingPdfBlob,
      });
      emailProperties.setProperty(emailPropertyKey, 'accepted');
      logAuditEvent_(
        'Undertaking Email Accepted',
        applicationId,
        email,
        'Candidate acceptance email request accepted'
      );
      return jsonResponse({
        success: true,
        emailStatus: { accepted: true },
        message: 'Undertaking email request accepted.',
      });
    }

    if (action !== 'submitApplication') {
      return jsonResponse({ success: false, message: 'Unsupported action.' });
    }

    var payload = body.payload;
    if (!payload) {
      return jsonResponse({ success: false, message: 'Missing application payload.' });
    }

    // 1. Honeypot anti-spam check
    if (payload.websiteTrap && String(payload.websiteTrap).trim().length > 0) {
      return jsonResponse({ success: false, message: 'Spam submission rejected.' });
    }

    // 2. Server-side validation
    var validationError = validatePayload_(payload);
    if (validationError) {
      return jsonResponse({ success: false, message: validationError });
    }
    var undertakingPdfBlob = createUndertakingPdfBlob_(payload.files.undertakingPdf);

    var email = String(payload.personalDetails.email).trim().toLowerCase();
    var phone = normalizePhone_(payload.personalDetails.mobileNumber);

    // 3. Rate limiting via ScriptCache
    var cache = CacheService.getScriptCache();
    var rateKey = 'rl_' + Utilities.base64EncodeWebSafe(email);
    if (cache.get(rateKey)) {
      return jsonResponse({
        success: false,
        message: 'Rate limit exceeded. Please wait before retrying.',
      });
    }
    cache.put(rateKey, '1', CONFIG.RATE_LIMIT_SECONDS);

    // 4. Acquire script lock for atomic duplicate check + ID generation + Sheet append
    lock.waitLock(25000);

    var sheet = getOrInitSheet_();
    var existingRows = sheet.getDataRange().getValues();

    var duplicateErr = checkDuplicates_(existingRows, email, phone);
    if (duplicateErr) {
      return jsonResponse({ success: false, message: duplicateErr });
    }

    var draftRowIndex = -1;
    if (body.draftApplicationId) {
      draftRowIndex = findDraftRow_(existingRows, body.draftApplicationId, email, phone);
      if (draftRowIndex < 1) {
        return jsonResponse({
          success: false,
          message: 'Draft application was not found. Please restart your application.',
        });
      }
    }

    // 5. Upload Photo & Resume to Google Drive
    var photoUpload = uploadFileToDrive_(
      payload.files.photo,
      CONFIG.PHOTO_FOLDER_NAME,
      'PHOTO_' + email.replace(/[^a-z0-9]/g, '_'),
      ['image/jpeg', 'image/png', 'image/webp'],
      CONFIG.MAX_PHOTO_BYTES,
      'image'
    );
    var photoUrl = photoUpload.url;

    var resumeUpload = uploadFileToDrive_(
      payload.files.resume,
      CONFIG.RESUME_FOLDER_NAME,
      'RESUME_' + email.replace(/[^a-z0-9]/g, '_'),
      ['application/pdf'],
      CONFIG.MAX_RESUME_BYTES,
      'pdf'
    );
    var resumeUrl = resumeUpload.url;

    // 6. Generate collision-free Application ID: TGAI-GETG3-2028-XXXXX
    var applicationId = body.draftApplicationId || generateUniqueId_(existingRows);
    var timestamp = new Date().toISOString();
    undertakingPdfBlob.setName(applicationId + '_Undertaking-Agreement.pdf');

    // 6b. Generate & save Candidate Application PDF in Google Drive
    var candidatePdf = generateAndSaveCandidatePdf_(
      applicationId,
      timestamp,
      payload,
      photoUrl,
      resumeUrl
    );

    // 7. Sanitize & persist row in primary Applications tab
    var row = [
      applicationId,
      timestamp,
      safeCell_(JSON.stringify(sanitizeObject_(payload.personalDetails))),
      safeCell_(JSON.stringify(sanitizeObject_(payload.academicDetails))),
      safeCell_(JSON.stringify(sanitizeObject_(payload.skills))),
      safeCell_(JSON.stringify(sanitizeObject_(payload.projects))),
      safeCell_(JSON.stringify(sanitizeObject_(payload.experience))),
      photoUrl,
      resumeUrl,
      safeCell_(
        JSON.stringify(
          sanitizeObject_({
            assessment: payload.assessment,
            declaration: payload.declaration,
            extraCurricular: payload.extraCurricular || {},
            generatedPdfUrl: candidatePdf.previewUrl,
          })
        )
      ),
      'Submitted',
    ];

    if (draftRowIndex > 0) {
      sheet.getRange(draftRowIndex + 1, 1, 1, row.length).setValues([row]);
    } else {
      sheet.appendRow(row);
    }

    // 7b. Persist every individual field in separate 'Detailed Responses' tab
    appendDetailedRow_(
      applicationId,
      timestamp,
      payload,
      photoUrl,
      resumeUrl,
      candidatePdf.previewUrl
    );
    logAuditEvent_('Application Submitted', applicationId, email, 'Application completed');

    var appBaseUrl = String(payload.appBaseUrl || '').replace(/\/$/, '');
    var viewAppUrl = appBaseUrl
      ? appBaseUrl + '/success?id=' + encodeURIComponent(applicationId)
      : candidatePdf.previewUrl;

    // Email failures must not turn a successfully stored application into a false submission failure.
    var emailStatus = {
      candidate: { accepted: false },
      recruiters: { accepted: false },
    };

    try {
      sendConfirmationEmail_({
        to: email,
        candidateName: escapeHtml_(payload.personalDetails.fullName),
        applicationId: applicationId,
        timestamp: timestamp,
        downloadPdfUrl: candidatePdf.downloadUrl,
        viewAppUrl: viewAppUrl,
        pdfBlob: candidatePdf.blob,
        undertakingPdfBlob: undertakingPdfBlob,
        payload: payload,
      });
      emailStatus.candidate.accepted = true;
    } catch (emailErr) {
      Logger.log(
        'Candidate email request failed for ' +
          applicationId +
          ': ' +
          (emailErr && emailErr.message ? emailErr.message : emailErr)
      );
      emailStatus.candidate.error = 'Unable to queue the candidate email. Contact the recruitment team.';
    }

    try {
      sendAdminNotificationEmail_(
        applicationId,
        timestamp,
        payload,
        photoUrl,
        resumeUpload.downloadUrl,
        candidatePdf.downloadUrl,
        viewAppUrl,
        resumeUpload.blob,
        candidatePdf.blob,
        undertakingPdfBlob
      );
      emailStatus.recruiters.accepted = true;
    } catch (emailErr) {
      Logger.log(
        'Recruiter email request failed for ' +
          applicationId +
          ': ' +
          (emailErr && emailErr.message ? emailErr.message : emailErr)
      );
      emailStatus.recruiters.error = 'Unable to queue the recruiter notification. Contact the recruitment team.';
    }

    return jsonResponse({
      success: true,
      stored: true,
      applicationId: applicationId,
      timestamp: timestamp,
      photoUrl: photoUrl,
      resumeUrl: resumeUrl,
      generatedPdfUrl: candidatePdf.previewUrl,
      emailStatus: emailStatus,
      message: 'Application saved to Google Sheets.',
    });
  } catch (err) {
    return jsonResponse({
      success: false,
      message: err && err.message ? err.message : 'Server processing error.',
    });
  } finally {
    try {
      lock.releaseLock();
    } catch (ignore) {}
  }
}

/* ============================================================================
 * VALIDATION & SECURITY HELPERS
 * ========================================================================== */

function validatePayload_(payload) {
  var p = payload.personalDetails || {};
  var a = payload.academicDetails || {};
  var s = payload.skills || {};
  var projects = payload.projects || [];
  var d = payload.declaration || {};
  var files = payload.files || {};
  var undertakingPdf = files.undertakingPdf || {};

  var name = String(p.fullName || '').trim();
  if (name.length < 3 || name.length > 80 || !/^[A-Za-z]+(?: [A-Za-z]+)*$/.test(name)) {
    return 'Full Name must be 3–80 alphabetic characters.';
  }

  var dob = new Date(p.dateOfBirth);
  if (isNaN(dob.getTime()) || calculateAge_(dob) < 18) {
    return 'Candidate must be at least 18 years old.';
  }

  var email = String(p.email || '').trim();
  if (!/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/.test(email)) {
    return 'Invalid RFC email address.';
  }

  var phone = normalizePhone_(p.mobileNumber || '');
  if (!/^\d{10,15}$/.test(phone)) {
    return 'Mobile number must be 10–15 digits.';
  }

  if (!/linkedin\.com/i.test(String(p.linkedinUrl || ''))) {
    return 'Valid LinkedIn URL is required.';
  }
  if (!/github\.com/i.test(String(p.githubUrl || ''))) {
    return 'Valid GitHub URL is required.';
  }
  if (p.portfolioUrl && !/^https:\/\//i.test(String(p.portfolioUrl))) {
    return 'Portfolio URL must use HTTPS.';
  }

  var currentYear = new Date().getFullYear();
  var tenth = a.tenth || {};
  var twelfth = a.twelfth || {};
  var ug = a.undergraduate || {};
  var tenthPct = Number(tenth.percentage !== undefined ? tenth.percentage : tenth.score);
  var twelfthPct = Number(twelfth.percentage !== undefined ? twelfth.percentage : twelfth.score);
  var mpeCutOff = Number(twelfth.mpeCutOff || 0);
  if (isNaN(tenthPct) || tenthPct < 0 || tenthPct > 100) {
    return '10th Percentage must be between 0 and 100.';
  }
  if (isNaN(twelfthPct) || twelfthPct < 0 || twelfthPct > 100) {
    return '12th Percentage must be between 0 and 100.';
  }
  if (isNaN(mpeCutOff) || mpeCutOff < 0 || mpeCutOff > 200) {
    return 'MPE Cut-Off must be between 0 and 200.';
  }
  if (Number(ug.passingYear) > currentYear) {
    return 'Passing year cannot exceed current year (' + currentYear + ').';
  }
  if (Number(ug.cgpa) < 0 || Number(ug.cgpa) > 10) {
    return 'Undergraduate CGPA must be between 0 and 10.';
  }

  var langs = s.programmingLanguages || [];
  if (langs.length < 3) {
    return 'At least 3 programming languages are required.';
  }

  var totalSkills =
    langs.length +
    (s.frontendSkills || []).length +
    (s.backendSkills || []).length +
    (s.databaseSkills || []).length +
    (s.cloudSkills || []).length +
    (s.devopsSkills || []).length +
    (s.aiMlSkills || []).length +
    (s.customSkills || []).length;
  if (totalSkills < 5) {
    return 'At least 5 total technical skills are required.';
  }

  if (!Array.isArray(projects) || projects.length < 1) {
    return 'At least 1 project is required.';
  }
  for (var i = 0; i < projects.length; i++) {
    if (String(projects[i].description || '').trim().length < 100) {
      return 'Each project description must be at least 100 characters.';
    }
  }

  if (
    d.declarationAccepted !== true ||
    d.undertakingAccepted !== true ||
    !String(d.digitalSignature || '').trim()
  ) {
    return 'Undertaking acceptance, declaration acceptance, and digital signature are mandatory.';
  }
  if (
    undertakingPdf.mimeType !== 'application/pdf' ||
    typeof undertakingPdf.base64 !== 'string' ||
    !undertakingPdf.base64
  ) {
    return 'A signed Undertaking Agreement PDF is required.';
  }

  if (!files.photo || !files.photo.base64) {
    return 'Candidate photo upload is required.';
  }
  if (!files.resume || !files.resume.base64) {
    return 'Candidate PDF resume upload is required.';
  }

  return null;
}

function checkDuplicates_(rows, email, phone) {
  for (var i = 1; i < rows.length; i++) {
    if (String(rows[i][10] || '') === 'Draft') continue;
    var personalJson = rows[i][2];
    if (!personalJson) continue;
    try {
      var clean = String(personalJson).replace(/^'/, '');
      var parsed = JSON.parse(clean);
      if (parsed.email && String(parsed.email).toLowerCase() === email) {
        return 'Duplicate submission blocked: email address already registered.';
      }
      if (parsed.mobileNumber && normalizePhone_(parsed.mobileNumber) === phone) {
        return 'Duplicate submission blocked: mobile number already registered.';
      }
    } catch (ignore) {}
  }
  return null;
}

function generateUniqueId_(rows) {
  var existing = {};
  for (var i = 1; i < rows.length; i++) {
    existing[String(rows[i][0])] = true;
  }
  for (var attempt = 0; attempt < 30; attempt++) {
    var code = Math.floor(10000 + Math.random() * 90000);
    var id = 'TGAI-GETG3-2028-' + code;
    if (!existing[id]) return id;
  }
  return 'TGAI-GETG3-2028-' + String(Date.now()).slice(-5);
}

/* ============================================================================
 * GOOGLE DRIVE FILE STORAGE
 * ========================================================================== */

function uploadFileToDrive_(fileObj, folderName, prefix, allowedMimes, maxBytes, kind) {
  if (allowedMimes.indexOf(fileObj.mimeType) === -1) {
    throw new Error('Disallowed file MIME type: ' + fileObj.mimeType);
  }

  var bytes = Utilities.base64Decode(fileObj.base64);
  if (bytes.length > maxBytes) {
    throw new Error('Uploaded file exceeds maximum allowed size.');
  }

  // Magic-byte signature verification
  if (kind === 'pdf') {
    var header = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
    if (header !== '%PDF') {
      throw new Error('Invalid PDF file signature.');
    }
  }

  var folder = getOrCreateFolder_(folderName);
  var ext = fileObj.fileName.indexOf('.') !== -1 ? fileObj.fileName.split('.').pop() : kind;
  var safeFileName = prefix + '_' + Date.now() + '.' + ext.replace(/[^a-zA-Z0-9]/g, '');
  var blob = Utilities.newBlob(bytes, fileObj.mimeType, safeFileName);
  var driveFile = folder.createFile(blob);

  // Set view access for ATS recruiters
  driveFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  return {
    url: 'https://drive.google.com/file/d/' + driveFile.getId() + '/preview',
    downloadUrl: 'https://drive.google.com/uc?export=download&id=' + driveFile.getId(),
    blob: blob,
  };
}

function createUndertakingPdfBlob_(fileObj) {
  var maxBytes = CONFIG.MAX_UNDERTAKING_PDF_BYTES;
  if (!fileObj || fileObj.mimeType !== 'application/pdf' || typeof fileObj.base64 !== 'string') {
    throw new Error('A valid Undertaking Agreement PDF is required.');
  }
  if (fileObj.base64.length > Math.ceil(maxBytes * 4 / 3)) {
    throw new Error('Undertaking Agreement PDF exceeds the maximum allowed size.');
  }

  var bytes = Utilities.base64Decode(fileObj.base64);
  if (bytes.length > maxBytes) {
    throw new Error('Undertaking Agreement PDF exceeds the maximum allowed size.');
  }
  if (bytes.length < 4 || String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]) !== '%PDF') {
    throw new Error('Invalid Undertaking Agreement PDF file signature.');
  }
  return Utilities.newBlob(bytes, 'application/pdf', 'Undertaking-Agreement.pdf');
}

function generateAndSaveCandidatePdf_(applicationId, timestamp, payload, photoUrl, resumeUrl) {
  var p = payload.personalDetails || {};
  var a = payload.academicDetails || {};
  var tenth = a.tenth || {};
  var twelfth = a.twelfth || {};
  var ug = a.undergraduate || {};
  var pg = a.postgraduate || {};
  var s = payload.skills || {};
  var extra = payload.extraCurricular || {};
  var projects = payload.projects || [];
  var exp = payload.experience || {};
  var assess = payload.assessment || {};
  var decl = payload.declaration || {};

  var formattedTime = Utilities.formatDate(
    new Date(timestamp),
    Session.getScriptTimeZone() || 'Asia/Kolkata',
    'dd MMM yyyy, hh:mm a z'
  );

  var allSkills = [].concat(
    s.programmingLanguages || [],
    s.frontendSkills || [],
    s.backendSkills || [],
    s.databaseSkills || [],
    s.cloudSkills || [],
    s.devopsSkills || [],
    s.aiMlSkills || [],
    s.customSkills || []
  );

  var extraRows = [
    ['Leadership Positions', extra.leadershipPositions],
    ['Clubs & Student Chapters', extra.clubsChapters],
    ['Hackathons', extra.hackathonsParticipated],
    ['Technical Events', extra.technicalEvents],
    ['Workshops', extra.workshopsAttended],
    ['Competitions Won', extra.competitionsWon],
    ['Sports', extra.sportsParticipation],
    ['Volunteer Activities', extra.volunteerActivities],
    ['NSS / NCC', extra.nssNccParticipation],
    ['Awards & Achievements', extra.awardsAchievements],
    ['Research Publications', extra.researchPublications],
    ['Patents', extra.patents],
    ['Additional Activities', extra.additionalActivities],
  ].filter(function (pair) {
    return pair[1] && String(pair[1]).trim().length > 0;
  });

  var extraHtml = extraRows.length
    ? extraRows
        .map(function (pair) {
          return (
            '<tr><td style="padding:5px 8px;color:#475569;width:32%;font-weight:600;">' +
            escapeHtml_(pair[0]) +
            '</td><td style="padding:5px 8px;color:#0F172A;">' +
            escapeHtml_(pair[1]) +
            '</td></tr>'
          );
        })
        .join('')
    : '<tr><td style="padding:6px 8px;color:#64748B;">None provided</td></tr>';

  var projectsHtml = projects
    .map(function (pr, idx) {
      return (
        '<div style="margin-bottom:10px;padding:10px;border:1px solid #E2E8F0;border-radius:8px;">' +
        '<div style="font-weight:700;color:#0F172A;">' + (idx + 1) + '. ' + escapeHtml_(pr.title) + '</div>' +
        '<div style="font-size:11px;color:#2563EB;margin:2px 0;">' + escapeHtml_(pr.techStack) + ' • ' + escapeHtml_(pr.role) + ' (' + escapeHtml_(pr.duration) + ')</div>' +
        '<div style="font-size:11px;color:#334155;">' + escapeHtml_(pr.description) + '</div>' +
        '</div>'
      );
    })
    .join('');

  var expHtml = '';
  (exp.internships || []).forEach(function (i, idx) {
    expHtml += '<div style="margin-bottom:4px;"><strong>Internship ' + (idx + 1) + ':</strong> ' + escapeHtml_(i.companyName) + ' — ' + escapeHtml_(i.role) + ' (' + escapeHtml_(i.duration) + ')</div>';
  });
  (exp.workExperiences || []).forEach(function (w, idx) {
    expHtml += '<div style="margin-bottom:4px;"><strong>Work ' + (idx + 1) + ':</strong> ' + escapeHtml_(w.companyName) + ' — ' + escapeHtml_(w.designation) + ' (' + escapeHtml_(w.duration) + ')</div>';
  });
  if (!expHtml) expHtml = '<div style="color:#64748B;">No prior internship or work experience</div>';

  var pdfHtml =
    '<!DOCTYPE html><html><head><meta charset="utf-8"><style>' +
    'body{font-family:Arial,Helvetica,sans-serif;color:#0F172A;margin:24px;font-size:12px;line-height:1.5;}' +
    '.header{background:#0F172A;color:#FFFFFF;padding:18px 22px;border-radius:10px;border-bottom:4px solid #2563EB;}' +
    '.title{font-size:20px;font-weight:800;letter-spacing:0.5px;}' +
    '.sub{font-size:11px;color:#93C5FD;margin-top:3px;}' +
    '.idbox{margin:14px 0;padding:12px 16px;background:#EFF6FF;border:1px solid #BFDBFE;border-radius:8px;}' +
    '.sec{margin-top:16px;font-size:12px;font-weight:700;text-transform:uppercase;color:#1E3A8A;background:#F1F5F9;padding:6px 10px;border-left:4px solid #2563EB;}' +
    'table{width:100%;border-collapse:collapse;margin-top:6px;font-size:11.5px;}' +
    'td{border-bottom:1px solid #F1F5F9;vertical-align:top;}' +
    '.footer{margin-top:26px;padding-top:10px;border-top:1px solid #CBD5E1;font-size:10px;color:#64748B;text-align:center;}' +
    '</style></head><body>' +
    '<div class="header">' +
    '<div class="title">TRUSTGRID.AI</div>' +
    '<div class="sub">' + CONFIG.PROGRAM_NAME + ' • ' + CONFIG.POSITION + '</div>' +
    '</div>' +
    '<div class="idbox">' +
    '<strong>Application ID:</strong> <span style="color:#2563EB;font-family:monospace;font-size:14px;">' + applicationId + '</span>' +
    ' &nbsp;|&nbsp; <strong>Submitted:</strong> ' + formattedTime +
    '</div>' +
    '<div class="sec">Candidate Information</div>' +
    '<table>' +
    '<tr><td style="padding:5px 8px;width:32%;font-weight:600;color:#475569;">Full Name</td><td style="padding:5px 8px;">' + escapeHtml_(p.fullName) + ' (' + escapeHtml_(p.gender) + ')</td></tr>' +
    '<tr><td style="padding:5px 8px;font-weight:600;color:#475569;">Email &amp; Mobile</td><td style="padding:5px 8px;">' + escapeHtml_(p.email) + ' • ' + escapeHtml_(p.mobileNumber) + '</td></tr>' +
    '<tr><td style="padding:5px 8px;font-weight:600;color:#475569;">Address</td><td style="padding:5px 8px;">' + escapeHtml_(p.currentAddress) + ', ' + escapeHtml_(p.city) + ', ' + escapeHtml_(p.state) + ', ' + escapeHtml_(p.country) + ' - ' + escapeHtml_(p.pincode) + '</td></tr>' +
    '<tr><td style="padding:5px 8px;font-weight:600;color:#475569;">Profiles</td><td style="padding:5px 8px;">LinkedIn: ' + escapeHtml_(p.linkedinUrl) + ' | GitHub: ' + escapeHtml_(p.githubUrl) + '</td></tr>' +
    '</table>' +
    '<div class="sec">Academic Details</div>' +
    '<table>' +
    '<tr><td style="padding:5px 8px;width:32%;font-weight:600;color:#475569;">10th Standard</td><td style="padding:5px 8px;">' + escapeHtml_(tenth.schoolName) + ' (' + escapeHtml_(tenth.board) + ', ' + (tenth.passingYear || '') + ') — <strong>' + (tenth.percentage !== undefined ? tenth.percentage : tenth.score) + '%</strong></td></tr>' +
    '<tr><td style="padding:5px 8px;font-weight:600;color:#475569;">12th / Diploma</td><td style="padding:5px 8px;">' + escapeHtml_(twelfth.institutionName) + ' (' + escapeHtml_(twelfth.board) + ', ' + (twelfth.passingYear || '') + ') — <strong>' + (twelfth.percentage !== undefined ? twelfth.percentage : twelfth.score) + '%</strong> | MPE Cut-Off: <strong>' + (twelfth.mpeCutOff || 0) + '/200</strong></td></tr>' +
    '<tr><td style="padding:5px 8px;font-weight:600;color:#475569;">Undergraduate</td><td style="padding:5px 8px;">' + escapeHtml_(ug.degree) + ' in ' + escapeHtml_(ug.branch) + ', ' + escapeHtml_(ug.collegeName) + ' (' + escapeHtml_(ug.university) + ') — CGPA: <strong>' + ug.cgpa + '</strong> (' + ug.passingYear + ')</td></tr>' +
    (pg && pg.collegeName ? '<tr><td style="padding:5px 8px;font-weight:600;color:#475569;">Postgraduate</td><td style="padding:5px 8px;">' + escapeHtml_(pg.degree) + ' at ' + escapeHtml_(pg.collegeName) + '</td></tr>' : '') +
    '<tr><td style="padding:5px 8px;font-weight:600;color:#475569;">Backlogs &amp; Gap</td><td style="padding:5px 8px;">Current: ' + (a.currentBacklogs || 0) + ' • History: ' + escapeHtml_(a.historyOfBacklogs) + ' • Gap: ' + escapeHtml_(a.academicGap) + '</td></tr>' +
    '</table>' +
    '<div class="sec">Technical Skills</div>' +
    '<p style="margin:6px 0;"><strong>Languages:</strong> ' + escapeHtml_((s.programmingLanguages || []).join(', ')) + '<br/><strong>All Technical Skills:</strong> ' + escapeHtml_(allSkills.join(', ')) + '</p>' +
    '<div class="sec">Extra Curricular Activities</div>' +
    '<table>' + extraHtml + '</table>' +
    '<div class="sec">Projects</div>' +
    '<div style="margin-top:6px;">' + projectsHtml + '</div>' +
    '<div class="sec">Experience &amp; Assessment</div>' +
    '<div style="margin-top:6px;">' + expHtml + '</div>' +
    '<p style="margin:6px 0;"><strong>Preferred Domain:</strong> ' + escapeHtml_(assess.preferredDomain) + ' • <strong>Work Mode:</strong> ' + escapeHtml_(assess.preferredWorkMode) + ' • <strong>Rating:</strong> ' + escapeHtml_(assess.problemSolvingRating) + '</p>' +
    '<div class="sec">Agreement, Undertaking &amp; Digital Signature</div>' +
    '<div style="margin:8px 0;padding:10px;border:2px solid #059669;background:#ECFDF5;border-radius:8px;">' +
    '<div style="font-size:13px;font-weight:800;color:#047857;">SIGNED &amp; ACCEPTED</div>' +
    '<p style="margin:5px 0;color:#334155;">The candidate electronically accepted the undertaking, evaluation, declaration, data-processing, and consent terms shown in the application. The candidate confirmed that all submitted information is accurate and complete and accepted to participate in the evaluation process for the internship.</p>' +
    '<table>' +
    '<tr><td style="padding:4px 8px;width:32%;font-weight:600;">Agreement Status</td><td style="padding:4px 8px;"><strong style="color:#047857;">ACCEPTED</strong></td></tr>' +
    '<tr><td style="padding:4px 8px;font-weight:600;">Undertaking Status</td><td style="padding:4px 8px;"><strong>' + (decl.undertakingAccepted === true ? 'ACCEPTED' : 'ACCEPTED WITH DECLARATION') + '</strong></td></tr>' +
    '<tr><td style="padding:4px 8px;font-weight:600;">Internship Evaluation Process</td><td style="padding:4px 8px;"><strong>' + (decl.declarationAccepted === true ? 'ACCEPTED - I agree to participate in the evaluation process for the internship.' : 'NOT ACCEPTED') + '</strong></td></tr>' +
    '<tr><td style="padding:4px 8px;font-weight:600;">Digital Signature</td><td style="padding:4px 8px;"><strong>' + escapeHtml_(decl.digitalSignature) + '</strong></td></tr>' +
    '<tr><td style="padding:4px 8px;font-weight:600;">Signed / Submitted Date</td><td style="padding:4px 8px;">' + escapeHtml_(decl.submissionDate) + '</td></tr>' +
    '</table>' +
    '</div>' +
    '<div class="footer">TRUSTGRID.AI • Generated on ' + formattedTime + '</div>' +
    '</body></html>';

  var pdfBlob = Utilities.newBlob(pdfHtml, 'text/html', applicationId + '.html').getAs('application/pdf');
  pdfBlob.setName(applicationId + '_Application.pdf');

  var folder = getOrCreateFolder_(CONFIG.GENERATED_PDF_FOLDER_NAME);
  var pdfFile = folder.createFile(pdfBlob);
  pdfFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  return {
    previewUrl: 'https://drive.google.com/file/d/' + pdfFile.getId() + '/preview',
    downloadUrl: 'https://drive.google.com/uc?export=download&id=' + pdfFile.getId(),
    blob: pdfBlob,
  };
}

function getOrCreateFolder_(folderName) {
  var folders = DriveApp.getFoldersByName(folderName);
  if (folders.hasNext()) {
    return folders.next();
  }
  return DriveApp.createFolder(folderName);
}

/* ============================================================================
 * GOOGLE SHEETS PERSISTENCE & DASHBOARD QUERY
 * ========================================================================== */

/**
 * Run this function manually once in Apps Script Editor to initialize ALL tabs
 * ('Applications', 'Detailed Responses', 'Summary & Analytics') and Drive folders.
 */
function initAllTabs() {
  ensureRequiredSheets_();
  var appSheet = getOrInitSheet_();
  var detailedSheet = getOrInitDetailedSheet_();
  var summarySheet = getOrInitSummarySheet_();
  getOrCreateFolder_(CONFIG.PHOTO_FOLDER_NAME);
  getOrCreateFolder_(CONFIG.RESUME_FOLDER_NAME);

  return {
    applicationsTab: appSheet.getName(),
    detailedTab: detailedSheet.getName(),
    summaryTab: summarySheet.getName(),
    projectsTab: 'Projects',
    skillsTab: 'Skills',
    experienceTab: 'Experience',
    auditLogsTab: 'Audit Logs',
    masterConfigTab: 'Master Config',
  };
}

function ensureRequiredSheets_() {
  getOrInitSheet_();
  var ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  Object.keys(REQUIRED_SHEETS).forEach(function (name) {
    var sheet = ss.getSheetByName(name);
    if (!sheet) sheet = ss.insertSheet(name);
    if (sheet.getLastRow() === 0) {
      var headers = REQUIRED_SHEETS[name];
      sheet.getRange(1, 1, 1, headers.length)
        .setValues([headers])
        .setFontWeight('bold')
        .setBackground('#0F172A')
        .setFontColor('#FFFFFF');
      sheet.setFrozenRows(1);
      if (name === 'Master Config') {
        sheet.getRange(2, 1, 3, 2).setValues([
          ['Program Name', CONFIG.PROGRAM_NAME],
          ['Position', CONFIG.POSITION],
          ['Status', 'Active'],
        ]);
      }
    }
  });
}

function logAuditEvent_(action, applicationId, email, details) {
  var sheet = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID).getSheetByName('Audit Logs');
  if (!sheet) return;
  sheet.appendRow([new Date().toISOString(), action, applicationId, email, details]);
}

function findMatchingDraft_(rows, email, phone) {
  for (var i = 1; i < rows.length; i++) {
    if (String(rows[i][10] || '') !== 'Draft') continue;
    try {
      var personal = JSON.parse(String(rows[i][2]).replace(/^'/, ''));
      if (
        String(personal.email || '').toLowerCase() === email &&
        normalizePhone_(personal.mobileNumber || '') === phone
      ) {
        return i;
      }
    } catch (ignore) {}
  }
  return -1;
}

function findDraftRow_(rows, applicationId, email, phone) {
  for (var i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) !== String(applicationId) || String(rows[i][10] || '') !== 'Draft') {
      continue;
    }
    try {
      var personal = JSON.parse(String(rows[i][2]).replace(/^'/, ''));
      if (
        String(personal.email || '').toLowerCase() === email &&
        normalizePhone_(personal.mobileNumber || '') === phone
      ) {
        return i;
      }
    } catch (ignore) {}
  }
  return -1;
}

function getOrInitSheet_() {
  var ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  var sheet = ss.getSheetByName(CONFIG.SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length)
      .setFontWeight('bold')
      .setBackground('#0F172A')
      .setFontColor('#FFFFFF');
    sheet.setFrozenRows(1);
  }
  // Also ensure Detailed Responses & Summary tabs exist whenever Applications is initialized
  getOrInitDetailedSheet_();
  getOrInitSummarySheet_();
  getOrCreateFolder_(CONFIG.GENERATED_PDF_FOLDER_NAME);
  return sheet;
}

function getOrInitDetailedSheet_() {
  var ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  var sheet = ss.getSheetByName(CONFIG.DETAILED_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.DETAILED_SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, DETAILED_HEADERS.length).setValues([DETAILED_HEADERS]);
  } else {
    var existingHeaderCount = sheet.getLastColumn();
    var missingHeaders = DETAILED_HEADERS.slice(existingHeaderCount);
    if (missingHeaders.length > 0) {
      sheet
        .getRange(1, existingHeaderCount + 1, 1, missingHeaders.length)
        .setValues([missingHeaders]);
    }
  }
  sheet
    .getRange(1, 1, 1, DETAILED_HEADERS.length)
    .setFontWeight('bold')
    .setBackground('#0F172A')
    .setFontColor('#FFFFFF');
  sheet.setFrozenRows(1);
  return sheet;
}

function getOrInitSummarySheet_() {
  var ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  var sheet = ss.getSheetByName(CONFIG.SUMMARY_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.SUMMARY_SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.getRange('A1:B1')
      .setValues([['TRUSTGRID.AI GET-G3 Metrics', 'Value']])
      .setFontWeight('bold')
      .setBackground('#2563EB')
      .setFontColor('#FFFFFF');
    sheet.getRange('A2:B5').setValues([
      ['Total Applications', "=COUNTIF('Applications'!K2:K, \"Submitted\")"],
      ['Draft Applications', "=COUNTIF('Applications'!K2:K, \"Draft\")"],
      ['Unique Colleges', "=IF(COUNTA('Detailed Responses'!AA2:AA)=0, 0, COUNTA(UNIQUE('Detailed Responses'!AA2:AA)))"],
      ['Last Updated', '=NOW()'],
    ]);
    sheet.getRange('A2:A5').setFontWeight('bold');
    sheet.autoResizeColumns(1, 2);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function deleteApplicationById_(applicationId) {
  if (!applicationId) return false;
  var removed = false;
  var tabs = [getOrInitSheet_(), getOrInitDetailedSheet_()];
  for (var t = 0; t < tabs.length; t++) {
    var sh = tabs[t];
    var data = sh.getDataRange().getValues();
    for (var r = data.length - 1; r >= 1; r--) {
      if (String(data[r][0]) === String(applicationId)) {
        sh.deleteRow(r + 1);
        removed = true;
      }
    }
  }
  return removed;
}

function clearAllApplicationRows_() {
  var tabs = [getOrInitSheet_(), getOrInitDetailedSheet_()];
  for (var t = 0; t < tabs.length; t++) {
    var sh = tabs[t];
    var lastRow = sh.getLastRow();
    if (lastRow > 1) {
      sh.deleteRows(2, lastRow - 1);
    }
  }
}

function appendDetailedRow_(applicationId, timestamp, payload, photoUrl, resumeUrl, generatedPdfUrl) {
  var detailedSheet = getOrInitDetailedSheet_();
  var p = payload.personalDetails || {};
  var a = payload.academicDetails || {};
  var tenth = a.tenth || {};
  var twelfth = a.twelfth || {};
  var ug = a.undergraduate || {};
  var pg = a.postgraduate || {};
  var s = payload.skills || {};
  var coding = s.codingProfiles || {};
  var extra = payload.extraCurricular || {};
  var projects = payload.projects || [];
  var exp = payload.experience || {};
  var assessment = payload.assessment || {};
  var decl = payload.declaration || {};

  var projectsSummary = projects
    .map(function (pr, idx) {
      return (
        (idx + 1) +
        '. ' +
        (pr.title || '') +
        ' [' +
        (pr.techStack || '') +
        '] (' +
        (pr.duration || '') +
        ' - ' +
        (pr.role || '') +
        ') | GitHub: ' +
        (pr.githubUrl || 'N/A') +
        ' | Live: ' +
        (pr.liveUrl || 'N/A') +
        ' | Desc: ' +
        (pr.description || '')
      );
    })
    .join('\n\n');

  var internshipsSummary = (exp.internships || [])
    .map(function (i, idx) {
      return (idx + 1) + '. ' + i.companyName + ' - ' + i.role + ' (' + i.duration + ')';
    })
    .join('\n');

  var workSummary = (exp.workExperiences || [])
    .map(function (w, idx) {
      return (idx + 1) + '. ' + w.companyName + ' - ' + w.designation + ' (' + w.duration + ')';
    })
    .join('\n');

  var detailedRow = [
    applicationId,
    timestamp,
    safeCell_(p.fullName || ''),
    safeCell_(p.gender || ''),
    safeCell_(p.dateOfBirth || ''),
    safeCell_(p.email || ''),
    safeCell_(p.mobileNumber || ''),
    safeCell_(p.alternateMobileNumber || ''),
    safeCell_(p.currentAddress || ''),
    safeCell_(p.permanentAddress || ''),
    safeCell_(p.city || ''),
    safeCell_(p.state || ''),
    safeCell_(p.country || ''),
    safeCell_(p.pincode || ''),
    safeCell_(p.linkedinUrl || ''),
    safeCell_(p.githubUrl || ''),
    safeCell_(p.portfolioUrl || ''),
    safeCell_(tenth.schoolName || ''),
    safeCell_(tenth.board || ''),
    tenth.passingYear || '',
    tenth.percentage !== undefined ? tenth.percentage : (tenth.score !== undefined ? tenth.score : ''),
    safeCell_(twelfth.institutionName || ''),
    safeCell_(twelfth.board || ''),
    twelfth.passingYear || '',
    twelfth.percentage !== undefined ? twelfth.percentage : (twelfth.score !== undefined ? twelfth.score : ''),
    twelfth.mpeCutOff !== undefined ? twelfth.mpeCutOff : '',
    safeCell_(ug.collegeName || ''),
    safeCell_(ug.university || ''),
    safeCell_(ug.degree || ''),
    safeCell_(ug.branch || ''),
    ug.cgpa !== undefined ? ug.cgpa : '',
    ug.passingYear || '',
    safeCell_(pg.collegeName || ''),
    safeCell_(pg.university || ''),
    safeCell_(pg.degree || ''),
    safeCell_(pg.branch || ''),
    pg.cgpa !== undefined && pg.cgpa !== null ? pg.cgpa : '',
    pg.passingYear || '',
    a.currentBacklogs !== undefined ? a.currentBacklogs : 0,
    safeCell_(a.historyOfBacklogs || 'No'),
    safeCell_(a.academicGap || 'No'),
    safeCell_((s.programmingLanguages || []).join(', ')),
    safeCell_((s.frontendSkills || []).join(', ')),
    safeCell_((s.backendSkills || []).join(', ')),
    safeCell_((s.databaseSkills || []).join(', ')),
    safeCell_((s.cloudSkills || []).join(', ')),
    safeCell_((s.devopsSkills || []).join(', ')),
    safeCell_((s.aiMlSkills || []).join(', ')),
    safeCell_((s.customSkills || []).join(', ')),
    safeCell_(s.frameworksKnown || ''),
    safeCell_(s.openSourceContributions || ''),
    safeCell_(s.certifications || ''),
    safeCell_(coding.leetcodeUrl || ''),
    safeCell_(coding.hackerrankUrl || ''),
    safeCell_(coding.codechefUrl || ''),
    safeCell_(coding.codeforcesUrl || ''),
    safeCell_(extra.leadershipPositions || ''),
    safeCell_(extra.clubsChapters || ''),
    safeCell_(extra.hackathonsParticipated || ''),
    safeCell_(extra.technicalEvents || ''),
    safeCell_(extra.workshopsAttended || ''),
    safeCell_(extra.competitionsWon || ''),
    safeCell_(extra.sportsParticipation || ''),
    safeCell_(extra.volunteerActivities || ''),
    safeCell_(extra.nssNccParticipation || ''),
    safeCell_(extra.awardsAchievements || ''),
    safeCell_(extra.researchPublications || ''),
    safeCell_(extra.patents || ''),
    safeCell_(extra.additionalActivities || ''),
    safeCell_(projectsSummary),
    safeCell_(internshipsSummary),
    safeCell_(workSummary),
    safeCell_(decl.digitalSignature || ''),
    safeCell_(decl.submissionDate || ''),
    decl.declarationAccepted === true ? 'SIGNED & ACCEPTED' : 'NOT ACCEPTED',
    decl.undertakingAccepted === true ? 'ACCEPTED' : 'NOT ACCEPTED',
    photoUrl,
    resumeUrl,
    generatedPdfUrl || '',
    'Submitted',
    safeCell_(assessment.problemSolvingRating || ''),
    safeCell_(assessment.preferredDomain || ''),
    safeCell_(assessment.preferredWorkMode || ''),
    safeCell_(assessment.availableJoiningDate || ''),
  ];

  detailedSheet.appendRow(detailedRow);
}

function getAllApplicationsForDashboard_() {
  var sheet = getOrInitSheet_();
  var rows = sheet.getDataRange().getValues();
  var results = [];

  for (var i = rows.length - 1; i >= 1; i--) {
    var r = rows[i];
    if (String(r[10] || '') === 'Draft') continue;
    try {
      var personal = JSON.parse(String(r[2]).replace(/^'/, ''));
      var academic = JSON.parse(String(r[3]).replace(/^'/, ''));
      var skills = JSON.parse(String(r[4]).replace(/^'/, ''));
      var projects = JSON.parse(String(r[5]).replace(/^'/, ''));
      var exp = JSON.parse(String(r[6]).replace(/^'/, ''));
      var meta = r[9] ? JSON.parse(String(r[9]).replace(/^'/, '')) : {};
      var assessment = meta.assessment || {};
      var extraCurricular = meta.extraCurricular || {};
      var tenth = academic.tenth || {};
      var twelfth = academic.twelfth || {};
      var extraCount = 0;
      for (var ek in extraCurricular) {
        if (Object.prototype.hasOwnProperty.call(extraCurricular, ek) && String(extraCurricular[ek] || '').trim()) {
          extraCount++;
        }
      }

      var allSkills = [].concat(
        skills.programmingLanguages || [],
        skills.frontendSkills || [],
        skills.backendSkills || [],
        skills.databaseSkills || [],
        skills.cloudSkills || [],
        skills.devopsSkills || [],
        skills.aiMlSkills || [],
        skills.customSkills || []
      );

      results.push({
        applicationId: String(r[0]),
        timestamp: String(r[1]),
        fullName: personal.fullName || '',
        email: personal.email || '',
        mobileNumber: personal.mobileNumber || '',
        gender: personal.gender || '',
        city: personal.city || '',
        state: personal.state || '',
        country: personal.country || '',
        linkedinUrl: personal.linkedinUrl || '',
        githubUrl: personal.githubUrl || '',
        tenthPercentage: Number(tenth.percentage !== undefined ? tenth.percentage : (tenth.score || 0)),
        twelfthPercentage: Number(twelfth.percentage !== undefined ? twelfth.percentage : (twelfth.score || 0)),
        mpeCutOff: Number(twelfth.mpeCutOff || 0),
        collegeName: (academic.undergraduate && academic.undergraduate.collegeName) || '',
        degree: (academic.undergraduate && academic.undergraduate.degree) || '',
        branch: (academic.undergraduate && academic.undergraduate.branch) || '',
        cgpa: Number((academic.undergraduate && academic.undergraduate.cgpa) || 0),
        passingYear: Number((academic.undergraduate && academic.undergraduate.passingYear) || 0),
        programmingLanguages: skills.programmingLanguages || [],
        allSkills: allSkills,
        extraCurricular: extraCurricular,
        extraCurricularScore: extraCount,
        hasHackathon: Boolean(String(extraCurricular.hackathonsParticipated || '').trim()),
        hasLeadership: Boolean(String(extraCurricular.leadershipPositions || '').trim()),
        projectsCount: projects.length || 0,
        projects: projects || [],
        internshipsCount: (exp.internships && exp.internships.length) || 0,
        internships: exp.internships || [],
        workExperiences: exp.workExperiences || [],
        problemSolvingRating: assessment.problemSolvingRating || 'Intermediate',
        preferredDomain: assessment.preferredDomain || 'Full Stack Engineering',
        preferredWorkMode: assessment.preferredWorkMode || 'Hybrid',
        availableJoiningDate: assessment.availableJoiningDate || '',
        photoUrl: String(r[7] || ''),
        resumeUrl: String(r[8] || ''),
        generatedPdfUrl: meta.generatedPdfUrl || '',
        status: String(r[10] || 'Submitted'),
      });
    } catch (ignore) {}
  }

  return results;
}

/* ============================================================================
 * CONFIRMATION EMAIL AUTOMATION
 * ========================================================================== */

function buildSubmissionDetailsTable_(payload, applicationId) {
  var sections = [
    ['Personal Details', payload.personalDetails || {}],
    ['Academic Details', payload.academicDetails || {}],
    ['Technical Skills', payload.skills || {}],
    ['Projects', payload.projects || []],
    ['Experience', payload.experience || {}],
    ['Assessment', payload.assessment || {}],
    ['Extra-curricular Activities', payload.extraCurricular || {}],
    ['Agreement & Declaration', {
      agreementStatus: 'SIGNED & ACCEPTED',
      undertakingAccepted: payload.declaration && payload.declaration.undertakingAccepted === true ? 'Yes' : 'Accepted with declaration',
      declarationAccepted: payload.declaration && payload.declaration.declarationAccepted === true ? 'Yes' : 'No',
      internshipEvaluationProcess: payload.declaration && payload.declaration.declarationAccepted === true
        ? 'Accepted to participate in the evaluation process for the internship.'
        : 'Not accepted',
      digitalSignature: payload.declaration ? payload.declaration.digitalSignature : '',
      submissionDate: payload.declaration ? payload.declaration.submissionDate : '',
    }],
  ];

  var html = '<div style="margin-top:20px;"><div style="font-size:16px;font-weight:800;color:#0F172A;margin-bottom:10px;">Complete Submitted Application Details</div>' +
    '<table style="width:100%;border-collapse:collapse;font-size:12px;border:1px solid #E2E8F0;margin-bottom:8px;">' +
    '<tr><td style="width:34%;padding:7px 8px;border-bottom:1px solid #E2E8F0;background:#F8FAFC;color:#475569;font-weight:600;">Application ID</td>' +
    '<td style="padding:7px 8px;border-bottom:1px solid #E2E8F0;font-family:monospace;font-weight:700;color:#2563EB;">' + escapeHtml_(applicationId) + '</td></tr></table>';

  sections.forEach(function (section) {
    var rows = flattenEmailSubmission_(section[1], '');
    html += '<div style="font-size:13px;font-weight:700;color:#1D4ED8;margin:14px 0 6px;">' + escapeHtml_(section[0]) + '</div>';
    html += '<table style="width:100%;border-collapse:collapse;font-size:12px;border:1px solid #E2E8F0;margin-bottom:8px;">';
    if (!rows.length) rows = [['Status', 'No details provided']];
    rows.forEach(function (row) {
      html += '<tr>' +
        '<td style="width:34%;padding:7px 8px;border-bottom:1px solid #E2E8F0;background:#F8FAFC;color:#475569;font-weight:600;vertical-align:top;">' + escapeHtml_(row[0]) + '</td>' +
        '<td style="padding:7px 8px;border-bottom:1px solid #E2E8F0;color:#0F172A;vertical-align:top;">' + escapeHtml_(formatEmailValue_(row[1])).replace(/\n/g, '<br/>') + '</td>' +
        '</tr>';
    });
    html += '</table>';
  });

  html += '</div>';
  return html;
}

function flattenEmailSubmission_(value, prefix) {
  var rows = [];

  function walk_(item, itemPrefix) {
    if (item === null || item === undefined) return;
    if (Array.isArray(item)) {
      if (!item.length) {
        rows.push([humanizeEmailLabel_(itemPrefix), 'None']);
        return;
      }
      item.forEach(function (entry, index) {
        var arrayPrefix = itemPrefix ? itemPrefix + ' ' + (index + 1) : 'Item ' + (index + 1);
        if (entry && typeof entry === 'object') walk_(entry, arrayPrefix);
        else rows.push([humanizeEmailLabel_(arrayPrefix), String(entry)]);
      });
      return;
    }
    if (typeof item === 'object') {
      Object.keys(item).forEach(function (key) {
        var nextPrefix = itemPrefix ? itemPrefix + ' - ' + humanizeEmailLabel_(key) : humanizeEmailLabel_(key);
        walk_(item[key], nextPrefix);
      });
      return;
    }
    rows.push([humanizeEmailLabel_(itemPrefix), String(item)]);
  }

  walk_(value, prefix);
  return rows;
}

function humanizeEmailLabel_(key) {
  return String(key || '')
    .replace(/([A-Z])/g, ' $1')
    .replace(/[_-]+/g, ' ')
    .replace(/^\w/, function (char) { return char.toUpperCase(); })
    .replace(/\bUrl\b/g, 'URL')
    .replace(/\bId\b/g, 'ID')
    .replace(/\bUg\b/g, 'UG')
    .replace(/\bPg\b/g, 'PG')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatEmailValue_(value) {
  var text = String(value === undefined || value === null ? '' : value);
  if (!text) return '-';
  if (text === 'true') return 'Yes';
  if (text === 'false') return 'No';
  return text;
}

function sendConfirmationEmail_(info) {
  var subject = 'TRUSTGRID.AI - Application Successfully Submitted';

  var formattedDate = Utilities.formatDate(
    new Date(info.timestamp),
    Session.getScriptTimeZone() || 'Asia/Kolkata',
    'dd MMM yyyy, hh:mm a z'
  );

  var htmlBody =
    '<div style="font-family:Inter,Arial,sans-serif;background:#F8FAFC;padding:32px 16px;color:#0F172A;">' +
    '<div style="max-width:600px;margin:0 auto;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:16px;overflow:hidden;box-shadow:0 4px 20px rgba(15,23,42,0.06);">' +
    '<div style="background:linear-gradient(135deg,#0F172A 0%,#2563EB 100%);padding:26px 28px;">' +
    '<div style="font-size:20px;font-weight:800;color:#FFFFFF;letter-spacing:0.4px;">TRUSTGRID.AI</div>' +
    '<div style="margin-top:4px;font-size:13px;color:#DBEAFE;">' + CONFIG.PROGRAM_NAME + '</div>' +
    '</div>' +
    '<div style="padding:28px;">' +
    '<div style="display:inline-block;background:#ECFDF5;color:#059669;border:1px solid #A7F3D0;border-radius:999px;padding:4px 12px;font-size:12px;font-weight:700;margin-bottom:16px;">Application Confirmed</div>' +
    '<p style="margin:0 0 12px;font-size:16px;color:#0F172A;">Dear <strong>' + info.candidateName + '</strong>,</p>' +
    '<p style="margin:0 0 18px;font-size:14px;color:#475569;line-height:1.65;">' +
    'Thank you for applying for the <strong>TRUSTGRID.AI SDE/FDE Skill Acceleration Internship 2028</strong>.' +
    '</p>' +
    '<div style="background:#EFF6FF;border:1px solid #BFDBFE;border-radius:12px;padding:18px;margin-bottom:18px;">' +
    '<div style="font-size:12px;color:#475569;margin-bottom:4px;">Your Application ID:</div>' +
    '<div style="font-size:20px;font-weight:800;color:#2563EB;font-family:monospace;">' + info.applicationId + '</div>' +
    '<div style="font-size:12px;color:#059669;margin-top:6px;">Submitted on ' + formattedDate + '</div>' +
    '</div>' +
    '<p style="margin:0 0 20px;font-size:14px;color:#334155;">Please find your application acknowledgement and personalized accepted Undertaking Agreement PDF attached.</p>' +
    buildSubmissionDetailsTable_(info.payload || {}, info.applicationId) +
    '<div style="margin-bottom:24px;">' +
    '<a href="' + info.downloadPdfUrl + '" style="display:inline-block;background:#2563EB;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:13px;padding:11px 18px;border-radius:10px;margin-right:10px;margin-bottom:8px;">Download Application PDF</a>' +
    '<a href="' + info.viewAppUrl + '" style="display:inline-block;background:#F1F5F9;color:#0F172A;border:1px solid #CBD5E1;text-decoration:none;font-weight:600;font-size:13px;padding:11px 18px;border-radius:10px;margin-bottom:8px;">View Submitted Application</a>' +
    '</div>' +
    '<p style="margin:0;font-size:13px;color:#475569;">Warm regards,<br/><strong>TRUSTGRID.AI Talent Engineering Team</strong></p>' +
    '</div>' +
    '<div style="padding:14px 28px;background:#F1F5F9;border-top:1px solid #E2E8F0;font-size:11px;color:#64748B;text-align:center;">' +
    'TRUSTGRID.AI • Automated Recruitment Confirmation' +
    '</div>' +
    '</div>' +
    '</div>';

  MailApp.sendEmail({
    to: info.to,
    subject: subject,
    htmlBody: htmlBody,
    name: 'TRUSTGRID.AI Talent Engineering',
    replyTo: 'webadmin.trustgrid.ai@gmail.com',
    attachments: [info.pdfBlob, info.undertakingPdfBlob].filter(function (blob) { return Boolean(blob); }),
  });
}

function sendUndertakingAcceptanceEmail_(info) {
  var formattedDate = Utilities.formatDate(
    new Date(info.timestamp),
    Session.getScriptTimeZone() || 'Asia/Kolkata',
    'dd MMM yyyy, hh:mm a z'
  );
  var htmlBody =
    '<div style="font-family:Arial,sans-serif;background:#F8FAFC;padding:28px 16px;color:#0F172A;">' +
    '<div style="max-width:600px;margin:0 auto;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:16px;overflow:hidden;">' +
    '<div style="background:#0F172A;padding:22px 26px;color:#FFFFFF;font-size:20px;font-weight:800;">TRUSTGRID.AI</div>' +
    '<div style="padding:26px;">' +
    '<h2 style="margin:0 0 14px;font-size:18px;">Undertaking &amp; Consent Accepted</h2>' +
    '<p style="font-size:14px;line-height:1.6;">Dear <strong>' +
    escapeHtml_(info.candidateName) +
    '</strong>,</p>' +
    '<p style="font-size:14px;line-height:1.6;">We have recorded your acceptance of the undertaking and consent terms. A PDF copy is attached for your records.</p>' +
    '<p style="font-size:13px;"><strong>Application reference:</strong> ' +
    escapeHtml_(info.applicationId) +
    '<br/><strong>Accepted:</strong> ' +
    escapeHtml_(formattedDate) +
    '</p>' +
    '<p style="font-size:13px;color:#475569;">This email confirms your undertaking acceptance only. A separate application-received email will be sent after you complete and submit the full application.</p>' +
    '<p style="font-size:13px;">Regards,<br/><strong>TRUSTGRID.AI Talent Engineering Team</strong></p>' +
    '</div></div></div>';
  var textBody =
    'Dear ' +
    info.candidateName +
    ',\n\nWe have recorded your acceptance of the undertaking and consent terms. A PDF copy is attached for your records.\n\nApplication reference: ' +
    info.applicationId +
    '\nAccepted: ' +
    formattedDate +
    '\n\nThis confirms undertaking acceptance only. A separate application-received email will be sent after you complete and submit the full application.\n\nTRUSTGRID.AI Talent Engineering Team';

  MailApp.sendEmail({
    to: info.to,
    subject: 'TRUSTGRID.AI - Undertaking & Consent Accepted',
    body: textBody,
    htmlBody: htmlBody,
    name: 'TRUSTGRID.AI Talent Engineering',
    replyTo: 'webadmin.trustgrid.ai@gmail.com',
    attachments: [info.undertakingPdfBlob],
  });
}

function sendAdminNotificationEmail_(
  applicationId,
  timestamp,
  payload,
  photoUrl,
  resumeDownloadUrl,
  pdfDownloadUrl,
  viewAppUrl,
  resumeBlob,
  candidatePdfBlob,
  undertakingPdfBlob
) {
  var p = payload.personalDetails || {};
  var a = payload.academicDetails || {};
  var tenth = a.tenth || {};
  var twelfth = a.twelfth || {};
  var ug = a.undergraduate || {};
  var assess = payload.assessment || {};

  var adminSubject = 'New TRUSTGRID.AI Internship Application Received';

  var adminHtml =
    '<div style="font-family:Inter,Arial,sans-serif;background:#F8FAFC;padding:24px;color:#0F172A;">' +
    '<div style="max-width:680px;margin:0 auto;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:14px;overflow:hidden;">' +
    '<div style="background:#0F172A;padding:20px 24px;color:#FFFFFF;">' +
    '<div style="font-size:18px;font-weight:800;">New TRUSTGRID.AI Internship Application Received</div>' +
    '<div style="font-size:12px;color:#93C5FD;margin-top:4px;">' +
    CONFIG.PROGRAM_NAME +
    ' • ' +
    applicationId +
    '</div>' +
    '</div>' +
    '<div style="padding:24px;font-size:13px;line-height:1.6;">' +
    '<table style="width:100%;border-collapse:collapse;margin-bottom:20px;">' +
    '<tr><td style="padding:7px 0;color:#64748B;width:160px;">Application ID</td><td style="padding:7px 0;font-weight:700;color:#2563EB;font-family:monospace;">' + applicationId + '</td></tr>' +
    '<tr><td style="padding:7px 0;color:#64748B;">Name</td><td style="padding:7px 0;font-weight:600;">' + escapeHtml_(p.fullName) + '</td></tr>' +
    '<tr><td style="padding:7px 0;color:#64748B;">Email</td><td style="padding:7px 0;">' + escapeHtml_(p.email) + '</td></tr>' +
    '<tr><td style="padding:7px 0;color:#64748B;">Mobile Number</td><td style="padding:7px 0;">' + escapeHtml_(p.mobileNumber) + '</td></tr>' +
    '<tr><td style="padding:7px 0;color:#64748B;">College</td><td style="padding:7px 0;">' + escapeHtml_(ug.collegeName) + '</td></tr>' +
    '<tr><td style="padding:7px 0;color:#64748B;">Degree</td><td style="padding:7px 0;">' + escapeHtml_(ug.degree) + '</td></tr>' +
    '<tr><td style="padding:7px 0;color:#64748B;">Branch</td><td style="padding:7px 0;">' + escapeHtml_(ug.branch) + '</td></tr>' +
    '<tr><td style="padding:7px 0;color:#64748B;">CGPA</td><td style="padding:7px 0;font-weight:600;">' + ug.cgpa + '</td></tr>' +
    '<tr><td style="padding:7px 0;color:#64748B;">10th / 12th / MPE</td><td style="padding:7px 0;">10th: ' + (tenth.percentage || tenth.score || 0) + '% • 12th: ' + (twelfth.percentage || twelfth.score || 0) + '% • MPE Cut-Off: ' + (twelfth.mpeCutOff || 0) + '/200</td></tr>' +
    '<tr><td style="padding:7px 0;color:#64748B;">Preferred Domain</td><td style="padding:7px 0;font-weight:600;">' + escapeHtml_(assess.preferredDomain || 'Full Stack Engineering') + '</td></tr>' +
    '<tr><td style="padding:7px 0;color:#64748B;">Photo URL</td><td style="padding:7px 0;"><a href="' + photoUrl + '">View Candidate Photo</a></td></tr>' +
    '</table>' +
    buildSubmissionDetailsTable_(payload, applicationId) +
    '<p style="font-size:12px;color:#475569;">Attached: candidate resume, application PDF, and personalized accepted Undertaking Agreement PDF.</p>' +
    '<div style="padding-top:12px;border-top:1px solid #E2E8F0;">' +
    '<a href="' + viewAppUrl + '" style="display:inline-block;background:#0F172A;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:12px;padding:10px 16px;border-radius:8px;margin-right:8px;margin-bottom:8px;">View Application</a>' +
    '<a href="' + resumeDownloadUrl + '" style="display:inline-block;background:#2563EB;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:12px;padding:10px 16px;border-radius:8px;margin-right:8px;margin-bottom:8px;">Download Resume</a>' +
    '<a href="' + pdfDownloadUrl + '" style="display:inline-block;background:#10B981;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:12px;padding:10px 16px;border-radius:8px;margin-bottom:8px;">Download Candidate PDF</a>' +
    '</div>' +
    '</div>' +
    '</div>' +
    '</div>';

  var attachments = [];
  if (resumeBlob) attachments.push(resumeBlob);
  if (candidatePdfBlob) attachments.push(candidatePdfBlob);
  if (undertakingPdfBlob) attachments.push(undertakingPdfBlob);

  MailApp.sendEmail({
    to: CONFIG.ADMIN_NOTIFICATION_EMAILS.join(','),
    subject: adminSubject,
    htmlBody: adminHtml,
    name: 'TRUSTGRID.AI Recruitment System',
    replyTo: p.email || 'webadmin.trustgrid.ai@gmail.com',
    attachments: attachments,
  });
}

/* ============================================================================
 * UTILITY FUNCTIONS
 * ========================================================================== */

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function normalizePhone_(phone) {
  return String(phone || '').replace(/[^\d]/g, '');
}

function calculateAge_(dob) {
  var today = new Date();
  var age = today.getFullYear() - dob.getFullYear();
  var m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age;
}

function escapeHtml_(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeCell_(str) {
  var s = String(str || '');
  // Prevent Google Sheets formula injection
  if (/^[=+\-@]/.test(s)) {
    return "'" + s;
  }
  return s;
}

function sanitizeObject_(val) {
  if (typeof val === 'string') return escapeHtml_(val);
  if (Array.isArray(val)) return val.map(sanitizeObject_);
  if (val && typeof val === 'object') {
    var out = {};
    for (var k in val) {
      if (Object.prototype.hasOwnProperty.call(val, k)) {
        out[k] = sanitizeObject_(val[k]);
      }
    }
    return out;
  }
  return val;
}
