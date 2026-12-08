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
  '10th Score',
  '12th/Diploma Institution',
  '12th Board',
  '12th Passing Year',
  '12th Score',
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
  'Projects',
  'Internships',
  'Work Experience',
  'Digital Signature',
  'Submission Date',
  'Photo URL',
  'Resume URL',
  'Status',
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
    appendDetailedRow_(applicationId, timestamp, payload, photoUrl, resumeUrl);
    logAuditEvent_('Application Submitted', applicationId, email, 'Application completed');

    // 8. Send HTML Confirmation Email to Candidate
    sendConfirmationEmail_({
      to: email,
      candidateName: escapeHtml_(payload.personalDetails.fullName),
      applicationId: applicationId,
      timestamp: timestamp,
    });

    // 9. Send Full Registration Details + Attached Resume to Admin
    sendAdminNotificationEmail_(
      applicationId,
      timestamp,
      payload,
      photoUrl,
      resumeUrl,
      resumeUpload.blob
    );

    return jsonResponse({
      success: true,
      applicationId: applicationId,
      timestamp: timestamp,
      photoUrl: photoUrl,
      resumeUrl: resumeUrl,
      message: 'Application submitted and confirmed.',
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
  var ug = a.undergraduate || {};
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

  if (d.declarationAccepted !== true || !String(d.digitalSignature || '').trim()) {
    return 'Declaration acceptance and digital signature are mandatory.';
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
    blob: blob,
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
  return sheet;
}

function getOrInitDetailedSheet_() {
  var ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  var sheet = ss.getSheetByName(CONFIG.DETAILED_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.DETAILED_SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(DETAILED_HEADERS);
    sheet.getRange(1, 1, 1, DETAILED_HEADERS.length)
      .setFontWeight('bold')
      .setBackground('#0F172A')
      .setFontColor('#FFFFFF');
    sheet.setFrozenRows(1);
  }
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
      ['Total Applications', "=MAX(0, COUNTA('Detailed Responses'!A2:A))"],
      ['Submitted Status Count', "=COUNTIF('Detailed Responses'!BK2:BK, \"Submitted\")"],
      ['Unique Colleges', "=IF(COUNTA('Detailed Responses'!Z2:Z)=0, 0, COUNTA(UNIQUE('Detailed Responses'!Z2:Z)))"],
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

function appendDetailedRow_(applicationId, timestamp, payload, photoUrl, resumeUrl) {
  var detailedSheet = getOrInitDetailedSheet_();
  var p = payload.personalDetails || {};
  var a = payload.academicDetails || {};
  var tenth = a.tenth || {};
  var twelfth = a.twelfth || {};
  var ug = a.undergraduate || {};
  var pg = a.postgraduate || {};
  var s = payload.skills || {};
  var coding = s.codingProfiles || {};
  var projects = payload.projects || [];
  var exp = payload.experience || {};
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
    tenth.score !== undefined ? tenth.score + ' (' + (tenth.scoreType || '') + ')' : '',
    safeCell_(twelfth.institutionName || ''),
    safeCell_(twelfth.board || ''),
    twelfth.passingYear || '',
    twelfth.score !== undefined ? twelfth.score + ' (' + (twelfth.scoreType || '') + ')' : '',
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
    safeCell_(projectsSummary),
    safeCell_(internshipsSummary),
    safeCell_(workSummary),
    safeCell_(decl.digitalSignature || ''),
    safeCell_(decl.submissionDate || ''),
    photoUrl,
    resumeUrl,
    'Submitted',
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
        collegeName: (academic.undergraduate && academic.undergraduate.collegeName) || '',
        degree: (academic.undergraduate && academic.undergraduate.degree) || '',
        branch: (academic.undergraduate && academic.undergraduate.branch) || '',
        cgpa: Number((academic.undergraduate && academic.undergraduate.cgpa) || 0),
        passingYear: Number((academic.undergraduate && academic.undergraduate.passingYear) || 0),
        programmingLanguages: skills.programmingLanguages || [],
        allSkills: allSkills,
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
        status: String(r[10] || 'Submitted'),
      });
    } catch (ignore) {}
  }

  return results;
}

/* ============================================================================
 * CONFIRMATION EMAIL AUTOMATION
 * ========================================================================== */

function sendConfirmationEmail_(info) {
  var subject =
    'Application Confirmed: ' + info.applicationId + ' | ' + CONFIG.PROGRAM_NAME;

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
    '<p style="margin:0 0 20px;font-size:14px;color:#475569;line-height:1.65;">' +
    'Thank you for applying for the <strong>' + CONFIG.POSITION + '</strong> role under the ' +
    '<strong>' + CONFIG.PROGRAM_NAME + '</strong>. Your application, academic details, and documents have been received and recorded in our recruitment system.' +
    '</p>' +
    '<div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:18px;margin-bottom:22px;">' +
    '<table style="width:100%;border-collapse:collapse;font-size:13px;">' +
    '<tr><td style="padding:7px 0;color:#64748B;">Application ID</td><td style="padding:7px 0;color:#2563EB;font-weight:700;text-align:right;font-family:monospace;">' + info.applicationId + '</td></tr>' +
    '<tr><td style="padding:7px 0;color:#64748B;">Program</td><td style="padding:7px 0;color:#0F172A;font-weight:600;text-align:right;">' + CONFIG.PROGRAM_NAME + '</td></tr>' +
    '<tr><td style="padding:7px 0;color:#64748B;">Position</td><td style="padding:7px 0;color:#0F172A;font-weight:600;text-align:right;">' + CONFIG.POSITION + '</td></tr>' +
    '<tr><td style="padding:7px 0;color:#64748B;">Submitted On</td><td style="padding:7px 0;color:#059669;font-weight:600;text-align:right;">' + formattedDate + '</td></tr>' +
    '</table>' +
    '</div>' +
    '<div style="background:#EFF6FF;border-left:4px solid #2563EB;padding:12px 16px;border-radius:8px;margin-bottom:20px;">' +
    '<p style="margin:0;font-size:13px;color:#1E3A8A;line-height:1.5;">' +
    '<strong>Next Steps:</strong> Shortlisted candidates will receive technical assessment invitations by email. Please keep your Application ID for reference. You may reply directly to this email if you need any assistance.' +
    '</p>' +
    '</div>' +
    '<p style="margin:0;font-size:13px;color:#475569;">Warm regards,<br/><strong>TRUSTGRID.AI Talent Engineering Team</strong></p>' +
    '</div>' +
    '<div style="padding:14px 28px;background:#F1F5F9;border-top:1px solid #E2E8F0;font-size:11px;color:#64748B;text-align:center;">' +
    'TRUSTGRID.AI Recruitment Portal • Automated Confirmation' +
    '</div>' +
    '</div>' +
    '</div>';

  MailApp.sendEmail({
    to: info.to,
    subject: subject,
    htmlBody: htmlBody,
    name: 'TRUSTGRID.AI Talent Engineering',
    replyTo: 'webadmin.trustgrid.ai@gmail.com',
  });
}

function sendAdminNotificationEmail_(
  applicationId,
  timestamp,
  payload,
  photoUrl,
  resumeUrl,
  resumeBlob
) {
  var p = payload.personalDetails || {};
  var a = payload.academicDetails || {};
  var ug = a.undergraduate || {};
  var s = payload.skills || {};
  var projects = payload.projects || [];
  var exp = payload.experience || {};

  var allSkillsList = [].concat(
    s.programmingLanguages || [],
    s.frontendSkills || [],
    s.backendSkills || [],
    s.databaseSkills || [],
    s.cloudSkills || [],
    s.devopsSkills || [],
    s.aiMlSkills || [],
    s.customSkills || []
  );

  var projectsHtml = projects
    .map(function (pr, idx) {
      return (
        '<li style="margin-bottom:8px;"><strong>' +
        escapeHtml_(pr.title) +
        '</strong> (' +
        escapeHtml_(pr.techStack) +
        ') — ' +
        escapeHtml_(pr.role) +
        ', ' +
        escapeHtml_(pr.duration) +
        '<br/><span style="color:#475569;font-size:12px;">' +
        escapeHtml_(pr.description) +
        '</span></li>'
      );
    })
    .join('');

  var adminSubject =
    'New Form Registration Received: ' +
    applicationId +
    ' - ' +
    (p.fullName || 'Candidate');

  var adminHtml =
    '<div style="font-family:Inter,Arial,sans-serif;background:#F8FAFC;padding:24px;color:#0F172A;">' +
    '<div style="max-width:680px;margin:0 auto;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:14px;overflow:hidden;">' +
    '<div style="background:#0F172A;padding:20px 24px;color:#FFFFFF;">' +
    '<div style="font-size:18px;font-weight:800;">TRUSTGRID.AI — New Candidate Registration</div>' +
    '<div style="font-size:12px;color:#93C5FD;margin-top:4px;">' +
    CONFIG.PROGRAM_NAME +
    ' • ' +
    applicationId +
    '</div>' +
    '</div>' +
    '<div style="padding:24px;font-size:13px;line-height:1.6;">' +
    '<p style="margin-top:0;">A new candidate registration has been received and stored in Google Sheets. Their PDF resume is attached to this email.</p>' +
    '<table style="width:100%;border-collapse:collapse;margin-bottom:16px;">' +
    '<tr><td style="padding:6px 0;color:#64748B;width:160px;">Application ID</td><td style="padding:6px 0;font-weight:700;color:#2563EB;">' + applicationId + '</td></tr>' +
    '<tr><td style="padding:6px 0;color:#64748B;">Timestamp</td><td style="padding:6px 0;">' + escapeHtml_(timestamp) + '</td></tr>' +
    '<tr><td style="padding:6px 0;color:#64748B;">Full Name</td><td style="padding:6px 0;font-weight:600;">' + escapeHtml_(p.fullName) + ' (' + escapeHtml_(p.gender) + ')</td></tr>' +
    '<tr><td style="padding:6px 0;color:#64748B;">Email / Mobile</td><td style="padding:6px 0;">' + escapeHtml_(p.email) + ' • ' + escapeHtml_(p.mobileNumber) + '</td></tr>' +
    '<tr><td style="padding:6px 0;color:#64748B;">Location</td><td style="padding:6px 0;">' + escapeHtml_(p.city) + ', ' + escapeHtml_(p.state) + ', ' + escapeHtml_(p.country) + ' - ' + escapeHtml_(p.pincode) + '</td></tr>' +
    '<tr><td style="padding:6px 0;color:#64748B;">LinkedIn / GitHub</td><td style="padding:6px 0;"><a href="' + escapeHtml_(p.linkedinUrl) + '">LinkedIn</a> • <a href="' + escapeHtml_(p.githubUrl) + '">GitHub</a></td></tr>' +
    '<tr><td style="padding:6px 0;color:#64748B;">Undergraduate</td><td style="padding:6px 0;">' + escapeHtml_(ug.collegeName) + ' — ' + escapeHtml_(ug.degree) + ' (' + escapeHtml_(ug.branch) + '), CGPA: ' + ug.cgpa + ', Year: ' + ug.passingYear + '</td></tr>' +
    '<tr><td style="padding:6px 0;color:#64748B;">Skills</td><td style="padding:6px 0;">' + escapeHtml_(allSkillsList.join(', ')) + '</td></tr>' +
    '<tr><td style="padding:6px 0;color:#64748B;">Internships / Work</td><td style="padding:6px 0;">' + (exp.internships || []).length + ' internship(s), ' + (exp.workExperiences || []).length + ' work experience(s)</td></tr>' +
    '<tr><td style="padding:6px 0;color:#64748B;">Drive Links</td><td style="padding:6px 0;"><a href="' + photoUrl + '">Candidate Photo</a> • <a href="' + resumeUrl + '">Resume PDF</a></td></tr>' +
    '</table>' +
    '<div style="margin-top:12px;"><strong>Projects:</strong><ul style="padding-left:18px;margin-top:6px;">' + projectsHtml + '</ul></div>' +
    '</div>' +
    '</div>' +
    '</div>';

  MailApp.sendEmail({
    to: CONFIG.ADMIN_NOTIFICATION_EMAILS.join(','),
    subject: adminSubject,
    htmlBody: adminHtml,
    name: 'TRUSTGRID.AI Recruitment System',
    replyTo: p.email || 'webadmin.trustgrid.ai@gmail.com',
    attachments: resumeBlob ? [resumeBlob] : [],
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
