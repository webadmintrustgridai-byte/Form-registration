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
  CANDIDATES_SHEET_NAME: 'Candidates',
  SHEET_NAME: 'Applications',
  DETAILED_SHEET_NAME: 'Detailed Responses',
  SUMMARY_SHEET_NAME: 'Summary & Analytics',
  ADMIN_NOTIFICATION_EMAILS: ['poojasri@trustgrid.ai', 'bv@trustflow.in'],
  SENDER_EMAIL: 'poojasri@trustgrid.ai',
  SENDER_NAME: 'TrustGrid.AI Recruitment Team',
  REPLY_TO_EMAIL: 'poojasri@trustgrid.ai',
  REPORT_TIME_ZONE: 'Asia/Kolkata',
  PHOTO_FOLDER_NAME: 'TRUSTGRID_AI_2028_Photos',
  RESUME_FOLDER_NAME: 'TRUSTGRID_AI_2028_Resumes',
  DOCUMENT_FOLDER_NAME: 'TRUSTGRID_AI_2028_Supporting_Documents',
  GENERATED_PDF_FOLDER_NAME: 'TRUSTGRID_AI_2028_Candidate_PDFs',
  EMAIL_QUEUE_FOLDER_NAME: 'TRUSTGRID_AI_Pending_Email_Queue',
  EMAIL_QUEUE_MAX_ATTEMPTS: 12,
  MAX_UNDERTAKING_PDF_BYTES: 2 * 1024 * 1024,
  COHORT_YEAR: 2028,
  PROGRAM_NAME: 'TRUSTGRID.AI SDE/FDE Skill Acceleration Internship 2028',
  POSITION: 'College Graduate Engineering Trainee (GET) - G3',
  MAX_PHOTO_BYTES: 5 * 1024 * 1024,
  MAX_RESUME_BYTES: 10 * 1024 * 1024,
  MAX_DOCUMENT_BYTES: 10 * 1024 * 1024,
  RATE_LIMIT_SECONDS: 20,
};

var ENTRANCE_EXAM_DETAIL_HEADERS = [
  'Entrance Exams Taken',
  'JEE Main Year',
  'JEE Main Attempt',
  'JEE Main Percentile',
  'JEE Main Score',
  'JEE Main AIR Rank',
  'JEE Advanced Year',
  'JEE Advanced Score',
  'JEE Advanced Rank',
  'BITSAT Year',
  'BITSAT Score',
  'Other Exam Name',
  'Other Exam Score',
  'Other Exam Rank',
];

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
  'Agreement IP Address',
  'Agreement Accepted At',
  'Photo URL',
  'Resume URL',
  'Generated PDF URL',
  'Status',
  'Problem Solving Rating',
  'Preferred Domain',
  'Preferred Work Mode',
  'Available Joining Date',
  '10th Medium',
  '10th Marks Obtained',
  '10th Total Marks',
  '10th Marksheet URL',
  '10th Transfer Certificate URL',
  '12th Stream',
  '12th Marks Obtained',
  '12th Total Marks',
  '12th Marksheet URL',
  '12th Transfer Certificate URL',
  'MPC Subject Marks',
  'Semester-wise CGPA',
  'Entrance Examinations',
  'Activity Certificate URLs',
].concat(ENTRANCE_EXAM_DETAIL_HEADERS);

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
  Candidates: [
    'Candidate ID',
    'Full Name',
    'Email',
    'Mobile Number',
    'Date of Birth',
    'Registration Date',
    'Account Status',
    'Application Status',
    'Last Updated',
  ],
  Projects: ['Application ID', 'Project Number', 'Title', 'Tech Stack', 'Duration', 'Role', 'GitHub URL', 'Live URL', 'Description'],
  Skills: ['Application ID', 'Programming Languages', 'Frontend Skills', 'Backend Skills', 'Database Skills', 'Cloud Skills', 'DevOps Skills', 'AI/ML Skills', 'Custom Skills', 'Frameworks Known', 'Open Source Contributions', 'Certifications', 'Coding Profiles'],
  Experience: ['Application ID', 'Experience Type', 'Company Name', 'Role / Designation', 'Duration'],
  'Audit Logs': ['Timestamp', 'Action', 'Application ID', 'Email', 'Details'],
  'Master Config': ['Key', 'Value'],
};

/**
 * HTTP GET handler: Health check & Recruiter Dashboard listing endpoint
 */
function appDoGet_(e) {
  try {
    ensureRequiredSheets_();
    var params = (e && e.parameter) || {};
    var action = params.action || 'health';

    if (action === 'videoHealth') {
      ensureVideoPortalSheets_();
      return jsonResponse({
        ok: true,
        success: true,
        service: 'TRUSTGRID.AI Video Submission, Review & CMS API',
        timestamp: new Date().toISOString(),
      });
    }

    if (action === 'listApplications') {
      if (!centralTrusted_) {
        return jsonResponse({ success: false, message: 'Unauthorized recruiter key.' });
      }
      var list = getAllApplicationsForDashboard_();
      return jsonResponse({ success: true, applications: list });
    }

    if (action === 'listRegisteredUsers') {
      if (!centralTrusted_) {
        return jsonResponse({ success: false, message: 'Unauthorized recruiter key.' });
      }
      return jsonResponse({ success: true, users: getRegisteredUsers_() });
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
function appDoPost_(e) {
  var lock = LockService.getScriptLock();
  try {
    ensureRequiredSheets_();
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ success: false, message: 'Empty request payload.' });
    }

    var body = JSON.parse(e.postData.contents);
    var action = body.action || 'submitApplication';

    if (action === 'adminLogin') {
      return handleAdminLogin_(body);
    }

    if (action === 'deleteApplication') {
      if (!centralTrusted_) {
        return jsonResponse({ success: false, message: 'Unauthorized admin key.' });
      }
      var deleted = deleteApplicationById_(body.applicationId);
      return jsonResponse({ success: true, deleted: deleted });
    }

    if (action === 'clearAllApplications') {
      if (!centralTrusted_) {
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

      var agreementIpAddress = String((body.agreement || {}).ipAddress || '').trim();

      var agreementMetadata;
      try {
        agreementMetadata = JSON.parse(String(draftRows[draftRowIndex][9] || '{}').replace(/^'/, ''));
      } catch (agreementParseError) {
        return jsonResponse({
          success: false,
          message: 'The existing agreement record could not be read.',
        });
      }
      if (!agreementMetadata || typeof agreementMetadata !== 'object') {
        agreementMetadata = {};
      }
      if (
        !agreementMetadata.declaration ||
        typeof agreementMetadata.declaration !== 'object'
      ) {
        agreementMetadata.declaration = {};
      }
      if (isValidIpAddress_(agreementIpAddress)) {
        agreementMetadata.declaration.ipAddress = agreementIpAddress;
      } else if (!isValidIpAddress_(agreementMetadata.declaration.ipAddress)) {
        agreementMetadata.declaration.ipAddress = null;
      }
      agreementMetadata.declaration.agreementAcceptedAt =
        agreementMetadata.declaration.agreementAcceptedAt || new Date().toISOString();
      agreementMetadata.declaration.agreementStatus = 'SIGNED & ACCEPTED';
      agreementMetadata.declaration.undertakingAccepted = true;
      agreementMetadata.declaration.declarationAccepted = true;
      draftSheet
        .getRange(draftRowIndex + 1, 10)
        .setValue(safeCell_(JSON.stringify(agreementMetadata)));

      var emailProperties = PropertiesService.getScriptProperties();
      var emailPropertyKey = 'undertaking_email_' + applicationId;
      var previousEmailStatus = emailProperties.getProperty(emailPropertyKey) || '';
      if (previousEmailStatus === 'accepted' || previousEmailStatus.indexOf('queued:') === 0) {
        var undertakingEmailQueued = previousEmailStatus.indexOf('queued:') === 0;
        return jsonResponse({
          success: true,
          consentRecorded: true,
          alreadySent: !undertakingEmailQueued,
          emailStatus: {
            accepted: true,
            sent: !undertakingEmailQueued,
            queued: undertakingEmailQueued,
            message: undertakingEmailQueued
              ? 'Consent was recorded and the undertaking PDF is queued for delivery.'
              : 'Consent was recorded and the undertaking PDF was already emailed.',
          },
          message: undertakingEmailQueued
            ? 'The undertaking PDF is already queued for delivery.'
            : 'The undertaking email request was already accepted.',
        });
      }

      var emailStatus = { accepted: false };
      try {
        var undertakingPdfBlob = createUndertakingPdfBlob_(body.undertakingPdf);
        undertakingPdfBlob.setName(applicationId + '_Undertaking-Consent.pdf');
        var undertakingDelivery = sendUndertakingAcceptanceEmail_({
          to: email,
          candidateName: candidateName,
          applicationId: applicationId,
          timestamp: new Date().toISOString(),
          undertakingPdfBlob: undertakingPdfBlob,
          onSuccessProperty: emailPropertyKey,
        });
        emailStatus.accepted = undertakingDelivery.sent || undertakingDelivery.queued;
        emailStatus.sent = undertakingDelivery.sent;
        emailStatus.queued = undertakingDelivery.queued;
        emailStatus.code = undertakingDelivery.queued ? 'QUEUED' : 'SENT';
        emailStatus.message = undertakingDelivery.queued
          ? 'Consent was recorded. The undertaking PDF is queued and will be retried when email quota is available.'
          : 'Consent was recorded and the undertaking PDF was emailed.';
      } catch (undertakingEmailError) {
        var undertakingEmailErrorMessage =
          undertakingEmailError && undertakingEmailError.message
            ? undertakingEmailError.message
            : String(undertakingEmailError);
        var quotaExceeded =
          /Service invoked too many times for one day:\s*email/i.test(
            undertakingEmailErrorMessage
          );
        emailStatus.code = quotaExceeded ? 'DAILY_QUOTA_EXCEEDED' : 'EMAIL_QUEUE_FAILED';
        emailStatus.message = quotaExceeded
          ? 'Consent was recorded, but the email queue could not be saved. The PDF was not sent; you can continue your application.'
          : 'Consent was recorded, but the undertaking PDF could not be queued. You can continue your application.';
        Logger.log(
          'Undertaking PDF email failed for ' +
            applicationId +
            ': ' +
            undertakingEmailErrorMessage
        );
      }

      agreementMetadata.declaration.undertakingEmailStatus = emailStatus.code;
      agreementMetadata.declaration.undertakingEmailError = emailStatus.accepted
        ? ''
        : emailStatus.message;
      agreementMetadata.declaration.undertakingEmailQueued = emailStatus.queued === true;
      try {
        draftSheet
          .getRange(draftRowIndex + 1, 10)
          .setValue(safeCell_(JSON.stringify(agreementMetadata)));
      } catch (emailStatusPersistenceError) {
        Logger.log(
          'Undertaking email status persistence failed for ' +
            applicationId +
            ': ' +
            (emailStatusPersistenceError && emailStatusPersistenceError.message
              ? emailStatusPersistenceError.message
              : emailStatusPersistenceError)
        );
      }
      try {
        logAuditEvent_(
          emailStatus.accepted ? 'Undertaking Email Accepted' : 'Undertaking Consent Recorded',
          applicationId,
          email,
          emailStatus.message
        );
      } catch (auditError) {
        Logger.log(
          'Undertaking audit logging failed for ' +
            applicationId +
            ': ' +
            (auditError && auditError.message ? auditError.message : auditError)
        );
      }
      return jsonResponse({
        success: true,
        consentRecorded: true,
        emailStatus: emailStatus,
        message: emailStatus.message,
      });
    }

    if (action === 'syncCandidate' || action === 'registerCandidate') {
      if (!centralTrusted_) {
        return jsonResponse({ success: false, status: 'error', error: 'UNAUTHORIZED', message: 'Unauthorized.' });
      }
      lock.waitLock(25000);
      var syncedCandidate = upsertCandidateRegistryRow_(
        body.candidate || body,
        body.centralCandidateId || ''
      );
      if (!syncedCandidate.success) {
        return jsonResponse(syncedCandidate);
      }
      return jsonResponse({
        success: true,
        status: 'success',
        action: action,
        candidateId: syncedCandidate.candidateId,
        operation: syncedCandidate.operation,
        message: 'Candidate registration synchronized.',
      });
    }

    if (isVideoPortalAction_(action)) {
      return handleVideoPortalPost_(action, body, lock);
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
      var draftAgreementMetadata;
      try {
        draftAgreementMetadata = JSON.parse(
          String(existingRows[draftRowIndex][9] || '{}').replace(/^'/, '')
        );
      } catch (draftAgreementParseError) {
        return jsonResponse({
          success: false,
          message: 'The saved agreement record could not be read.',
        });
      }
      var savedAgreement = draftAgreementMetadata && draftAgreementMetadata.declaration;
      if (
        savedAgreement &&
        (savedAgreement.undertakingAccepted === true ||
          savedAgreement.agreementStatus === 'SIGNED & ACCEPTED')
      ) {
        payload.declaration.ipAddress = isValidIpAddress_(savedAgreement.ipAddress)
          ? savedAgreement.ipAddress
          : null;
        payload.declaration.agreementAcceptedAt = savedAgreement.agreementAcceptedAt || '';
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

    var academicDocumentUrls = {};
    var academicDocuments = payload.files.academicDocuments || {};
    [
      ['tenthMarksheet', '10TH_MARKSHEET', true],
      ['tenthTransferCertificate', '10TH_TRANSFER_CERTIFICATE', false],
      ['twelfthMarksheet', '12TH_MARKSHEET', true],
      ['twelfthTransferCertificate', '12TH_TRANSFER_CERTIFICATE', false],
    ].forEach(function (documentSpec) {
      var documentKey = documentSpec[0];
      var documentFile = academicDocuments[documentKey];
      if (!documentFile && documentSpec[2]) {
        throw new Error('Required academic document is missing: ' + documentKey);
      }
      if (!documentFile) return;
      var uploadedDocument = uploadFileToDrive_(
        documentFile,
        CONFIG.DOCUMENT_FOLDER_NAME,
        documentSpec[1] + '_' + email.replace(/[^a-z0-9]/g, '_'),
        ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'],
        CONFIG.MAX_DOCUMENT_BYTES,
        'document'
      );
      academicDocumentUrls[documentKey] = {
        previewUrl: uploadedDocument.url,
        downloadUrl: uploadedDocument.downloadUrl,
      };
    });

    var extraCurricularFileUrls = [];
    (payload.files.extraCurricularFiles || []).forEach(function (documentFile, fileIndex) {
      var uploadedDocument = uploadFileToDrive_(
        documentFile,
        CONFIG.DOCUMENT_FOLDER_NAME,
        'ACTIVITY_CERTIFICATE_' + email.replace(/[^a-z0-9]/g, '_') + '_' + (fileIndex + 1),
        ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'],
        CONFIG.MAX_DOCUMENT_BYTES,
        'document'
      );
      extraCurricularFileUrls.push({
        fileName: documentFile.fileName,
        previewUrl: uploadedDocument.url,
        downloadUrl: uploadedDocument.downloadUrl,
      });
    });
    payload.files.academicDocumentUrls = academicDocumentUrls;
    payload.files.extraCurricularFileUrls = extraCurricularFileUrls;

    // 6. Generate collision-free Application ID: TGAI-GETG3-2028-XXXXX
    var applicationId = body.draftApplicationId || generateUniqueId_(existingRows);
    var timestamp = new Date().toISOString();
    undertakingPdfBlob.setName(applicationId + '_Undertaking-Agreement.pdf');

    // Persist the branded, QR-coded candidate PDF generated from the submitted form.
    var candidatePdfUpload = uploadFileToDrive_(
      payload.files.generatedPdf,
      CONFIG.GENERATED_PDF_FOLDER_NAME,
      applicationId + '_APPLICATION',
      ['application/pdf'],
      10 * 1024 * 1024,
      'pdf'
    );
    var candidatePdf = {
      previewUrl: candidatePdfUpload.url,
      downloadUrl: candidatePdfUpload.downloadUrl,
      blob: candidatePdfUpload.blob,
    };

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
            academicDocuments: academicDocumentUrls,
            extraCurricularFiles: extraCurricularFileUrls,
            generatedPdfUrl: candidatePdf.previewUrl,
            generatedPdfDownloadUrl: candidatePdf.downloadUrl,
          })
        )
      ),
      'Submitted',
    ];

    var applicationRowNumber;
    if (draftRowIndex > 0) {
      applicationRowNumber = draftRowIndex + 1;
      sheet.getRange(draftRowIndex + 1, 1, 1, row.length).setValues([row]);
    } else {
      sheet.appendRow(row);
      applicationRowNumber = sheet.getLastRow();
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
    upsertCandidateRegistryRow_(
      {
        candidateId: body.centralCandidateId || '',
        fullName: payload.personalDetails.fullName,
        email: email,
        mobileNumber: phone,
        dateOfBirth: payload.personalDetails.dateOfBirth || '',
        registrationDate: timestamp,
        applicationStatus: 'Submitted',
        lastUpdated: timestamp,
      },
      body.centralCandidateId || ''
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
      recorded: false,
    };

    try {
      var candidateEmailDelivery = sendConfirmationEmail_({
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
      emailStatus.candidate.queued = candidateEmailDelivery.queued;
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
      var adminReviewUrl = appBaseUrl ? appBaseUrl + '/recruiter' : '';
      var recruiterEmailDelivery = sendAdminNotificationEmail_(
        applicationId,
        timestamp,
        payload,
        photoUrl,
        resumeUpload.downloadUrl,
        candidatePdf.downloadUrl,
        viewAppUrl,
        adminReviewUrl,
        resumeUpload.blob,
        candidatePdf.blob,
        undertakingPdfBlob
      );
      emailStatus.recruiters.accepted = true;
      emailStatus.recruiters.queued = recruiterEmailDelivery.queued;
    } catch (emailErr) {
      Logger.log(
        'Recruiter email request failed for ' +
          applicationId +
          ': ' +
          (emailErr && emailErr.message ? emailErr.message : emailErr)
      );
      emailStatus.recruiters.error = 'Unable to queue the recruiter notification. Contact the recruitment team.';
    }

    try {
      var savedMetadata = JSON.parse(String(row[9] || '{}').replace(/^'/, ''));
      savedMetadata.emailStatus = {
        candidate: emailStatus.candidate,
        recruiters: emailStatus.recruiters,
        recorded: true,
      };
      sheet
        .getRange(applicationRowNumber, 10)
        .setValue(safeCell_(JSON.stringify(savedMetadata)));
      emailStatus.recorded = true;
    } catch (emailStatusErr) {
      Logger.log(
        'Email status persistence failed for ' +
          applicationId +
          ': ' +
          (emailStatusErr && emailStatusErr.message ? emailStatusErr.message : emailStatusErr)
      );
      emailStatus.recordError = 'Email request outcomes could not be saved to the application record.';
    }

    return jsonResponse({
      success: true,
      stored: true,
      applicationId: applicationId,
      timestamp: timestamp,
      photoUrl: photoUrl,
      resumeUrl: resumeUrl,
      generatedPdfUrl: candidatePdf.previewUrl,
      generatedPdfDownloadUrl: candidatePdf.downloadUrl,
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

  var tenth = a.tenth || {};
  var twelfth = a.twelfth || {};
  var ug = a.undergraduate || {};
  var tenthPct = Number(tenth.percentage !== undefined ? tenth.percentage : tenth.score);
  var twelfthPct = Number(twelfth.percentage !== undefined ? twelfth.percentage : twelfth.score);
  var tenthMarks = Number(tenth.marksObtained);
  var tenthTotal = Number(tenth.totalMarks);
  var twelfthMarks = Number(twelfth.marksObtained);
  var twelfthTotal = Number(twelfth.totalMarks);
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
  if (
    !isFinite(tenthPct) ||
    !isFinite(tenthMarks) ||
    !isFinite(tenthTotal) ||
    !String(tenth.schoolName || '').trim() ||
    !String(tenth.board || '').trim() ||
    !String(tenth.medium || '').trim() ||
    tenthTotal <= 0 ||
    tenthMarks < 0 ||
    tenthMarks > tenthTotal ||
    Math.abs((tenthMarks / tenthTotal) * 100 - tenthPct) > 0.01
  ) {
    return 'Complete 10th school, board, medium, marks and percentage details.';
  }
  if (
    !isFinite(twelfthPct) ||
    !isFinite(twelfthMarks) ||
    !isFinite(twelfthTotal) ||
    !String(twelfth.institutionName || '').trim() ||
    !String(twelfth.board || '').trim() ||
    !String(twelfth.stream || '').trim() ||
    twelfthTotal <= 0 ||
    twelfthMarks < 0 ||
    twelfthMarks > twelfthTotal ||
    Math.abs((twelfthMarks / twelfthTotal) * 100 - twelfthPct) > 0.01
  ) {
    return 'Complete 12th school, board, stream, marks and percentage details.';
  }
  var entrance = a.entranceExams || {};
  if (!Array.isArray(entrance.examTypes) || entrance.examTypes.length === 0) {
    return 'Select an entrance exam or confirm Not Attempted.';
  }
  var allowedEntranceTypes = ['JEE Main', 'JEE Advanced', 'BITSAT', 'Other', 'Not Attempted'];
  for (var examIndex = 0; examIndex < entrance.examTypes.length; examIndex++) {
    if (allowedEntranceTypes.indexOf(entrance.examTypes[examIndex]) === -1) {
      return 'An entrance examination selection is invalid.';
    }
  }
  if (entrance.examTypes.indexOf('Not Attempted') !== -1 && entrance.examTypes.length > 1) {
    return 'Not Attempted cannot be selected with another entrance examination.';
  }
  var requiredExamFields = {
    'JEE Main': ['jeeMainYear', 'jeeMainAttempt', 'jeeMainPercentile', 'jeeMainScore', 'jeeMainRank'],
    'JEE Advanced': ['jeeAdvancedYear', 'jeeAdvancedScore', 'jeeAdvancedRank'],
    BITSAT: ['bitsatYear', 'bitsatScore'],
    Other: ['otherExamName', 'otherExamScore', 'otherExamRank'],
  };
  for (var selectedIndex = 0; selectedIndex < entrance.examTypes.length; selectedIndex++) {
    var selectedType = entrance.examTypes[selectedIndex];
    var requiredFields = requiredExamFields[selectedType] || [];
    for (var fieldIndex = 0; fieldIndex < requiredFields.length; fieldIndex++) {
      var fieldName = requiredFields[fieldIndex];
      var fieldValue = entrance[fieldName];
      if (fieldValue === undefined || fieldValue === null || fieldValue === '' ||
          (fieldName === 'otherExamName' ? !String(fieldValue).trim() : !isFinite(Number(fieldValue)))) {
        return 'Complete all ' + selectedType + ' examination fields.';
      }
    }
  }
  if (Number(ug.passingYear) > CONFIG.COHORT_YEAR) {
    return 'Undergraduate passing year cannot exceed ' + CONFIG.COHORT_YEAR + '.';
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
  if (!files.academicDocuments || !files.academicDocuments.tenthMarksheet ||
      !files.academicDocuments.twelfthMarksheet) {
    return '10th and 12th marksheets are required.';
  }
  if (!files.generatedPdf || !files.generatedPdf.base64) {
    return 'The candidate application PDF is required.';
  }
  if (!Array.isArray(files.extraCurricularFiles || []) || (files.extraCurricularFiles || []).length > 10) {
    return 'Upload no more than 10 activity certificates.';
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
  if (!fileObj || typeof fileObj.base64 !== 'string' || !fileObj.fileName) {
    throw new Error('Uploaded file data is incomplete.');
  }
  if (allowedMimes.indexOf(fileObj.mimeType) === -1) {
    throw new Error('Disallowed file MIME type: ' + fileObj.mimeType);
  }

  var bytes = Utilities.base64Decode(fileObj.base64);
  if (bytes.length > maxBytes) {
    throw new Error('Uploaded file exceeds maximum allowed size.');
  }

  // Magic-byte signature verification
  if (kind === 'pdf' || (kind === 'document' && fileObj.mimeType === 'application/pdf')) {
    var header = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
    if (header !== '%PDF') {
      throw new Error('Invalid PDF file signature.');
    }
  }
  if (kind === 'document' && fileObj.mimeType === 'image/jpeg' &&
      !(bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255)) {
    throw new Error('Invalid JPEG file signature.');
  }
  if (kind === 'document' && fileObj.mimeType === 'image/png' &&
      !(bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78 && bytes[3] === 71)) {
    throw new Error('Invalid PNG file signature.');
  }
  if (kind === 'document' && fileObj.mimeType === 'image/webp' &&
      (String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]) !== 'RIFF' ||
       String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]) !== 'WEBP')) {
    throw new Error('Invalid WEBP file signature.');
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

function getEmailQueueFolder_() {
  var folder = getOrCreateFolder_(CONFIG.EMAIL_QUEUE_FOLDER_NAME);
  folder.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
  return folder;
}

function sendEmailUsingConfiguredSender_(emailOptions) {
  var aliases = GmailApp.getAliases();
  if (aliases.indexOf(CONFIG.SENDER_EMAIL) === -1) {
    throw new Error(
      'Configure ' + CONFIG.SENDER_EMAIL + ' as a Gmail "Send mail as" alias for the Apps Script owner.'
    );
  }
  var options = {};
  Object.keys(emailOptions).forEach(function (key) {
    options[key] = emailOptions[key];
  });
  delete options.to;
  delete options.subject;
  delete options.body;
  options.from = CONFIG.SENDER_EMAIL;
  options.name = CONFIG.SENDER_NAME;
  options.replyTo = CONFIG.REPLY_TO_EMAIL;
  var plainBody = emailOptions.body || String(emailOptions.htmlBody || '').replace(/<[^>]*>/g, ' ');
  GmailApp.sendEmail(emailOptions.to, emailOptions.subject || '', plainBody, options);
}

function verifyRecruitmentEmailConfiguration() {
  var aliases = GmailApp.getAliases();
  var senderAliasConfigured = aliases.indexOf(CONFIG.SENDER_EMAIL) !== -1;
  var result = {
    senderEmail: CONFIG.SENDER_EMAIL,
    senderName: CONFIG.SENDER_NAME,
    replyTo: CONFIG.REPLY_TO_EMAIL,
    recipients: CONFIG.ADMIN_NOTIFICATION_EMAILS,
    senderAliasConfigured: senderAliasConfigured,
    remainingDailyQuota: MailApp.getRemainingDailyQuota(),
  };
  Logger.log(JSON.stringify(result));
  if (!senderAliasConfigured) {
    throw new Error(
      'Add ' + CONFIG.SENDER_EMAIL + ' as a Gmail "Send mail as" alias before sending recruitment mail.'
    );
  }
  return result;
}

function sendEmailOrQueue_(emailOptions, queueContext, onSuccessProperty) {
  var recipientsRequired = countEmailRecipients_(emailOptions);
  if (!recipientsRequired) {
    throw new Error('At least one email recipient is required.');
  }

  try {
    if (MailApp.getRemainingDailyQuota() < recipientsRequired) {
      return queueEmailForRetry_(emailOptions, queueContext, onSuccessProperty);
    }
  } catch (quotaCheckError) {
    if (isEmailQuotaError_(quotaCheckError)) {
      return queueEmailForRetry_(emailOptions, queueContext, onSuccessProperty);
    }
    throw quotaCheckError;
  }

  try {
    sendEmailUsingConfiguredSender_(emailOptions);
  } catch (sendError) {
    if (!isEmailQuotaError_(sendError)) {
      throw sendError;
    }
    return queueEmailForRetry_(emailOptions, queueContext, onSuccessProperty);
  }

  if (onSuccessProperty) {
    try {
      PropertiesService.getScriptProperties().setProperty(onSuccessProperty, 'accepted');
    } catch (propertyError) {
      Logger.log(
        'Email was sent but its delivery status could not be saved: ' +
          (propertyError && propertyError.message ? propertyError.message : propertyError)
      );
    }
  }
  return { sent: true, queued: false };
}

function queueEmailForRetry_(emailOptions, queueContext, onSuccessProperty) {
  var folder = getEmailQueueFolder_();
  var queueId = Utilities.getUuid();
  var savedAttachments = [];
  try {
    (emailOptions.attachments || []).forEach(function (attachment, index) {
      var fileName = String(
        attachment && attachment.getName ? attachment.getName() : 'attachment-' + (index + 1)
      ).replace(/[\\/:*?"<>|]/g, '_');
      var savedFile = folder.createFile(
        attachment.copyBlob().setName(queueId + '_' + (index + 1) + '_' + fileName)
      );
      savedAttachments.push({
        fileId: savedFile.getId(),
        fileName: fileName,
      });
    });

    var job = {
      queueId: queueId,
      createdAt: new Date().toISOString(),
      status: 'pending',
      attempts: 0,
      to: emailOptions.to || '',
      cc: emailOptions.cc || '',
      bcc: emailOptions.bcc || '',
      subject: emailOptions.subject || '',
      body: emailOptions.body || '',
      htmlBody: emailOptions.htmlBody || '',
      name: emailOptions.name || '',
      replyTo: emailOptions.replyTo || '',
      attachments: savedAttachments,
      queueContext: queueContext || null,
      onSuccessProperty: onSuccessProperty || '',
    };
    var queueFile = folder.createFile(
      Utilities.newBlob(
        JSON.stringify(job),
        'application/json',
        'EMAIL_QUEUE_' + queueId + '.json'
      )
    );

    if (onSuccessProperty) {
      try {
        PropertiesService.getScriptProperties().setProperty(
          onSuccessProperty,
          'queued:' + queueId
        );
      } catch (propertyError) {
        Logger.log(
          'Email was queued but its pending status could not be saved: ' +
            (propertyError && propertyError.message ? propertyError.message : propertyError)
        );
      }
    }
    Logger.log('Email queued for retry: ' + queueId);
    return { sent: false, queued: true, queueId: queueId };
  } catch (queueError) {
    savedAttachments.forEach(function (attachment) {
      try {
        DriveApp.getFileById(attachment.fileId).setTrashed(true);
      } catch (cleanupError) {
        Logger.log('Queued attachment cleanup failed: ' + cleanupError);
      }
    });
    throw queueError;
  }
}

function countEmailRecipients_(emailOptions) {
  return ['to', 'cc', 'bcc'].reduce(function (total, field) {
    var value = emailOptions[field];
    if (Array.isArray(value)) {
      return total + value.filter(function (address) { return String(address).trim(); }).length;
    }
    return total + String(value || '')
      .split(/[;,]/)
      .filter(function (address) { return address.trim(); }).length;
  }, 0);
}

function isEmailQuotaError_(error) {
  var message = error && error.message ? error.message : String(error || '');
  return /Service invoked too many times for one day:\s*email/i.test(message);
}

function installEmailQueueRetryTrigger() {
  var handler = 'processPendingEmailQueue_';
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === handler) {
      Logger.log('Email retry trigger is already installed.');
      return;
    }
  }
  ScriptApp.newTrigger(handler).timeBased().everyHours(1).create();
  Logger.log('Installed the hourly email queue retry trigger.');
}

function processPendingEmailQueue_() {
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    var folder = getEmailQueueFolder_();
    var files = folder.getFiles();
    var jobs = [];
    while (files.hasNext()) {
      var file = files.next();
      if (file.getName().indexOf('EMAIL_QUEUE_') !== 0) continue;
      try {
        var job = JSON.parse(file.getBlob().getDataAsString());
        if (job.status === 'pending') jobs.push({ file: file, job: job });
      } catch (readError) {
        Logger.log('Unable to read queued email file ' + file.getName() + ': ' + readError);
      }
    }
    jobs.sort(function (a, b) {
      return String(a.job.createdAt).localeCompare(String(b.job.createdAt));
    });

    for (var jobIndex = 0; jobIndex < jobs.length; jobIndex++) {
      var entry = jobs[jobIndex];
      if (MailApp.getRemainingDailyQuota() < countEmailRecipients_(entry.job)) break;
      try {
        var attachments = (entry.job.attachments || []).map(function (attachment) {
          return DriveApp.getFileById(attachment.fileId).getBlob().setName(attachment.fileName);
        });
        var emailOptions = {
          to: entry.job.to,
          subject: entry.job.subject,
          name: entry.job.name,
          replyTo: entry.job.replyTo,
          attachments: attachments,
        };
        if (entry.job.cc) emailOptions.cc = entry.job.cc;
        if (entry.job.bcc) emailOptions.bcc = entry.job.bcc;
        if (entry.job.body) emailOptions.body = entry.job.body;
        if (entry.job.htmlBody) emailOptions.htmlBody = entry.job.htmlBody;

        sendEmailUsingConfiguredSender_(emailOptions);
        entry.job.status = 'sent';
        entry.job.sentAt = new Date().toISOString();
        entry.file.setContent(JSON.stringify(entry.job));
        if (entry.job.onSuccessProperty) {
          try {
            PropertiesService.getScriptProperties().setProperty(
              entry.job.onSuccessProperty,
              'accepted'
            );
          } catch (propertyError) {
            Logger.log('Queued email sent but status update failed: ' + propertyError);
          }
        }
        try {
          updateQueuedEmailStatus_(entry.job.queueContext, 'SENT');
        } catch (statusError) {
          Logger.log('Queued email record update failed: ' + statusError);
        }
        (entry.job.attachments || []).forEach(function (attachment) {
          try {
            DriveApp.getFileById(attachment.fileId).setTrashed(true);
          } catch (cleanupError) {
            Logger.log('Sent email attachment cleanup failed: ' + cleanupError);
          }
        });
        entry.file.setTrashed(true);
      } catch (sendError) {
        var sendErrorMessage = sendError && sendError.message
          ? sendError.message
          : String(sendError);
        if (!isEmailQuotaError_(sendError)) {
          entry.job.attempts = Number(entry.job.attempts || 0) + 1;
        }
        entry.job.lastError = sendErrorMessage;
        if (entry.job.attempts >= CONFIG.EMAIL_QUEUE_MAX_ATTEMPTS) {
          entry.job.status = 'failed';
          if (entry.job.onSuccessProperty) {
            try {
              PropertiesService.getScriptProperties().setProperty(
                entry.job.onSuccessProperty,
                'failed'
              );
            } catch (propertyError) {
              Logger.log('Failed email status update failed: ' + propertyError);
            }
          }
          try {
            updateQueuedEmailStatus_(entry.job.queueContext, 'FAILED', sendErrorMessage);
          } catch (statusError) {
            Logger.log('Failed queued email record update failed: ' + statusError);
          }
        }
        entry.file.setContent(JSON.stringify(entry.job));
        Logger.log(
          'Queued email ' + entry.job.queueId + ' retry failed: ' + sendErrorMessage
        );
        if (isEmailQuotaError_(sendError)) break;
      }
    }
  } finally {
    lock.releaseLock();
  }
}

function updateQueuedEmailStatus_(queueContext, deliveryStatus, errorMessage) {
  if (!queueContext || !queueContext.applicationId || !queueContext.category) return;
  var sheet = getOrInitSheet_();
  var rows = sheet.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    if (String(rows[i][0] || '') !== String(queueContext.applicationId)) continue;
    var metadata = rows[i][9]
      ? JSON.parse(String(rows[i][9]).replace(/^'/, ''))
      : {};
    if (queueContext.category === 'undertaking') {
      if (!metadata.declaration) metadata.declaration = {};
      metadata.declaration.undertakingEmailStatus = deliveryStatus;
      metadata.declaration.undertakingEmailError = errorMessage || '';
      metadata.declaration.undertakingEmailQueued = false;
    } else {
      if (!metadata.emailStatus) metadata.emailStatus = {};
      if (!metadata.emailStatus[queueContext.category]) {
        metadata.emailStatus[queueContext.category] = {};
      }
      metadata.emailStatus[queueContext.category].accepted = deliveryStatus === 'SENT';
      metadata.emailStatus[queueContext.category].queued = false;
      metadata.emailStatus[queueContext.category].error = errorMessage || '';
    }
    sheet.getRange(i + 1, 10).setValue(safeCell_(JSON.stringify(metadata)));
    return;
  }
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
    candidatesTab: CONFIG.CANDIDATES_SHEET_NAME,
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

function upsertCandidateRegistryRow_(candidateInput, fallbackCandidateId) {
  var c = candidateInput || {};
  var email = String(c.email || c.Email || '').trim().toLowerCase();
  var fullName = String(c.fullName || c.full_name || c['Full Name'] || '').trim();
  var mobile = normalizePhone_(c.mobileNumber || c.mobile_number || c['Mobile Number'] || '');
  var dob = String(c.dateOfBirth || c.date_of_birth || c['Date of Birth'] || '').trim();
  var candidateId = String(c.candidateId || c.candidate_id || c['Candidate ID'] || fallbackCandidateId || '').trim();
  if (!/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/.test(email)) {
    return { success: false, status: 'error', error: 'INVALID_EMAIL', message: 'Valid email is required.' };
  }
  if (!fullName) {
    return { success: false, status: 'error', error: 'INVALID_NAME', message: 'Full name is required.' };
  }

  var ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  var sheet = ss.getSheetByName(CONFIG.CANDIDATES_SHEET_NAME);
  if (!sheet) {
    ensureRequiredSheets_();
    sheet = ss.getSheetByName(CONFIG.CANDIDATES_SHEET_NAME);
  }
  var headers = REQUIRED_SHEETS.Candidates;
  var rows = sheet.getDataRange().getValues();
  var nowIso = new Date().toISOString();
  var targetRow = -1;

  for (var i = 1; i < rows.length; i++) {
    var rowId = String(rows[i][0] || '').trim();
    var rowEmail = String(rows[i][2] || '').trim().toLowerCase();
    if ((candidateId && rowId === candidateId) || (email && rowEmail === email)) {
      targetRow = i + 1;
      candidateId = candidateId || rowId;
      break;
    }
  }

  if (!candidateId) {
    candidateId = 'CAN_' + Utilities.getUuid().replace(/-/g, '').slice(0, 12).toUpperCase();
  }

  // An update never loses what is already recorded: blanks keep the saved value, the earliest
  // registration date wins, and a sign-in does not turn "Submitted" back into "Registered".
  var existing = targetRow > 0 ? rows[targetRow - 1] : null;
  var savedStatus = existing ? String(existing[7] || '').trim() : '';
  mobile = mobile || (existing ? normalizePhone_(existing[3]) : '');
  dob = dob || (existing ? cellDateText_(existing[4], true) : '');
  var regDate = earliestDate_(
    existing ? cellDateText_(existing[5], false) : '',
    String(c.registrationDate || c.registration_date || '')
  ) || nowIso;
  var accountStatus = String(c.accountStatus || c.account_status || (existing ? existing[6] : '') || 'active');
  var appStatus = String(c.applicationStatus || c.application_status || savedStatus || 'Registered');
  if (savedStatus && /^registered$/i.test(appStatus)) appStatus = savedStatus;
  var lastUpdated = String(c.lastUpdated || c.last_updated || nowIso);

  var rowValues = [
    safeCell_(candidateId),
    safeCell_(fullName),
    safeCell_(email),
    safeCell_(mobile),
    safeCell_(dob),
    safeCell_(regDate),
    safeCell_(accountStatus),
    safeCell_(appStatus),
    safeCell_(lastUpdated),
  ];

  if (targetRow > 0) {
    sheet.getRange(targetRow, 1, 1, headers.length).setValues([rowValues]);
    return { success: true, candidateId: candidateId, operation: 'UPDATED' };
  }
  sheet.appendRow(rowValues);
  return { success: true, candidateId: candidateId, operation: 'CREATED' };
}

/** Google Sheets may turn a date text into a Date, so both are read back as the same text. */
function cellDateText_(value, dateOnly) {
  if (Object.prototype.toString.call(value) !== '[object Date]') {
    return String(value || '').replace(/^'/, '').trim();
  }
  if (isNaN(value.getTime())) return '';
  if (!dateOnly) return value.toISOString();
  var timeZone = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID).getSpreadsheetTimeZone();
  return Utilities.formatDate(value, timeZone, 'yyyy-MM-dd');
}

function earliestDate_(a, b) {
  if (!a || !b) return a || b;
  var timeA = new Date(a).getTime();
  var timeB = new Date(b).getTime();
  if (isNaN(timeA)) return b;
  if (isNaN(timeB)) return a;
  return timeA <= timeB ? a : b;
}

/**
 * Everyone who registered: the Candidates tab, plus applicants (drafts included) from before that
 * tab existed. One entry per email address. Reads only.
 */
function getRegisteredUsers_() {
  var users = [];
  var byEmail = {};
  var ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);

  var candidateSheet = ss.getSheetByName(CONFIG.CANDIDATES_SHEET_NAME);
  var candidateRows = candidateSheet ? candidateSheet.getDataRange().getValues() : [];
  for (var i = 1; i < candidateRows.length; i++) {
    var c = candidateRows[i];
    var candidateEmail = String(c[2] || '').trim().toLowerCase();
    if (!candidateEmail || byEmail[candidateEmail]) continue;
    byEmail[candidateEmail] = {
      candidateId: String(c[0] || ''),
      fullName: String(c[1] || ''),
      email: candidateEmail,
      mobileNumber: normalizePhone_(c[3]),
      dateOfBirth: cellDateText_(c[4], true),
      registeredAt: cellDateText_(c[5], false),
      accountStatus: String(c[6] || ''),
      applicationStatus: String(c[7] || '') || 'Registered',
      applicationId: '',
    };
    users.push(byEmail[candidateEmail]);
  }

  var applicationSheet = ss.getSheetByName(CONFIG.SHEET_NAME);
  var applicationRows = applicationSheet ? applicationSheet.getDataRange().getValues() : [];
  for (var j = 1; j < applicationRows.length; j++) {
    var row = applicationRows[j];
    var personal;
    try {
      personal = JSON.parse(String(row[2] || '{}').replace(/^'/, '')) || {};
    } catch (parseError) {
      Logger.log('Applications row ' + (j + 1) + ' has unreadable personal details: ' + parseError);
      continue;
    }
    var email = String(personal.email || '').trim().toLowerCase();
    if (!email) continue;
    var user = byEmail[email];
    if (!user) {
      user = byEmail[email] = {
        candidateId: '',
        fullName: '',
        email: email,
        mobileNumber: '',
        dateOfBirth: '',
        registeredAt: '',
        accountStatus: '',
        applicationStatus: '',
        applicationId: '',
      };
      users.push(user);
    }
    user.fullName = user.fullName || String(personal.fullName || '');
    user.mobileNumber = user.mobileNumber || normalizePhone_(personal.mobileNumber);
    user.dateOfBirth = user.dateOfBirth || String(personal.dateOfBirth || '');
    user.registeredAt = earliestDate_(user.registeredAt, cellDateText_(row[1], false));
    var isDraft = String(row[10] || '') === 'Draft';
    // A submitted application counts over a draft of the same person.
    if (!isDraft || !user.applicationId) {
      user.applicationId = String(row[0] || '');
      user.applicationStatus = String(row[10] || '') || 'Submitted';
    }
  }
  return users;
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

function isValidIpAddress_(value) {
  var ip = String(value || '').trim();
  if (!ip || ip.length > 45) return false;

  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(ip)) {
    return ip.split('.').every(function (part) {
      return Number(part) <= 255;
    });
  }

  if (!/^[0-9a-fA-F:]+$/.test(ip) || ip.indexOf(':') === -1 || ip.indexOf(':::') !== -1) {
    return false;
  }
  var compressionCount = (ip.match(/::/g) || []).length;
  if (compressionCount > 1) return false;
  var groups = ip.split(':').filter(Boolean);
  if (groups.some(function (group) {
    return group.length > 4 || !/^[0-9a-fA-F]+$/.test(group);
  })) {
    return false;
  }
  return compressionCount === 1 ? groups.length < 8 : groups.length === 8;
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
  var entranceHeadersAdded = false;
  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.DETAILED_SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, DETAILED_HEADERS.length).setValues([DETAILED_HEADERS]);
  } else {
    var existingHeaderCount = sheet.getLastColumn();
    var existingHeaders = sheet.getRange(1, 1, 1, existingHeaderCount).getValues()[0];
    if (
      existingHeaders.indexOf('Agreement IP Address') === -1 &&
      existingHeaders.indexOf('Agreement Accepted At') === -1
    ) {
      var agreementStatusIndex = existingHeaders.indexOf('Undertaking Status');
      if (agreementStatusIndex !== -1) {
        sheet.insertColumnsAfter(agreementStatusIndex + 1, 2);
        sheet
          .getRange(1, agreementStatusIndex + 2, 1, 2)
          .setValues([['Agreement IP Address', 'Agreement Accepted At']]);
        existingHeaderCount += 2;
      }
    }
    var missingHeaders = DETAILED_HEADERS.slice(existingHeaderCount);
    if (missingHeaders.length > 0) {
      entranceHeadersAdded = ENTRANCE_EXAM_DETAIL_HEADERS.some(function (header) {
        return missingHeaders.indexOf(header) !== -1;
      });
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
  if (entranceHeadersAdded) {
    backfillDetailedEntranceExamColumns_(sheet);
  }
  return sheet;
}

function backfillDetailedEntranceExamColumns_(sheet) {
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return;

  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  var entranceJsonColumn = headers.indexOf('Entrance Examinations') + 1;
  var firstDetailColumn = headers.indexOf(ENTRANCE_EXAM_DETAIL_HEADERS[0]) + 1;
  if (entranceJsonColumn < 1 || firstDetailColumn < 1) {
    Logger.log('Unable to backfill entrance exam columns: expected source or target headers are missing.');
    return;
  }

  var rowCount = lastRow - 1;
  var entranceJsonValues = sheet.getRange(2, entranceJsonColumn, rowCount, 1).getValues();
  var detailValues = sheet
    .getRange(2, firstDetailColumn, rowCount, ENTRANCE_EXAM_DETAIL_HEADERS.length)
    .getValues();

  for (var rowIndex = 0; rowIndex < rowCount; rowIndex++) {
    var rawEntrance = String(entranceJsonValues[rowIndex][0] || '').replace(/^'/, '');
    if (!rawEntrance) continue;
    try {
      var entrance = JSON.parse(rawEntrance);
      var values = entranceExamSheetValues_(entrance);
      for (var columnIndex = 0; columnIndex < values.length; columnIndex++) {
        if (detailValues[rowIndex][columnIndex] === '' || detailValues[rowIndex][columnIndex] === null) {
          detailValues[rowIndex][columnIndex] = values[columnIndex];
        }
      }
    } catch (parseError) {
      Logger.log('Unable to backfill entrance exam details for Detailed Responses row ' + (rowIndex + 2) + ': ' + parseError);
    }
  }

  sheet
    .getRange(2, firstDetailColumn, rowCount, ENTRANCE_EXAM_DETAIL_HEADERS.length)
    .setValues(detailValues);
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
  var entrance = a.entranceExams || {};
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
    safeCell_(decl.ipAddress || ''),
    safeCell_(decl.agreementAcceptedAt || ''),
    photoUrl,
    resumeUrl,
    generatedPdfUrl || '',
    'Submitted',
    safeCell_(assessment.problemSolvingRating || ''),
    safeCell_(assessment.preferredDomain || ''),
    safeCell_(assessment.preferredWorkMode || ''),
    safeCell_(assessment.availableJoiningDate || ''),
    safeCell_(tenth.medium || ''),
    tenth.marksObtained !== undefined ? tenth.marksObtained : '',
    tenth.totalMarks !== undefined ? tenth.totalMarks : '',
    academicDocumentUrl_(payload, 'tenthMarksheet'),
    academicDocumentUrl_(payload, 'tenthTransferCertificate'),
    safeCell_(twelfth.stream || ''),
    twelfth.marksObtained !== undefined ? twelfth.marksObtained : '',
    twelfth.totalMarks !== undefined ? twelfth.totalMarks : '',
    academicDocumentUrl_(payload, 'twelfthMarksheet'),
    academicDocumentUrl_(payload, 'twelfthTransferCertificate'),
    safeCell_(JSON.stringify(a.mpcMarks || {})),
    safeCell_(JSON.stringify(a.semesterCgpas || [])),
    safeCell_(JSON.stringify(a.entranceExams || {})),
    safeCell_(JSON.stringify(payload.files.extraCurricularFileUrls || [])),
  ];
  var entranceExamValues = entranceExamSheetValues_(entrance);
  for (var entranceValueIndex = 0; entranceValueIndex < entranceExamValues.length; entranceValueIndex++) {
    detailedRow.push(entranceExamValues[entranceValueIndex]);
  }

  detailedSheet.appendRow(detailedRow);
}

function entranceExamSheetValues_(entrance) {
  entrance = entrance || {};
  return [
    safeCell_((entrance.examTypes || []).join(', ')),
    entrance.jeeMainYear !== undefined && entrance.jeeMainYear !== null ? entrance.jeeMainYear : '',
    entrance.jeeMainAttempt !== undefined && entrance.jeeMainAttempt !== null ? entrance.jeeMainAttempt : '',
    entrance.jeeMainPercentile !== undefined && entrance.jeeMainPercentile !== null ? entrance.jeeMainPercentile : '',
    entrance.jeeMainScore !== undefined && entrance.jeeMainScore !== null ? entrance.jeeMainScore : '',
    entrance.jeeMainRank !== undefined && entrance.jeeMainRank !== null ? entrance.jeeMainRank : '',
    entrance.jeeAdvancedYear !== undefined && entrance.jeeAdvancedYear !== null ? entrance.jeeAdvancedYear : '',
    entrance.jeeAdvancedScore !== undefined && entrance.jeeAdvancedScore !== null ? entrance.jeeAdvancedScore : '',
    entrance.jeeAdvancedRank !== undefined && entrance.jeeAdvancedRank !== null ? entrance.jeeAdvancedRank : '',
    entrance.bitsatYear !== undefined && entrance.bitsatYear !== null ? entrance.bitsatYear : '',
    entrance.bitsatScore !== undefined && entrance.bitsatScore !== null ? entrance.bitsatScore : '',
    safeCell_(entrance.otherExamName || ''),
    entrance.otherExamScore !== undefined && entrance.otherExamScore !== null ? entrance.otherExamScore : '',
    entrance.otherExamRank !== undefined && entrance.otherExamRank !== null ? entrance.otherExamRank : '',
  ];
}

function academicDocumentUrl_(payload, documentKey) {
  var urls =
    payload &&
    payload.files &&
    payload.files.academicDocumentUrls &&
    payload.files.academicDocumentUrls[documentKey];
  return urls ? String(urls.downloadUrl || urls.previewUrl || '') : '';
}

/** One blank or damaged cell must not hide a whole applicant, unless the caller needs every cell. */
function readJsonCell_(value, fallback, strictRead) {
  var text = String(value || '').replace(/^'/, '').trim();
  if (!text) return fallback;
  try {
    return JSON.parse(text) || fallback;
  } catch (parseError) {
    if (strictRead) throw parseError;
    return fallback;
  }
}

function getAllApplicationsForDashboard_(strictRead) {
  var sheet = getOrInitSheet_();
  var rows = sheet.getDataRange().getValues();
  var results = [];

  for (var i = rows.length - 1; i >= 1; i--) {
    var r = rows[i];
    if (String(r[10] || '') === 'Draft') continue;
    if (!String(r[0] || '').trim()) continue;
    try {
      var personal = readJsonCell_(r[2], {}, strictRead);
      var academic = readJsonCell_(r[3], {}, strictRead);
      var skills = readJsonCell_(r[4], {}, strictRead);
      var projects = readJsonCell_(r[5], [], strictRead);
      var exp = readJsonCell_(r[6], {}, strictRead);
      var meta = readJsonCell_(r[9], {}, strictRead);
      var assessment = meta.assessment || {};
      var extraCurricular = meta.extraCurricular || {};
      var academicDocuments = meta.academicDocuments || {};
      var extraCurricularFiles = meta.extraCurricularFiles || [];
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
        tenthSchoolName: tenth.schoolName || '',
        tenthBoard: tenth.board || '',
        tenthPassingYear: Number(tenth.passingYear || 0),
        tenthMedium: tenth.medium || '',
        tenthMarksObtained: Number(tenth.marksObtained || 0),
        tenthTotalMarks: Number(tenth.totalMarks || 0),
        twelfthPercentage: Number(twelfth.percentage !== undefined ? twelfth.percentage : (twelfth.score || 0)),
        twelfthInstitutionName: twelfth.institutionName || '',
        twelfthBoard: twelfth.board || '',
        twelfthStream: twelfth.stream || '',
        twelfthPassingYear: Number(twelfth.passingYear || 0),
        twelfthMarksObtained: Number(twelfth.marksObtained || 0),
        twelfthTotalMarks: Number(twelfth.totalMarks || 0),
        mpeCutOff: Number(twelfth.mpeCutOff || 0),
        collegeName: (academic.undergraduate && academic.undergraduate.collegeName) || '',
        degree: (academic.undergraduate && academic.undergraduate.degree) || '',
        branch: (academic.undergraduate && academic.undergraduate.branch) || '',
        cgpa: Number((academic.undergraduate && academic.undergraduate.cgpa) || 0),
        passingYear: Number((academic.undergraduate && academic.undergraduate.passingYear) || 0),
        programmingLanguages: skills.programmingLanguages || [],
        allSkills: allSkills,
        extraCurricular: extraCurricular,
        entranceExams: academic.entranceExams || {},
        mpcMarks: academic.mpcMarks || {},
        semesterCgpas: academic.semesterCgpas || [],
        academicDocuments: academicDocuments,
        extraCurricularFiles: extraCurricularFiles,
        certifications: skills.certifications || '',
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
        generatedPdfDownloadUrl: meta.generatedPdfDownloadUrl || '',
        emailStatus: meta.emailStatus || undefined,
        status: String(r[10] || 'Submitted'),
      });
    } catch (readError) {
      if (strictRead) {
        throw new Error(
          'Unable to include the submitted application in spreadsheet row ' +
            (i + 1) +
            ' in the report.'
        );
      }
      Logger.log('Applications row ' + (i + 1) + ' could not be listed: ' + readError);
    }
  }

  return results;
}

function scheduleAllApplicationsPdfEmailTodayAt9PmIST() {
  var properties = PropertiesService.getScriptProperties();
  var reportDate = Utilities.formatDate(new Date(), CONFIG.REPORT_TIME_ZONE, 'yyyy-MM-dd');
  var dateParts = reportDate.split('-');
  var sendAt = new Date(Date.UTC(
    Number(dateParts[0]),
    Number(dateParts[1]) - 1,
    Number(dateParts[2]),
    15,
    30
  ));
  if (sendAt.getTime() <= Date.now()) {
    throw new Error('Today’s 9 PM IST report time has passed. The one-time report was not scheduled.');
  }
  if (!CONFIG.ADMIN_NOTIFICATION_EMAILS.length) {
    throw new Error('Configure at least one admin email address before scheduling the report.');
  }

  var handler = 'sendAllApplicationsPdfToAdminsAtScheduledTime_';
  ScriptApp.getProjectTriggers().forEach(function (trigger) {
    if (trigger.getHandlerFunction() === handler) {
      ScriptApp.deleteTrigger(trigger);
    }
  });

  var reportDateKey = 'all_applications_pdf_report_date';
  var sentDateKey = 'all_applications_pdf_report_sent_date';
  properties.setProperty(reportDateKey, reportDate);
  properties.deleteProperty(sentDateKey);
  try {
    ScriptApp.newTrigger(handler).timeBased().at(sendAt).create();
  } catch (scheduleError) {
    properties.deleteProperty(reportDateKey);
    throw scheduleError;
  }

  Logger.log('Scheduled the all-applications PDF email for ' + reportDate + ' at 9 PM IST.');
}

function sendAllApplicationsPdfToAdminsAtScheduledTime_() {
  var properties = PropertiesService.getScriptProperties();
  var reportDateKey = 'all_applications_pdf_report_date';
  var sentDateKey = 'all_applications_pdf_report_sent_date';
  var reportDate = properties.getProperty(reportDateKey);
  if (!reportDate) {
    throw new Error('No scheduled all-applications PDF report date was found.');
  }
  if (properties.getProperty(sentDateKey) === reportDate) {
    return;
  }
  if (!CONFIG.ADMIN_NOTIFICATION_EMAILS.length) {
    throw new Error('Configure at least one admin email address before sending the report.');
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    if (properties.getProperty(sentDateKey) === reportDate) {
      return;
    }
    var applications = getAllApplicationsForDashboard_(true);
    var reportPdf = buildAllApplicationsReportPdf_(applications, reportDate);
    var maxAttachmentBytes = 20 * 1024 * 1024;
    if (reportPdf.getBytes().length > maxAttachmentBytes) {
      throw new Error('The combined application PDF exceeds the 20 MB email attachment limit.');
    }

    var reportDelivery = sendEmailOrQueue_({
      to: CONFIG.ADMIN_NOTIFICATION_EMAILS.join(','),
      subject: 'TRUSTGRID.AI GET-G3 — All Applications Report (' + reportDate + ')',
      body: 'Attached is the combined PDF report for all submitted applications. This report is confidential and intended only for the configured recruitment administrators.',
      htmlBody: '<p>Attached is the combined PDF report for all submitted applications. This report is confidential and intended only for the configured recruitment administrators.</p>',
      name: 'TRUSTGRID.AI Recruitment System',
      attachments: [reportPdf],
    });
    properties.setProperty(sentDateKey, reportDate);
    Logger.log(
      reportDelivery.queued
        ? 'Queued the all-applications PDF report for retry.'
        : 'Sent the all-applications PDF report to the configured admin addresses.'
    );
  } finally {
    lock.releaseLock();
  }
}

function buildAllApplicationsReportPdf_(applications, reportDate) {
  var rows = applications.map(function (candidate) {
    return '<section class="candidate"><h2>' + escapeHtml_(candidate.fullName || 'Name not provided') + '</h2><table>' +
      applicationReportRow_('Application ID', candidate.applicationId) +
      applicationReportRow_('Submitted', candidate.timestamp) +
      applicationReportRow_('Email', candidate.email) +
      applicationReportRow_('Phone', candidate.mobileNumber) +
      applicationReportRow_('Location', [candidate.city, candidate.state, candidate.country].filter(Boolean).join(', ')) +
      applicationReportRow_('College', candidate.collegeName) +
      applicationReportRow_('Degree / branch', [candidate.degree, candidate.branch].filter(Boolean).join(' / ')) +
      applicationReportRow_('Passing year', candidate.passingYear) +
      applicationReportRow_('CGPA', candidate.cgpa) +
      applicationReportRow_('10th percentage', candidate.tenthPercentage + '%') +
      applicationReportRow_('12th percentage', candidate.twelfthPercentage + '%') +
      applicationReportRow_('MPE cut-off', candidate.mpeCutOff + ' / 200') +
      applicationReportRow_('Entrance exam results', formatEntranceExamDetails_(candidate.entranceExams)) +
      applicationReportRow_('Programming languages', (candidate.programmingLanguages || []).join(', ')) +
      applicationReportRow_('Skills', (candidate.allSkills || []).join(', ')) +
      applicationReportRow_('Status', candidate.status) +
      '</table></section>';
  }).join('');
  var html = '<!doctype html><html><head><meta charset="utf-8"><style>' +
    '@page{size:A4;margin:16mm}body{font-family:Arial,sans-serif;color:#0f172a;font-size:10pt}' +
    'h1{font-size:18pt;margin:0 0 5mm}h2{font-size:12pt;color:#1d4ed8;margin:0 0 2mm}' +
    '.meta{color:#475569;margin-bottom:8mm}.candidate{page-break-inside:avoid;margin:0 0 7mm}' +
    'table{width:100%;border-collapse:collapse}td{border:1px solid #cbd5e1;padding:2mm;vertical-align:top}' +
    'td:first-child{width:29%;font-weight:bold;background:#f8fafc}' +
    '</style></head><body><h1>TRUSTGRID.AI — All Applications</h1>' +
    '<div class="meta">Generated ' + escapeHtml_(new Date().toISOString()) + ' · ' +
    applications.length + ' submitted application(s) · Report date ' + escapeHtml_(reportDate) +
    '</div>' + (rows || '<p>No submitted applications were found.</p>') + '</body></html>';
  return Utilities.newBlob(html, 'text/html', 'all-applications-report.html')
    .getAs('application/pdf')
    .setName('TRUSTGRID-AI-All-Applications-' + reportDate + '.pdf');
}

function applicationReportRow_(label, value) {
  var formattedValue = value === null || typeof value === 'undefined' || value === ''
    ? 'Not provided'
    : String(value);
  return '<tr><td>' + escapeHtml_(label) + '</td><td>' + escapeHtml_(formattedValue) + '</td></tr>';
}

function formatEntranceExamDetails_(entrance) {
  entrance = entrance || {};
  var examTypes = Array.isArray(entrance.examTypes) ? entrance.examTypes : [];
  if (examTypes.indexOf('Not Attempted') !== -1) return 'Not attempted';

  var details = [];
  if (examTypes.indexOf('JEE Main') !== -1) {
    details.push('JEE Main: ' + [
      entrance.jeeMainYear !== undefined ? 'Year ' + entrance.jeeMainYear : '',
      entrance.jeeMainAttempt !== undefined ? 'Attempt ' + entrance.jeeMainAttempt : '',
      entrance.jeeMainPercentile !== undefined ? 'Percentile ' + entrance.jeeMainPercentile : '',
      entrance.jeeMainScore !== undefined ? 'Score ' + entrance.jeeMainScore : '',
      entrance.jeeMainRank !== undefined ? 'AIR ' + entrance.jeeMainRank : '',
    ].filter(Boolean).join(', '));
  }
  if (examTypes.indexOf('JEE Advanced') !== -1) {
    details.push('JEE Advanced: ' + [
      entrance.jeeAdvancedYear !== undefined ? 'Year ' + entrance.jeeAdvancedYear : '',
      entrance.jeeAdvancedScore !== undefined ? 'Score ' + entrance.jeeAdvancedScore : '',
      entrance.jeeAdvancedRank !== undefined ? 'Rank ' + entrance.jeeAdvancedRank : '',
    ].filter(Boolean).join(', '));
  }
  if (examTypes.indexOf('BITSAT') !== -1) {
    details.push('BITSAT: ' + [
      entrance.bitsatYear !== undefined ? 'Year ' + entrance.bitsatYear : '',
      entrance.bitsatScore !== undefined ? 'Score ' + entrance.bitsatScore : '',
    ].filter(Boolean).join(', '));
  }
  if (examTypes.indexOf('Other') !== -1) {
    details.push((entrance.otherExamName || 'Other exam') + ': ' + [
      entrance.otherExamScore !== undefined ? 'Score ' + entrance.otherExamScore : '',
      entrance.otherExamRank !== undefined ? 'Rank ' + entrance.otherExamRank : '',
    ].filter(Boolean).join(', '));
  }
  return details.join(' | ') || 'Not provided';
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
  var subject = 'Application Received - TRUSTGRID.AI';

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
    'Thank you for applying for the <strong>' + escapeHtml_(CONFIG.POSITION) + '</strong> role in the TRUSTGRID.AI SDE/FDE Skill Acceleration Internship 2028.' +
    '</p>' +
    '<div style="background:#EFF6FF;border:1px solid #BFDBFE;border-radius:12px;padding:18px;margin-bottom:18px;">' +
    '<div style="font-size:12px;color:#475569;margin-bottom:4px;">Your Application ID:</div>' +
    '<div style="font-size:20px;font-weight:800;color:#2563EB;font-family:monospace;">' + info.applicationId + '</div>' +
    '<div style="font-size:12px;color:#059669;margin-top:6px;">Submitted on ' + formattedDate + '</div>' +
    '</div>' +
    '<p style="margin:0 0 20px;font-size:14px;color:#334155;">Please find your application acknowledgement and personalized accepted Undertaking Agreement PDF attached. The recruitment team will review your profile and contact you about the next assessment or interview steps.</p>' +
    buildSubmissionDetailsTable_(info.payload || {}, info.applicationId) +
    '<div style="margin-bottom:24px;">' +
    '<a href="' + info.downloadPdfUrl + '" style="display:inline-block;background:#2563EB;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:13px;padding:11px 18px;border-radius:10px;margin-right:10px;margin-bottom:8px;">Download Application PDF</a>' +
    '<a href="' + info.viewAppUrl + '" style="display:inline-block;background:#F1F5F9;color:#0F172A;border:1px solid #CBD5E1;text-decoration:none;font-weight:600;font-size:13px;padding:11px 18px;border-radius:10px;margin-bottom:8px;">View Submitted Application</a>' +
    '</div>' +
    '<p style="margin:0;font-size:13px;color:#475569;">Warm regards,<br/><strong>' + CONFIG.SENDER_NAME + '</strong></p>' +
    '</div>' +
    '<div style="padding:14px 28px;background:#F1F5F9;border-top:1px solid #E2E8F0;font-size:11px;color:#64748B;text-align:center;">' +
    'TRUSTGRID.AI • Automated Recruitment Confirmation' +
    '</div>' +
    '</div>' +
    '</div>';

  return sendEmailOrQueue_({
    to: info.to,
    subject: subject,
    htmlBody: htmlBody,
    name: CONFIG.SENDER_NAME,
    replyTo: CONFIG.REPLY_TO_EMAIL,
    attachments: [info.pdfBlob, info.undertakingPdfBlob].filter(function (blob) { return Boolean(blob); }),
    }, { applicationId: info.applicationId, category: 'candidate' });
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

  return sendEmailOrQueue_({
    to: info.to,
    subject: 'TRUSTGRID.AI - Undertaking & Consent Accepted',
    body: textBody,
    htmlBody: htmlBody,
    name: CONFIG.SENDER_NAME,
    replyTo: CONFIG.REPLY_TO_EMAIL,
    attachments: [info.undertakingPdfBlob],
  }, { applicationId: info.applicationId, category: 'undertaking' }, info.onSuccessProperty);
}

function sendAdminNotificationEmail_(
  applicationId,
  timestamp,
  payload,
  photoUrl,
  resumeDownloadUrl,
  pdfDownloadUrl,
  viewAppUrl,
  adminReviewUrl,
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
    '<a href="' + adminReviewUrl + '" style="display:inline-block;background:#0F172A;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:12px;padding:10px 16px;border-radius:8px;margin-right:8px;margin-bottom:8px;">Admin Review</a>' +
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

  return sendEmailOrQueue_({
    to: CONFIG.ADMIN_NOTIFICATION_EMAILS.join(','),
    subject: adminSubject,
    htmlBody: adminHtml,
    name: CONFIG.SENDER_NAME,
    replyTo: CONFIG.REPLY_TO_EMAIL,
    attachments: attachments,
  }, { applicationId: applicationId, category: 'recruiters' });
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

function getAdminJwtSecret_() {
  var properties = PropertiesService.getScriptProperties();
  var secret = String(properties.getProperty('JWT_SECRET') || '').trim();
  if (secret.length < 16) {
    secret = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
    properties.setProperty('JWT_SECRET', secret);
  }
  return secret;
}

function adminBase64UrlEncodeBytes_(bytes) {
  return Utilities.base64EncodeWebSafe(bytes).replace(/=+$/, '');
}

function adminBase64UrlEncodeText_(text) {
  return adminBase64UrlEncodeBytes_(Utilities.newBlob(text).getBytes());
}

function adminBytesToHex_(bytes) {
  return bytes.map(function (byte) {
    var value = byte < 0 ? byte + 256 : byte;
    return ('0' + value.toString(16)).slice(-2);
  }).join('');
}

function adminConstantTimeEquals_(left, right) {
  var leftText = String(left || '');
  var rightText = String(right || '');
  if (!leftText || leftText.length !== rightText.length) return false;
  var difference = 0;
  for (var index = 0; index < leftText.length; index++) {
    difference |= leftText.charCodeAt(index) ^ rightText.charCodeAt(index);
  }
  return difference === 0;
}

function createAdminJwtSession_(user) {
  var secret = getAdminJwtSecret_();
  var nowSeconds = Math.floor(Date.now() / 1000);
  var expiresSeconds = nowSeconds + 8 * 60 * 60;
  var sessionId = Utilities.getUuid();
  var header = adminBase64UrlEncodeText_(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  var payload = adminBase64UrlEncodeText_(JSON.stringify({
    sessionId: sessionId,
    userId: user.userId,
    fullName: user.fullName,
    email: user.email,
    phoneNumber: user.phoneNumber,
    applicationNumber: user.applicationNumber,
    role: user.role,
    iat: nowSeconds,
    exp: expiresSeconds,
  }));
  var signingInput = header + '.' + payload;
  var signature = Utilities.computeHmacSha256Signature(signingInput, secret);
  var csrfNonce = Utilities.getUuid().slice(0, 16);
  var csrfSignature = adminBytesToHex_(
    Utilities.computeHmacSha256Signature(sessionId + ':' + csrfNonce, secret)
  ).slice(0, 32);

  return {
    token: signingInput + '.' + adminBase64UrlEncodeBytes_(signature),
    csrfToken: csrfNonce + '.' + csrfSignature,
    expiresAt: new Date(expiresSeconds * 1000).toISOString(),
  };
}

function handleAdminLogin_(body) {
  ensureVideoPortalSheets_();
  var email = String(body.email || '').trim().toLowerCase();
  var password = String(body.password || '');
  if (!isValidPortalEmail_(email) || !password) {
    return jsonResponse({ ok: false, error: 'Valid admin email and password are required.' });
  }

  // 1. Check VideoUsers sheet for Reviewer / Super Admin accounts
  var userSheet = getVideoSpreadsheet_().getSheetByName(VIDEO_SHEETS.USERS);
  if (userSheet) {
    var rows = userSheet.getDataRange().getValues();
    for (var i = 1; i < rows.length; i++) {
      var role = String(rows[i][5] || '');
      if (
        String(rows[i][2] || '').trim().toLowerCase() === email &&
        (role === 'Reviewer' || role === 'Super Admin')
      ) {
        if (String(rows[i][8] || 'Active') !== 'Active') {
          recordVideoAuditLog_(
            email,
            role,
            body.ipAddress,
            'ADMIN_LOGIN',
            String(rows[i][0]),
            'BLOCKED',
            'Suspended admin login attempted.'
          );
          return jsonResponse({ ok: false, error: 'Administrator account is suspended.' });
        }
        var check = hashPasswordPortal_(password, String(rows[i][6] || ''));
        if (adminConstantTimeEquals_(check.hash, String(rows[i][7] || ''))) {
          var nowIso = new Date().toISOString();
          userSheet.getRange(i + 1, 11).setValue(nowIso);
          var sheetUser = rowToPortalUser_(rows[i]);
          sheetUser.lastLogin = nowIso;
          var sheetSession = createAdminJwtSession_(sheetUser);
          recordVideoAuditLog_(
            email,
            role,
            body.ipAddress,
            'ADMIN_LOGIN',
            sheetUser.userId,
            'SUCCESS',
            role + ' authenticated.'
          );
          return jsonResponse({
            ok: true,
            token: sheetSession.token,
            csrfToken: sheetSession.csrfToken,
            expiresAt: sheetSession.expiresAt,
            user: sheetUser,
          });
        }
      }
    }
  }

  // 2. Fallback to Script Properties (SUPER_ADMIN_EMAIL / SUPER_ADMIN_PASSWORD)
  var properties = PropertiesService.getScriptProperties();
  var configuredEmail = String(properties.getProperty('SUPER_ADMIN_EMAIL') || '').trim().toLowerCase();
  var configuredPassword = String(properties.getProperty('SUPER_ADMIN_PASSWORD') || '');
  if (
    !configuredEmail ||
    !configuredPassword ||
    !adminConstantTimeEquals_(email, configuredEmail) ||
    !adminConstantTimeEquals_(password, configuredPassword)
  ) {
    recordVideoAuditLog_(
      email,
      'Anonymous',
      body.ipAddress,
      'ADMIN_LOGIN',
      '',
      'FAILURE',
      'Invalid reviewer/admin credentials.'
    );
    return jsonResponse({ ok: false, error: 'Invalid Reviewer or Super Admin credentials.' });
  }

  var user = {
    userId: 'TG-SUPER-ADMIN-01',
    fullName: String(properties.getProperty('SUPER_ADMIN_NAME') || 'Super Administrator'),
    email: configuredEmail,
    phoneNumber: '',
    applicationNumber: 'ADMIN',
    role: 'Super Admin',
    status: 'Active',
    createdAt: new Date().toISOString(),
    lastLogin: new Date().toISOString(),
  };
  var session = createAdminJwtSession_(user);
  recordVideoAuditLog_(
    configuredEmail,
    'Super Admin',
    body.ipAddress,
    'ADMIN_LOGIN',
    user.userId,
    'SUCCESS',
    'Super Admin authenticated via Script Properties.'
  );
  return jsonResponse({
    ok: true,
    token: session.token,
    csrfToken: session.csrfToken,
    expiresAt: session.expiresAt,
    user: user,
  });
}


/* ============================================================================
 * TRUSTGRID.AI VIDEO RECORDING, SUBMISSION, REVIEW & CMS PLATFORM (DB = SHEETS)
 * ============================================================================
 * Required / Optional Script Properties (Project Settings -> Script Properties):
 *   JWT_SECRET              - Random 32+ char secret for HMAC-SHA256 tokens
 *   APPS_SCRIPT_BRIDGE_KEY  - Shared secret matching Vercel APPS_SCRIPT_BRIDGE_KEY
 *   SUPER_ADMIN_EMAIL       - Bootstrap Super Admin email address
 *   SUPER_ADMIN_PASSWORD    - Bootstrap Super Admin password
 *   CMS_BASE_URL            - https://cms.govenics.com
 *   CMS_USERNAME            - WordPress REST / Media API username
 *   CMS_APP_PASSWORD        - WordPress Application Password (optional if CMS_PASSWORD set)
 *   CMS_PASSWORD            - WordPress login password (Cookie + X-WP-Nonce auth)
 *   CMS_API_TOKEN           - Optional Bearer token instead of Basic/Cookie auth
 *   CMS_CPT_SLUG            - Optional Custom Post Type slug (e.g. posts)
 *   CMS_CUSTOM_UPLOAD_URL   - Optional Custom Plugin Upload endpoint
 *   CMS_WEBHOOK_URL         - Optional webhook URL for CMS events
 *   CMS_WEBHOOK_SECRET      - Optional HMAC secret for webhook payloads
 *   APP_BASE_URL            - Deployed frontend URL (e.g. https://your-app.vercel.app)
 *   REPORT_RECIPIENT_EMAILS - Comma-separated Reviewer / Super Admin emails
 * ========================================================================== */

var VIDEO_SHEETS = {
  USERS: 'VideoUsers',
  SUBMISSIONS: 'VideoSubmissions',
  NOTIFICATIONS: 'VideoNotifications',
  DAILY_REPORTS: 'VideoDailyReports',
  AUDIT_LOGS: 'VideoAuditLogs',
  VIDEO_FOLDER_NAME: 'TRUSTGRID_AI_2028_Video_Submissions',
  REPORTS_FOLDER_NAME: 'TRUSTGRID_AI_2028_Daily_Reports',
};

var VIDEO_PORTAL_ACTIONS = {
  studentRegister: true,
  studentLogin: true,
  studentProfileUpdate: true,
  studentSubmissions: true,
  submitVideo: true,
  updateCmsSyncResult: true,
  retryCmsSync: true,
  studentNotifications: true,
  adminNotifications: true,
  markNotificationRead: true,
  adminDashboardStats: true,
  listAllSubmissions: true,
  reviewSubmission: true,
  listDailyReports: true,
  generateDailyReport: true,
  sendDailyReportNow: true,
  listUsers: true,
  manageUsers: true,
  listAuditLogs: true,
  recordAuditLog: true,
};

function isVideoPortalAction_(action) {
  return Boolean(action && VIDEO_PORTAL_ACTIONS[action]);
}

function getVideoSpreadsheet_() {
  return SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
}

function ensureSheetHeaders_(ss, sheetName, headers) {
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  }
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function ensureVideoPortalSheets_() {
  var ss = getVideoSpreadsheet_();
  ensureSheetHeaders_(ss, VIDEO_SHEETS.USERS, [
    'User ID',
    'Full Name',
    'Email',
    'Phone Number',
    'Application Number',
    'Role',
    'Password Salt',
    'Password Hash',
    'Status',
    'Created At',
    'Last Login',
  ]);
  ensureSheetHeaders_(ss, VIDEO_SHEETS.SUBMISSIONS, [
    'Submission ID',
    'Student ID',
    'Full Name',
    'Email',
    'Phone Number',
    'Application Number',
    'Video File Name',
    'Upload Timestamp',
    'Duration Seconds',
    'File Size Bytes',
    'Mime Type',
    'Source Type',
    'Storage Path',
    'Drive File ID',
    'Drive View URL',
    'Playback URL',
    'CMS URL',
    'CMS Entry ID',
    'CMS Sync Status',
    'CMS Sync Error',
    'Status',
    'Reviewer',
    'Reviewer Email',
    'Review Date',
    'Comments',
    'Rejection Reason',
    'Internal Notes',
    'Resubmission Count',
    'Escalated',
    'Created At',
    'Updated At',
  ]);
  ensureSheetHeaders_(ss, VIDEO_SHEETS.NOTIFICATIONS, [
    'Notification ID',
    'Recipient Role',
    'Recipient Email',
    'Type',
    'Title',
    'Message',
    'Submission ID',
    'CMS URL',
    'Dashboard Link',
    'Is Read',
    'Created At',
  ]);
  ensureSheetHeaders_(ss, VIDEO_SHEETS.DAILY_REPORTS, [
    'Report ID',
    'Report Date',
    'Total Submitted',
    'Submitted Today',
    'Approved',
    'Rejected',
    'Pending',
    'In Progress',
    'Resubmission Requests',
    'On Hold',
    'Escalated',
    'Completed Reviews',
    'Average Review Time Mins',
    'Reviewer Performance JSON',
    'CMS Upload Success',
    'CMS Upload Failure',
    'CMS Links Generated',
    'Failed Synchronization',
    'PDF URL',
    'Sent To',
    'Generated At',
  ]);
  ensureSheetHeaders_(ss, VIDEO_SHEETS.AUDIT_LOGS, [
    'Log ID',
    'Timestamp',
    'User Email',
    'User Role',
    'IP Address',
    'Action',
    'Resource ID',
    'Result',
    'Details',
  ]);
}

function hashPasswordPortal_(password, salt) {
  var usedSalt = salt || Utilities.getUuid().replace(/-/g, '');
  var digest = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    usedSalt + ':' + String(password || '')
  );
  return {
    salt: usedSalt,
    hash: adminBytesToHex_(digest),
  };
}

function verifyPortalJwt_(token) {
  if (!token || typeof token !== 'string') return null;
  var parts = token.split('.');
  if (parts.length !== 3) return null;
  var secret = getAdminJwtSecret_();
  var signingInput = parts[0] + '.' + parts[1];
  var expectedSig = adminBase64UrlEncodeBytes_(
    Utilities.computeHmacSha256Signature(signingInput, secret)
  );
  if (!adminConstantTimeEquals_(expectedSig, parts[2])) return null;
  try {
    var normalized = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    while (normalized.length % 4 !== 0) normalized += '=';
    var payloadStr = Utilities.newBlob(Utilities.base64Decode(normalized)).getDataAsString();
    var claims = JSON.parse(payloadStr);
    if (!claims || !claims.exp || claims.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return claims;
  } catch (e) {
    return null;
  }
}

function authenticatePortalActor_(body, allowedRoles) {
  var props = PropertiesService.getScriptProperties();
  var bridgeKey = String(props.getProperty('APPS_SCRIPT_BRIDGE_KEY') || '').trim();
  var actor = null;

  if (
    bridgeKey &&
    body.serverBridgeKey &&
    adminConstantTimeEquals_(String(body.serverBridgeKey), bridgeKey) &&
    body.actorEmail &&
    body.actorRole
  ) {
    actor = {
      userId: String(body.actorUserId || ''),
      fullName: String(body.actorName || ''),
      email: String(body.actorEmail || '').toLowerCase(),
      role: String(body.actorRole || ''),
    };
  } else if (body.token) {
    var claims = verifyPortalJwt_(String(body.token));
    if (claims) {
      actor = {
        userId: String(claims.userId || ''),
        fullName: String(claims.fullName || ''),
        email: String(claims.email || '').toLowerCase(),
        role: String(claims.role || ''),
        phoneNumber: String(claims.phoneNumber || ''),
        applicationNumber: String(claims.applicationNumber || ''),
      };
    }
  }

  if (!actor) {
    return { ok: false, error: 'Authentication required. Sign in to continue.' };
  }
  if (allowedRoles && allowedRoles.indexOf(actor.role) === -1) {
    recordVideoAuditLog_(
      actor.email,
      actor.role,
      body.ipAddress || '',
      'RBAC_DENIED',
      String(body.action || ''),
      'BLOCKED',
      'Role ' + actor.role + ' is not permitted to perform ' + String(body.action || '')
    );
    return { ok: false, error: 'Access denied for your role.' };
  }
  return { ok: true, actor: actor };
}

function isValidPortalEmail_(email) {
  var str = String(email || '').trim().toLowerCase();
  if (!str || str.length > 254 || str.indexOf('..') !== -1) return false;
  return /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/.test(
    str
  );
}

function recordVideoAuditLog_(userEmail, userRole, ipAddress, action, resourceId, result, details) {
  try {
    var ss = getVideoSpreadsheet_();
    var sheet = ss.getSheetByName(VIDEO_SHEETS.AUDIT_LOGS);
    if (!sheet) return;
    sheet.appendRow([
      'LOG-' + Utilities.getUuid().slice(0, 8).toUpperCase(),
      new Date().toISOString(),
      safeCell_(String(userEmail || 'anonymous')),
      safeCell_(String(userRole || 'Anonymous')),
      safeCell_(String(ipAddress || '0.0.0.0')),
      safeCell_(String(action || '')),
      safeCell_(String(resourceId || '')),
      safeCell_(String(result || 'SUCCESS')),
      safeCell_(String(details || '')),
    ]);
  } catch (err) {
    Logger.log('Audit log write failed: ' + err);
  }
}

function rowToPortalUser_(row) {
  return {
    userId: String(row[0] || ''),
    fullName: String(row[1] || ''),
    email: String(row[2] || '').toLowerCase(),
    phoneNumber: String(row[3] || ''),
    applicationNumber: String(row[4] || ''),
    role: String(row[5] || 'Student'),
    status: String(row[8] || 'Active'),
    createdAt: String(row[9] || ''),
    lastLogin: String(row[10] || ''),
  };
}

function rowToVideoSubmission_(row) {
  return {
    submissionId: String(row[0] || ''),
    studentId: String(row[1] || ''),
    fullName: String(row[2] || ''),
    email: String(row[3] || ''),
    phoneNumber: String(row[4] || ''),
    applicationNumber: String(row[5] || ''),
    videoFileName: String(row[6] || ''),
    uploadTimestamp: String(row[7] || ''),
    durationSeconds: Number(row[8] || 0),
    fileSizeBytes: Number(row[9] || 0),
    mimeType: String(row[10] || ''),
    sourceType: String(row[11] || 'Recorded'),
    storagePath: String(row[12] || ''),
    driveFileId: String(row[13] || ''),
    driveViewUrl: String(row[14] || ''),
    playbackUrl: String(row[15] || ''),
    cmsUrl: String(row[16] || ''),
    cmsEntryId: String(row[17] || ''),
    cmsSyncStatus: String(row[18] || 'Pending'),
    cmsSyncError: String(row[19] || ''),
    status: String(row[20] || 'Pending Review'),
    reviewer: String(row[21] || ''),
    reviewerEmail: String(row[22] || ''),
    reviewDate: String(row[23] || ''),
    comments: String(row[24] || ''),
    rejectionReason: String(row[25] || ''),
    internalNotes: String(row[26] || ''),
    resubmissionCount: Number(row[27] || 0),
    escalated: row[28] === true || String(row[28]).toUpperCase() === 'TRUE',
    createdAt: String(row[29] || ''),
    updatedAt: String(row[30] || ''),
  };
}

function rowToVideoNotification_(row) {
  return {
    notificationId: String(row[0] || ''),
    recipientRole: String(row[1] || ''),
    recipientEmail: String(row[2] || ''),
    type: String(row[3] || ''),
    title: String(row[4] || ''),
    message: String(row[5] || ''),
    submissionId: String(row[6] || ''),
    cmsUrl: String(row[7] || ''),
    dashboardLink: String(row[8] || ''),
    isRead: row[9] === true || String(row[9]).toUpperCase() === 'TRUE',
    createdAt: String(row[10] || ''),
  };
}

function handleVideoPortalPost_(action, body, lock) {
  ensureVideoPortalSheets_();

  if (action === 'recordAuditLog') {
    recordVideoAuditLog_(
      body.userEmail,
      body.userRole,
      body.ipAddress,
      body.auditAction,
      body.resourceId,
      body.result,
      body.details
    );
    return jsonResponse({ ok: true });
  }

  if (action === 'studentRegister') {
    return handleStudentRegister_(body, lock);
  }

  if (action === 'studentLogin') {
    return handleStudentLogin_(body);
  }

  if (action === 'studentProfileUpdate') {
    var authUpdate = authenticatePortalActor_(body, ['Student']);
    if (!authUpdate.ok) return jsonResponse(authUpdate);
    return handleStudentProfileUpdate_(authUpdate.actor, body, lock);
  }

  if (action === 'studentSubmissions') {
    var authSubList = authenticatePortalActor_(body, ['Student']);
    if (!authSubList.ok) return jsonResponse(authSubList);
    return jsonResponse({
      ok: true,
      submissions: listSubmissionsByEmail_(authSubList.actor.email),
    });
  }

  if (action === 'submitVideo') {
    var authSubmit = authenticatePortalActor_(body, ['Student']);
    if (!authSubmit.ok) return jsonResponse(authSubmit);
    return handleSubmitVideo_(authSubmit.actor, body, lock);
  }

  if (action === 'updateCmsSyncResult') {
    var authCmsUpdate = authenticatePortalActor_(body, ['Student', 'Reviewer', 'Super Admin']);
    if (!authCmsUpdate.ok) return jsonResponse(authCmsUpdate);
    return handleUpdateCmsSyncResult_(authCmsUpdate.actor, body, lock);
  }

  if (action === 'retryCmsSync') {
    var authCmsRetry = authenticatePortalActor_(body, ['Reviewer', 'Super Admin']);
    if (!authCmsRetry.ok) return jsonResponse(authCmsRetry);
    return handleRetryCmsSync_(authCmsRetry.actor, body, lock);
  }

  if (action === 'studentNotifications') {
    var authStuNotif = authenticatePortalActor_(body, ['Student']);
    if (!authStuNotif.ok) return jsonResponse(authStuNotif);
    return jsonResponse({
      ok: true,
      notifications: listNotificationsForActor_(authStuNotif.actor),
    });
  }

  if (action === 'adminNotifications') {
    var authAdmNotif = authenticatePortalActor_(body, ['Reviewer', 'Super Admin']);
    if (!authAdmNotif.ok) return jsonResponse(authAdmNotif);
    return jsonResponse({
      ok: true,
      notifications: listNotificationsForActor_(authAdmNotif.actor),
    });
  }

  if (action === 'markNotificationRead') {
    var authNotifRead = authenticatePortalActor_(body, ['Student', 'Reviewer', 'Super Admin']);
    if (!authNotifRead.ok) return jsonResponse(authNotifRead);
    markNotificationRead_(body.notificationId, authNotifRead.actor);
    return jsonResponse({ ok: true });
  }

  if (action === 'adminDashboardStats' || action === 'listAllSubmissions') {
    var authAdminList = authenticatePortalActor_(body, ['Reviewer', 'Super Admin']);
    if (!authAdminList.ok) return jsonResponse(authAdminList);
    var allSubs = listAllVideoSubmissions_();
    var metrics = computeVideoDashboardMetrics_(allSubs);
    return jsonResponse({
      ok: true,
      submissions: allSubs,
      metrics: metrics,
      notifications: listNotificationsForActor_(authAdminList.actor),
    });
  }

  if (action === 'reviewSubmission') {
    var authReview = authenticatePortalActor_(body, ['Reviewer', 'Super Admin']);
    if (!authReview.ok) return jsonResponse(authReview);
    return handleReviewSubmission_(authReview.actor, body, lock);
  }

  if (action === 'listDailyReports') {
    var authRepList = authenticatePortalActor_(body, ['Reviewer', 'Super Admin']);
    if (!authRepList.ok) return jsonResponse(authRepList);
    return jsonResponse({ ok: true, reports: listVideoDailyReports_() });
  }

  if (action === 'generateDailyReport' || action === 'sendDailyReportNow') {
    var allowedRepRoles =
      action === 'sendDailyReportNow' ? ['Super Admin'] : ['Reviewer', 'Super Admin'];
    var authRepGen = authenticatePortalActor_(body, allowedRepRoles);
    if (!authRepGen.ok) return jsonResponse(authRepGen);
    var report = generateAndDeliverDailyVideoReport_(
      action === 'sendDailyReportNow' || body.sendEmail === true,
      authRepGen.actor.email
    );
    return jsonResponse({ ok: true, report: report });
  }

  if (action === 'listUsers') {
    var authUsers = authenticatePortalActor_(body, ['Super Admin']);
    if (!authUsers.ok) return jsonResponse(authUsers);
    return jsonResponse({ ok: true, users: listAllPortalUsersSanitized_() });
  }

  if (action === 'manageUsers') {
    var authManage = authenticatePortalActor_(body, ['Super Admin']);
    if (!authManage.ok) return jsonResponse(authManage);
    return handleManagePortalUsers_(authManage.actor, body, lock);
  }

  if (action === 'listAuditLogs') {
    var authLogs = authenticatePortalActor_(body, ['Super Admin']);
    if (!authLogs.ok) return jsonResponse(authLogs);
    return jsonResponse({ ok: true, logs: listVideoAuditLogs_() });
  }

  return jsonResponse({ ok: false, error: 'Unsupported video portal action.' });
}

function handleStudentRegister_(body, lock) {
  var fullName = escapeHtml_(String(body.fullName || '').trim());
  var email = String(body.email || '').trim().toLowerCase();
  var phone = normalizePhone_(body.phoneNumber || '');
  var applicationNumber = escapeHtml_(String(body.applicationNumber || '').trim().toUpperCase());
  var password = String(body.password || '');

  if (fullName.length < 3 || fullName.length > 80) {
    return jsonResponse({ ok: false, error: 'Full Name must be between 3 and 80 characters.' });
  }
  if (!isValidPortalEmail_(email)) {
    return jsonResponse({ ok: false, error: 'Please provide a valid email address.' });
  }
  if (phone.length < 10 || phone.length > 15) {
    return jsonResponse({ ok: false, error: 'Phone number must be 10 to 15 digits.' });
  }
  if (applicationNumber.length < 5) {
    return jsonResponse({ ok: false, error: 'Valid Application Number is required.' });
  }
  if (password.length < 8) {
    return jsonResponse({ ok: false, error: 'Password must be at least 8 characters long.' });
  }

  lock.waitLock(20000);
  var sheet = getVideoSpreadsheet_().getSheetByName(VIDEO_SHEETS.USERS);
  var rows = sheet.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    var existingEmail = String(rows[i][2] || '').trim().toLowerCase();
    var existingApp = String(rows[i][4] || '').trim().toUpperCase();
    if (existingEmail === email) {
      return jsonResponse({ ok: false, error: 'An account with this email already exists.' });
    }
    if (existingApp && existingApp === applicationNumber && String(rows[i][5]) === 'Student') {
      return jsonResponse({
        ok: false,
        error: 'An account with this Application Number already exists.',
      });
    }
  }

  var creds = hashPasswordPortal_(password);
  var nowIso = new Date().toISOString();
  var userId = 'TGSTU-' + Utilities.getUuid().slice(0, 8).toUpperCase();
  sheet.appendRow([
    userId,
    safeCell_(fullName),
    safeCell_(email),
    safeCell_(phone),
    safeCell_(applicationNumber),
    'Student',
    creds.salt,
    creds.hash,
    'Active',
    nowIso,
    nowIso,
  ]);

  var user = {
    userId: userId,
    fullName: fullName,
    email: email,
    phoneNumber: phone,
    applicationNumber: applicationNumber,
    role: 'Student',
    status: 'Active',
    createdAt: nowIso,
    lastLogin: nowIso,
  };
  var session = createAdminJwtSession_(user);
  recordVideoAuditLog_(
    email,
    'Student',
    body.ipAddress,
    'STUDENT_REGISTER',
    userId,
    'SUCCESS',
    'Registered student video portal account.'
  );
  return jsonResponse({
    ok: true,
    token: session.token,
    csrfToken: session.csrfToken,
    expiresAt: session.expiresAt,
    user: user,
  });
}

function handleStudentLogin_(body) {
  var email = String(body.email || '').trim().toLowerCase();
  var password = String(body.password || '');
  if (!isValidPortalEmail_(email) || !password) {
    return jsonResponse({ ok: false, error: 'Email and password are required.' });
  }

  var sheet = getVideoSpreadsheet_().getSheetByName(VIDEO_SHEETS.USERS);
  var rows = sheet.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    if (
      String(rows[i][2] || '').trim().toLowerCase() === email &&
      String(rows[i][5] || '') === 'Student'
    ) {
      if (String(rows[i][8] || 'Active') !== 'Active') {
        recordVideoAuditLog_(
          email,
          'Student',
          body.ipAddress,
          'STUDENT_LOGIN',
          String(rows[i][0]),
          'BLOCKED',
          'Suspended student login attempted.'
        );
        return jsonResponse({ ok: false, error: 'Account is suspended. Contact recruitment support.' });
      }
      var verified = hashPasswordPortal_(password, String(rows[i][6] || ''));
      if (!adminConstantTimeEquals_(verified.hash, String(rows[i][7] || ''))) {
        recordVideoAuditLog_(
          email,
          'Student',
          body.ipAddress,
          'STUDENT_LOGIN',
          String(rows[i][0]),
          'FAILURE',
          'Invalid password.'
        );
        return jsonResponse({ ok: false, error: 'Invalid email or password.' });
      }
      var nowIso = new Date().toISOString();
      sheet.getRange(i + 1, 11).setValue(nowIso);
      var user = rowToPortalUser_(rows[i]);
      user.lastLogin = nowIso;
      var session = createAdminJwtSession_(user);
      recordVideoAuditLog_(
        email,
        'Student',
        body.ipAddress,
        'STUDENT_LOGIN',
        user.userId,
        'SUCCESS',
        'Student logged in.'
      );
      return jsonResponse({
        ok: true,
        token: session.token,
        csrfToken: session.csrfToken,
        expiresAt: session.expiresAt,
        user: user,
      });
    }
  }

  recordVideoAuditLog_(
    email,
    'Anonymous',
    body.ipAddress,
    'STUDENT_LOGIN',
    '',
    'FAILURE',
    'Student account not found.'
  );
  return jsonResponse({ ok: false, error: 'Invalid email or password.' });
}

function handleStudentProfileUpdate_(actor, body, lock) {
  var fullName = escapeHtml_(String(body.fullName || '').trim());
  var phone = normalizePhone_(body.phoneNumber || '');
  if (fullName.length < 3 || phone.length < 10 || phone.length > 15) {
    return jsonResponse({ ok: false, error: 'Valid full name and 10–15 digit phone are required.' });
  }
  lock.waitLock(15000);
  var sheet = getVideoSpreadsheet_().getSheetByName(VIDEO_SHEETS.USERS);
  var rows = sheet.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    if (
      String(rows[i][2] || '').trim().toLowerCase() === actor.email &&
      String(rows[i][5] || '') === 'Student'
    ) {
      sheet.getRange(i + 1, 2).setValue(safeCell_(fullName));
      sheet.getRange(i + 1, 4).setValue(safeCell_(phone));
      var updated = rowToPortalUser_(sheet.getRange(i + 1, 1, 1, 11).getValues()[0]);
      recordVideoAuditLog_(
        actor.email,
        'Student',
        body.ipAddress,
        'PROFILE_UPDATE',
        updated.userId,
        'SUCCESS',
        'Student profile details updated.'
      );
      return jsonResponse({ ok: true, user: updated });
    }
  }
  return jsonResponse({ ok: false, error: 'Student account not found.' });
}

function getOrInitVideoFolder_(folderName) {
  var folders = DriveApp.getFoldersByName(folderName);
  if (folders.hasNext()) return folders.next();
  return DriveApp.createFolder(folderName);
}

function collectAppsScriptCookies_(allHeaders, jar) {
  var rawSetCookie = allHeaders['Set-Cookie'] || allHeaders['set-cookie'];
  var list = Array.isArray(rawSetCookie) ? rawSetCookie : rawSetCookie ? [rawSetCookie] : [];
  for (var i = 0; i < list.length; i++) {
    var nv = String(list[i]).split(';')[0];
    var eq = nv.indexOf('=');
    if (eq > 0) {
      jar[nv.slice(0, eq).trim()] = nv.slice(eq + 1).trim();
    }
  }
}

function serializeCookieJar_(jar) {
  return Object.keys(jar)
    .map(function (k) {
      return k + '=' + jar[k];
    })
    .join('; ');
}

function resolveAppsScriptCmsHeaders_(baseUrl, props) {
  var apiToken = String(props.getProperty('CMS_API_TOKEN') || '').trim();
  var cmsUser = String(props.getProperty('CMS_USERNAME') || '').trim();
  var cmsAppPass = String(props.getProperty('CMS_APP_PASSWORD') || '').trim();
  var cmsPass = String(props.getProperty('CMS_PASSWORD') || '').trim();

  if (apiToken) {
    return { ok: true, headers: { Authorization: 'Bearer ' + apiToken } };
  }
  if (cmsUser && cmsAppPass) {
    return {
      ok: true,
      headers: { Authorization: 'Basic ' + Utilities.base64Encode(cmsUser + ':' + cmsAppPass) },
    };
  }
  if (cmsUser && cmsPass) {
    try {
      var jar = { wordpress_test_cookie: 'WP%20Cookie%20check' };
      var getLogin = UrlFetchApp.fetch(baseUrl + '/wp-login.php', {
        followRedirects: false,
        muteHttpExceptions: true,
      });
      collectAppsScriptCookies_(getLogin.getAllHeaders(), jar);

      var payload =
        'log=' +
        encodeURIComponent(cmsUser) +
        '&pwd=' +
        encodeURIComponent(cmsPass) +
        '&wp-submit=Log+In&redirect_to=' +
        encodeURIComponent(baseUrl + '/wp-admin/') +
        '&testcookie=1';

      var postLogin = UrlFetchApp.fetch(baseUrl + '/wp-login.php', {
        method: 'post',
        contentType: 'application/x-www-form-urlencoded',
        headers: {
          Cookie: serializeCookieJar_(jar),
          Origin: baseUrl,
          Referer: baseUrl + '/wp-login.php',
        },
        payload: payload,
        followRedirects: false,
        muteHttpExceptions: true,
      });
      collectAppsScriptCookies_(postLogin.getAllHeaders(), jar);

      var hasLoggedInCookie = Object.keys(jar).some(function (k) {
        return k.indexOf('wordpress_logged_in_') === 0;
      });
      if (!hasLoggedInCookie) {
        return {
          ok: false,
          error:
            'WordPress CMS login failed for CMS_USERNAME/CMS_PASSWORD. Verify credentials or configure CMS_APP_PASSWORD.',
        };
      }

      var nonceRes = UrlFetchApp.fetch(baseUrl + '/wp-admin/admin-ajax.php?action=rest-nonce', {
        headers: { Cookie: serializeCookieJar_(jar) },
        followRedirects: false,
        muteHttpExceptions: true,
      });
      var nonce = String(nonceRes.getContentText() || '').trim();
      if (nonceRes.getResponseCode() !== 200 || !nonce || nonce === '0' || nonce === '-1') {
        return {
          ok: false,
          error: 'Authenticated to WordPress CMS but failed to retrieve REST API nonce.',
        };
      }

      return {
        ok: true,
        headers: {
          Cookie: serializeCookieJar_(jar),
          'X-WP-Nonce': nonce,
        },
      };
    } catch (loginErr) {
      return {
        ok: false,
        error:
          'WordPress CMS login error: ' +
          (loginErr && loginErr.message ? loginErr.message : loginErr),
      };
    }
  }

  return {
    ok: false,
    error:
      'CMS credentials missing in Apps Script Script Properties (CMS_API_TOKEN, CMS_USERNAME/CMS_APP_PASSWORD, or CMS_USERNAME/CMS_PASSWORD).',
  };
}

function pushVideoBlobToCms_(blob, metadata) {
  var props = PropertiesService.getScriptProperties();
  var baseUrl = String(props.getProperty('CMS_BASE_URL') || 'https://cms.govenics.com').replace(
    /\/+$/,
    ''
  );
  var customUploadUrl = String(props.getProperty('CMS_CUSTOM_UPLOAD_URL') || '').trim();
  var cptSlug = String(props.getProperty('CMS_CPT_SLUG') || '').trim();
  var webhookUrl = String(props.getProperty('CMS_WEBHOOK_URL') || '').trim();
  var webhookSecret = String(props.getProperty('CMS_WEBHOOK_SECRET') || '').trim();

  var authResolution = resolveAppsScriptCmsHeaders_(baseUrl, props);
  if (!authResolution.ok) {
    return {
      ok: false,
      cmsSyncStatus: 'Failed',
      cmsUrl: '',
      cmsEntryId: '',
      error: authResolution.error,
    };
  }

  try {
    var uploadUrl = customUploadUrl || baseUrl + '/wp-json/wp/v2/media';
    var safeFileName = String(metadata.fileName || metadata.submissionId + '.webm').replace(
      /[^a-zA-Z0-9._-]/g,
      '_'
    );
    var uploadHeaders = Object.assign({}, authResolution.headers, {
      'Content-Disposition': 'attachment; filename="' + safeFileName + '"',
      'X-Submission-Id': metadata.submissionId,
      'X-Application-Number': metadata.applicationNumber || '',
    });
    var response = UrlFetchApp.fetch(uploadUrl, {
      method: 'post',
      contentType: metadata.mimeType || 'video/webm',
      headers: uploadHeaders,
      payload: blob.getBytes(),
      muteHttpExceptions: true,
    });

    var code = response.getResponseCode();
    var text = response.getContentText();
    var mediaJson = null;
    try {
      mediaJson = JSON.parse(text);
    } catch (parseErr) {
      mediaJson = null;
    }

    if (code < 200 || code >= 300 || !mediaJson) {
      return {
        ok: false,
        cmsSyncStatus: 'Failed',
        cmsUrl: '',
        cmsEntryId: '',
        error:
          (mediaJson && mediaJson.message) ||
          'CMS responded with HTTP ' + code + ' during media upload.',
      };
    }

    var cmsEntryId = String(mediaJson.id || mediaJson.entryId || '');
    var cmsUrl = String(
      mediaJson.source_url ||
        mediaJson.url ||
        (mediaJson.guid && mediaJson.guid.rendered) ||
        ''
    );

    if (cptSlug && cmsEntryId) {
      try {
        var cptRes = UrlFetchApp.fetch(baseUrl + '/wp-json/wp/v2/' + cptSlug, {
          method: 'post',
          contentType: 'application/json',
          headers: Object.assign({}, authResolution.headers),
          payload: JSON.stringify({
            title: metadata.submissionId + ' — ' + metadata.fullName,
            status: 'publish',
            content: 'Video submission ' + metadata.submissionId + ' (' + cmsUrl + ')',
            meta: {
              submission_id: metadata.submissionId,
              student_name: metadata.fullName,
              application_number: metadata.applicationNumber,
              media_id: cmsEntryId,
              video_url: cmsUrl,
            },
          }),
          muteHttpExceptions: true,
        });
        if (cptRes.getResponseCode() >= 200 && cptRes.getResponseCode() < 300) {
          var cptJson = JSON.parse(cptRes.getContentText());
          if (cptJson && cptJson.id) {
            cmsEntryId = cmsEntryId + '/CPT-' + cptJson.id;
          }
        }
      } catch (cptErr) {
        Logger.log('Optional CPT creation warning: ' + cptErr);
      }
    }

    if (webhookUrl && cmsUrl) {
      try {
        var hookBody = JSON.stringify({
          event: 'cms.video.synced',
          submissionId: metadata.submissionId,
          cmsUrl: cmsUrl,
          cmsEntryId: cmsEntryId,
          studentName: metadata.fullName,
          timestamp: new Date().toISOString(),
        });
        var hookHeaders = {};
        if (webhookSecret) {
          hookHeaders['X-TrustGrid-Signature'] =
            'sha256=' + adminBytesToHex_(Utilities.computeHmacSha256Signature(hookBody, webhookSecret));
        }
        UrlFetchApp.fetch(webhookUrl, {
          method: 'post',
          contentType: 'application/json',
          headers: hookHeaders,
          payload: hookBody,
          muteHttpExceptions: true,
        });
      } catch (hookErr) {
        Logger.log('Optional CMS webhook warning: ' + hookErr);
      }
    }

    return {
      ok: Boolean(cmsUrl),
      cmsSyncStatus: cmsUrl ? 'Synced' : 'Failed',
      cmsUrl: cmsUrl,
      cmsEntryId: cmsEntryId,
      error: cmsUrl ? '' : 'CMS upload did not return a public media URL.',
    };
  } catch (err) {
    return {
      ok: false,
      cmsSyncStatus: 'Failed',
      cmsUrl: '',
      cmsEntryId: '',
      error: err && err.message ? err.message : 'CMS network request failed.',
    };
  }
}

function getAdminAndReviewerEmails_() {
  var props = PropertiesService.getScriptProperties();
  var extra = String(props.getProperty('REPORT_RECIPIENT_EMAILS') || '')
    .split(',')
    .map(function (s) {
      return s.trim().toLowerCase();
    })
    .filter(Boolean);
  var combined = {};
  (CONFIG.ADMIN_NOTIFICATION_EMAILS || []).forEach(function (e) {
    if (e) combined[e.toLowerCase()] = true;
  });
  extra.forEach(function (e) {
    combined[e] = true;
  });
  var superEmail = String(props.getProperty('SUPER_ADMIN_EMAIL') || '').trim().toLowerCase();
  if (superEmail) combined[superEmail] = true;

  var sheet = getVideoSpreadsheet_().getSheetByName(VIDEO_SHEETS.USERS);
  if (sheet) {
    var rows = sheet.getDataRange().getValues();
    for (var i = 1; i < rows.length; i++) {
      var role = String(rows[i][5] || '');
      var status = String(rows[i][8] || 'Active');
      var email = String(rows[i][2] || '').trim().toLowerCase();
      if ((role === 'Reviewer' || role === 'Super Admin') && status === 'Active' && email) {
        combined[email] = true;
      }
    }
  }
  return Object.keys(combined);
}

function createPortalNotification_(notif) {
  var sheet = getVideoSpreadsheet_().getSheetByName(VIDEO_SHEETS.NOTIFICATIONS);
  if (!sheet) return;
  sheet.appendRow([
    'NTF-' + Utilities.getUuid().slice(0, 8).toUpperCase(),
    safeCell_(notif.recipientRole || 'AllAdmins'),
    safeCell_(notif.recipientEmail || ''),
    safeCell_(notif.type || ''),
    safeCell_(notif.title || ''),
    safeCell_(notif.message || ''),
    safeCell_(notif.submissionId || ''),
    safeCell_(notif.cmsUrl || ''),
    safeCell_(notif.dashboardLink || '/admin'),
    false,
    new Date().toISOString(),
  ]);
}

function getPortalAppBaseUrl_() {
  return String(
    PropertiesService.getScriptProperties().getProperty('APP_BASE_URL') ||
      'https://trustgrid.ai'
  ).replace(/\/+$/, '');
}

function dispatchNewVideoAlerts_(sub) {
  var recipients = getAdminAndReviewerEmails_();
  var dashboardUrl = getPortalAppBaseUrl_() + '/admin';
  createPortalNotification_({
    recipientRole: 'AllAdmins',
    recipientEmail: '',
    type: 'NEW_VIDEO_SUBMITTED',
    title: 'New Video Submitted: ' + sub.fullName,
    message:
      sub.fullName +
      ' (' +
      sub.applicationNumber +
      ') submitted ' +
      sub.submissionId +
      (sub.resubmissionCount > 0 ? ' [Resubmission #' + sub.resubmissionCount + ']' : '') +
      '.',
    submissionId: sub.submissionId,
    cmsUrl: sub.cmsUrl || '',
    dashboardLink: dashboardUrl,
  });

  if (sub.cmsUrl) {
    createPortalNotification_({
      recipientRole: 'AllAdmins',
      recipientEmail: '',
      type: 'CMS_LINK_GENERATED',
      title: 'CMS Link Ready: ' + sub.submissionId,
      message: 'CMS URL generated for ' + sub.fullName + ': ' + sub.cmsUrl,
      submissionId: sub.submissionId,
      cmsUrl: sub.cmsUrl,
      dashboardLink: dashboardUrl,
    });
  } else if (sub.cmsSyncStatus === 'Failed') {
    createPortalNotification_({
      recipientRole: 'Super Admin',
      recipientEmail: '',
      type: 'CMS_SYNC_FAILED',
      title: 'CMS Sync Failed: ' + sub.submissionId,
      message: sub.cmsSyncError || 'Failed to upload video to CMS.',
      submissionId: sub.submissionId,
      cmsUrl: '',
      dashboardLink: dashboardUrl,
    });
  }

  if (recipients.length > 0) {
    try {
      var html =
        '<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">' +
        '<div style="background:#0f172a;color:#fff;padding:18px 24px;">' +
        '<h2 style="margin:0;font-size:18px;">TRUSTGRID.AI — New Student Video Submission</h2>' +
        '</div>' +
        '<div style="padding:20px 24px;color:#0f172a;font-size:14px;line-height:1.6;">' +
        '<p>A student has submitted a video evaluation ready for review.</p>' +
        '<table style="width:100%;border-collapse:collapse;margin:14px 0;">' +
        '<tr><td style="padding:6px 0;color:#64748b;">Student Name</td><td style="font-weight:600;">' + escapeHtml_(sub.fullName) + '</td></tr>' +
        '<tr><td style="padding:6px 0;color:#64748b;">Submission ID</td><td style="font-family:monospace;font-weight:700;color:#2563eb;">' + escapeHtml_(sub.submissionId) + '</td></tr>' +
        '<tr><td style="padding:6px 0;color:#64748b;">Application No</td><td>' + escapeHtml_(sub.applicationNumber) + '</td></tr>' +
        '<tr><td style="padding:6px 0;color:#64748b;">Submission Time</td><td>' + escapeHtml_(sub.uploadTimestamp) + '</td></tr>' +
        '<tr><td style="padding:6px 0;color:#64748b;">CMS URL</td><td>' + (sub.cmsUrl ? '<a href="' + escapeHtml_(sub.cmsUrl) + '">' + escapeHtml_(sub.cmsUrl) + '</a>' : 'Pending / Sync Status: ' + escapeHtml_(sub.cmsSyncStatus)) + '</td></tr>' +
        '</table>' +
        '<p style="margin-top:18px;">' +
        '<a href="' + dashboardUrl + '" style="display:inline-block;background:#2563eb;color:#fff;text-decoration:none;padding:10px 18px;border-radius:8px;font-weight:600;">Open Reviewer Dashboard</a>' +
        '</p>' +
        '</div></div>';

      sendEmailOrQueue_(
        {
          to: recipients.join(','),
          subject: 'New Video Submitted: ' + sub.submissionId + ' — ' + sub.fullName,
          htmlBody: html,
        },
        { applicationId: sub.submissionId, category: 'video_submission' }
      );
    } catch (emailErr) {
      Logger.log('Reviewer alert email queued/warning: ' + emailErr);
    }
  }
}

function handleSubmitVideo_(actor, body, lock) {
  var fullName = escapeHtml_(String(body.fullName || actor.fullName || '').trim());
  var email = String(actor.email || '').trim().toLowerCase();
  var phone = normalizePhone_(body.phoneNumber || actor.phoneNumber || '');
  var appNo = escapeHtml_(String(body.applicationNumber || actor.applicationNumber || '').trim().toUpperCase());
  var fileName = String(body.videoFileName || 'video.webm').replace(/[^a-zA-Z0-9._-]/g, '_');
  var mimeType = String(body.mimeType || 'video/webm');
  var durationSeconds = Number(body.durationSeconds || 0);
  var sourceType = body.sourceType === 'Uploaded' ? 'Uploaded' : 'Recorded';
  var base64Data = String(body.base64Data || '');

  if (!fullName || !isValidPortalEmail_(email) || phone.length < 10 || !appNo) {
    return jsonResponse({ ok: false, error: 'Complete student details are required.' });
  }
  if (!base64Data) {
    return jsonResponse({ ok: false, error: 'Video file payload is missing.' });
  }
  if (durationSeconds < 3 || durationSeconds > 300) {
    return jsonResponse({ ok: false, error: 'Video duration must be between 3 seconds and 5 minutes.' });
  }

  var decodedBytes = Utilities.base64Decode(base64Data);
  if (decodedBytes.length < 32 * 1024 || decodedBytes.length > 25 * 1024 * 1024) {
    return jsonResponse({ ok: false, error: 'Video file size must be between 32 KB and 25 MB.' });
  }

  var submissionId = 'TGVID-2028-' + Utilities.getUuid().slice(0, 6).toUpperCase();
  var blob = Utilities.newBlob(decodedBytes, mimeType, submissionId + '-' + fileName);
  var folder = getOrInitVideoFolder_(VIDEO_SHEETS.VIDEO_FOLDER_NAME);
  var driveFile = folder.createFile(blob);
  try {
    driveFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (shareErr) {
    Logger.log('Drive share warning: ' + shareErr);
  }

  var driveFileId = driveFile.getId();
  var driveViewUrl = 'https://drive.google.com/file/d/' + driveFileId + '/preview';
  var playbackUrl = 'https://drive.google.com/uc?export=download&id=' + driveFileId;
  var storagePath = VIDEO_SHEETS.VIDEO_FOLDER_NAME + '/' + driveFile.getName();

  var cmsSyncStatus = 'Pending';
  var cmsUrl = '';
  var cmsEntryId = '';
  var cmsSyncError = '';

  if (!body.skipInlineCmsSync) {
    var cmsRes = pushVideoBlobToCms_(blob, {
      submissionId: submissionId,
      fullName: fullName,
      fileName: fileName,
      mimeType: mimeType,
      applicationNumber: appNo,
    });
    cmsSyncStatus = cmsRes.cmsSyncStatus;
    cmsUrl = cmsRes.cmsUrl;
    cmsEntryId = cmsRes.cmsEntryId;
    cmsSyncError = cmsRes.error || '';
  }

  lock.waitLock(20000);
  var sheet = getVideoSpreadsheet_().getSheetByName(VIDEO_SHEETS.SUBMISSIONS);
  var rows = sheet.getDataRange().getValues();
  var priorCount = 0;
  for (var i = 1; i < rows.length; i++) {
    if (String(rows[i][3] || '').toLowerCase() === email) {
      priorCount++;
    }
  }

  var nowIso = new Date().toISOString();
  var rowValues = [
    submissionId,
    actor.userId || '',
    safeCell_(fullName),
    safeCell_(email),
    safeCell_(phone),
    safeCell_(appNo),
    safeCell_(fileName),
    nowIso,
    Math.round(durationSeconds),
    decodedBytes.length,
    mimeType,
    sourceType,
    safeCell_(storagePath),
    driveFileId,
    driveViewUrl,
    playbackUrl,
    safeCell_(cmsUrl),
    safeCell_(cmsEntryId),
    cmsSyncStatus,
    safeCell_(cmsSyncError),
    'Pending Review',
    '',
    '',
    '',
    '',
    '',
    '',
    priorCount,
    false,
    nowIso,
    nowIso,
  ];
  sheet.appendRow(rowValues);
  var created = rowToVideoSubmission_(rowValues);

  recordVideoAuditLog_(
    email,
    'Student',
    body.ipAddress,
    'VIDEO_SUBMISSION',
    submissionId,
    'SUCCESS',
    'Uploaded ' + fileName + ' (' + decodedBytes.length + ' bytes); CMS status: ' + cmsSyncStatus
  );

  if (!body.skipInlineCmsSync) {
    dispatchNewVideoAlerts_(created);
  }

  return jsonResponse({ ok: true, submission: created });
}

function handleUpdateCmsSyncResult_(actor, body, lock) {
  var submissionId = String(body.submissionId || '').trim();
  if (!submissionId) return jsonResponse({ ok: false, error: 'submissionId is required.' });

  lock.waitLock(15000);
  var sheet = getVideoSpreadsheet_().getSheetByName(VIDEO_SHEETS.SUBMISSIONS);
  var rows = sheet.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    if (String(rows[i][0] || '') === submissionId) {
      var nowIso = new Date().toISOString();
      sheet.getRange(i + 1, 17).setValue(safeCell_(String(body.cmsUrl || '')));
      sheet.getRange(i + 1, 18).setValue(safeCell_(String(body.cmsEntryId || '')));
      sheet.getRange(i + 1, 19).setValue(safeCell_(String(body.cmsSyncStatus || 'Failed')));
      sheet.getRange(i + 1, 20).setValue(safeCell_(String(body.cmsSyncError || '')));
      sheet.getRange(i + 1, 31).setValue(nowIso);

      var updated = rowToVideoSubmission_(sheet.getRange(i + 1, 1, 1, 31).getValues()[0]);
      recordVideoAuditLog_(
        actor.email,
        actor.role,
        body.ipAddress,
        'CMS_SYNC',
        submissionId,
        updated.cmsSyncStatus === 'Synced' ? 'SUCCESS' : 'FAILURE',
        updated.cmsUrl || updated.cmsSyncError
      );
      dispatchNewVideoAlerts_(updated);
      return jsonResponse({ ok: true, submission: updated });
    }
  }
  return jsonResponse({ ok: false, error: 'Submission not found.' });
}

function handleRetryCmsSync_(actor, body, lock) {
  var submissionId = String(body.submissionId || '').trim();
  if (!submissionId) return jsonResponse({ ok: false, error: 'submissionId is required.' });

  var sheet = getVideoSpreadsheet_().getSheetByName(VIDEO_SHEETS.SUBMISSIONS);
  var rows = sheet.getDataRange().getValues();
  var targetIdx = -1;
  for (var i = 1; i < rows.length; i++) {
    if (String(rows[i][0] || '') === submissionId) {
      targetIdx = i;
      break;
    }
  }
  if (targetIdx === -1) {
    return jsonResponse({ ok: false, error: 'Submission not found.' });
  }

  var existing = rowToVideoSubmission_(rows[targetIdx]);
  var driveFile = DriveApp.getFileById(existing.driveFileId);
  var blob = driveFile.getBlob();
  var cmsRes = pushVideoBlobToCms_(blob, {
    submissionId: existing.submissionId,
    fullName: existing.fullName,
    fileName: existing.videoFileName,
    mimeType: existing.mimeType,
    applicationNumber: existing.applicationNumber,
  });

  return handleUpdateCmsSyncResult_(
    actor,
    {
      submissionId: existing.submissionId,
      cmsUrl: cmsRes.cmsUrl,
      cmsEntryId: cmsRes.cmsEntryId,
      cmsSyncStatus: cmsRes.cmsSyncStatus,
      cmsSyncError: cmsRes.error,
      ipAddress: body.ipAddress,
    },
    lock
  );
}

function listAllVideoSubmissions_() {
  var sheet = getVideoSpreadsheet_().getSheetByName(VIDEO_SHEETS.SUBMISSIONS);
  if (!sheet) return [];
  var rows = sheet.getDataRange().getValues();
  var out = [];
  for (var i = rows.length - 1; i >= 1; i--) {
    out.push(rowToVideoSubmission_(rows[i]));
  }
  return out;
}

function listSubmissionsByEmail_(email) {
  var normalized = String(email || '').trim().toLowerCase();
  return listAllVideoSubmissions_().filter(function (s) {
    return s.email.toLowerCase() === normalized;
  });
}

function listNotificationsForActor_(actor) {
  var sheet = getVideoSpreadsheet_().getSheetByName(VIDEO_SHEETS.NOTIFICATIONS);
  if (!sheet) return [];
  var rows = sheet.getDataRange().getValues();
  var out = [];
  for (var i = rows.length - 1; i >= 1 && out.length < 100; i--) {
    var n = rowToVideoNotification_(rows[i]);
    if (actor.role === 'Student') {
      if (n.recipientRole === 'Student' && n.recipientEmail.toLowerCase() === actor.email) {
        out.push(n);
      }
    } else if (actor.role === 'Reviewer') {
      if (
        n.recipientRole === 'AllAdmins' ||
        n.recipientRole === 'Reviewer' ||
        (n.recipientEmail && n.recipientEmail.toLowerCase() === actor.email)
      ) {
        out.push(n);
      }
    } else if (actor.role === 'Super Admin') {
      if (n.recipientRole !== 'Student') {
        out.push(n);
      }
    }
  }
  return out;
}

function markNotificationRead_(notificationId, actor) {
  var sheet = getVideoSpreadsheet_().getSheetByName(VIDEO_SHEETS.NOTIFICATIONS);
  if (!sheet) return;
  var rows = sheet.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    if (String(rows[i][0] || '') === String(notificationId || '')) {
      if (actor.role === 'Student' && String(rows[i][2] || '').toLowerCase() !== actor.email) {
        return;
      }
      sheet.getRange(i + 1, 10).setValue(true);
      return;
    }
  }
}

function handleReviewSubmission_(actor, body, lock) {
  var submissionId = String(body.submissionId || '').trim();
  var reviewAction = String(body.reviewAction || '').trim();
  var comments = escapeHtml_(String(body.comments || '').trim());
  var rejectionReason = escapeHtml_(String(body.rejectionReason || '').trim());
  var internalNotes = escapeHtml_(String(body.internalNotes || '').trim());

  if (!submissionId || !reviewAction) {
    return jsonResponse({ ok: false, error: 'submissionId and reviewAction are required.' });
  }
  if (reviewAction === 'REJECT' && !rejectionReason) {
    return jsonResponse({ ok: false, error: 'A rejection reason is required when rejecting.' });
  }
  if (reviewAction === 'REQUEST_REUPLOAD' && !comments && !rejectionReason) {
    return jsonResponse({
      ok: false,
      error: 'Feedback comments explaining what to re-record are required.',
    });
  }

  lock.waitLock(20000);
  var sheet = getVideoSpreadsheet_().getSheetByName(VIDEO_SHEETS.SUBMISSIONS);
  var rows = sheet.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    if (String(rows[i][0] || '') === submissionId) {
      var existing = rowToVideoSubmission_(rows[i]);
      var nextStatus = existing.status;
      var escalated = existing.escalated;
      if (reviewAction === 'START_REVIEW') nextStatus = 'In Review';
      else if (reviewAction === 'APPROVE') nextStatus = 'Approved';
      else if (reviewAction === 'REJECT') nextStatus = 'Rejected';
      else if (reviewAction === 'REQUEST_REUPLOAD') nextStatus = 'Reupload Required';
      else if (reviewAction === 'HOLD') nextStatus = 'On Hold';
      else if (reviewAction === 'ESCALATE') {
        nextStatus = 'Escalated';
        escalated = true;
      }

      var nowIso = new Date().toISOString();
      sheet.getRange(i + 1, 21).setValue(nextStatus);
      sheet.getRange(i + 1, 22).setValue(safeCell_(actor.fullName || actor.email));
      sheet.getRange(i + 1, 23).setValue(safeCell_(actor.email));
      sheet.getRange(i + 1, 24).setValue(nowIso);
      if (comments) sheet.getRange(i + 1, 25).setValue(safeCell_(comments));
      if (rejectionReason) sheet.getRange(i + 1, 26).setValue(safeCell_(rejectionReason));
      if (internalNotes) sheet.getRange(i + 1, 27).setValue(safeCell_(internalNotes));
      sheet.getRange(i + 1, 29).setValue(escalated);
      sheet.getRange(i + 1, 31).setValue(nowIso);

      var updated = rowToVideoSubmission_(sheet.getRange(i + 1, 1, 1, 31).getValues()[0]);

      recordVideoAuditLog_(
        actor.email,
        actor.role,
        body.ipAddress,
        'REVIEW_ACTION:' + reviewAction,
        submissionId,
        'SUCCESS',
        'Status changed from ' + existing.status + ' to ' + nextStatus
      );

      if (
        nextStatus === 'Approved' ||
        nextStatus === 'Rejected' ||
        nextStatus === 'Reupload Required'
      ) {
        var studentDashboardUrl = getPortalAppBaseUrl_() + '/student';
        createPortalNotification_({
          recipientRole: 'Student',
          recipientEmail: updated.email,
          type:
            nextStatus === 'Reupload Required' ? 'REUPLOAD_REQUESTED' : 'REVIEW_COMPLETED',
          title: 'Video Submission ' + nextStatus + ': ' + updated.submissionId,
          message:
            nextStatus === 'Approved'
              ? 'Congratulations! Your video submission has been approved.'
              : nextStatus === 'Reupload Required'
                ? 'Please re-record and submit a new video. Feedback: ' +
                  (comments || rejectionReason)
                : 'Your submission was rejected. Reason: ' + rejectionReason,
          submissionId: updated.submissionId,
          cmsUrl: updated.cmsUrl || '',
          dashboardLink: studentDashboardUrl,
        });

        try {
          var studentHtml =
            '<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">' +
            '<div style="background:#0f172a;color:#fff;padding:18px 24px;">' +
            '<h2 style="margin:0;font-size:18px;">TRUSTGRID.AI — Video Review Status Update</h2>' +
            '</div>' +
            '<div style="padding:20px 24px;color:#0f172a;font-size:14px;line-height:1.6;">' +
            '<p>Dear ' + escapeHtml_(updated.fullName) + ',</p>' +
            '<p>Your video submission <strong>' + escapeHtml_(updated.submissionId) + '</strong> has been updated to: <strong>' + escapeHtml_(nextStatus) + '</strong>.</p>' +
            (comments ? '<p><strong>Reviewer Feedback:</strong> ' + comments + '</p>' : '') +
            (rejectionReason ? '<p><strong>Reason:</strong> ' + rejectionReason + '</p>' : '') +
            '<p style="margin-top:18px;">' +
            '<a href="' + studentDashboardUrl + '" style="display:inline-block;background:#2563eb;color:#fff;text-decoration:none;padding:10px 18px;border-radius:8px;font-weight:600;">Open Student Portal</a>' +
            '</p>' +
            '</div></div>';

          sendEmailOrQueue_(
            {
              to: updated.email,
              subject:
                'TRUSTGRID.AI Video Review: ' + nextStatus + ' (' + updated.submissionId + ')',
              htmlBody: studentHtml,
            },
            { applicationId: updated.submissionId, category: 'student_review_update' }
          );
        } catch (stuMailErr) {
          Logger.log('Student notification email warning: ' + stuMailErr);
        }
      }

      return jsonResponse({ ok: true, submission: updated });
    }
  }
  return jsonResponse({ ok: false, error: 'Submission not found.' });
}

function computeVideoDashboardMetrics_(submissions) {
  var todayKey = Utilities.formatDate(new Date(), CONFIG.REPORT_TIME_ZONE, 'yyyy-MM-dd');
  var totalSubmitted = submissions.length;
  var submittedToday = 0;
  var approved = 0;
  var rejected = 0;
  var pending = 0;
  var inProgress = 0;
  var resubmissionRequests = 0;
  var onHold = 0;
  var escalated = 0;
  var completedReviews = 0;
  var totalReviewMinutes = 0;
  var cmsUploadSuccess = 0;
  var cmsUploadFailure = 0;
  var cmsLinksGenerated = 0;
  var failedSynchronization = 0;
  var reviewerMap = {};

  submissions.forEach(function (s) {
    if (s.uploadTimestamp && s.uploadTimestamp.slice(0, 10) === todayKey) {
      submittedToday++;
    }
    if (s.status === 'Approved') approved++;
    else if (s.status === 'Rejected') rejected++;
    else if (s.status === 'In Review') inProgress++;
    else if (s.status === 'Reupload Required') resubmissionRequests++;
    else if (s.status === 'On Hold') onHold++;
    else if (s.status === 'Escalated') escalated++;
    else pending++;

    if (s.cmsSyncStatus === 'Synced') {
      cmsUploadSuccess++;
      if (s.cmsUrl) cmsLinksGenerated++;
    } else if (s.cmsSyncStatus === 'Failed') {
      cmsUploadFailure++;
      failedSynchronization++;
    }

    if (
      s.reviewDate &&
      (s.status === 'Approved' || s.status === 'Rejected' || s.status === 'Reupload Required')
    ) {
      completedReviews++;
      var diffMin = Math.max(
        1,
        Math.round(
          (new Date(s.reviewDate).getTime() - new Date(s.uploadTimestamp).getTime()) / 60000
        )
      );
      if (isFinite(diffMin)) totalReviewMinutes += diffMin;

      var rEmail = (s.reviewerEmail || s.reviewer || 'unassigned').toLowerCase();
      if (!reviewerMap[rEmail]) {
        reviewerMap[rEmail] = {
          reviewerEmail: rEmail,
          reviewerName: s.reviewer || rEmail,
          completedCount: 0,
          approvedCount: 0,
          rejectedCount: 0,
          reuploadCount: 0,
          totalMinutes: 0,
        };
      }
      var bucket = reviewerMap[rEmail];
      bucket.completedCount++;
      if (s.status === 'Approved') bucket.approvedCount++;
      else if (s.status === 'Rejected') bucket.rejectedCount++;
      else if (s.status === 'Reupload Required') bucket.reuploadCount++;
      if (isFinite(diffMin)) bucket.totalMinutes += diffMin;
    }
  });

  var avgReviewTime = completedReviews > 0 ? Math.round(totalReviewMinutes / completedReviews) : 0;
  var reviewerPerformance = Object.keys(reviewerMap).map(function (k) {
    var b = reviewerMap[k];
    return {
      reviewerEmail: b.reviewerEmail,
      reviewerName: b.reviewerName,
      completedCount: b.completedCount,
      approvedCount: b.approvedCount,
      rejectedCount: b.rejectedCount,
      reuploadCount: b.reuploadCount,
      averageReviewMinutes:
        b.completedCount > 0 ? Math.round(b.totalMinutes / b.completedCount) : 0,
    };
  });

  return {
    submissionMetrics: {
      totalSubmitted: totalSubmitted,
      submittedToday: submittedToday,
      approved: approved,
      rejected: rejected,
      pending: pending,
      inProgress: inProgress,
      resubmissionRequests: resubmissionRequests,
      onHold: onHold,
      escalated: escalated,
    },
    reviewMetrics: {
      completedReviews: completedReviews,
      averageReviewTimeMinutes: avgReviewTime,
      reviewerPerformance: reviewerPerformance,
    },
    cmsMetrics: {
      cmsUploadSuccess: cmsUploadSuccess,
      cmsUploadFailure: cmsUploadFailure,
      cmsLinksGenerated: cmsLinksGenerated,
      failedSynchronization: failedSynchronization,
    },
  };
}

function generateAndDeliverDailyVideoReport_(sendEmail, actorEmail) {
  ensureVideoPortalSheets_();
  var subs = listAllVideoSubmissions_();
  var m = computeVideoDashboardMetrics_(subs);
  var reportDate = Utilities.formatDate(new Date(), CONFIG.REPORT_TIME_ZONE, 'yyyy-MM-dd');
  var reportId = 'REP-' + reportDate.replace(/-/g, '') + '-' + Utilities.getUuid().slice(0, 4).toUpperCase();

  var pdfUrl = '';
  var pdfBlob = null;
  try {
    var html =
      '<html><body style="font-family:Arial,sans-serif;padding:24px;color:#0f172a;">' +
      '<h1 style="margin:0 0 4px;">TRUSTGRID.AI — Daily Video Assessment Report</h1>' +
      '<p style="color:#475569;margin:0 0 18px;">Report ID: ' + reportId + ' • Date: ' + reportDate + '</p>' +
      '<h3>Submission Metrics</h3>' +
      '<ul>' +
      '<li>Total Submitted: ' + m.submissionMetrics.totalSubmitted + '</li>' +
      '<li>Submitted Today: ' + m.submissionMetrics.submittedToday + '</li>' +
      '<li>Pending Reviews: ' + m.submissionMetrics.pending + '</li>' +
      '<li>In Review: ' + m.submissionMetrics.inProgress + '</li>' +
      '<li>Approved: ' + m.submissionMetrics.approved + '</li>' +
      '<li>Rejected: ' + m.submissionMetrics.rejected + '</li>' +
      '<li>Resubmission Requests: ' + m.submissionMetrics.resubmissionRequests + '</li>' +
      '</ul>' +
      '<h3>Review Metrics</h3>' +
      '<ul>' +
      '<li>Completed Reviews: ' + m.reviewMetrics.completedReviews + '</li>' +
      '<li>Average Review Time: ' + m.reviewMetrics.averageReviewTimeMinutes + ' mins</li>' +
      '</ul>' +
      '<h3>CMS Integration Metrics</h3>' +
      '<ul>' +
      '<li>CMS Upload Success: ' + m.cmsMetrics.cmsUploadSuccess + '</li>' +
      '<li>CMS Upload Failure: ' + m.cmsMetrics.cmsUploadFailure + '</li>' +
      '<li>CMS Links Generated: ' + m.cmsMetrics.cmsLinksGenerated + '</li>' +
      '<li>Failed Synchronization: ' + m.cmsMetrics.failedSynchronization + '</li>' +
      '</ul></body></html>';

    pdfBlob = Utilities.newBlob(html, 'text/html', reportId + '.html').getAs('application/pdf');
    pdfBlob.setName('TRUSTGRID_Video_Daily_Report_' + reportDate + '.pdf');
    var repFolder = getOrInitVideoFolder_(VIDEO_SHEETS.REPORTS_FOLDER_NAME);
    var pdfFile = repFolder.createFile(pdfBlob);
    pdfFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    pdfUrl = pdfFile.getUrl();
  } catch (pdfErr) {
    Logger.log('Daily PDF creation warning: ' + pdfErr);
  }

  var recipients = getAdminAndReviewerEmails_();
  var sentTo = '';
  if (sendEmail && recipients.length > 0) {
    try {
      sendEmailOrQueue_(
        {
          to: recipients.join(','),
          subject: 'TRUSTGRID.AI Daily Video Status Report — ' + reportDate,
          htmlBody:
            '<p>Please find attached the automated daily video submission, review performance, and CMS sync summary for <strong>' +
            reportDate +
            '</strong>.</p>' +
            '<p>Total Submitted: <strong>' +
            m.submissionMetrics.totalSubmitted +
            '</strong> | Pending: <strong>' +
            m.submissionMetrics.pending +
            '</strong> | Approved: <strong>' +
            m.submissionMetrics.approved +
            '</strong> | CMS Synced: <strong>' +
            m.cmsMetrics.cmsUploadSuccess +
            '</strong></p>',
          attachments: pdfBlob ? [pdfBlob] : [],
        },
        { applicationId: reportId, category: 'daily_report' }
      );
      sentTo = recipients.join(', ');
    } catch (mailErr) {
      Logger.log('Daily report email warning: ' + mailErr);
    }
  }

  var generatedAt = new Date().toISOString();
  var sheet = getVideoSpreadsheet_().getSheetByName(VIDEO_SHEETS.DAILY_REPORTS);
  sheet.appendRow([
    reportId,
    reportDate,
    m.submissionMetrics.totalSubmitted,
    m.submissionMetrics.submittedToday,
    m.submissionMetrics.approved,
    m.submissionMetrics.rejected,
    m.submissionMetrics.pending,
    m.submissionMetrics.inProgress,
    m.submissionMetrics.resubmissionRequests,
    m.submissionMetrics.onHold,
    m.submissionMetrics.escalated,
    m.reviewMetrics.completedReviews,
    m.reviewMetrics.averageReviewTimeMinutes,
    JSON.stringify(m.reviewMetrics.reviewerPerformance),
    m.cmsMetrics.cmsUploadSuccess,
    m.cmsMetrics.cmsUploadFailure,
    m.cmsMetrics.cmsLinksGenerated,
    m.cmsMetrics.failedSynchronization,
    pdfUrl,
    sentTo,
    generatedAt,
  ]);

  recordVideoAuditLog_(
    actorEmail || 'system',
    actorEmail ? 'Admin' : 'System',
    '',
    'DAILY_REPORT_GENERATED',
    reportId,
    'SUCCESS',
    'Daily report generated' + (sentTo ? ' & emailed to ' + sentTo : '')
  );

  return {
    reportId: reportId,
    reportDate: reportDate,
    submissionMetrics: m.submissionMetrics,
    reviewMetrics: m.reviewMetrics,
    cmsMetrics: m.cmsMetrics,
    pdfUrl: pdfUrl,
    sentTo: sentTo,
    generatedAt: generatedAt,
  };
}

function listVideoDailyReports_() {
  var sheet = getVideoSpreadsheet_().getSheetByName(VIDEO_SHEETS.DAILY_REPORTS);
  if (!sheet) return [];
  var rows = sheet.getDataRange().getValues();
  var out = [];
  for (var i = rows.length - 1; i >= 1 && out.length < 60; i--) {
    var perf = [];
    try {
      perf = JSON.parse(String(rows[i][13] || '[]'));
    } catch (e) {
      perf = [];
    }
    out.push({
      reportId: String(rows[i][0] || ''),
      reportDate: String(rows[i][1] || ''),
      submissionMetrics: {
        totalSubmitted: Number(rows[i][2] || 0),
        submittedToday: Number(rows[i][3] || 0),
        approved: Number(rows[i][4] || 0),
        rejected: Number(rows[i][5] || 0),
        pending: Number(rows[i][6] || 0),
        inProgress: Number(rows[i][7] || 0),
        resubmissionRequests: Number(rows[i][8] || 0),
        onHold: Number(rows[i][9] || 0),
        escalated: Number(rows[i][10] || 0),
      },
      reviewMetrics: {
        completedReviews: Number(rows[i][11] || 0),
        averageReviewTimeMinutes: Number(rows[i][12] || 0),
        reviewerPerformance: perf,
      },
      cmsMetrics: {
        cmsUploadSuccess: Number(rows[i][14] || 0),
        cmsUploadFailure: Number(rows[i][15] || 0),
        cmsLinksGenerated: Number(rows[i][16] || 0),
        failedSynchronization: Number(rows[i][17] || 0),
      },
      pdfUrl: String(rows[i][18] || ''),
      sentTo: String(rows[i][19] || ''),
      generatedAt: String(rows[i][20] || ''),
    });
  }
  return out;
}

function listAllPortalUsersSanitized_() {
  var sheet = getVideoSpreadsheet_().getSheetByName(VIDEO_SHEETS.USERS);
  if (!sheet) return [];
  var rows = sheet.getDataRange().getValues();
  var out = [];
  for (var i = rows.length - 1; i >= 1; i--) {
    out.push(rowToPortalUser_(rows[i]));
  }
  return out;
}

function handleManagePortalUsers_(actor, body, lock) {
  var op = String(body.operation || '').trim();
  lock.waitLock(15000);
  var sheet = getVideoSpreadsheet_().getSheetByName(VIDEO_SHEETS.USERS);
  var rows = sheet.getDataRange().getValues();

  if (op === 'create') {
    var fullName = escapeHtml_(String(body.fullName || '').trim());
    var email = String(body.email || '').trim().toLowerCase();
    var role = body.role === 'Super Admin' ? 'Super Admin' : 'Reviewer';
    var password = String(body.password || '');
    if (!fullName || !isValidPortalEmail_(email) || password.length < 8) {
      return jsonResponse({
        ok: false,
        error: 'Name, valid email, and password (8+ chars) are required.',
      });
    }
    for (var i = 1; i < rows.length; i++) {
      if (String(rows[i][2] || '').trim().toLowerCase() === email) {
        return jsonResponse({ ok: false, error: 'A user with this email already exists.' });
      }
    }
    var creds = hashPasswordPortal_(password);
    var nowIso = new Date().toISOString();
    var userId =
      (role === 'Super Admin' ? 'TGADM-' : 'TGREV-') + Utilities.getUuid().slice(0, 6).toUpperCase();
    sheet.appendRow([
      userId,
      safeCell_(fullName),
      safeCell_(email),
      safeCell_(normalizePhone_(body.phoneNumber || '')),
      role.toUpperCase(),
      role,
      creds.salt,
      creds.hash,
      'Active',
      nowIso,
      '',
    ]);
    recordVideoAuditLog_(
      actor.email,
      actor.role,
      body.ipAddress,
      'USER_CREATED',
      userId,
      'SUCCESS',
      'Created ' + role + ' account for ' + email
    );
    return jsonResponse({ ok: true, users: listAllPortalUsersSanitized_() });
  }

  if (op === 'toggleStatus' || op === 'updateRole') {
    var targetId = String(body.userId || '').trim();
    for (var j = 1; j < rows.length; j++) {
      if (String(rows[j][0] || '') === targetId) {
        if (op === 'toggleStatus') {
          var nextStatus = String(rows[j][8]) === 'Active' ? 'Suspended' : 'Active';
          sheet.getRange(j + 1, 9).setValue(nextStatus);
        } else if (op === 'updateRole') {
          var nextRole =
            body.role === 'Super Admin' || body.role === 'Reviewer' || body.role === 'Student'
              ? body.role
              : String(rows[j][5]);
          sheet.getRange(j + 1, 6).setValue(nextRole);
        }
        recordVideoAuditLog_(
          actor.email,
          actor.role,
          body.ipAddress,
          'USER_UPDATED:' + op,
          targetId,
          'SUCCESS',
          'Updated user ' + String(rows[j][2])
        );
        return jsonResponse({ ok: true, users: listAllPortalUsersSanitized_() });
      }
    }
    return jsonResponse({ ok: false, error: 'Target user not found.' });
  }

  return jsonResponse({ ok: false, error: 'Unsupported user management operation.' });
}

function listVideoAuditLogs_() {
  var sheet = getVideoSpreadsheet_().getSheetByName(VIDEO_SHEETS.AUDIT_LOGS);
  if (!sheet) return [];
  var rows = sheet.getDataRange().getValues();
  var out = [];
  for (var i = rows.length - 1; i >= 1 && out.length < 300; i--) {
    out.push({
      logId: String(rows[i][0] || ''),
      timestamp: String(rows[i][1] || ''),
      userEmail: String(rows[i][2] || ''),
      userRole: String(rows[i][3] || ''),
      ipAddress: String(rows[i][4] || ''),
      action: String(rows[i][5] || ''),
      resourceId: String(rows[i][6] || ''),
      result: String(rows[i][7] || ''),
      details: String(rows[i][8] || ''),
    });
  }
  return out;
}

/**
 * Scheduled Daily Automation Entrypoint.
 */
function runScheduledDailyVideoReport() {
  return generateAndDeliverDailyVideoReport_(true, 'automated-scheduler');
}

/**
 * Run ONCE in Apps Script Editor to initialize daily automated status reports (9:00 AM IST).
 */
function installDailyVideoReportTrigger() {
  ensureVideoPortalSheets_();
  var triggers = ScriptApp.getProjectTriggers();
  triggers.forEach(function (t) {
    if (t.getHandlerFunction() === 'runScheduledDailyVideoReport') {
      ScriptApp.deleteTrigger(t);
    }
  });
  ScriptApp.newTrigger('runScheduledDailyVideoReport')
    .timeBased()
    .everyDays(1)
    .atHour(9)
    .create();
  return 'Daily video report trigger installed for 9:00 AM.';
}

/** Sheet menu for the central key. Google locks the Script Properties page above 50 properties. */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('TRUSTGRID')
    .addItem('Set central sync key', 'setCentralSyncSecret')
    .addToUi();
}

/** Saves CENTRAL_SYNC_SECRET: the same value as APPS_SCRIPT_SYNC_SECRET in Vercel. */
function setCentralSyncSecret() {
  var ui = SpreadsheetApp.getUi();
  var answer = ui.prompt(
    'Set central sync key',
    'Paste the value of APPS_SCRIPT_SYNC_SECRET:',
    ui.ButtonSet.OK_CANCEL
  );
  if (answer.getSelectedButton() !== ui.Button.OK) return;
  var secret = String(answer.getResponseText() || '').trim();
  if (secret.length < 32 || /\s/.test(secret)) {
    ui.alert('Not saved. The key must have at least 32 characters and no spaces.');
    return;
  }
  PropertiesService.getScriptProperties().setProperty('CENTRAL_SYNC_SECRET', secret);
  ui.alert('Saved. The central sync key is set.');
}

var CENTRAL_CONFIG = {
  spreadsheet: function () { return SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID); },
  sheets: [
    { name: CONFIG.CANDIDATES_SHEET_NAME, emailHeader: 'Email', minColumns: 9 },
    { name: CONFIG.SHEET_NAME, emailHeader: 'Personal Details', isJson: true, minColumns: HEADERS.length },
    { name: CONFIG.DETAILED_SHEET_NAME, emailHeader: 'Email Address', minColumns: DETAILED_HEADERS.length },
  ],
  isOpen: function (request, method, properties, e) {
    if (method === 'GET') return ['', 'health', 'videoHealth'].indexOf(request.action || '') !== -1;
    // The video portal checks its own keys and sign-ins. appDoPost_ reads the action from the body only.
    try {
      var action = JSON.parse(e.postData.contents).action;
      return action === 'adminLogin' || isVideoPortalAction_(action);
    } catch (ignore) {
      return false;
    }
  },
  emailOf: function (request) {
    var details = request.personalDetails || (request.payload && request.payload.personalDetails) || request.candidate || {};
    return details.email;
  },
};

// ===== TRUSTGRID CENTRAL SYNC: BEGIN (generated from shared/central-auth/apps-script-central.gs) =====
// Accepts signed calls from the application's server and links rows to the central Candidate ID.
//
// Script Property CENTRAL_SYNC_SECRET (the same value as APPS_SCRIPT_SYNC_SECRET in Vercel):
//   not set -> this script answers exactly as it did before
//   set     -> every unsigned request is refused, except what CENTRAL_CONFIG.isOpen allows

var CENTRAL_ID_HEADER = 'Central Candidate ID';
var CENTRAL_MAX_AGE_MS = 10 * 60 * 1000;
var centralTrusted_ = false; // True only while a signed request is being handled.

function doGet(e) {
  return centralHandle_(e, 'GET');
}

function doPost(e) {
  return centralHandle_(e, 'POST');
}

function centralHandle_(e, method) {
  try {
    var request = centralReadRequest_(e, method);
    var properties = PropertiesService.getScriptProperties();
    var secret = properties.getProperty('CENTRAL_SYNC_SECRET') || '';
    centralTrusted_ = secret !== '' && centralIsSigned_(secret, request);

    if (secret && !centralTrusted_ && !CENTRAL_CONFIG.isOpen(request, method, properties, e)) {
      return centralJson_({ success: false, status: 'error', error: 'UNAUTHORIZED', message: 'Unauthorized.' });
    }
    if (!centralTrusted_) return method === 'POST' ? appDoPost_(e) : appDoGet_(e);

    if (request.action === 'mapCandidates') {
      return centralJson_({ success: true, status: 'success', updated: centralMapCandidates_(request.candidates || {}) });
    }
    if (method === 'GET') return appDoGet_(e);

    // A repeated request gets the first answer again instead of writing twice.
    var cache = CacheService.getScriptCache();
    var cacheKey = 'central_' + request.centralRequestId;
    var previous = cache.get(cacheKey);
    if (previous) return ContentService.createTextOutput(previous).setMimeType(ContentService.MimeType.JSON);

    var output = appDoPost_(e);
    var text = output.getContent();
    var result = {};
    try {
      result = JSON.parse(text);
    } catch (ignore) {}
    if (result.success === true || result.status === 'success') {
      try {
        if (text.length < 90000) cache.put(cacheKey, text, 21600);
        var email = String(CENTRAL_CONFIG.emailOf(request) || '').trim().toLowerCase();
        if (email && request.centralCandidateId) {
          var ids = {};
          ids[email] = request.centralCandidateId;
          centralMapCandidates_(ids);
        }
      } catch (linkError) {
        // The record itself is saved. The next mapCandidates run fills in a missing ID.
        Logger.log('Central Candidate ID was not written: ' + linkError);
      }
    }
    return output;
  } catch (err) {
    return centralJson_({
      success: false,
      status: 'error',
      error: 'INTERNAL_ERROR',
      message: err && err.message ? String(err.message) : 'Unexpected server error.'
    });
  }
}

function centralReadRequest_(e, method) {
  var request = {};
  var parameters = (e && e.parameter) || {};
  Object.keys(parameters).forEach(function (key) { request[key] = parameters[key]; });
  if (method === 'POST' && e && e.postData && e.postData.contents) {
    try {
      var body = JSON.parse(e.postData.contents);
      Object.keys(body).forEach(function (key) { request[key] = body[key]; });
    } catch (ignore) {}
  }
  return request;
}

function centralIsSigned_(secret, request) {
  var time = Number(request.centralTs);
  var id = String(request.centralRequestId || '');
  var given = String(request.centralSignature || '');
  if (!time || !id || Math.abs(Date.now() - time) > CENTRAL_MAX_AGE_MS) return false;
  var expected = Utilities.computeHmacSha256Signature(
    request.centralTs + '.' + id + '.' + String(request.action || ''),
    secret,
    Utilities.Charset.UTF_8
  ).map(function (byte) { return ('0' + (byte & 255).toString(16)).slice(-2); }).join('');
  var difference = expected.length ^ given.length;
  for (var i = 0; i < expected.length; i++) {
    difference |= expected.charCodeAt(i) ^ (given.charCodeAt(i) || 0);
  }
  return difference === 0;
}

/** Writes central IDs next to existing rows, matched by email. The column is added last. */
function centralMapCandidates_(ids) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var updated = 0;
    CENTRAL_CONFIG.sheets.forEach(function (target) {
      var sheet = CENTRAL_CONFIG.spreadsheet().getSheetByName(target.name);
      if (!sheet || sheet.getLastRow() < 2) return;
      var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(String);
      // Wait until the app has added all of its own columns, so this one stays last.
      if (target.minColumns && headers.length < target.minColumns) return;
      var emailColumn = headers.indexOf(target.emailHeader) + 1;
      if (!emailColumn) return;
      var idColumn = headers.indexOf(CENTRAL_ID_HEADER) + 1;
      if (!idColumn) {
        idColumn = headers.length + 1;
        if (idColumn > sheet.getMaxColumns()) sheet.insertColumnAfter(sheet.getMaxColumns());
        sheet.getRange(1, idColumn).setValue(CENTRAL_ID_HEADER);
      }
      var count = sheet.getLastRow() - 1;
      var emails = sheet.getRange(2, emailColumn, count, 1).getValues();
      var current = sheet.getRange(2, idColumn, count, 1).getValues();
      for (var i = 0; i < count; i++) {
        var email = String(emails[i][0] || '');
        if (target.isJson) {
          try {
            email = String(JSON.parse(email.replace(/^'/, '')).email || '');
          } catch (ignore) {
            continue;
          }
        }
        var id = ids[email.trim().toLowerCase()];
        if (id && String(current[i][0]) !== id) {
          sheet.getRange(i + 2, idColumn).setValue(id);
          updated++;
        }
      }
    });
    return updated;
  } finally {
    lock.releaseLock();
  }
}

function centralJson_(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}
// ===== TRUSTGRID CENTRAL SYNC: END =====
