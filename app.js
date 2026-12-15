/* ==========================================================================
   CFAA Practical Exam – CAN/ULC-S537:2019 Verification Report (Digital)
   app.js  –  vanilla JavaScript, no external libraries, no network access.
   --------------------------------------------------------------------------
   INSTRUCTOR PASSWORD
   The default instructor password is:  CFAA-Instructor
   To change it: log in, open "Instructor Panel" > "Change password", type a
   new password, copy the generated hash and paste it into the constant below.
   ========================================================================== */
'use strict';
(function () {

const APP_ID = 'CFAA-S537-Practical';
const APP_VERSION = '1.4';
const SYSTEMS_DIR = 'systems/';            // folder (next to index.html) holding system .json files
const SYSTEMS_MANIFEST = 'systems.json';   // optional list of files inside SYSTEMS_DIR (needed on hosts without folder listing, e.g. Brightspace)
const INSTRUCTOR_PASSWORD_HASH = '2198a9ee4d8d3d759fee3e0178042e3085816af4b5fcc50c565f43bc0fbee4d3';
const AUTOSAVE_KEY = 'cfaa_s537_practical_autosave_v1';

/* --------------------------------------------------------------------------
   FORM SCHEMA
   type: 'checklist' (header fields + lettered items) | 'table' (row grid)
   repeatable: section can be duplicated ("Add another ...")
   -------------------------------------------------------------------------- */
const YN = ['Yes', 'No'];
const YNA = ['Yes', 'No', 'N/A'];
const MK = ['', '\u2713', '\u2717', 'N/A']; // device-record result cells
const I = (code, text, opts, extras, k) => ({ k: k || code, code, text, opts: opts === undefined ? YNA : opts, extras: extras || [] });
const SUB = (text) => ({ subhead: text });
const CU_HEADER = [
  { key: 'cuLoc', label: 'Control unit or transponder location' },
  { key: 'cuId', label: 'Control unit or transponder identification' }
];

const SCHEMA = [
  /* ---------------- Exam cover & candidate information ---------------- */
   {
    id: 'cover', num: '', title: 'CFAA Practical Exam – Candidate Information', short: 'Candidate Info',
    type: 'checklist', noBlankCheck: true,
    intro: `
      <div class="exam-meta"><div><b>Total Marks:</b> 100</div><div><b>Time Allotted:</b> 120 minutes</div><div><b>Pass mark:</b> 80%</div></div>
      <details open><summary>General &amp; special instructions</summary>
      <ol class="tight">
        <li>All parts of the exam are to be handed in after writing and also after review.</li>
        <li>Examination room may be video taped during exam.</li>
      </ol>
      <ol type="A" class="tight">
        <li>This practical exam is a requirement for CFAA Technician certification.</li>
        <li>There are 100 total marks with a pass mark of 80%. Bonus marks will be given for valid recommendations.</li>
        <li>You will be examined on your ability to perform a CAN/ULC-S537 fire alarm system verification on a conventional fire alarm system.</li>
        <li>The test centre shall provide all required tools and test equipment to complete the exam. However, applicants can use their personal tools and test equipment.</li>
        <li>The maximum time to complete this practical is 120 minutes including the time required for instructor evaluation.</li>
        <li>You may write in this report.</li>
        <li>If you have a question after the exam has started, raise your hand and wait for the invigilator.</li>
      </ol></details>
      <details><summary>Exam purpose, equipment and procedure</summary>
      <p>The purpose of the exam is to perform a CAN/ULC-S537 verification on the test boards, which includes all panel and device tests. The verification report includes a legend and device page with all field device locations pre-entered. All device and panel literature is available, including a sequence of operation and riser drawing of the test system.</p>
      <p>You will be required to complete the CAN/ULC-S537 Appendix C verification form and identify and record any deficiencies/recommendations, but will not be required to correct them.</p>
      <div class="cols2"><div><b>Equipment / Materials</b><ul class="tight"><li>Notifier fire alarm control unit</li><li>Demonstration boards</li><li>Screwdriver</li><li>Digital multimeter</li><li>SOLO test equipment</li><li>Sound level dB meter</li><li>Pressure differential meter</li></ul></div>
      <div><b>Test Documents</b><ul class="tight"><li>CAN/ULC Appendix C – Fire Alarm System Verification Report</li><li>CAN/ULC-S524 – Standard for Installation of Fire Alarm Systems</li><li>CAN/ULC-S537 – Standard for Verification of Fire Alarm Systems</li><li>System document binder including riser diagram, control panel and device literature</li></ul></div></div>
      <b>Exam Procedure</b><ol class="tight"><li>Review the exam panel and test board to be sure you understand the layout and operation.</li><li>Review the verification report and ask any questions you may have regarding the test equipment.</li><li>Perform a fire alarm system verification inspection.</li><li>Inform the invigilator when you have completed the examination.</li></ol>
      <p class="small"><b>SAIT Student Code of Conduct:</b> Academic dishonesty is considered an extremely serious academic offence. Reference Procedure AC.3.4.1 – Student Code of Conduct.</p>
      </details>`,
    header: [
      { key: 'first', label: 'First name' },
      { key: 'last', label: 'Last name' },
      { key: 'reg', label: 'CFAA Reg. No. (Technician number)' },
      { key: 'date', label: 'Exam date', type: 'date' },
      { key: 'sig', label: 'Student signature (type full name)' }
    ],
    items: [
      I('', 'Have you read all of the instructions?', ['Yes'], [], 'read'),
      I('', 'Do you understand the instructions? (If not, now is the time to ask the invigilator.)', ['Yes'], [], 'understand')
    ]
  },

  /* ---------------- Report cover ---------------- */
  {
    id: 'rcover', num: '', title: 'CAN/ULC-S537:2019-REV1 Fire Alarm System Verification Report', short: 'Report Cover',
    type: 'checklist', noBlankCheck: true,
    header: [
      { key: 'company', label: 'Company name' },
      { key: 'caddr', label: 'Company address' }
    ],
    items: []
  },

  /* ---------------- 28 ---------------- */
  {
    id: 's28', num: '28', title: 'Fire Alarm System Verification Report', type: 'checklist',
    header: [
      { key: 'verDate', label: 'Verification date (DD/MMM/YYYY)', ph: 'DD/MMM/YYYY' },
      { key: 'revDate', label: 'Report revision date (DD/MMM/YYYY)', ph: 'DD/MMM/YYYY' },
      { key: 'bldg', label: 'Building name' },
      { key: 'addr', label: 'Address, city, province, postal code' },
      { key: 'owner', label: "Building owner or representative's name" },
      { key: 'bp', label: 'Building permit no. (if applicable)' },
      { key: 'ep', label: 'Electrical permit no. (if applicable)' },
      { key: 'mfr', label: 'System manufacturer' },
      { key: 'model', label: 'Model number' },
      { key: 'stage', label: 'System provides', type: 'choice', options: ['Single stage operation', 'Two stage operation', 'Other'], wide: true },
      { key: 'stageOther', label: 'Other (describe special operation)' },
      { key: 'pages', label: 'This report comprises of ___ pages', type: 'number' }
    ],
    items: [
      I('A', 'The entire fire alarm system has been verified in accordance with CAN/ULC-S537, Standard for Verification of Fire Alarm Systems.', YN),
      I('B', 'This is a partial verification for a partial occupancy.', YN),
      I('C', 'This is a partial verification for a fire alarm system that has been replaced in stages.', YN),
      I('D', 'This is a verification of a portion of an existing fire alarm system verified in accordance with Section 27, System Modifications.', YN),
      I('E', 'Installed in accordance with the design and CAN/ULC-S524, Standard for Installation of Fire Alarm Systems. (If "No", provide explanation below)', YN, [{ key: 'expl', label: 'Explanation', type: 'textarea' }]),
      I('', 'Record Edition of CAN/ULC-S524 to which this system was verified:', null, [{ key: 'v', label: 'Edition' }], 'edS524'),
      I('', 'Record Edition of Building Code in effect in the Jurisdiction applicable for the Design:', null, [{ key: 'v', label: 'Edition' }], 'edNBC'),
      I('', 'Record Edition of CEC (Canadian Electrical Code) in effect for the Design:', null, [{ key: 'v', label: 'Edition' }], 'edCEC'),
      I('F', 'The fire alarm system documentation is on site (per Section 29, Documentation).', YN),
      I('G', 'The fire alarm system sequence of operation specified in the design is confirmed and documentation is provided on site (per Section 29, Documentation).', YN),
      I('H', 'The fire alarm system is connected to a fire signal receiving centre.', YN, [{ key: 'fsrc', label: 'If connected, indicate the fire signal receiving centre' }]),
      I('I', 'The fire alarm system is fully functional (if "No" or N/A, provide comments below).', YNA),
      I('J', 'Comments:', null, [{ key: 'v', label: 'Comments', type: 'textarea' }]),
      I('K', "A copy of this report will be given to the following, who is the owner or owner's representative for this building:", YN, [{ key: 'who', label: 'Name' }]),
      I('', 'During Verification, were any Deficiencies Identified? (See 28.2, if applicable)', YN, [], 'defs'),
      I('', 'As of the following Date (M/D/Y) all identified Deficiencies have been corrected:', null, [{ key: 'v', label: 'Date (M/D/Y)' }], 'defDate'),
      I('', 'During Verification, were any Recommendations Identified? (See 28.3, if applicable)', YN, [], 'recs')
    ]
  },

  /* ---------------- Verifier ---------------- */
  {
    id: 'verifier', num: '28', title: 'Person Responsible for the Verification Report', short: 'Verifier',
    type: 'checklist',
    intro: '<p class="small">The following person is responsible for ensuring that the information contained in this Fire Alarm System Verification Report is correct and complete:</p>',
    header: [
      { key: 'name', label: 'Printed name of verifier' },
      { key: 'reg', label: 'Registration / ID number' },
      { key: 'sig', label: 'Signature (type full name)' },
      { key: 'co', label: 'Company conducting test' },
      { key: 'phone', label: 'Company phone number' }
    ],
    items: []
  },

  /* ---------------- 28.2 ---------------- */
  {
    id: 's28_2', num: '28.2', title: 'Deficiencies', type: 'table', noBlankCheck: true, addRowLabel: 'Add deficiency line',
    intro: '<p class="small">NOTE: System and device installation locations may differ from those described in CAN/ULC-S524 if a performance based design and alternate solution documents were submitted and approved by the authority having jurisdiction for the system under test. To be completed by the primary individual who conducted the Fire Alarm System Verification.</p>',
    columns: [
      { key: '_n', label: 'Item #', type: 'auto', w: '3.5rem' },
      { key: 'dtype', label: 'Device type', w: '6rem' },
      { key: 'dloc', label: 'Device location', w: '8rem' },
      { key: 'def', label: 'Deficiency', type: 'textarea', w: '20rem' },
      { key: 'clause', label: 'CAN/ULC-S537 standard reference clause', w: '7rem' },
      { key: 'dcorr', label: 'Date corrected (M/D/Y)', w: '6.5rem' },
      { key: 'wo', label: 'Work order or reference no.', w: '6.5rem' },
      { key: 'co', label: 'Company which corrected deficiency', w: '7rem' },
      { key: 'tech', label: 'Technician name & certificate no.', w: '8rem' }
    ],
    minRows: 5,
    footer: [
      { key: 'ack', label: 'I understand that all Deficiencies noted in the table above have been corrected' },
      { key: 'ownName', label: "Building Owner / Owner's Representative name" },
      { key: 'ownSig', label: "Building Owner / Owner's Representative signature" },
      { key: 'ownDate', label: 'Date of signature' }
    ],
    outro: '<p class="small">NOTE: Only the above table needs to be updated on correction of deficiencies. The entire report does not have to be reissued.</p>'
  },

  /* ---------------- 28.3 ---------------- */
  {
    id: 's28_3', num: '28.3', title: 'Recommendations', type: 'table', noBlankCheck: true, addRowLabel: 'Add recommendation line',
    columns: [
      { key: '_n', label: '#', type: 'auto', w: '2.5rem' },
      { key: 'rec', label: 'Recommendation', type: 'textarea', w: '40rem' }
    ],
    minRows: 7
  },

  /* ---------------- 29 ---------------- */
  {
    id: 's29', num: '29', title: 'Documentation', type: 'checklist', repeatable: true,
    items: [
      I('A', 'Instructions for resetting the system and silencing alarm signals.', YN),
      I('B', 'Instructions for silencing the trouble signal and action to be taken when the trouble signal sounds.', YN),
      I('C', 'Description of the function of each operating control and indicator on the fire alarm unit.', YN),
      I('D', 'Description of the area or fire zone protected by each alarm detection circuit (this may be in the form of a list or plan drawing).', YN),
      I('E', 'Description of alarm signal operation.', YN),
      I('F', 'Description of ancillary equipment controlled by the fire alarm system.', YN),
      I('G', 'In systems that provide logical control of a smoke control system, documentation is on site and includes a sequence of operation of the smoke control system.', YN),
      I('H', 'Building diagrams are on site that clearly indicate the type and location of all smoke-control equipment (fans, dampers, etc.).', YN),
      I('I', 'Description of fire alarm system: i) Sequence of operation (see 5.9)', YN, [], 'Ii'),
      I('', 'ii) Operating instructions (see 5.9)', YN, [], 'Iii'),
      I('', 'iii) Description of each type of field device', YN, [], 'Iiii'),
      I('', 'iv) Details of input to programmed output functions for programmed systems;', YN, [], 'Iiv'),
      I('', 'v) Connection to a fire signal receiving centre, if required by applicable codes and regulations;', YN, [], 'Iv'),
      I('', 'vi) Previous verification report(s) if applicable;', YN, [], 'Ivi'),
      I('', 'vii) The as-built drawings of the building fire alarm system (See Annex D.)', YN, [], 'Ivii'),
      I('', 'viii) Copy of the site specific software (if applicable)', YN, [], 'Iviii'),
      I('J', 'Indicate location and format of documentation:', null, [{ key: 'v', label: 'Location / format', type: 'textarea' }])
    ]
  },

  /* ---------------- 30 ---------------- */
  {
    id: 's30', num: '30', title: 'Individual Field Device, Related Circuits and Circuit Fault Tolerance – Test and Inspection', short: 'Field Device & Circuits', type: 'checklist', repeatable: true,
    intro: '<p class="small">NOTE 1: See 6.1.3, 6.3.1, 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 10.3 and A6.4.5. NOTE 2: Where a short circuit occurs during an alarm condition, signaling operation outside the affected zone may be interrupted to a maximum of 30 s (Annex A, A6.4.5).<br><b>YES</b> = Tested correctly &nbsp; <b>NO</b> = Did not test correctly (refer to deficiencies, 28.2) &nbsp; <b>N/A</b> = Function or feature not provided on this fire alarm system.</p>',
    items: [
      I('A', 'Correct field termination, conductor type and wire gauge, in accordance with CSA C22.1, Canadian Electrical Code, Section 32.'),
      I('B', "Correct field termination, conductor type and wire gauge, in accordance with equipment manufacturer's installation instructions at all system termination points."),
      I('C', 'Correct circuit polarities.'),
      I('D', 'An open circuit fault on a conventional device circuit causes a trouble signal.'),
      I('E', 'Removal of any active or supporting field device circuit causes a trouble signal.'),
      I('F', 'One contact device and one non-contact device tested for operation and annunciation at the control unit or transponder, when using a field verifying device.'),
      I('G', 'Class A circuits serving conventional field devices tested for the capability of providing an alarm signal on each side of an open circuit fault condition at an electrically remote point in the circuit.'),
      I('H', 'Ground fault indications occur when tested at the electrically furthest field device, and do not result in normal to off-normal status change conditions.'),
      I('I', "Field device at the electrically furthest point from the power source (in every circuit) receives rated power in accordance with manufacturer's specifications."),
      I('J', 'Replaceable over-current devices are of correct rating.'),
      I('K', 'Where multiple strand optical fibre cable is not dedicated to the fire alarm system, the fire alarm system continues to function as required despite any impairment to other systems which share the cable.'),
      I('L', 'Confirm circuit fault tolerance operation under OPEN CIRCUIT FAULT conditions (Record individual operation in 33.2, Individual Device Record and 33.4, Circuit Fault Tolerance Test Sheet).'),
      I('M', 'Confirm circuit fault tolerance operation under SHORT CIRCUIT FAULT conditions (Record individual operation in 33.2, Individual Device Record and 33.4, Circuit Fault Tolerance Test Sheet).'),
      I('N', 'Confirm circuit fault tolerance operation under GROUND FAULT conditions (Record individual operation in 33.2, Individual Device Record and 33.4, Circuit Fault Tolerance Test Sheet).'),
      I('O', 'Where suite fault isolators are provided, confirm in-suite signal circuit fault tolerance operation under SHORT CIRCUIT FAULT conditions (Record individual operation in 33.2 and 33.4).'),
      I('P', 'Under an alarm condition, confirm device operation on the source side of each shorted residential suite isolation module. (Confirm individual operation in 33.2 and 33.4).'),
      I('Q', 'Where voice communication systems are used to broadcast messages not related to life safety (e.g., general paging), fault detection for signaling busses or circuits is maintained while broadcasting. (Confirm operation in 32.4, Non-life Safety Message Circuit Supervision Test).')
    ]
  },

  /* ---------------- 31 ---------------- */
  {
    id: 's31', num: '31', title: 'Operation Test Circuit Fault Tolerance', type: 'checklist', repeatable: true, instLabel: 'Data communication link',
    none: 'There are no Data Communication Links on this system.',
    intro: '<p class="small">NOTE 1: See 6.1.3, 5.5, 6.1, 6.2, 6.3, 6.5 and 6.6. Complete section for each data communication link in a control unit or transponder.</p>',
    header: CU_HEADER.concat([{ key: 'dcl', label: 'Data communication link identification' }]),
    items: [
      I('A', 'Each system abnormal condition specified in Table 3.1, Abnormal System Conditions, tested for each data communication link at the control unit or transponder.'),
      I('B', 'Tests for alarm and trouble received under a single ground fault condition conducted on each conductor of that data communication link independently.'),
      I('C', 'Each conductor in a data communication link, Class A (DCLA) tested for the capability of providing an alarm signal on each side of a single open circuit fault condition.'),
      I('D', 'Where data communication link(s) are installed without fault isolation, impose a wire-to-wire short circuit fault on each data communication link during a non-fire alarm condition and confirm receipt of trouble and alarm condition from each adjacent data communication link (Record results in 33.4).'),
      I('E', 'Where fault isolators are installed in data communication links serving field devices, impose wire-to-wire short on the isolated side during non-fire alarm condition, confirm annunciation of the fault, and then operate a device on the source side, and confirm activation at the control unit or transponder (Record results in 33.4).'),
      I('F', 'Where fault isolation in data communication links is provided between control units or transponders, the field wiring shorted between each pair of control units or transponders, in turn, annunciation of the fault confirmed and operation outside the shorted section confirmed (Record results in 33.4).')
    ]
  },

  /* ---------------- 32.1 ---------------- */
  {
    id: 's32_1', num: '32.1', title: 'Control Unit or Transponder Inspection', type: 'checklist', repeatable: true, instLabel: 'Control unit / transponder',
    intro: '<p class="small">NOTE 1: Refer to 5.4 and 8.2. NOTE 2: Complete section for each control unit or transponder.</p>',
    header: CU_HEADER,
    items: [
      I('A', 'Input circuit designations correctly identified in relation to connected field devices.'),
      I('B', 'Output circuit designations correctly identified in relation to connected field devices.'),
      I('C', 'Correct designations for common control functions and indicators.'),
      I('D', 'Plug-in components and modules securely in place.'),
      I('E', 'Plug-in cables securely in place.'),
      I('F', 'Record the date, revision and version of firmware and software program.', null, [{ key: 'date', label: 'Date' }, { key: 'rev', label: 'Rev' }, { key: 'ver', label: 'Ver' }]),
      I('G', 'Control unit and transponder are clean and free of dust and dirt.'),
      I('H', "Fuses in accordance with manufacturer's specification."),
      I('I', 'Control unit or transponder lock functional.'),
      I('J', 'Termination points from wiring to field devices secure.'),
      I('K', 'Control unit or transponder power disconnects in accordance with CSA C22.1, Safety Standard for Electrical Installations, Canadian Electrical Code, Part I.'),
      I('L', "Field wiring entry points for the various circuits and circuit separations are in accordance with the manufacturer's installation instructions."),
      I('M', "Main power supply feed wiring in accordance with manufacturer's specifications."),
      I('N', 'Control units or transponders with stand alone capability serve the same area for both input circuits and output circuits.'),
      I('O', 'Control units or transponders which operate with stand alone capability have signal silence, reset, and trouble silence switches with visual indicators, degraded mode capability and stand alone capability indicators.'),
      I('P', 'Each control unit or transponder furnished with operating and maintenance instructions, and installation instructions.'),
      I('Q', 'Control unit or transponder visual indicators comply with Table 8.1, Visual Indicators – Colour Code.')
    ]
  },

  /* ---------------- 32.2 ---------------- */
  {
    id: 's32_2', num: '32.2', title: 'Control Unit or Transponder Test', type: 'checklist', repeatable: true, instLabel: 'Control unit / transponder',
    intro: '<p class="small">NOTE 1: Refer to 5.4, 8.3.1, and 7.1. NOTE 2: Complete section for each control unit or transponder.</p>',
    header: CU_HEADER,
    items: [
      I('A', "Power 'ON' visual indicator operates.", YN),
      I('B', 'Time and date indication corresponds with local time and date.'),
      I('C', 'Common visual trouble signal operates.', YN),
      I('D', 'Common audible trouble signal operates.'),
      I('E', 'Trouble signal silence switch operates.'),
      I('F', 'Main power supply failure trouble signal operates.'),
      I('G', 'Trouble signal operates during positive and negative ground fault tests.'),
      I('H', 'Alert signal operates.'),
      I('I', 'Alarm signal operates.'),
      I('J', 'Automatic transfer from alert signal to alarm signal operates.', YNA, [{ key: 'time', label: 'Time' }]),
      I('K', 'Manual transfer from alert signal to alarm signal operates.'),
      I('L', 'Automatic transfer from alert signal to alarm signal cancel (acknowledge) feature operates on a two-stage system.'),
      I('M', 'Alarm signal silence inhibit function operates.'),
      I('N', 'Alarm signal manual silence operates.'),
      I('O', 'Alarm signal silence visual indication operates.'),
      I('P', 'Alarm signals when silenced, automatically reinitiate only upon subsequent alarm from another NBC required fire alarm zone.'),
      I('Q', 'Duration of alarm signal prior to automatic silence.', ['N/A'], [{ key: 'time', label: 'Time' }]),
      I('R', 'Audible and visual alarm signals programmed and operate per design and specification.'),
      I('S', 'Input circuit, alarm and supervisory operation, including audible and visual indication operates.'),
      I('T', 'Input circuit supervision fault causes a trouble indication.'),
      I('U', 'Output circuit alarm indicators operate.'),
      I('V', 'Output circuit supervision fault causes a trouble indication.'),
      I('W', 'Visual indicator test (lamp test) operates.'),
      I('X', 'Coded signal sequences operate not less than the required number of times and the correct alarm signal operates thereafter.'),
      I('Y', 'Coded signal sequences are not interrupted by subsequent alarms.'),
      I('Z', 'Ancillary device by-pass results in a trouble signal.'),
      I('AA', 'Input circuit to output circuit operation, including ancillary device circuits, for correct program operation, as per design and specification.'),
      I('BB', 'System Reset operates.', YNA, [{ key: 'time', label: 'Record reset time' }]),
      I('CC', 'Main power supply to emergency power supply transfer operates.'),
      I('DD', 'Control unit or transponder bonded to ground.'),
      I('EE', 'Status change confirmation feature (smoke detectors only) verified.')
    ]
  },

  /* ---------------- 32.3 ---------------- */
  {
    id: 's32_3', num: '32.3', title: 'Voice Communication Test', type: 'checklist', repeatable: true,
    none: 'There are no Voice Communication Capabilities on this system.',
    intro: '<p class="small">NOTE: Refer to 5.4 and 8.4.1.</p>',
    items: [
      I('A', "Power 'ON' indicator operates."),
      I('B', 'Common visual trouble signal operates.'),
      I('C', 'Common audible trouble signal operates.'),
      I('D', 'Trouble signal silence switch operates.'),
      I('E', 'All-call voice paging, including visual indicator, operates.'),
      I('F', 'Output circuits for selective voice paging, including visual indication, operates.'),
      I('G', 'Output circuits for selective voice paging trouble operation, including visual indication, operates.'),
      I('H', 'Microphone, including press to talk switch, operates.'),
      I('I', 'Operation of voice paging does not interfere with initial inhibit time of alert signal or alarm signal.'),
      I('J', 'All-call voice paging operates (on emergency power supply).'),
      I('K', 'Upon failure of one amplifier, system automatically transfers to backup amplifier(s).'),
      I('L', 'Circuits for emergency telephone call-in operation, including audible and visual indication, operates.'),
      I('M', 'Circuits for emergency telephones for operation, including two-way voice communication, operates.'),
      I('N', 'Circuits for emergency telephone trouble operation, including visual indication, operates.'),
      I('O', 'Emergency telephone verbal communication operates.'),
      I('P', 'Emergency telephone operable or in-use tone at handset operates.'),
      I('Q', 'In standby mode, a short, or open on a paging, alert, alarm, or emergency telephone voice communication buss results in a buss specific trouble condition.'),
      I('R', 'Where the voice paging system is also used for non life safety related messages, the life safety related messages take precedence.')
    ]
  },

  /* ---------------- 32.4 ---------------- */
  {
    id: 's32_4', num: '32.4', title: 'Non-Life Safety Message Circuit Supervision Test', short: 'Non-Life Safety Msg Supervision', type: 'table', repeatable: true,
    none: 'Not applicable – no non-life safety audio broadcast on this system.',
    intro: '<p class="small">NOTE 1: Refer to 8.4.1 and 8.4.2. NOTE 2: Refer to Annex A, A8.4.1 for an explanation regarding the supervision requirements of fire alarm speaker circuits while being used to broadcast non-fire alarm related audio.</p>',
    columns: [
      { key: 'area', label: 'Speaker circuit fault test location – area served by speaker circuit to which fault was introduced and confirmed during NON-FIRE ALARM audio broadcast', type: 'textarea', w: '16rem' },
      { key: 'cct', label: 'Circuit number (identify circuit serving area)', w: '8rem' },
      { key: 'short', label: 'Short', type: 'check', w: '4rem' },
      { key: 'ground', label: 'Ground', type: 'check', w: '4rem' },
      { key: 'open', label: 'Open', type: 'check', w: '4rem' },
      { key: 'conf', label: 'Fault annunciation confirmed at FACP', type: 'choice', options: YN, w: '8rem' }
    ],
    minRows: 3
  },

  /* ---------------- 32.5 ---------------- */
  {
    id: 's32_5', num: '32.5', title: 'Required System Response Times', type: 'checklist', repeatable: true, instLabel: 'Control unit / transponder',
    intro: '<p class="small">NOTE 1: Refer to 5.4, 8.4.1, 8.5.1 and 14.1(d). NOTE 2: Complete section for each control unit or transponder. Refer to Table 6.1 for required system response times.</p>',
    header: CU_HEADER,
    items: [
      I('A', 'Audible signal devices and visible signal devices within the same manually initiated fire alarm zone operated within 5 s.', YN),
      I('B', 'Audible signal devices and visible signal devices operated within 10 s, and', YN, [], 'B1'),
      I('', 'Subsequent input operated within 10 s.', YN, [], 'B2'),
      I('C', 'Remote connection operated within 10 s.'),
      I('D', 'Releasing device start of sequence operated within 10 s.'),
      I('E', 'Required annunciation operated within 10 s, and', YN, [], 'E1'),
      I('', 'Subsequent input operation within 10 s.', YN, [], 'E2'),
      I('F', 'Required central alarm and control facility operated within 10 s, and', YNA, [], 'F1'),
      I('', 'Subsequent input operation within 10 s.', YNA, [], 'F2'),
      I('G', 'Ancillary circuits operated within 10 s, and', YNA, [], 'G1'),
      I('', 'Subsequent input operation within 30 s.', YNA, [], 'G2')
    ]
  },

  /* ---------------- 32.6 ---------------- */
  {
    id: 's32_6', num: '32.6', title: 'Large Scale Network Systems', type: 'checklist', repeatable: true,
    intro: '<p class="small">NOTE: Refer to 5.4 and Section 9.</p>',
    items: [
      I('A', 'Control units or transponders serve the same area for both input circuits and output circuits.'),
      I('B', 'Control units or transponders with stand alone capability have signal silence, reset, and trouble silence switches with visual indicators, degraded mode capability and stand alone capability indicators.'),
      I('C', 'A single open circuit fault, wire-to-wire short circuit fault, or ground fault on the network results in a trouble signal and continued alarm receipt capability at each node under these conditions.'),
      I('D', 'Under data communication link failure condition, each control unit or transponder with stand-alone capability is capable of receiving an alarm initiation and provides output operation in the area as served by the control unit or transponder.'),
      SUB('E – Under multiple data communication link failure conditions which create two network segments, each control unit or transponder with degraded mode capability for each segment of the network provides the following operations:'),
      I('E', 'i) Signals operate in accordance with the system sequence of operation;', YNA, [], 'Ei'),
      I('', 'ii) Alert signals and alarm signals are synchronized throughout each separate network segment;', YNA, [], 'Eii'),
      I('', 'iii) Ancillary device controls continue to operate within each network segment;', YNA, [], 'Eiii'),
      I('', 'iv) Acknowledge, signal silence, reset and trouble silence switches with visual indicators, degraded mode capability and stand alone capability indicators, function for each network segment.', YNA, [], 'Eiv')
    ]
  },

  /* ---------------- 32.7 ---------------- */
  {
    id: 's32_7', num: '32.7', title: 'Power Supply Inspection', type: 'checklist', repeatable: true, instLabel: 'Control unit / transponder / power supply',
    intro: '<p class="small">NOTE 1: Refer to 5.4, 10.1 and 10.2. NOTE 2: Complete section for each control unit, transponder or power supply.</p>',
    header: CU_HEADER.concat([
      { key: 'discLoc', label: 'Circuit disconnect means or breaker location' },
      { key: 'discId', label: 'Circuit disconnect means or breaker identification' }
    ]),
    items: [
      I('', 'Conforms with the requirements of CAN/ULC-S524, Standard for Installation of Fire Alarm Systems; and CSA C22.1, Safety Standard for Electrical Installations, Canadian Electrical Code, Part I, Section 32.', YNA, [], 'conf'),
      I('A', "Fused in accordance with the manufacturer's marked rating of the system."),
      I('B', 'The primary supply is equipped with the identified disconnect means.'),
      I('C', 'Adequate to meet the requirements of the system.'),
      I('D', 'Power for ancillary devices is taken from a source separate from the fire alarm system control unit or transponder power supply.'),
      I('E', 'Power for ancillary devices is taken from the control unit or transponder that is designed to provide such power.'),
      I('F', 'Ancillary devices, which are powered from control unit or transponder, are recorded.')
    ]
  },

  /* ---------------- 32.8 ---------------- */
  {
    id: 's32_8', num: '32.8', title: 'Emergency Power Supply Verification', type: 'checklist', repeatable: true, instLabel: 'Emergency power supply',
    intro: '<p class="small">NOTE 1: Refer to 5.4, 10.4, 10.5, Annex C. NOTE 2: Complete section for each emergency power supply.</p>',
    header: [
      { key: 'epsLoc', label: 'Emergency power supply location' },
      { key: 'epsId', label: 'Emergency power supply identification' },
      { key: 'by', label: 'Emergency power supply provided by', type: 'choice', options: ['Batteries', 'Generator', 'UPS', 'Combination'], wide: true },
      { key: 'nbc', label: 'NBC required full load alarm operation time', type: 'choice', options: ['2 h', '1 h', '30 min', '5 min'], wide: true },
      { key: 'qty', label: 'Installed batteries – Qty.' },
      { key: 'vdc', label: 'Installed batteries – V dc' },
      { key: 'ah', label: 'Installed batteries – A\u2022h' },
      { key: 'epsLoc2', label: 'Emergency power supply location' }
    ],
    items: [
      SUB('BATTERY TESTS (Reference: 10.4)'),
      I('A', 'Correct battery type as recommended by manufacturer.'),
      I('B', 'Correct battery rating as determined by battery calculations based on full system load.'),
      I('C', "Battery voltage with main power supply 'ON'.", null, [{ key: 'v', label: 'Voltage (V dc)' }, { key: 'a', label: 'Current (A)' }]),
      I('D', "Battery voltage and current with main power supply 'OFF' and fire alarm system in supervisory condition.", null, [{ key: 'v', label: 'Voltage (V dc)' }, { key: 'a', label: 'Current (A)' }]),
      I('E', "Battery voltage and current with main power supply 'OFF' and fire alarm system in full load alarm condition.", null, [{ key: 'v', label: 'Voltage (V dc)' }, { key: 'a', label: 'Current (A)' }]),
      I('F', 'Free of physical damage.'),
      I('G', 'Terminals cleaned and lubricated.'),
      I('H', 'Terminals clamped tightly.'),
      I('I', 'Correct electrolyte level.'),
      I('J', "Specific gravity of electrolyte is within manufacturer's specifications."),
      I('K', 'Free of electrolyte leakage.'),
      I('L', 'Adequately ventilated.'),
      I('M', "Battery manufacturer's date code.", null, [{ key: 'date', label: 'Date' }]),
      I('N', 'Disconnection of battery causes trouble signal at the fire alarm control unit.'),
      SUB('O – Indicate type of battery tests performed:'),
      I('O', 'i) Required supervisory load for 24 h followed by the required full load operation; or', YN, [], 'Oi'),
      I('', 'ii) Silent accelerated test (Refer to Annex C1, New Silent Accelerated Test Method); or', YN, [], 'Oii'),
      I('', "iii) Battery manufacturer's method (Refer to Annex C1).", YN, [{ key: 'spec', label: 'Specify' }], 'Oiii'),
      I('P', 'Record calculated battery capacity (Refer to Annex C2.1(c)).', null, [{ key: 'ah', label: 'A\u2022h' }]),
      I('Q', 'Record battery terminal voltage after completion of tests.', null, [{ key: 'v', label: 'V dc' }]),
      I('R', 'Confirm battery voltage not less than 85% of its rating after the tests.'),
      I('S', 'Battery charging current.', null, [{ key: 'a', label: 'A' }]),
      SUB('EMERGENCY POWER GENERATOR TESTS (Reference: 10.5)'),
      I('A', 'Generator provides power to the AC circuit serving the fire alarm system.', YNA, [], 'GA'),
      I('B', 'Trouble condition at the emergency generator shall result in an audible common trouble signal and a visual indication at the required annunciator.', YNA, [], 'GB'),
      I('C', 'Generator Run condition at the emergency generator shall result in an audible common trouble signal and a visual indication at the required annunciator.', YNA, [], 'GC'),
      I('', 'Emergency power supply identification:', null, [{ key: 'v', label: 'Identification' }], 'GID'),
      I('D', 'Testing coordinated with emergency power generator tests.', YNA, [], 'GD'),
      I('E', 'Low Fuel Level trouble results in an audible trouble signal and a visual indication at the required annunciator.', YNA, [], 'GE'),
      I('', 'Generator fueled by:', ['Diesel', 'Natural Gas', 'Other'], [{ key: 'other', label: 'Other' }], 'Gfuel'),
      I('', 'Fuel level – % of full capacity / estimated run time:', null, [{ key: 'pct', label: '% of full capacity' }, { key: 'hrs', label: 'Estimated run time (hours)' }], 'Glevel'),
      I('', 'Low Fuel Level set-point:', ['% of full capacity', 'Gallons', 'Litres'], [{ key: 'v', label: 'Set-point' }], 'Glow')
    ]
  },

  /* ---------------- 32.9 ---------------- */
  {
    id: 's32_9', num: '32.9', title: 'Annunciator Inspection', type: 'checklist', repeatable: true, instLabel: 'Annunciator',
    intro: '<p class="small">NOTE 1: Refer to 11.1. NOTE 2: This section is for the primary annunciator as required by the National Building Code of Canada.</p>',
    header: [{ key: 'loc', label: 'Annunciator location' }, { key: 'id', label: 'Annunciator identification' }],
    items: [
      I('A', "Power 'on' indicator operates."),
      I('B', 'Individual alarm and supervisory zone designation labels are properly identified.'),
      I('C', 'Where individual devices are annunciated confirm the individual alarm and supervisory indications are properly identified.'),
      I('D', 'Where active and supporting field devices are utilized, the device location and programmed device label/descriptor shall be confirmed.'),
      I('E', 'Common trouble signal operates.'),
      I('F', 'Visual indicator test (lamp test) operates.'),
      I('G', "Input wiring from control unit or transponder is supervised and of the correct type and gauge in accordance with the equipment manufacturer's installation wiring requirements."),
      I('H', 'Alarm signal silence visual indicator operates.'),
      I('I', 'Switches for ancillary functions operate as per design and specification.'),
      I('J', 'Ancillary function visual indicators operate.'),
      I('K', 'Manual activation of alarm signal and indication operates.'),
      I('L', 'Displays are visible in installed location.'),
      I('M', 'Operates on emergency power.'),
      I('N', 'Visual indicators comply with Table 8.1, Visual Indicators – Colour Code.'),
      I('O', 'Multi-line sequential display operates as per 32.10 (Annunciators or Sequential Displays), where utilized.')
    ]
  },

  /* ---------------- 32.10 ---------------- */
  {
    id: 's32_10', num: '32.10', title: 'Annunciators or Sequential Displays', type: 'checklist', repeatable: true, instLabel: 'Annunciator / sequential display',
    none: 'There are no annunciators or sequential displays on this system.',
    intro: '<p class="small">NOTE 1: Refer to Section 11 and 32.9(o). NOTE 2: If the fire alarm system DOES utilize remote annunciators, complete 32.10 for each annunciator or sequential display.</p>',
    header: [{ key: 'loc', label: 'Annunciator or sequential display location' }, { key: 'id', label: 'Annunciator or sequential display identification' }],
    items: [
      I('A', "Power 'on' indicator operates."),
      I('B', 'Individual alarm and supervisory zone designation labels are properly identified.'),
      I('C', 'Where individual devices are also annunciated confirm the individual alarm and supervisory indications are properly identified.'),
      I('D', 'Where active and supporting field devices are utilized, the device location and programmed device label/descriptor shall be confirmed.'),
      I('E', 'Common trouble signal operates.'),
      I('F', 'Visual indicator test (lamp test) operates.'),
      I('G', 'Input wiring from control unit or transponder is supervised.'),
      I('H', 'Alarm signal silence visual indicator operates.'),
      I('I', 'Switches for ancillary functions operate as per design and specification.'),
      I('J', 'Ancillary function visual indicators operate.'),
      I('K', 'Manual activation of alarm signal and indication operates.'),
      I('L', 'Displays are visible in installed location.', YN)
    ]
  },

  /* ---------------- 32.11 ---------------- */
  {
    id: 's32_11', num: '32.11', title: 'Remote Trouble Signal Unit Test and Inspection', short: 'Remote Trouble Signal Unit', type: 'checklist', repeatable: true, instLabel: 'Remote trouble signal unit',
    none: 'There are no remote trouble signal units on this system.',
    intro: '<p class="small">NOTE 1: Refer to 11.3 and 32.9(o). NOTE 2: If the fire alarm system DOES utilize a remote trouble signal unit, complete 32.11 for each remote trouble signal unit.</p>',
    header: [{ key: 'loc', label: 'Remote trouble signal unit location' }, { key: 'id', label: 'Remote trouble signal unit identification' }],
    items: [
      I('A', 'Input wiring from control unit or transponder is supervised.'),
      I('B', 'Visual trouble signal operates.', YN),
      I('C', 'Audible trouble signal operates.', YN),
      I('D', 'Audible trouble signal silence operates.', YN)
    ]
  },

  /* ---------------- 32.12 ---------------- */
  {
    id: 's32_12', num: '32.12', title: 'Printer Test', type: 'checklist', repeatable: true, instLabel: 'Printer',
    none: 'There are no printers on this system.',
    intro: '<p class="small">NOTE 1: Refer to 12.1. NOTE 2: If the fire alarm system DOES utilize printers, complete 32.12 for each printer unit.</p>',
    header: [{ key: 'loc', label: 'Printer location' }, { key: 'id', label: 'Printer identification' }],
    items: [
      I('A', 'Operates as per design and specification.'),
      I('B', 'Zone of each alarm initiating device is correctly printed.')
    ]
  },

  /* ---------------- 32.13 ---------------- */
  {
    id: 's32_13', num: '32.13', title: 'Ancillary Device Circuit Test', type: 'table', repeatable: true,
    none: 'Not applicable – no ancillary device circuits on this system.',
    intro: '<p class="small">NOTE: Refer to 8.3.1(aa) and 10.2(f). FAS = fire alarm system. The tests reported on this form may not include the actual operational test of ancillary devices, except when noted in the Method of Confirmation column. See Annex A (Informative), A32.13.</p>',
    columns: [
      { key: 'type', label: 'Specific type of ancillary circuit', w: '10rem' },
      { key: 'fas', label: 'Powered by FAS*', type: 'check', w: '5rem' },
      { key: 'other', label: 'Powered by others (specify)', w: '9rem' },
      { key: 'conf', label: 'Operation of ancillary circuit confirmed', type: 'choice', options: YN, w: '8rem' },
      { key: 'method', label: 'Method of confirmation (see Annex A, A32.13)', type: 'textarea', w: '14rem' }
    ],
    minRows: 3
  },

  /* ---------------- 32.14 ---------------- */
  {
    id: 's32_14', num: '32.14', title: 'Interconnection to the Fire Signal Receiving Centre', short: 'Interconnection to FSRC', type: 'checklist', repeatable: true, instLabel: 'Transmitter',
    none: 'There are no interconnections to a Fire Signal Receiving Centre on this system.',
    intro: '<p class="small">NOTE 1: Refer to 8.3.2. NOTE 2: If the fire alarm system DOES have an interconnection to the fire signal receiving centre, complete 32.14 for each transmitter.</p>',
    items: [
      I('A', 'The fire signal receiving centre transmitter is integral to the fire alarm control unit.'),
      I('B', 'Receipt of the alarm transmission to the fire signal receiving centre.', YN),
      I('C', 'Receipt of the supervisory transmission to the fire signal receiving centre.'),
      I('D', 'Receipt of the trouble transmission to the fire signal receiving centre.', YN),
      I('E', 'Disabling or disconnecting the fire signal receiving centre transmitter results in a specific trouble signal at the control unit or transmitter and also transmits a trouble signal to the fire signal receiving centre.', YN),
      I('F', 'Disabling or disconnecting the fire signal receiving centre transmitter transmits a trouble signal to the fire signal receiving centre.', YN),
      I('G', 'Record the company name and telephone number of the fire signal receiving centre.', null, [{ key: 'name', label: 'Name' }, { key: 'tel', label: 'Telephone' }])
    ]
  },

  /* ---------------- 33.1 ---------------- */
  {
    id: 's33_1', num: '33.1', title: 'Field Device Testing – Legends and Notes', short: 'Device Legend', type: 'table', noBlankCheck: true, addRowLabel: 'Add legend line',
    intro: '<p class="small">Add additional line items for each additional type and/or model number of devices forming part of the fire alarm system as necessary to this legend. Refer to Section 13, Verification Procedure – Field Devices.</p>',
    columns: [
      { key: 'abbr', label: 'Device type', w: '5rem' },
      { key: 'desc', label: 'Description', w: '16rem' },
      { key: 'type', label: 'Type', w: '10rem' },
      { key: 'model', label: 'Model no.', w: '9rem' }
    ],
    rows: [
      { abbr: 'M', desc: 'Manual Station', type: 'Notifier', model: 'N-MPS-SC' },
      { abbr: 'RHT', desc: 'Heat Detector, Restorable', type: 'Thermoflex', model: 'CR135' },
      { abbr: 'HT', desc: 'Heat Detector, Non-restorable' },
      { abbr: 'S', desc: `Smoke Detector`, type: 'System Sensor', model: 'C2W-BA' },
      { abbr: 'SB', desc: 'Sounder base' },
      { abbr: 'RI', desc: 'Remote Indicator Unit' },
      { abbr: 'DS', desc: 'Duct Smoke Detector', type: 'System Sensor', model: 'D4120A' },
      { abbr: '\u2013', desc: 'Other Type of Detector' },
      { abbr: 'SFD', desc: 'Supporting Field Device (Monitor)' },
      { abbr: 'FS', desc: 'Sprinkler Flow Switch', type: 'Potter', model: 'VSR-EU' },
      { abbr: 'SS', desc: 'Sprinkler Supervisory Device' },
      { abbr: '\u2013', desc: 'Other Supervisory Device (Low Pressure, Low Water, Low Temperature, Power Loss, etc.)' },
      { abbr: 'EM', desc: 'Fault isolator' },
      { abbr: 'B', desc: 'Bell' },
      { abbr: 'H', desc: 'Horn', type: 'System Sensor', model: 'CHSRA' },
      { abbr: 'V', desc: 'Visible Signal Device', type: 'System Sensor', model: 'SRA' },
      { abbr: 'SP', desc: 'Cone Type Speaker' },
      { abbr: 'HSP', desc: 'Horn Type Speaker' },
      { abbr: 'SSS', desc: 'Suite Silencing Switch' },
      { abbr: 'SSAD', desc: 'Suite Silencing Audible Device' },
      { abbr: 'AD', desc: 'Ancillary Device' },
      { abbr: 'ET', desc: 'Emergency Telephone' },
      { abbr: 'EOL', desc: 'End-of-Line Device', type: '1/4 Watt', model: '4.7 kohms' }
    ],
    footer: [
      { key: 'sensMethod', label: 'Smoke detector – sensitivity test method or test equipment (Model/Method)' },
      { key: 'sensRange', label: 'Smoke detector – manufacturer sensitivity range (CAN/ULC-S529 required range is 0.5 to 4.0 %/ft obscuration; see Table 16.1)' }
    ]
  },

  /* ---------------- 33.2 ---------------- */
  {
    id: 's33_2', num: '33.2', title: 'Individual Device Record', type: 'table', repeatable: true, addRowLabel: 'Add device line', instLabel: 'Device record page',
    intro: `<p class="small">NOTE: Refer to 16.1.3, 16.1.4, 16.1.5, 21.1.1(b), 21.2.2(b), 21.2.4, 33.3 Subsequent Alarm (Alarm Resound) Control Panel Test Sheet and 33.4 Circuit Fault Tolerance Test Sheet. Device type can be expressed as abbreviation per Legend, 33.1. Result cells: \u2713 = confirmed / yes, \u2717 = not confirmed / no, N/A = not applicable.</p>
      <details><summary>Notes that apply to 33.2, Individual Device Record (Notes 1–23)</summary><ol class="tight small">
      <li>Smoke detector sensitivity reading confirmed by the control panel or measurement obtained through testing to be recorded in the measurements column.</li>
      <li>Smoke detector cleaning or replacement date to also be recorded in the comments column.</li>
      <li>Status change, including time delay, to be recorded in the measurements column. Refer to A3.78 and Annex E.</li>
      <li>Duct smoke detector pressure differential to be confirmed and recorded in the measurements column.</li>
      <li>Transport time of air sampling type detector to be confirmed and recorded in the measurements column.</li>
      <li>Time delay setting of water flow device to be recorded in the measurements column.</li>
      <li>Sprinkler supervisory switches cause trouble condition to be annunciated but not an alarm condition.</li>
      <li>Upper and lower pressure setting of supervisory devices to be recorded in the measurements column.</li>
      <li>Low temperature setting to be recorded in the measurements column.</li>
      <li>Identify the specific ancillary devices in the measurements column.</li>
      <li>Identify correct field device operation (e.g., alarm, trouble, supervisory, annunciation indication).</li>
      <li>Identify zone, circuit number, or address.</li>
      <li>Identify conventional field device locations.</li>
      <li>Identify active field device and supporting field device, data communication link (DCL), address and location.</li>
      <li>a) Test and confirm conventional field device supervision of wiring via open circuit fault. b) Test and confirm active and supporting field device supervision via absence of the device.</li>
      <li>Confirm field device is free of damage.</li>
      <li>Confirm field device is free of foreign substance.</li>
      <li>Confirm field device mechanically supported independently of the wiring.</li>
      <li>Confirm field device protective dust shields or covers removed.</li>
      <li>Test and confirm that visible signal devices used to advise occupants that a fire emergency exists are turned off automatically when audible signals are silenced and turned on automatically when audible signals are reactivated. Exception: visible signal devices to advise occupants to not enter an area, or for a similar purpose, shall remain on until the fire alarm system is reset.</li>
      <li>End of line voltage to be recorded in the measurements column. CAUTION: The tests reported on this form do not include the actual operational test of ancillary devices.</li>
      <li>When testing manual stations, response time of signal to be confirmed in accordance with the 5 s requirement of Table 6.1.</li>
      <li>Smoke detectors that employ sounder bases or activate local audible signaling device(s), used in lieu of smoke alarms, to be tested to confirm local sounder operation and annunciation at the control panel, including visible device operation, as applicable, and individually recorded.</li>
      </ol></details>`,
    header: [{ key: 'bldg', label: 'Building name' }, { key: 'date', label: 'Date (M/D/Y)' }],
    columns: [
      { key: 'loc', label: 'Device location', w: '7rem', pre: true },
      { key: 'lbl', label: 'Annunciated device label / LCD text', w: '6rem', pre: true },
      { key: 'type', label: 'Device type (abbr.)', w: '5rem', pre: true },
      { key: 'svc', label: 'Requires service or missing', type: 'mark', w: '4.2rem', vert: true },
      { key: 'addr', label: 'Circuit number or device address', w: '5.5rem' },
      { key: 'zone', label: 'Annunciated fire zone', w: '5.5rem' },
      { key: 'inst', label: 'Correctly installed', type: 'mark', w: '4.2rem', vert: true },
      { key: 'meas', label: 'Measurements', w: '7rem' },
      { key: 'alarm', label: 'Alarm / activation confirmed', type: 'mark', w: '4.2rem', vert: true },
      { key: 'ann', label: 'Annunciator indication', type: 'mark', w: '4.2rem', vert: true },
      { key: 'sup', label: 'Supervised circuit trouble signal', type: 'mark', w: '4.2rem', vert: true },
      { key: 'ga', label: 'General alarm circuit (if applicable)', type: 'mark', w: '4.2rem', vert: true },
      { key: 'cmt', label: 'Comments', type: 'textarea', w: '11rem' }
    ],
    rows: [
      { loc: 'Zone 1', lbl: 'Z1', type: 'M' }, { loc: 'Zone 1', lbl: 'Z1', type: 'M' },
      { loc: 'Zone 1', lbl: 'Z1', type: 'S' }, { loc: 'Zone 1', lbl: 'Z1', type: 'S' }, { loc: 'Zone 1', lbl: 'Z1', type: 'S' },
      { loc: 'Zone 1', lbl: 'Z1', type: 'EOL' },
      { loc: 'Zone 1', lbl: 'NAC1', type: 'HV' },
      { loc: 'Zone 2', lbl: 'Z2', type: 'M' }, { loc: 'Zone 2', lbl: 'Z2', type: 'RHT' }, { loc: 'Zone 2', lbl: 'Z2', type: 'EOL' },
      { loc: 'Zone 2', lbl: 'NAC1', type: 'V' }, { loc: 'Zone 2', lbl: 'NAC1', type: 'EOL' },
      { loc: 'Zone 3', lbl: 'Z3', type: 'DS' }, { loc: 'Zone 3', lbl: 'Z3', type: 'EOL' },
      { loc: 'Zone 4', lbl: 'Z4', type: 'FS' }, { loc: 'Zone 4', lbl: 'Z4', type: 'EOL' },
      { loc: 'Zone 5', lbl: 'Z5', type: 'SS' }, { loc: 'Zone 5', lbl: 'Z5', type: 'EOL' }
    ],
    blankRowsForNew: 5
  },

  /* ---------------- 33.3 ---------------- */
  {
    id: 's33_3', num: '33.3', title: 'Subsequent Alarm (Alarm Resound) Control Panel Test Sheet', short: 'Subsequent Alarm (Resound)', type: 'table', repeatable: true,
    intro: '<p class="small">NOTE: Refer to 8.3.1(o). If signals re-activate following signal silence as a result of a fire alarm device located in the same NBC zone, a deficiency note is required – record the system deficiency in Section 28.2, Deficiencies. Where devices are added to an existing system which was designed and approved with a different sequence of re-sounding operation and the operation of the new devices conforms to the original sequence of operation, this may not be considered a deficiency.</p>',
    columns: [
      { key: 'iz', label: 'Initial fire alarm input zone – NBC zone designation where initial fire alarm condition was activated', w: '10rem' },
      { key: 'id', label: 'Field device label – fire alarm device used to initiate alarm signals', w: '9rem' },
      { key: 'sz', label: 'Subsequent alarm activation (following signal silence) – NBC zone designation', w: '10rem' },
      { key: 'sd', label: 'Field device label – subsequent device activated in same NBC zone following signal silence', w: '10rem' },
      { key: 'silent', label: 'Alarm signals remain silent', type: 'choice', options: YN, w: '8rem' }
    ],
    minRows: 4
  },

  /* ---------------- 33.4 ---------------- */
  {
    id: 's33_4', num: '33.4', title: 'Circuit Fault Tolerance Test Sheet', type: 'table', repeatable: true, addRowLabel: 'Add test line',
    intro: '<p class="small">NOTE: Refer to 6.4.4, 6.4.5, 6.4.6, 23.4(c). For each type of fault, record response time or indicate N/A.</p>',
    header: [{ key: 'bldg', label: 'Building name' }, { key: 'date', label: 'Date (M/D/Y)' }],
    columns: [
      { key: 'loc', label: 'Circuit fault test location – device location where circuit fault was introduced and description of affected NBC fire alarm zone or area', type: 'textarea', w: '14rem' },
      { key: 'short', label: 'Short', w: '5rem' },
      { key: 'open', label: 'Open', w: '5rem' },
      { key: 'ground', label: 'Ground', w: '5rem' },
      { key: 'iso', label: 'Isolation results – NBC zone or area where devices failed due to fault condition', type: 'textarea', w: '11rem' },
      { key: 'nonf', label: 'Non-faulted circuit location – individual device tested for operation in non-faulted zone or area', type: 'textarea', w: '11rem' },
      { key: 'pf', label: 'Pass / Fail', type: 'choice', options: ['Pass', 'Fail'], w: '8rem' }
    ],
    minRows: 5
  },

  /* ---------------- 33.5 ---------------- */
  {
    id: 's33_5', num: '33.5', title: 'Signaling Device Sound Level Measurement', short: 'Sound Level Measurement', type: 'table', repeatable: true, addRowLabel: 'Add measurement line',
    intro: '<p class="small">NOTE: Refer to 23.2, 23.4, 27.1(f). Device legends and notes are listed in 33.1, Field Device Testing – Legend and Notes.</p>',
    header: [{ key: 'bldg', label: 'Building name' }, { key: 'date', label: 'Date' }],
    columns: [
      { key: 'zone', label: 'Zone', w: '6rem' },
      { key: 'loc', label: 'Location', w: '12rem' },
      { key: 'amb', label: 'Ambient dBA', w: '6rem' },
      { key: 'alarm', label: 'Alarm signal dBA', w: '6rem' },
      { key: 'cmt', label: 'Comments', type: 'textarea', w: '14rem' }
    ],
    minRows: 5
  }
];

/* --------------------------------------------------------------------------
   INSTRUCTOR-ONLY CONTENT
   -------------------------------------------------------------------------- */
// Practical Exam Device Test Checklist (invigilator's sheet). Groupings were
// reconstructed from the two-column paper checklist – edit freely.
const DEVICE_CHECKLIST = [
  { g: 'Manual Stations', items: ['Test alarm by pulling the station lever, not by opening the station and operating the switch', 'Test for supervision'] },
  { g: 'Flow Switch', items: ['Test for alarm operation within 90 sec.', 'Test for supervision', 'Perform all EOL checks'] },
  { g: 'Rate of Rise Detector', items: ['Test alarm by heating the detector using the correct tool', 'Test for supervision'] },
  { g: 'Smoke Detector', items: ['Sensitivity testing (is it in range?)', 'Alarm test by smoke gas', 'Test for supervision'] },
  { g: 'End of Line', items: ['Is the cover labelled', 'Test for supervision', 'Shorting the terminals for alarm', 'Ground fault testing (negative and positive)', 'Measurement of DET cct voltage', 'Measurement of SIG cct voltage (activated)'] },
  { g: 'Strobe (Class B)', items: ['Test for alarm operation', 'Test for supervision', 'Ground fault testing (negative and positive)'] },
  { g: 'FSRC', items: ['Confirmed system is offline with FSRC', 'Confirmed trouble signal with FSRC', 'Confirmed supervisory signal with FSRC', 'Confirmed alarm signal with FSRC'] },
  { g: 'Duct Detector', items: ['Alarm test by smoke', 'Air pressure differential test', 'Sensitivity testing (is it in range?)', 'Test for supervision', 'Ground fault testing (negative and positive)', 'EOL is mounted inside device – check for label'] },
  { g: 'Sprinkler Valve', items: ['Test for supervisory alarm within 2 turns', 'Test for supervision'] },
  { g: 'dB Meter Test', items: ['Test for ambient', 'Test for alarm'] },
  { g: 'Battery Calculation', items: ['Test for voltage and current with main power supply on', 'Test for voltage and current with main power supply off', 'Test for voltage upon completion of test'] }
];

const CATS = {
  minor:        { label: 'Minor Issue',               crit: 'report', cls: 'c-minor' },
  major:        { label: 'Major Issue',               crit: 'report', cls: 'c-major' },
  missedDef:    { label: 'Missed Deficiency',         crit: 'report', cls: 'c-major' },
  missedTest:   { label: 'Missed Device Test',        crit: 'test',   cls: 'c-test' },
  habit:        { label: 'Incorrect Field Habit',     crit: 'test',   cls: 'c-test' },
  equip:        { label: 'Incorrect Test Equipment',  crit: 'test',   cls: 'c-equip' },
  catastrophic: { label: 'Catastrophic Failure',      crit: 'test',   cls: 'c-cat' },
  bonus:        { label: 'Valid Recommendation (Bonus)', crit: 'bonus', cls: 'c-bonus' },
  note:         { label: 'Comment Only (no deduction)', crit: 'note', cls: 'c-note' }
};

const RUBRIC = {
  test: {
    title: 'Testing Methodology',
    levels: [
      ['Performed all required tests on each device', 'Tested in the proper manner', 'Utilized the correct equipment for each test'],
      ['Missed no more than 2 required device tests', 'Demonstrated no more than 2 incorrect Field Habits', 'Utilized the correct equipment for each test'],
      ['Missed more than 2 required device tests', 'Demonstrated more than 2 incorrect Field Habits', 'Utilized the incorrect equipment for any test'],
      ['Catastrophic failure of a device or panel caused by technician']
    ]
  },
  report: {
    title: 'Report Filling',
    levels: [
      ['Verification Report completed with no more than 4 unique Minor Issues', 'System was flagged as deficient', 'All deficiencies were identified'],
      ['Verification Report has no more than 12 Minor Issues', 'No more than 1 unique Major Issue', 'No more than 2 missed deficiencies'],
      ['Verification Report has more than 12 unique Minor Issues', 'More than 1 unique Major Issue', 'Missed more than 2 deficiencies'],
      ['Passed a deficient system', 'Entire sections of Verification Report left blank', 'Missed all deficiencies in the system']
    ]
  }
};
const LEVEL_PTS = { 4: 50, 3: 40, 2: 30, 1: 0 };
const OVERALL = [
  { lvl: 4, range: '100–91', min: 91, text: 'Demonstrates a strong understanding of fire alarm systems and the verification inspection process.' },
  { lvl: 3, range: '90–80', min: 80, text: 'Demonstrates an adequate understanding of fire alarm and the verification inspection process.' },
  { lvl: 2, range: '79–60', min: 60, text: 'Demonstrates a need to further develop their knowledge of fire alarm and the verification inspection process. Further study and work experience is recommended.' },
  { lvl: 1, range: '59–0', min: 0, text: 'Caused a catastrophic failure on the system, was unable to complete the inspection, and/or passed a deficient system.' }
];

/* ==========================================================================
   UTILITIES
   ========================================================================== */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ESC_MAP[c]);
let _uc = 0;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7) + (_uc++).toString(36);
const hasVal = (v) => v !== undefined && v !== null && v !== '' && v !== false;
const entered = (v, def) => hasVal(v) && v !== def;
const trunc = (s, n) => (s.length > n ? s.slice(0, n - 1) + '\u2026' : s);
const SEC = {};
SCHEMA.forEach((s) => { SEC[s.id] = s; });
const attrQ = (v) => String(v).replace(/["\\]/g, '\\$&');

/* SHA-256 (pure JS so it also works from file:// and inside LMS iframes) */
const SHA_K = (() => {
  const k = []; let n = 2;
  const isPrime = (x) => { for (let d = 2; d * d <= x; d++) if (x % d === 0) return false; return true; };
  while (k.length < 64) { if (isPrime(n)) { const c = Math.cbrt(n); k.push(Math.floor((c - Math.floor(c)) * 4294967296) >>> 0); } n++; }
  return k;
})();
function sha256(str) {
  const bytes = new TextEncoder().encode(str);
  const l = bytes.length;
  const total = Math.ceil((l + 9) / 64) * 64;
  const buf = new Uint8Array(total);
  buf.set(bytes); buf[l] = 0x80;
  const dv = new DataView(buf.buffer);
  const bits = l * 8;
  dv.setUint32(total - 8, Math.floor(bits / 4294967296));
  dv.setUint32(total - 4, bits >>> 0);
  let H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const W = new Uint32Array(64);
  const rot = (x, n) => (x >>> n) | (x << (32 - n));
  for (let off = 0; off < total; off += 64) {
    for (let t = 0; t < 16; t++) W[t] = dv.getUint32(off + t * 4);
    for (let t = 16; t < 64; t++) {
      const s0 = rot(W[t - 15], 7) ^ rot(W[t - 15], 18) ^ (W[t - 15] >>> 3);
      const s1 = rot(W[t - 2], 17) ^ rot(W[t - 2], 19) ^ (W[t - 2] >>> 10);
      W[t] = (W[t - 16] + s0 + W[t - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let t = 0; t < 64; t++) {
      const S1 = rot(e, 6) ^ rot(e, 11) ^ rot(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + SHA_K[t] + W[t]) >>> 0;
      const S0 = rot(a, 2) ^ rot(a, 13) ^ rot(a, 22);
      const mj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + mj) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    H = [H[0] + a, H[1] + b, H[2] + c, H[3] + d, H[4] + e, H[5] + f, H[6] + g, H[7] + h].map((x) => x >>> 0);
  }
  return H.map((x) => x.toString(16).padStart(8, '0')).join('');
}

/* ==========================================================================
   STATE
   ========================================================================== */
let state = null;
const ui = { instructor: false, dirty: false, loadedByInstructor: false, lastAuto: null, lastSaved: null };

function newInstance(sec, additional) {
  const inst = { uid: uid(), v: {} };
  (sec.header || []).concat(sec.footer || []).forEach((f) => { if (f.def != null) inst.v['h.' + f.key] = f.def; });
  (sec.items || []).forEach((it) => {
    if (it.subhead) return;
    (it.extras || []).forEach((x) => { if (x.def != null) inst.v[it.k + '.' + x.key] = x.def; });
  });
  if (sec.type === 'table') {
    if (additional && sec.blankRowsForNew) {
      inst.rows = [];
      for (let n = 0; n < sec.blankRowsForNew; n++) inst.rows.push({ uid: uid() });
    } else {
      inst.rows = (sec.rows || []).map((r) => Object.assign({ uid: uid(), __sys: Object.assign({}, r) }, r));   // __sys = pre-printed values (not student entries)
    }
    while (inst.rows.length < (sec.minRows || 1)) inst.rows.push({ uid: uid() });
  }
  return inst;
}
function newMarking() {
  return {
    started: false,
    marks: [],
    checklist: {},
    flags: { passedDeficient: 'auto', sectionsBlank: 'auto', missedAllDef: 'auto' },
    overrides: { test: { level: 'auto', reason: '' }, report: { level: 'auto', reason: '' } },
    settings: { invigilator: '', examiner: '', verified: '', markDate: '', plantedDef: '', notes: '', invigComments: '' }
  };
}
function newState() {
  const s = { created: new Date().toISOString(), sections: {}, marking: newMarking() };
  SCHEMA.forEach((sec) => { s.sections[sec.id] = [newInstance(sec)]; });
  return s;
}
function normalizeState(s) {
  if (!s || typeof s !== 'object') throw new Error('File does not contain report data.');
  s.sections = s.sections || {};
  SCHEMA.forEach((sec) => {
    let arr = s.sections[sec.id];
    if (!Array.isArray(arr) || !arr.length) { s.sections[sec.id] = [newInstance(sec)]; return; }
    arr.forEach((inst) => {
      inst.uid = inst.uid || uid();
      inst.v = inst.v || {};
      if (sec.type === 'table') {
        inst.rows = Array.isArray(inst.rows) ? inst.rows : [];
        inst.rows.forEach((r) => { r.uid = r.uid || uid(); });
      }
    });
  });
  const cv = s.sections.cover[0].v;
  if (cv['h.name'] && !cv['h.first'] && !cv['h.last']) {   // files saved by v1.0/1.1 had one name field
    const nm = String(cv['h.name']).trim();
    if (nm.indexOf(',') > -1) { cv['h.last'] = nm.split(',')[0].trim(); cv['h.first'] = nm.split(',').slice(1).join(',').trim(); }
    else { const parts = nm.split(/\s+/); cv['h.last'] = parts.length > 1 ? parts.pop() : ''; cv['h.first'] = parts.join(' '); }
    delete cv['h.name'];
  }
  const d = newMarking();
  const m = s.marking || {};
  s.marking = {
    started: !!m.started,
    marks: Array.isArray(m.marks) ? m.marks : [],
    checklist: m.checklist && typeof m.checklist === 'object' ? m.checklist : {},
    flags: Object.assign(d.flags, m.flags || {}),
    overrides: {
      test: Object.assign(d.overrides.test, (m.overrides || {}).test || {}),
      report: Object.assign(d.overrides.report, (m.overrides || {}).report || {})
    },
    settings: Object.assign(d.settings, m.settings || {}),
    markedAt: m.markedAt || null
  };
  return s;
}
const getInst = (s, i) => (state.sections[s] || []).find((x) => x.uid === i);
function getVal(s, i, k, r) {
  const inst = getInst(s, i); if (!inst) return '';
  if (r) { const row = (inst.rows || []).find((x) => x.uid === r); return row ? row[k] : ''; }
  return inst.v[k];
}
function setVal(s, i, k, r, val) {
  const inst = getInst(s, i); if (!inst) return;
  if (r) { const row = (inst.rows || []).find((x) => x.uid === r); if (row) row[k] = val; }
  else inst.v[k] = val;
  markDirty();
}
function isMarked() {
  const m = state.marking;
  return !!(m.started || m.marks.length || Object.keys(m.checklist).some((k) => m.checklist[k] && m.checklist[k].res));
}
const readOnly = () => ui.instructor || isMarked();
const coverV = () => (state.sections.cover[0] || { v: {} }).v;
const studentFirst = () => (coverV()['h.first'] || '').trim();
const studentLast = () => (coverV()['h.last'] || '').trim();
const studentName = () => [studentFirst(), studentLast()].filter(Boolean).join(' ');
const studentReg = () => ((state.sections.cover[0] || { v: {} }).v['h.reg'] || '').trim();
const studentDate = () => ((state.sections.cover[0] || { v: {} }).v['h.date'] || '').trim();

/* ==========================================================================
   PERSISTENCE
   ========================================================================== */
let autoTimer = null;
function markDirty() {
  ui.dirty = true;
  clearTimeout(autoTimer);
  autoTimer = setTimeout(autosave, 700);
  updateStatus();
}
function wrap() { return { app: APP_ID, version: APP_VERSION, savedAt: new Date().toISOString(), data: state }; }
function autosave() {
  if (ui.loadedByInstructor) return;
  try { localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(wrap())); ui.lastAuto = new Date(); updateStatus(); } catch (e) { /* storage unavailable (e.g. LMS iframe) */ }
}
function readAutosave() {
  try {
    const raw = localStorage.getItem(AUTOSAVE_KEY); if (!raw) return null;
    const obj = JSON.parse(raw); if (obj.app !== APP_ID) return null;
    return normalizeState(obj.data);
  } catch (e) { return null; }
}
function clearAutosave() { try { localStorage.removeItem(AUTOSAVE_KEY); } catch (e) { /* ignore */ } }
function download(name, text) {
  const blob = new Blob([text], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
function fileBase() {
  return [fnPart(studentReg()) || 'NoTechNumber', fnPart(studentLast()) || 'NoLastName', fnPart(studentFirst()) || 'NoFirstName',
    'Practical', fnPart(studentDate()) || new Date().toISOString().slice(0, 10)].join('_');
}
function readJSONFile(file, cb) {
  const fr = new FileReader();
  fr.onload = () => {
    try {
      const obj = JSON.parse(fr.result);
      if (!obj || obj.app !== APP_ID || !obj.data) throw new Error('This is not a CFAA practical report file.');
      cb(normalizeState(obj.data));
    } catch (err) { alert('Could not open the file.\n\n' + err.message); }
  };
  fr.onerror = () => alert('The file could not be read.');
  fr.readAsText(file);
}

/* ==========================================================================
   RENDERING – FORM
   ========================================================================== */
function instSuffix(sec, idx, total) { return sec.repeatable && total > 1 ? ' (#' + (idx + 1) + ')' : ''; }
function secLabel(sec) { return (sec.num ? sec.num + ' ' : '') + (sec.short || sec.title); }
function marksFor(s, i, k) { return state.marking.marks.filter((m) => m.s === s && m.i === i && m.k === k); }

function flagBtn(s, i, k, label) {
  if (!ui.instructor) return '';
  const n = marksFor(s, i, k).length;
  return `<button type="button" class="flag${n ? ' has' : ''}" data-act="flag" data-s="${esc(s)}" data-i="${esc(i)}" data-k="${esc(k)}" data-label="${esc(label)}" title="Mark an error or leave a comment" aria-label="Mark error: ${esc(label)}">\u2691${n ? '<b>' + n + '</b>' : ''}</button>`;
}
function marksHTML(list) {
  if (!ui.instructor || !list.length) return '';
  return '<div class="marks">' + list.map((m) => {
    const c = CATS[m.cat] || CATS.note;
    return `<div class="mark ${c.cls}"><span class="badge">${esc(c.label)}${m.cat === 'bonus' ? ' +' + esc(m.pts) : ''}</span>${m.tag ? '<span class="tag">' + esc(m.tag) + '</span>' : ''}<span class="mc">${esc(m.comment)}</span><span class="mact"><button type="button" class="lnk" data-act="editMark" data-id="${esc(m.id)}">Edit</button><button type="button" class="lnk danger" data-act="delMark" data-id="${esc(m.id)}">Delete</button></span></div>`;
  }).join('') + '</div>';
}
function toggleGroup(s, i, k, opts, val, ro, r) {
  return '<div class="tg" role="group">' + opts.map((o) =>
    `<button type="button" class="tgb" data-act="opt" data-s="${esc(s)}" data-i="${esc(i)}" data-k="${esc(k)}"${r ? ` data-r="${esc(r)}"` : ''} data-val="${esc(o)}" aria-pressed="${val === o}"${ro ? ' disabled' : ''}>${esc(o)}</button>`
  ).join('') + '</div>';
}
function fieldsHTML(sec, inst, fields, ro, base) {
  if (!fields || !fields.length) return '';
  return '<div class="fields">' + fields.map((f) => {
    const k = 'h.' + f.key;
    const v = inst.v[k];
    const mk = sec.id + '|' + inst.uid + '|' + k;
    const fl = flagBtn(sec.id, inst.uid, k, base + ' \u2013 ' + f.label);
    const ms = marksFor(sec.id, inst.uid, k);
    const id = 'f_' + inst.uid + '_' + f.key;
    let ctl;
    if (f.type === 'choice') ctl = toggleGroup(sec.id, inst.uid, k, f.options, v, ro);
    else if (f.type === 'textarea') ctl = `<textarea id="${id}" rows="2" data-s="${sec.id}" data-i="${inst.uid}" data-k="${k}"${ro ? ' readonly' : ''}>${esc(v)}</textarea>`;
    else ctl = `<input id="${id}" type="${f.type === 'date' ? 'date' : f.type === 'number' ? 'number' : 'text'}" data-s="${sec.id}" data-i="${inst.uid}" data-k="${k}" value="${esc(v)}"${f.ph ? ` placeholder="${esc(f.ph)}"` : ''}${ro ? ' readonly' : ''}>`;
    return `<div class="fld${f.wide || f.type === 'choice' ? ' wide' : ''}${ms.length ? ' flagged' : ''}" data-mk="${esc(mk)}"><div class="fld-h"><label for="${id}">${esc(f.label)}</label>${fl}</div>${ctl}${marksHTML(ms)}</div>`;
  }).join('') + '</div>';
}
function itemsHTML(sec, inst, ro, base) {
  const items = sec.items || [];
  if (!items.length) return '';
  let h = `<table class="items"><colgroup><col class="c-code"><col><col class="c-opt">${ui.instructor ? '<col class="c-flag">' : ''}</colgroup><tbody>`;
  const cols = ui.instructor ? 4 : 3;
  items.forEach((it) => {
    if (it.subhead) { h += `<tr class="subhead"><td colspan="${cols}">${esc(it.subhead)}</td></tr>`; return; }
    const v = inst.v[it.k];
    const mk = sec.id + '|' + inst.uid + '|' + it.k;
    const ms = marksFor(sec.id, inst.uid, it.k);
    const label = base + ' \u2013 ' + (it.code ? 'Item ' + it.code + ': ' : '') + trunc(it.text, 80);
    let extras = '';
    if (it.extras.length) {
      extras = '<div class="extras">' + it.extras.map((x) => {
        const xk = it.k + '.' + x.key; const xv = inst.v[xk]; const id = 'x_' + inst.uid + '_' + xk.replace(/\W/g, '_');
        const ctl = x.type === 'textarea'
          ? `<textarea id="${id}" rows="2" data-s="${sec.id}" data-i="${inst.uid}" data-k="${xk}"${ro ? ' readonly' : ''}>${esc(xv)}</textarea>`
          : `<input id="${id}" type="text" data-s="${sec.id}" data-i="${inst.uid}" data-k="${xk}" value="${esc(xv)}"${ro ? ' readonly' : ''}>`;
        return `<div class="xf${x.type === 'textarea' ? ' full' : ''}"><label for="${id}">${esc(x.label)}</label>${ctl}</div>`;
      }).join('') + '</div>';
    }
    const blank = it.opts && !hasVal(v) ? ' blank' : '';
    h += `<tr class="item${ms.length ? ' flagged' : ''}${blank}" data-mk="${esc(mk)}"><td class="code">${esc(it.code)}</td><td class="txt">${esc(it.text)}${extras}</td><td class="opts">${it.opts ? toggleGroup(sec.id, inst.uid, it.k, it.opts, v, ro) : ''}</td>${ui.instructor ? '<td class="flagc">' + flagBtn(sec.id, inst.uid, it.k, label) + '</td>' : ''}</tr>`;
    if (ms.length) h += `<tr class="markrow"><td></td><td colspan="${cols - 1}">${marksHTML(ms)}</td></tr>`;
  });
  return h + '</tbody></table>';
}
function cellHTML(sec, inst, c, row, ri, ro) {
  const v = row[c.key];
  const d = `data-s="${sec.id}" data-i="${inst.uid}" data-r="${row.uid}" data-k="${c.key}"`;
  const lab = ` aria-label="${esc(c.label)} row ${ri + 1}"`;
  switch (c.type) {
    case 'auto': return `<span class="autonum">${ri + 1}</span>`;
    case 'textarea': return `<textarea rows="2" ${d}${lab}${ro ? ' readonly' : ''}>${esc(v)}</textarea>`;
    case 'check': return `<input type="checkbox" ${d}${lab}${v ? ' checked' : ''}${ro ? ' disabled' : ''}>`;
    case 'choice': return toggleGroup(sec.id, inst.uid, c.key, c.options, v, ro, row.uid);
    case 'mark': return `<select ${d}${lab}${ro ? ' disabled' : ''}>${MK.map((o) => `<option value="${esc(o)}"${(v || '') === o ? ' selected' : ''}>${o || '\u2014'}</option>`).join('')}</select>`;
    default: return `<input type="text" ${d}${lab} value="${esc(v)}"${ro ? ' readonly' : ''}>`;
  }
}
function rowPreview(sec, row) {
  const parts = sec.columns.filter((c) => c.type !== 'auto' && c.type !== 'check' && c.type !== 'mark').slice(0, 3).map((c) => row[c.key]).filter(hasVal);
  return parts.length ? ' (' + trunc(parts.join(' / '), 50) + ')' : '';
}
function gridHTML(sec, inst, ro, base) {
  const cols = sec.columns;
  const extra = (ui.instructor ? 1 : 0) + (ro ? 0 : 1);
  let h = '<div class="grid-wrap"><table class="grid"><thead><tr>' + cols.map((c) => `<th style="min-width:${c.w || '6rem'}"${c.vert ? ' class="vert"' : ''}>${esc(c.label)}</th>`).join('') +
    (ui.instructor ? '<th class="flagc" aria-label="Mark"></th>' : '') + (ro ? '' : '<th class="delc" aria-label="Remove"></th>') + '</tr></thead><tbody>';
  inst.rows.forEach((row, ri) => {
    const k = 'row:' + row.uid;
    const mk = sec.id + '|' + inst.uid + '|' + k;
    const ms = marksFor(sec.id, inst.uid, k);
    h += `<tr class="${ms.length ? 'flagged' : ''}" data-mk="${esc(mk)}">` + cols.map((c) => `<td class="t-${c.type || 'text'}">${cellHTML(sec, inst, c, row, ri, ro)}</td>`).join('') +
      (ui.instructor ? '<td class="flagc">' + flagBtn(sec.id, inst.uid, k, base + ' \u2013 Row ' + (ri + 1) + rowPreview(sec, row)) + '</td>' : '') +
      (ro ? '' : `<td class="delc"><button type="button" class="icon danger" data-act="delRow" data-s="${sec.id}" data-i="${inst.uid}" data-r="${row.uid}" title="Remove this line" aria-label="Remove line ${ri + 1}">\u00d7</button></td>`) + '</tr>';
    if (ms.length) h += `<tr class="markrow"><td colspan="${cols.length + extra}">${marksHTML(ms)}</td></tr>`;
  });
  h += '</tbody></table></div>';
  if (!ro) h += `<button type="button" class="btn ghost small" data-act="addRow" data-s="${sec.id}" data-i="${inst.uid}">+ ${esc(sec.addRowLabel || 'Add line')}</button>`;
  return h;
}
function instanceHTML(sec, inst, idx, total, ro) {
  const base = secLabel(sec) + instSuffix(sec, idx, total);
  const mk = sec.id + '|' + inst.uid + '|_sec';
  const ms = marksFor(sec.id, inst.uid, '_sec');
  let h = `<div class="inst${inst.v._none ? ' is-none' : ''}${ms.length ? ' flagged' : ''}" data-i="${inst.uid}" data-mk="${esc(mk)}">`;
  if (sec.repeatable || ui.instructor) {
    h += '<div class="inst-h">' + (sec.repeatable ? `<span class="inst-t">${esc(sec.instLabel || 'Section ' + sec.num)} #${idx + 1}</span>` : '<span class="inst-t"></span>') +
      '<span class="inst-a">' + (sec.repeatable && !ro && total > 1 ? `<button type="button" class="btn ghost small danger" data-act="delInst" data-s="${sec.id}" data-i="${inst.uid}">Remove this ${esc(sec.instLabel || 'section')}</button>` : '') +
      (ui.instructor ? `<span class="flag-l">Whole section</span>` + flagBtn(sec.id, inst.uid, '_sec', base + ' \u2013 whole section') : '') + '</span></div>';
  }
  h += marksHTML(ms);
  if (sec.none) h += `<label class="none"><input type="checkbox" data-s="${sec.id}" data-i="${inst.uid}" data-k="_none"${inst.v._none ? ' checked' : ''}${ro ? ' disabled' : ''}> ${esc(sec.none)}</label>`;
  h += '<div class="inst-body">';
  h += fieldsHTML(sec, inst, sec.header, ro, base);
  if (sec.type === 'table') h += gridHTML(sec, inst, ro, base);
  else h += itemsHTML(sec, inst, ro, base);
  h += fieldsHTML(sec, inst, sec.footer, ro, base);
  h += '</div></div>';
  return h;
}
function sectionHTML(sec) {
  const insts = state.sections[sec.id];
  const ro = readOnly();
  let h = `<section class="card sec" id="sec-${sec.id}"><header class="sec-h"><h2>${sec.num ? '<span class="num">' + esc(sec.num) + '</span>' : ''}${esc(sec.title)}</h2></header>${sec.intro || ''}`;
  insts.forEach((inst, idx) => { h += instanceHTML(sec, inst, idx, insts.length, ro); });
  if (sec.repeatable && !ro) h += `<button type="button" class="btn ghost" data-act="addInst" data-s="${sec.id}">+ Add another ${esc(sec.instLabel || 'section ' + sec.num)}</button>`;
  h += (sec.outro || '') + '</section>';
  return h;
}
function rerenderSection(id) {
  const el = document.getElementById('sec-' + id); if (!el) return;
  const t = document.createElement('div'); t.innerHTML = sectionHTML(SEC[id]);
  el.replaceWith(t.firstElementChild);
}

/* ==========================================================================
   RENDERING – NAV / STATUS
   ========================================================================== */
function renderNav() {
  let h = '';
  if (ui.instructor) {
    const ev = evidence();
    h += '<div class="nav-group"><div class="nav-t">Instructor</div>' +
      '<button type="button" class="nav-l" data-act="gotoEl" data-el="ip-panel">Instructor Panel</button>' +
      '<button type="button" class="nav-l" data-act="gotoEl" data-el="ip-check">Testing Methodology Sheet</button>' +
      `<button type="button" class="nav-l" data-act="gotoEl" data-el="ip-rubric">Marking Rubric <span class="cnt">${ev.length}</span></button></div>`;
  }
  h += '<div class="nav-group"><div class="nav-t">Verification Report</div>';
  SCHEMA.forEach((sec) => {
    const n = ui.instructor ? state.marking.marks.filter((m) => m.s === sec.id).length : 0;
    h += `<button type="button" class="nav-l" data-act="gotoEl" data-el="sec-${sec.id}">${sec.num ? '<span class="nnum">' + esc(sec.num) + '</span>' : ''}${esc(sec.short || sec.title)}${n ? ' <span class="cnt">' + n + '</span>' : ''}</button>`;
  });
  $('#nav').innerHTML = h + '</div>';
}
function updateStatus() {
  if (!state) return;
  const pn = $('#pdfNames'); if (pn) pn.innerHTML = pdfNamesHTML();
  const parts = [];
  parts.push('<b>Candidate:</b> ' + esc(studentName() || '\u2014'));
  parts.push(ui.instructor ? '<span class="pill inst">Instructor mode</span>' : '<span class="pill">Student mode</span>');
  if (state.system && state.system.title) parts.push('<b>System:</b> ' + esc(state.system.title));
  if (isMarked()) parts.push('<span class="pill warn">Marked</span>');
  if (ui.lastSaved) parts.push('File saved ' + ui.lastSaved.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  else if (ui.lastAuto && !ui.loadedByInstructor) parts.push('Autosaved ' + ui.lastAuto.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  if (ui.dirty && (ui.instructor || ui.loadedByInstructor)) parts.push('<span class="pill warn">Unsaved marking</span>');
  $('#status').innerHTML = parts.join(' &nbsp;\u00b7&nbsp; ');
  const banner = $('#banner');
  if (ui.instructor) {
    banner.className = 'banner inst';
    banner.innerHTML = '<b>Instructor mode.</b> Student entries are read-only. Select \u2691 beside any field, item, table line or whole section to record an error or comment \u2013 the rubric populates automatically.';
  } else if (isMarked()) {
    banner.className = 'banner warn';
    banner.innerHTML = '<b>This report has been marked and is locked.</b> It can only be reviewed or changed in instructor mode.';
  } else { banner.className = 'banner hidden'; banner.innerHTML = ''; }
}

/* ==========================================================================
   MARKING / RUBRIC LOGIC
   ========================================================================== */
const CL_RES = [['ok', '\u2713 Done'], ['missed', 'Missed'], ['habit', 'Incorrect method'], ['equip', 'Wrong equipment']];
const CL_MAP = { missed: 'missedTest', habit: 'habit', equip: 'equip' };
function evidence() {
  const list = state.marking.marks.map((m) => Object.assign({ src: 'form' }, m));
  DEVICE_CHECKLIST.forEach((g, gi) => g.items.forEach((t, ti) => {
    const e = state.marking.checklist[gi + '.' + ti];
    if (e && CL_MAP[e.res]) list.push({ id: 'cl:' + gi + '.' + ti, src: 'checklist', el: 'cl-' + gi + '-' + ti, cat: CL_MAP[e.res], label: 'Device Test Checklist \u2013 ' + g.g + ': ' + t, comment: e.comment || '', tag: '' });
  }));
  return list;
}
function uniq(list) {
  const set = new Set();
  list.forEach((m) => set.add(m.tag && m.tag.trim() ? 't:' + m.tag.trim().toLowerCase() : 'i:' + m.id));
  return set.size;
}
function instanceAnswered(sec, inst) {
  if (inst.v._none) return true;
  const b = inst.sysv || {};
  const f = (sec.header || []).concat(sec.footer || []).some((x) => entered(inst.v['h.' + x.key], b['h.' + x.key]));
  if (f) return true;
  if (sec.type === 'table') return inst.rows.some((r) => sec.columns.some((c) => !c.pre && c.type !== 'auto' && entered(r[c.key], (r.__sys || {})[c.key])));
  return (sec.items || []).some((it) => !it.subhead && ((it.opts && entered(inst.v[it.k], b[it.k])) || (it.extras || []).some((x) => entered(inst.v[it.k + '.' + x.key], b[it.k + '.' + x.key]))));
}
function blankSections() {
  const out = [];
  SCHEMA.forEach((sec) => {
    if (sec.noBlankCheck) return;
    const arr = state.sections[sec.id];
    arr.forEach((inst, idx) => { if (!instanceAnswered(sec, inst)) out.push(secLabel(sec) + (arr.length > 1 ? ' #' + (idx + 1) : '')); });
  });
  return out;
}
function compute() {
  const ev = evidence();
  const by = (c) => ev.filter((m) => m.cat === c);
  const n = {}; Object.keys(CATS).forEach((c) => { n[c] = uniq(by(c)); });
  const bonusPts = by('bonus').reduce((a, m) => a + (parseFloat(m.pts) || 0), 0);
  const s28 = state.sections.s28[0];
  const defsAns = s28 ? s28.v.defs || '' : '';
  const defRows = state.sections.s28_2.reduce((a, inst) => a + inst.rows.filter((r) => hasVal(r.def) || hasVal(r.dtype) || hasVal(r.dloc)).length, 0);
  const planted = parseInt(state.marking.settings.plantedDef, 10) || 0;
  const blanks = blankSections();
  const auto = {
    passedDeficient: {
      v: defsAns === 'No',
      why: defsAns === 'No' ? 'Student answered \u201cNo\u201d to \u201cDuring Verification, were any Deficiencies Identified?\u201d (Section 28).'
        : defsAns ? 'Student answered \u201c' + defsAns + '\u201d to deficiencies identified (Section 28).' : 'Deficiencies-identified question in Section 28 was not answered.'
    },
    sectionsBlank: {
      v: blanks.length > 0,
      why: blanks.length ? blanks.length + ' section(s) with no student entries: ' + blanks.join('; ') + '.' : 'No completely blank sections detected.'
    },
    missedAllDef: {
      v: planted > 0 && (n.missedDef >= planted || defRows === 0),
      why: planted > 0 ? n.missedDef + ' of ' + planted + ' planted deficiencies marked as missed; ' + defRows + ' deficiency line(s) entered in 28.2.'
        : 'Enter the number of planted deficiencies in the Instructor Panel to enable auto-detection.'
    }
  };
  const flags = {};
  Object.keys(auto).forEach((k) => { const f = state.marking.flags[k]; flags[k] = f === 'yes' ? true : f === 'no' ? false : auto[k].v; });
  const flaggedDeficient = defsAns === 'Yes';

  let tl; const tWhy = [];
  if (n.catastrophic > 0) { tl = 1; tWhy.push('Catastrophic failure recorded (' + n.catastrophic + ').'); }
  else if (n.missedTest > 2 || n.habit > 2 || n.equip > 0) {
    tl = 2;
    if (n.missedTest > 2) tWhy.push('Missed device tests: ' + n.missedTest + ' (more than 2).');
    if (n.habit > 2) tWhy.push('Incorrect field habits: ' + n.habit + ' (more than 2).');
    if (n.equip > 0) tWhy.push('Incorrect test equipment used: ' + n.equip + '.');
  } else if (n.missedTest > 0 || n.habit > 0) {
    tl = 3;
    if (n.missedTest) tWhy.push('Missed device tests: ' + n.missedTest + ' (no more than 2).');
    if (n.habit) tWhy.push('Incorrect field habits: ' + n.habit + ' (no more than 2).');
  } else { tl = 4; tWhy.push('No missed tests, incorrect field habits or incorrect equipment recorded.'); }

  let rl; const rWhy = [];
  if (flags.passedDeficient || flags.sectionsBlank || flags.missedAllDef) {
    rl = 1;
    if (flags.passedDeficient) rWhy.push('Passed a deficient system.');
    if (flags.sectionsBlank) rWhy.push('Entire section(s) of the report left blank.');
    if (flags.missedAllDef) rWhy.push('Missed all deficiencies in the system.');
  } else if (n.minor > 12 || n.major > 1 || n.missedDef > 2) {
    rl = 2;
    if (n.minor > 12) rWhy.push('Unique minor issues: ' + n.minor + ' (more than 12).');
    if (n.major > 1) rWhy.push('Unique major issues: ' + n.major + ' (more than 1).');
    if (n.missedDef > 2) rWhy.push('Missed deficiencies: ' + n.missedDef + ' (more than 2).');
  } else if (n.minor > 4 || n.major > 0 || n.missedDef > 0 || !flaggedDeficient) {
    rl = 3;
    if (n.minor > 4) rWhy.push('Unique minor issues: ' + n.minor + ' (5\u201312).');
    if (n.major > 0) rWhy.push('Unique major issues: ' + n.major + '.');
    if (n.missedDef > 0) rWhy.push('Missed deficiencies: ' + n.missedDef + '.');
    if (!flaggedDeficient) rWhy.push('System was not flagged as deficient in Section 28.');
  } else { rl = 4; rWhy.push('\u2264 4 unique minor issues, no major issues, system flagged deficient, no missed deficiencies.'); }

  const ov = state.marking.overrides;
  const tFinal = ov.test.level !== 'auto' ? +ov.test.level : tl;
  const rFinal = ov.report.level !== 'auto' ? +ov.report.level : rl;
  const testPts = LEVEL_PTS[tFinal], repPts = LEVEL_PTS[rFinal];
  const total = testPts + repPts;
  const final = Math.min(100, total + bonusPts);
  const overall = OVERALL.find((o) => final >= o.min);
  return { ev, n, bonusPts, auto, flags, tl, rl, tFinal, rFinal, tWhy, rWhy, testPts, repPts, total, final, overall, pass: final >= 80, defsAns, flaggedDeficient };
}

/* ==========================================================================
   RENDERING – INSTRUCTOR PAGES
   ========================================================================== */
function msetInput(key, label, type, extra) {
  const v = state.marking.settings[key] || '';
  const id = 'ms_' + key;
  const ctl = type === 'textarea' ? `<textarea id="${id}" rows="3" data-mset="${key}">${esc(v)}</textarea>`
    : `<input id="${id}" type="${type || 'text'}" data-mset="${key}" value="${esc(v)}"${extra || ''}>`;
  return `<div class="fld${type === 'textarea' ? ' wide' : ''}"><div class="fld-h"><label for="${id}">${esc(label)}</label></div>${ctl}</div>`;
}
function candTable() {
  const st = state.marking.settings;
  return `<table class="cand"><tbody>
    <tr><th>Candidate name</th><td>${esc(studentName() || '\u2014')}</td><th>CFAA number</th><td>${esc(studentReg() || '\u2014')}</td></tr>
    <tr><th>Invigilator name</th><td>${esc(st.invigilator || '\u2014')}</td><th>Date</th><td>${esc(st.markDate || studentDate() || '\u2014')}</td></tr>
  </tbody></table>`;
}
function panelHTML() {
  return `<section class="card ip" id="ip-panel"><header class="sec-h"><h2>Instructor Panel <span class="pill inst">Instructor only</span></h2></header>
  <div class="btnrow">
    <button type="button" class="btn" data-act="loadStudent">Load student file\u2026</button>
    <button type="button" class="btn" data-act="saveMarked">Save marked file</button>
    <button type="button" class="btn ghost" data-act="toggleBlank" aria-pressed="${document.body.classList.contains('hl-blank')}">Highlight unanswered items</button>
  </div>
  <div class="export">
    <div class="export-t">Export to PDF</div>
    <div class="btnrow">
      <button type="button" class="btn pdf" data-act="exportPDF" data-kind="report">PDF 1 \u2013 Verification Report</button>
      <button type="button" class="btn pdf" data-act="exportPDF" data-kind="test">PDF 2 \u2013 Testing Methodology (Internal Rubric)</button>
      <button type="button" class="btn pdf" data-act="exportPDF" data-kind="rubric">PDF 3 \u2013 Candidate Rubric</button>
    </div>
    <ul class="small fnames" id="pdfNames">${pdfNamesHTML()}</ul>
    <p class="small muted">Each button opens the print dialog with only that document and the file name above. Set the destination to <b>Save as PDF</b> (or <b>Microsoft Print to PDF</b>) and save. Turn on \u201cBackground graphics\u201d to keep the colour highlights.</p>
  </div>
  <div class="fields">
    ${msetInput('invigilator', 'Invigilator name')}
    ${msetInput('examiner', 'Examiner')}
    ${msetInput('verified', 'Candidate identity verified by')}
    ${msetInput('markDate', 'Marking date', 'date')}
    ${msetInput('plantedDef', 'Number of deficiencies planted on the test board', 'number', ' min="0" step="1"')}
    ${msetInput('notes', 'Examiner notes', 'textarea')}
  </div>
  <details class="pw"><summary>System files (systems folder)</summary>
    <p class="small">Students pick a system from the drop-down at the top of the report. Put system <code>.json</code> files in a folder named <code>systems</code> beside <code>index.html</code>. To create one, fill in the system information in a blank report and use <b>Save report</b>, then rename the file (the file name becomes the title in the list). Hosts that do not allow folder listing (such as Brightspace) also need a <code>systems.json</code> list in that folder:</p>
    <div class="btnrow"><button type="button" class="btn small" data-act="sysManifest">Create systems.json from a folder\u2026</button></div>
  </details>
  <details class="pw"><summary>Change instructor password</summary>
    <p class="small">Passwords are checked against a SHA-256 hash stored in <code>app.js</code>. Type a new password, then replace the value of <code>INSTRUCTOR_PASSWORD_HASH</code> in <code>app.js</code> with the generated hash and re-upload the file.</p>
    <div class="btnrow"><input type="password" id="newPw" placeholder="New password" aria-label="New password"><button type="button" class="btn small" data-act="genHash">Generate hash</button></div>
    <input type="text" id="newHash" readonly aria-label="Generated hash" placeholder="Hash appears here">
  </details></section>`;
}
function pdfNamesHTML() {
  return ['report', 'test', 'rubric'].map((k) => '<li><code>' + esc(pdfName(k)) + '.pdf</code></li>').join('');
}
function clResText(res) { const f = CL_RES.find((x) => x[0] === res); return f ? f[1] : 'Not recorded'; }
function testSummaryHTML() {
  const r = compute();
  const formTest = r.ev.filter((m) => m.src === 'form' && CATS[m.cat] && CATS[m.cat].crit === 'test');
  let done = 0, total = 0;
  DEVICE_CHECKLIST.forEach((g, gi) => g.items.forEach((t, ti) => { total++; const e = state.marking.checklist[gi + '.' + ti]; if (e && e.res) done++; }));
  const ov = state.marking.overrides.test;
  return `<h3>Testing Methodology Summary</h3>
    <div class="counts"><span>Tests recorded: <b>${done}</b> of ${total}</span><span>Missed device tests: <b>${r.n.missedTest}</b></span><span>Incorrect field habits: <b>${r.n.habit}</b></span><span>Incorrect equipment: <b>${r.n.equip}</b></span><span>Catastrophic failures: <b>${r.n.catastrophic}</b></span></div>
    <table class="cand"><tbody><tr><th>Testing Methodology level</th><td><b>Level ${r.tFinal}</b> \u2013 ${r.testPts}/50${ov.level !== 'auto' ? ' (instructor override' + (ov.reason ? ': ' + esc(ov.reason) : '') + ')' : ''}</td></tr>
    <tr><th>Basis</th><td>${esc(r.tWhy.join(' '))}</td></tr></tbody></table>
    ${formTest.length ? '<h3>Other testing observations (marked on the report)</h3>' + evidenceList(formTest, '') : ''}`;
}
function checklistHTML() {
  let h = `<section class="card ip" id="ip-check"><header class="sec-h"><h2>Practical Exam Device Test Checklist \u2013 Testing Methodology <span class="pill inst">Instructor only</span></h2></header>
  <div class="print-only" id="clCand">${candTable()}</div>
  <p class="small no-print">Record each test as you observe it. Results of <b>Missed</b>, <b>Incorrect method</b> (field habit) or <b>Wrong equipment</b> are added to the Testing Methodology rubric automatically, with your comment.</p><div class="cl-grid">`;
  DEVICE_CHECKLIST.forEach((g, gi) => {
    h += `<div class="cl-group"><h3>${esc(g.g)}</h3>`;
    g.items.forEach((t, ti) => {
      const id = gi + '.' + ti;
      const e = state.marking.checklist[id] || {};
      h += `<div class="cl-item${e.res && e.res !== 'ok' ? ' flagged' : ''}${e.res === 'ok' ? ' ok' : ''}" id="cl-${gi}-${ti}"><div class="cl-t">${esc(t)}</div><div class="tg sm no-print" role="group">` +
        CL_RES.map(([val, lab]) => `<button type="button" class="tgb" data-act="cl" data-id="${id}" data-val="${val}" aria-pressed="${e.res === val}">${lab}</button>`).join('') +
        `</div><div class="print-only cl-res" data-clres="${id}"><b>Result:</b> ${esc(clResText(e.res))}</div><input type="text" class="cl-cmt" data-cl="${id}" data-f="comment" value="${esc(e.comment || '')}" placeholder="Comment (appears on rubric)" aria-label="Comment for ${esc(t)}"></div>`;
    });
    h += '</div>';
  });
  return h + `</div><div id="clSummary">${testSummaryHTML()}</div></section>`;
}
function evidenceList(items, emptyText) {
  if (!items.length) return `<p class="empty">${esc(emptyText)}</p>`;
  return '<ol class="evid">' + items.map((m) => {
    const c = CATS[m.cat] || CATS.note;
    const go = m.src === 'checklist' ? `data-act="gotoEl" data-el="${esc(m.el)}"` : m.s === '_general' ? '' : `data-act="goto" data-s="${esc(m.s)}" data-i="${esc(m.i)}" data-k="${esc(m.k)}"`;
    const actions = m.src === 'form' ? `<span class="mact no-print"><button type="button" class="lnk" data-act="editMark" data-id="${esc(m.id)}">Edit</button><button type="button" class="lnk danger" data-act="delMark" data-id="${esc(m.id)}">Delete</button></span>` : '';
    return `<li><span class="badge ${c.cls}">${esc(c.label)}${m.cat === 'bonus' ? ' +' + esc(m.pts) : ''}</span> ${go ? `<button type="button" class="lnk loc" ${go}>${esc(m.label)}</button>` : `<span class="loc">${esc(m.label)}</span>`}${m.tag ? ' <span class="tag">' + esc(m.tag) + '</span>' : ''}${m.comment ? '<div class="ecmt">' + esc(m.comment) + '</div>' : ''}${actions}</li>`;
  }).join('') + '</ol>';
}
function rubricRow(key, R, autoLvl, finalLvl, pts, why) {
  const ov = state.marking.overrides[key];
  const cells = [4, 3, 2, 1].map((lv, idx) => `<td class="lv${finalLvl === lv ? ' sel' : ''}"><ul>${R.levels[idx].map((t) => '<li>' + esc(t) + '</li>').join('')}</ul></td>`).join('');
  return `<tr><th scope="row" class="crit">${esc(R.title)}</th>${cells}<td class="score"><b>${pts}</b>/50</td></tr>
  <tr class="why"><td colspan="6"><b>Auto level: ${autoLvl}</b> \u2013 ${esc(why.join(' '))}
    <span class="ovr"><label>Override <select data-ov="${key}" data-f="level">${['auto', '4', '3', '2', '1'].map((o) => `<option value="${o}"${ov.level === o ? ' selected' : ''}>${o === 'auto' ? 'Auto' : 'Level ' + o}</option>`).join('')}</select></label>
    <input type="text" data-ov="${key}" data-f="reason" value="${esc(ov.reason)}" placeholder="Reason for override" aria-label="Override reason"></span>
    ${ov.level !== 'auto' ? `<div class="ovnote">Level overridden by instructor to Level ${esc(ov.level)}${ov.reason ? ': ' + esc(ov.reason) : '.'}</div>` : ''}</td></tr>`;
}
function rubricHTML() {
  const r = compute();
  const st = state.marking.settings;
  const sel = (k) => state.marking.flags[k];
  const flagCtl = (k, label) => `<div class="l1flag${r.flags[k] ? ' on' : ''}"><label>${esc(label)} <select data-flagsel="${k}">${[['auto', 'Auto (' + (r.auto[k].v ? 'Yes' : 'No') + ')'], ['yes', 'Yes'], ['no', 'No']].map(([v, l]) => `<option value="${v}"${sel(k) === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label><div class="small">${esc(r.auto[k].why)}</div></div>`;
  const repCats = r.ev.filter((m) => CATS[m.cat] && CATS[m.cat].crit === 'report');
  const testCats = r.ev.filter((m) => CATS[m.cat] && CATS[m.cat].crit === 'test');
  const bonus = r.ev.filter((m) => m.cat === 'bonus');
  const notes = r.ev.filter((m) => m.cat === 'note');
  return `<section class="card ip rubric" id="ip-rubric"><header class="sec-h"><h2>CFAA Practical Exam \u2013 Marking Rubric <span class="pill inst">Instructor only</span></h2></header>
  ${candTable()}
  <div class="grid-wrap"><table class="rub"><thead><tr><th>Criteria</th><th>Level 4<br><span>50 pts</span></th><th>Level 3<br><span>40 pts</span></th><th>Level 2<br><span>30 pts</span></th><th>Level 1<br><span>0 pts</span></th><th>Score</th></tr></thead><tbody>
    ${rubricRow('test', RUBRIC.test, r.tl, r.tFinal, r.testPts, r.tWhy)}
    ${rubricRow('report', RUBRIC.report, r.rl, r.rFinal, r.repPts, r.rWhy)}
    <tr class="tot"><th colspan="5">Total</th><td><b>${r.total}</b>/100</td></tr>
    <tr class="tot"><th colspan="5">Bonus points for valid recommendations</th><td>+${r.bonusPts}</td></tr>
    <tr class="tot final"><th colspan="5">Practical Exam Final Mark (maximum 100) \u2013 ${r.pass ? '<span class="passmk">PASS</span>' : '<span class="failmk">BELOW 80% PASS MARK</span>'}</th><td><b>${r.final}</b>/100</td></tr>
  </tbody></table></div>
  <h3>Overall Assessment</h3>
  <div class="grid-wrap"><table class="overall"><thead><tr>${OVERALL.map((o) => `<th class="${r.overall.lvl === o.lvl ? 'sel' : ''}">${o.range}<br>Level ${o.lvl}</th>`).join('')}</tr></thead><tbody><tr>${OVERALL.map((o) => `<td class="${r.overall.lvl === o.lvl ? 'sel' : ''}">${esc(o.text)}</td>`).join('')}</tr></tbody></table></div>

  <h3>Testing Methodology \u2013 evidence</h3>
  <div class="counts"><span>Missed device tests: <b>${r.n.missedTest}</b></span><span>Incorrect field habits: <b>${r.n.habit}</b></span><span>Incorrect equipment: <b>${r.n.equip}</b></span><span>Catastrophic failures: <b>${r.n.catastrophic}</b></span></div>
  ${evidenceList(testCats, 'No testing methodology errors recorded.')}

  <h3>Report Filling \u2013 evidence</h3>
  <div class="counts"><span>Unique minor issues: <b>${r.n.minor}</b></span><span>Unique major issues: <b>${r.n.major}</b></span><span>Missed deficiencies: <b>${r.n.missedDef}</b></span><span>System flagged deficient: <b>${r.flaggedDeficient ? 'Yes' : 'No'}</b></span></div>
  <div class="l1"><div class="l1-t">Level 1 conditions</div>${flagCtl('passedDeficient', 'Passed a deficient system')}${flagCtl('sectionsBlank', 'Entire sections of the report left blank')}${flagCtl('missedAllDef', 'Missed all deficiencies in the system')}</div>
  ${evidenceList(repCats, 'No report filling errors recorded.')}

  <h3>Bonus \u2013 valid recommendations</h3>
  ${evidenceList(bonus, 'No bonus recommendations credited.')}
  <h3>Comments</h3>
  ${evidenceList(notes, 'No general comments.')}
  <div class="btnrow no-print"><button type="button" class="btn ghost small" data-act="addGeneral">+ Add mark not tied to a specific field</button></div>
  <div class="fields">${msetInput('invigComments', 'Invigilator comments', 'textarea')}</div>
  <div class="print-only sigs"><div>Invigilator signature: ______________________________</div><div>Date: ________________</div></div>
  <p class="small muted">Issue counts are unique: marks that share the same \u201cissue tag\u201d count once. Final mark is capped at 100.</p>
  </section>`;
}
function renderRubric() {
  const w = $('#rubricWrap'); if (w) w.innerHTML = rubricHTML();
  const s = $('#clSummary'); if (s) s.innerHTML = testSummaryHTML();
  const c = $('#clCand'); if (c) c.innerHTML = candTable();
}
function renderInstructor() {
  $('#instr').innerHTML = ui.instructor ? panelHTML() + checklistHTML() + '<div id="rubricWrap">' + rubricHTML() + '</div>' : '';
}
function renderAll() {
  document.body.classList.toggle('mode-instructor', ui.instructor);
  document.body.classList.toggle('locked', !ui.instructor && isMarked());
  const sb = $('#sysbar'); if (sb) sb.hidden = readOnly();
  $('#doc').innerHTML = SCHEMA.map(sectionHTML).join('');
  renderInstructor();
  renderNav();
  updateStatus();
}

/* ==========================================================================
   MODALS
   ========================================================================== */
function openModal(html, onOpen) {
  const m = $('#modal');
  $('#modalBody').innerHTML = html;
  m.hidden = false;
  document.body.classList.add('modal-open');
  if (onOpen) onOpen(m);
  const f = m.querySelector('[autofocus], input, select, textarea, button');
  if (f) setTimeout(() => f.focus(), 30);
}
function closeModal() {
  $('#modal').hidden = true;
  $('#modalBody').innerHTML = '';
  document.body.classList.remove('modal-open');
}
function loginModal() {
  openModal(`<h3 id="modalTitle">Instructor login</h3>
    <form id="loginForm" autocomplete="off"><label for="pw">Password</label><input type="password" id="pw" autofocus required>
    <p class="err" id="pwErr" role="alert" aria-live="polite"></p>
    <div class="btnrow end"><button type="button" class="btn ghost" data-act="closeModal">Cancel</button><button type="submit" class="btn">Unlock</button></div></form>`, () => {
    $('#loginForm').addEventListener('submit', (e) => {
      e.preventDefault();
      if (sha256($('#pw').value) === INSTRUCTOR_PASSWORD_HASH) {
        closeModal(); ui.instructor = true; renderAll(); toast('Instructor tools unlocked.');
      } else { $('#pwErr').textContent = 'Incorrect password.'; $('#pw').select(); }
    });
  });
}
function markModal(target, editId) {
  const existing = editId ? state.marking.marks.find((m) => m.id === editId) : null;
  const t = existing ? { s: existing.s, i: existing.i, k: existing.k, label: existing.label } : target;
  const others = existing ? [] : marksFor(t.s, t.i, t.k);
  const tags = Array.from(new Set(state.marking.marks.map((m) => (m.tag || '').trim()).filter(Boolean))).sort();
  const cur = existing || { cat: 'minor', tag: '', comment: '', pts: 1 };
  const opt = (c) => `<option value="${c}"${cur.cat === c ? ' selected' : ''}>${esc(CATS[c].label)}</option>`;
  openModal(`<h3 id="modalTitle">${existing ? 'Edit mark' : 'Mark error / comment'}</h3>
    <p class="target">${esc(t.label)}</p>
    ${others.length ? '<div class="existing"><div class="small"><b>Existing marks on this target</b></div>' + marksHTML(others) + '</div>' : ''}
    <form id="markForm">
      <label for="mCat">Category</label>
      <select id="mCat">
        <optgroup label="Report Filling">${opt('minor')}${opt('major')}${opt('missedDef')}</optgroup>
        <optgroup label="Testing Methodology">${opt('missedTest')}${opt('habit')}${opt('equip')}${opt('catastrophic')}</optgroup>
        <optgroup label="Other">${opt('bonus')}${opt('note')}</optgroup>
      </select>
      <div id="ptsWrap"${cur.cat === 'bonus' ? '' : ' hidden'}><label for="mPts">Bonus points</label><input type="number" id="mPts" min="0" step="0.5" value="${esc(cur.pts == null ? 1 : cur.pts)}"></div>
      <label for="mTag">Issue tag <span class="muted">(optional \u2013 marks sharing a tag count as one unique issue)</span></label>
      <input type="text" id="mTag" list="tagList" value="${esc(cur.tag)}" placeholder="e.g. Date format, EOL voltage not recorded">
      <datalist id="tagList">${tags.map((x) => '<option value="' + esc(x) + '">').join('')}</datalist>
      <label for="mCmt">Comment</label>
      <textarea id="mCmt" rows="4" autofocus>${esc(cur.comment)}</textarea>
      <p class="err" id="mErr" role="alert" aria-live="polite"></p>
      <div class="btnrow end"><button type="button" class="btn ghost" data-act="closeModal">Cancel</button><button type="submit" class="btn">${existing ? 'Save changes' : 'Add mark'}</button></div>
    </form>`, () => {
    $('#mCat').addEventListener('change', () => { $('#ptsWrap').hidden = $('#mCat').value !== 'bonus'; });
    $('#markForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const cat = $('#mCat').value;
      const comment = $('#mCmt').value.trim();
      const tag = $('#mTag').value.trim();
      let pts = parseFloat($('#mPts').value);
      if (cat === 'bonus' && (!isFinite(pts) || pts < 0)) { $('#mErr').textContent = 'Enter bonus points of 0 or more.'; return; }
      if (!comment && cat !== 'bonus') { $('#mErr').textContent = 'Please enter a comment so the rubric explains this mark.'; $('#mCmt').focus(); return; }
      pts = cat === 'bonus' ? Math.min(pts, 100) : undefined;
      if (existing) Object.assign(existing, { cat, comment, tag, pts, edited: new Date().toISOString() });
      else state.marking.marks.push({ id: uid(), s: t.s, i: t.i, k: t.k, label: t.label, cat, comment, tag, pts, at: new Date().toISOString() });
      state.marking.started = true;
      markDirty(); closeModal(); afterMarkChange(t.s);
    });
  });
}
function afterMarkChange(secId) {
  if (secId && SEC[secId]) rerenderSection(secId);
  renderRubric(); renderNav(); updateStatus();
}
let toastTimer = null;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}
function flash(el) {
  if (!el) return;
  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  el.classList.add('pulse'); setTimeout(() => el.classList.remove('pulse'), 1800);
}

/* ==========================================================================
   PDF EXPORT (print-to-PDF, one document per export)
   ========================================================================== */
const PDF_KINDS = {
  report: { cls: 'pdf-report', suffix: 'VIReport',        label: 'Verification Report' },
  test:   { cls: 'pdf-test',   suffix: 'InternalRubric',  label: 'Testing Methodology Sheet' },
  rubric: { cls: 'pdf-rubric', suffix: 'CandidateRubric', label: 'Candidate Rubric' }
};
/* File name format: TechnicianNumber_LastName_FirstName_<Type>_ExamDate
   Exam date comes from the Candidate Information page (YYYY-MM-DD).            */
const fnPart = (v) => String(v || '').trim().replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, '-');
function pdfName(kind) {
  const exam = studentDate() || state.marking.settings.markDate || '';
  return [fnPart(studentReg()) || 'NoTechNumber', fnPart(studentLast()) || 'NoLastName', fnPart(studentFirst()) || 'NoFirstName',
    PDF_KINDS[kind].suffix, fnPart(exam) || 'NoExamDate'].join('_');
}
function missingNameParts() {
  const miss = [];
  if (!studentReg()) miss.push('Technician number (CFAA Reg. No.)');
  if (!studentLast()) miss.push('Last name');
  if (!studentFirst()) miss.push('First name');
  if (!studentDate() && !state.marking.settings.markDate) miss.push('Exam date');
  return miss;
}
let pdfCleanup = null;
function exportPDF(kind) {
  const k = PDF_KINDS[kind]; if (!k || !ui.instructor) return;
  if (pdfCleanup) pdfCleanup();
  const miss = missingNameParts();
  if (miss.length && !confirm('The PDF file name will be incomplete. Missing on the Candidate Information page:\n\n\u2022 ' + miss.join('\n\u2022 ') + '\n\nFile name will be: ' + pdfName(kind) + '.pdf\n\nExport anyway?')) return;
  if (kind === 'test' || kind === 'rubric') renderRubric();
  const oldTitle = document.title;
  document.title = pdfName(kind);           // browsers use the title as the default PDF file name
  $('#printHead').textContent = 'CFAA Practical Exam \u2013 ' + k.label + (studentName() ? ' \u2013 ' + studentName() : '');
  const wasBlank = document.body.classList.contains('hl-blank');
  document.body.classList.remove('hl-blank');
  document.body.classList.add('pdf-mode', k.cls);
  let done = false;
  pdfCleanup = () => {
    if (done) return; done = true;
    document.body.classList.remove('pdf-mode', k.cls);
    if (wasBlank) document.body.classList.add('hl-blank');
    document.title = oldTitle;
    $('#printHead').textContent = 'CFAA Practical Exam \u2013 CAN/ULC-S537:2019 Fire Alarm System Verification Report';
    window.removeEventListener('afterprint', pdfCleanup);
    pdfCleanup = null;
  };
  window.addEventListener('afterprint', pdfCleanup);
  setTimeout(() => {
    window.print();
    // Fallback for browsers that do not fire afterprint reliably
    setTimeout(() => { if (pdfCleanup) pdfCleanup(); }, 1000);
  }, 60);
}

/* ==========================================================================
   SYSTEM FILES (pre-built system data imported into the active report)
   ========================================================================== */
const sysFiles = { list: [], local: {} };   // list: [{ id, title, url?|file? }]
const sysTitle = (name) => decodeURIComponent(String(name).split('/').pop()).replace(/\.json$/i, '');
function setSysMsg(msg) { const m = $('#sysMsg'); if (m) m.textContent = msg || ''; }
function fillSysSelect() {
  const sel = $('#sysSel'); if (!sel) return;
  const cur = sel.value;
  sel.innerHTML = '<option value="">' + (sysFiles.list.length ? '\u2014 Select a system \u2014' : '\u2014 No system files found \u2014') + '</option>' +
    sysFiles.list.map((f) => `<option value="${esc(f.id)}">${esc(f.title)}</option>`).join('');
  if (sysFiles.list.some((f) => f.id === cur)) sel.value = cur;
  $('#sysImport').disabled = !sel.value;
}
async function discoverSystems() {
  const found = [];
  const add = (href) => {
    const name = decodeURIComponent(href.split('?')[0].split('#')[0].split('/').pop());
    if (!/\.json$/i.test(name) || name.toLowerCase() === SYSTEMS_MANIFEST) return;
    const url = SYSTEMS_DIR + encodeURIComponent(name);
    if (!found.some((f) => f.url === url)) found.push({ id: 'u:' + url, title: sysTitle(name), url });
  };
  // 1) Optional manifest: ["File A.json", "File B.json"] or [{ "file": "...", "title": "..." }]
  try {
    const r = await fetch(SYSTEMS_DIR + SYSTEMS_MANIFEST, { cache: 'no-store' });
    if (r.ok) {
      const list = await r.json();
      (Array.isArray(list) ? list : list.files || []).forEach((x) => {
        const file = typeof x === 'string' ? x : x.file; if (!file) return;
        const url = SYSTEMS_DIR + encodeURIComponent(file);
        found.push({ id: 'u:' + url, title: (typeof x === 'object' && x.title) || sysTitle(file), url });
      });
    }
  } catch (e) { /* no manifest */ }
  // 2) Folder listing (works on servers with directory browsing enabled)
  if (!found.length) {
    try {
      const r = await fetch(SYSTEMS_DIR, { cache: 'no-store' });
      if (r.ok) {
        const html = await r.text();
        const re = /href\s*=\s*["']([^"']+\.json)["']/gi; let m;
        while ((m = re.exec(html))) add(m[1]);
      }
    } catch (e) { /* listing not available (file:// or host blocks it) */ }
  }
  found.sort((a, b) => a.title.localeCompare(b.title));
  const locals = sysFiles.list.filter((f) => f.file);
  sysFiles.list = found.concat(locals.filter((l) => !found.some((f) => f.title === l.title)));
  fillSysSelect();
  setSysMsg(found.length ? found.length + ' system file(s) found in the \u201c' + SYSTEMS_DIR.replace('/', '') + '\u201d folder.'
    : locals.length ? '' : 'Could not read the \u201c' + SYSTEMS_DIR.replace('/', '') + '\u201d folder automatically \u2013 use \u201cBrowse folder\u2026\u201d.');
}
function addLocalSystems(files) {
  const json = Array.from(files).filter((f) => /\.json$/i.test(f.name) && f.name.toLowerCase() !== SYSTEMS_MANIFEST);
  json.forEach((f) => {
    const id = 'f:' + (f.webkitRelativePath || f.name);
    sysFiles.local[id] = f;
    if (!sysFiles.list.some((x) => x.id === id)) sysFiles.list.push({ id, title: sysTitle(f.name), file: true });
  });
  sysFiles.list.sort((a, b) => a.title.localeCompare(b.title));
  fillSysSelect();
  setSysMsg(json.length ? json.length + ' system file(s) loaded from the selected folder.' : 'No .json files in that folder.');
}
function readSystemText(entry) {
  if (entry.url) return fetch(entry.url, { cache: 'no-store' }).then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); });
  const f = sysFiles.local[entry.id];
  return new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = () => rej(new Error('File could not be read.')); fr.readAsText(f); });
}
function reportHasEntries() {
  return SCHEMA.some((sec) => sec.id !== 'cover' && state.sections[sec.id].some((inst) => instanceAnswered(sec, inst)));
}
async function importSystem() {
  if (readOnly()) { alert('System data can only be imported into a report that has not been marked.'); return; }
  const entry = sysFiles.list.find((f) => f.id === $('#sysSel').value); if (!entry) return;
  let sys;
  try {
    const obj = JSON.parse(await readSystemText(entry));
    if (!obj || obj.app !== APP_ID || !obj.data) throw new Error('This is not a CFAA practical report / system file.');
    sys = normalizeState(obj.data);
    if (sys.marking.started || sys.marking.marks.length) throw new Error('This file contains instructor marking and cannot be used as a system file.');
  } catch (err) { alert('Could not import \u201c' + entry.title + '\u201d.\n\n' + err.message); return; }
  if (reportHasEntries() && !confirm('Import \u201c' + entry.title + '\u201d?\n\nThis replaces everything in the report sections (28 through 33.5) with the system data. The Candidate Information page is kept.')) return;
  SCHEMA.forEach((sec) => {
    if (sec.id === 'cover') return;
    state.sections[sec.id] = sys.sections[sec.id].map((inst) => {
      const n = { uid: uid(), v: Object.assign({}, inst.v) };
      delete n.v._none;
      n.sysv = Object.assign({}, n.v);              // baseline: imported values are not counted as student entries
      if (inst.v._none) n.v._none = inst.v._none;
      if (sec.type === 'table') n.rows = inst.rows.map((r) => {
        const row = Object.assign({}, r, { uid: uid() }); delete row.__sys;
        const base = Object.assign({}, row); delete base.uid; row.__sys = base;
        return row;
      });
      return n;
    });
  });
  state.system = { title: entry.title, importedAt: new Date().toISOString() };
  markDirty(); autosave(); renderAll(); window.scrollTo(0, 0);
  toast('System \u201c' + entry.title + '\u201d imported.');
}
function buildManifest(files) {
  const names = Array.from(files).map((f) => f.name).filter((n) => /\.json$/i.test(n) && n.toLowerCase() !== SYSTEMS_MANIFEST).sort();
  if (!names.length) { alert('No .json files found in that folder.'); return; }
  download(SYSTEMS_MANIFEST, JSON.stringify(names, null, 1));
  toast('systems.json created with ' + names.length + ' file(s). Place it in the systems folder.');
}

/* ==========================================================================
   ACTIONS
   ========================================================================== */
const ACTIONS = {
  opt(b) {
    if (readOnly()) return;
    const { s, i, k, r, val } = b.dataset;
    const nv = getVal(s, i, k, r) === val ? '' : val;
    setVal(s, i, k, r, nv);
    $$('.tgb', b.parentElement).forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.val === nv)));
    const tr = b.closest('tr.item'); if (tr) tr.classList.toggle('blank', !nv);
  },
  addInst(b) {
    if (readOnly()) return;
    const s = b.dataset.s; state.sections[s].push(newInstance(SEC[s], true)); markDirty(); rerenderSection(s);
    const insts = $$('#sec-' + s + ' .inst'); flash(insts[insts.length - 1]);
  },
  delInst(b) {
    if (readOnly()) return;
    const { s, i } = b.dataset; const arr = state.sections[s];
    if (arr.length < 2) return;
    if (!confirm('Remove this ' + (SEC[s].instLabel || 'section') + ' and everything entered in it?')) return;
    state.sections[s] = arr.filter((x) => x.uid !== i); markDirty(); rerenderSection(s);
  },
  addRow(b) {
    if (readOnly()) return;
    const inst = getInst(b.dataset.s, b.dataset.i); inst.rows.push({ uid: uid() }); markDirty(); rerenderSection(b.dataset.s);
    const rows = $$('#sec-' + b.dataset.s + ' .inst[data-i="' + attrQ(b.dataset.i) + '"] table.grid tbody tr'); const last = rows[rows.length - 1];
    if (last) { const f = last.querySelector('input,textarea,select'); if (f) f.focus(); }
  },
  delRow(b) {
    if (readOnly()) return;
    const { s, i, r } = b.dataset; const inst = getInst(s, i); const row = inst.rows.find((x) => x.uid === r);
    const filled = row && Object.keys(row).some((k) => k !== 'uid' && k !== '__sys' && hasVal(row[k]));
    if (filled && !confirm('Remove this line and its contents?')) return;
    inst.rows = inst.rows.filter((x) => x.uid !== r); markDirty(); rerenderSection(s);
  },
  flag(b) { if (ui.instructor) markModal({ s: b.dataset.s, i: b.dataset.i, k: b.dataset.k, label: b.dataset.label }); },
  editMark(b) { if (ui.instructor) markModal(null, b.dataset.id); },
  delMark(b) {
    if (!ui.instructor) return;
    const m = state.marking.marks.find((x) => x.id === b.dataset.id); if (!m) return;
    if (!confirm('Delete this mark?\n\n' + (CATS[m.cat] || CATS.note).label + ': ' + m.comment)) return;
    state.marking.marks = state.marking.marks.filter((x) => x.id !== m.id);
    markDirty(); afterMarkChange(m.s);
    if (!$('#modal').hidden) closeModal();
  },
  addGeneral() { if (ui.instructor) markModal({ s: '_general', i: '', k: '', label: 'General (not tied to a specific field)' }); },
  goto(b) {
    const el = document.querySelector('[data-mk="' + attrQ(b.dataset.s + '|' + b.dataset.i + '|' + b.dataset.k) + '"]') || document.getElementById('sec-' + b.dataset.s);
    flash(el);
  },
  gotoEl(b) { flash(document.getElementById(b.dataset.el)); },
  cl(b) {
    if (!ui.instructor) return;
    const id = b.dataset.id; const e = state.marking.checklist[id] || (state.marking.checklist[id] = {});
    e.res = e.res === b.dataset.val ? '' : b.dataset.val;
    state.marking.started = true; markDirty();
    $$('.tgb', b.parentElement).forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.val === e.res)));
    const box = b.closest('.cl-item'); box.classList.toggle('flagged', !!CL_MAP[e.res]); box.classList.toggle('ok', e.res === 'ok');
    const pr = box.querySelector('.cl-res'); if (pr) pr.innerHTML = '<b>Result:</b> ' + esc(clResText(e.res));
    renderRubric(); renderNav(); updateStatus();
  },
  closeModal() { closeModal(); },
  login() { loginModal(); },
  lock() {
    if (ui.loadedByInstructor) {
      if (ui.dirty && !confirm('You have unsaved marking on the loaded student file. Lock anyway and discard it?')) return;
      state = readAutosave() || newState(); ui.loadedByInstructor = false; ui.dirty = false; ui.lastSaved = null;
    }
    ui.instructor = false; document.body.classList.remove('hl-blank'); renderAll(); window.scrollTo(0, 0); toast('Instructor tools locked.');
  },
  newReport() {
    if (!ui.instructor && isMarked()) { if (!confirm('This report has been marked. Start a new, blank report? The marked report will be cleared from this browser (make sure it has been saved to a file).')) return; }
    else if (!confirm('Start a new blank report? Anything not saved to a file will be lost.')) return;
    state = newState(); ui.dirty = false; ui.lastSaved = null; ui.loadedByInstructor = false; clearAutosave(); renderAll(); window.scrollTo(0, 0);
  },
  saveStudent() {
    if (isMarked()) { alert('This report has been marked. Only an instructor can save it (Instructor mode \u2192 Save marked file).'); return; }
    if (!studentName() && !confirm('The student first and last name on the Candidate Information page are blank. Save anyway?')) return;
    state.savedAt = new Date().toISOString();
    download(fileBase() + '.json', JSON.stringify(wrap(), null, 1));
    ui.dirty = false; ui.lastSaved = new Date(); autosave(); updateStatus(); toast('Report saved to your downloads.');
  },
  loadDraft() { $('#fileStudent').value = ''; $('#fileStudent').click(); },
  loadStudent() {
    if (!ui.instructor) return;
    if (ui.dirty && ui.loadedByInstructor && !confirm('You have unsaved marking. Load another file and discard it?')) return;
    $('#fileInstructor').value = ''; $('#fileInstructor').click();
  },
  saveMarked() {
    if (!ui.instructor) return;
    state.marking.markedAt = new Date().toISOString();
    download(fileBase() + '_MARKED.json', JSON.stringify(wrap(), null, 1));
    ui.dirty = false; ui.lastSaved = new Date(); autosave(); updateStatus(); toast('Marked file saved to your downloads.');
  },
  print() { window.print(); },
  exportPDF(b) { exportPDF(b.dataset.kind); },
  sysImport() { importSystem(); },
  sysRefresh() { setSysMsg('Searching\u2026'); discoverSystems(); },
  sysBrowse() { $('#sysFolder').value = ''; $('#sysFolder').click(); },
  sysManifest() { if (ui.instructor) { $('#sysManifestFolder').value = ''; $('#sysManifestFolder').click(); } },
  toggleBlank(b) {
    const on = document.body.classList.toggle('hl-blank');
    b.setAttribute('aria-pressed', String(on));
  },
  genHash() {
    const pw = $('#newPw').value;
    if (pw.length < 6) { $('#newHash').value = 'Use at least 6 characters.'; return; }
    $('#newHash').value = sha256(pw); $('#newHash').select();
  }
};

/* ==========================================================================
   EVENT WIRING
   ========================================================================== */
function onField(e) {
  const t = e.target;
  const isToggleish = t.tagName === 'SELECT' || t.type === 'checkbox';
  if (e.type === 'input' && isToggleish) return;
  if (t.dataset.mset !== undefined) {
    if (!ui.instructor) return;
    state.marking.settings[t.dataset.mset] = t.value; markDirty();
    if (e.type === 'change' && t.dataset.mset !== 'invigComments') renderRubric();
    return;
  }
  if (t.dataset.cl) {
    if (!ui.instructor) return;
    const en = state.marking.checklist[t.dataset.cl] || (state.marking.checklist[t.dataset.cl] = {});
    en[t.dataset.f] = t.value; if (t.value) state.marking.started = true; markDirty();
    if (e.type === 'change') renderRubric();
    return;
  }
  if (t.dataset.ov) {
    if (!ui.instructor) return;
    state.marking.overrides[t.dataset.ov][t.dataset.f] = t.value; markDirty();
    if (e.type === 'change') renderRubric();
    return;
  }
  if (t.dataset.flagsel) {
    if (!ui.instructor) return;
    state.marking.flags[t.dataset.flagsel] = t.value; markDirty(); renderRubric(); return;
  }
  if (!t.dataset.s || !t.dataset.k) return;
  if (readOnly()) return;
  if (e.type === 'change' && !isToggleish) return;
  const val = t.type === 'checkbox' ? t.checked : t.value;
  setVal(t.dataset.s, t.dataset.i, t.dataset.k, t.dataset.r, val);
  if (t.dataset.k === '_none') { const inst = t.closest('.inst'); if (inst) inst.classList.toggle('is-none', !!val); }
  if (t.dataset.s === 'cover' && /^h\.(first|last|reg|date)$/.test(t.dataset.k)) updateStatus();
}

function init() {
  state = readAutosave();
  const restored = !!state;
  if (!state) state = newState();
  renderAll();
  if (restored) toast(isMarked() ? 'Restored the last report in this browser.' : 'Your autosaved draft has been restored.');

  const main = $('#main');
  main.addEventListener('input', onField);
  main.addEventListener('change', onField);
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b || b.disabled) return;
    const fn = ACTIONS[b.dataset.act];
    if (fn) { e.preventDefault(); fn(b); }
  });
  $('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#modal').hidden) closeModal(); });

  $('#sysSel').addEventListener('change', () => { $('#sysImport').disabled = !$('#sysSel').value; });
  $('#sysFolder').addEventListener('change', (e) => addLocalSystems(e.target.files));
  $('#sysManifestFolder').addEventListener('change', (e) => buildManifest(e.target.files));
  fillSysSelect(); discoverSystems();
  $('#fileStudent').addEventListener('change', (e) => {
    const f = e.target.files[0]; if (!f) return;
    readJSONFile(f, (s) => {
      if (s.marking.started || s.marking.marks.length) { alert('This file has been marked by an instructor and can only be opened in Instructor mode.'); return; }
      if (ui.dirty && !confirm('Replace the report currently on screen with this file?')) return;
      state = s; ui.dirty = false; ui.lastSaved = null; autosave(); renderAll(); window.scrollTo(0, 0);
      toast('Draft loaded' + (studentName() ? ' for ' + studentName() : '') + '.');
    });
  });
  $('#fileInstructor').addEventListener('change', (e) => {
    const f = e.target.files[0]; if (!f || !ui.instructor) return;
    readJSONFile(f, (s) => {
      state = s; ui.loadedByInstructor = true; ui.dirty = false; ui.lastSaved = null; renderAll(); window.scrollTo(0, 0);
      toast('Loaded report' + (studentName() ? ' for ' + studentName() : '') + '.');
    });
  });
  window.addEventListener('beforeunload', (e) => {
    if (ui.dirty && (ui.instructor || ui.loadedByInstructor || !ui.lastAuto)) { e.preventDefault(); e.returnValue = ''; }
  });
  $('#navToggle').addEventListener('click', () => {
    const open = document.body.classList.toggle('nav-open');
    $('#navToggle').setAttribute('aria-expanded', String(open));
  });
  $('#nav').addEventListener('click', (e) => { if (e.target.closest('.nav-l')) { document.body.classList.remove('nav-open'); $('#navToggle').setAttribute('aria-expanded', 'false'); } });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
