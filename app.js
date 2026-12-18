/* ==========================================================================
   CFAA Practical Exam – CAN/ULC-S537:2019 Verification Report (Digital)
   Bilingual (English / Canadian French)
   app.js  –  vanilla JavaScript, no external libraries.
   --------------------------------------------------------------------------
   INSTRUCTOR PASSWORD
   Stored as a SHA-256 hash below. To change it: log in, open
   "Instructor Panel" > "Change instructor password", generate a new hash and
   paste it into INSTRUCTOR_PASSWORD_HASH.
   ========================================================================== */
'use strict';
(function () {

const APP_ID = 'CFAA-S537-Practical';
const APP_VERSION = '1.7';
const EXAM_MINUTES = 120;                 // exam timer length
const INSTRUCTOR_PASSWORD_HASH = '2198a9ee4d8d3d759fee3e0178042e3085816af4b5fcc50c565f43bc0fbee4d3';
const AUTOSAVE_KEY = 'cfaa_s537_practical_autosave_v1';
const LANG_KEY = 'cfaa_s537_lang';
const SYSTEMS_DIR = 'systems/';            // folder (next to index.html) holding system .json files
const SYSTEMS_MANIFEST = 'systems.json';   // optional list of files inside SYSTEMS_DIR (needed on hosts without folder listing, e.g. Brightspace)

/* --------------------------------------------------------------------------
   FORM SCHEMA (English source text; French is supplied by the FR dictionary)
   Stored answer values are always the English option text, so saved files
   are language-independent.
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
      </ol></details>
      <details><summary>Exam purpose, equipment and procedure</summary>
      <p>The purpose of the exam is to perform a CAN/ULC-S537 verification on the test boards, which includes all panel and device tests. The verification report includes a legend and device page with all field device locations pre-entered. All device and panel literature is available, including a sequence of operation and riser drawing of the test system.</p>
      <p>You will be required to complete the CAN/ULC-S537 verification form and identify and record any deficiencies/recommendations, but will not be required to correct them.</p>
      <div class="cols2"><div><b>Equipment / Materials</b><ul class="tight"><li>Notifier fire alarm control unit</li><li>Demonstration boards</li><li>Screwdriver</li><li>Digital multimeter</li><li>SOLO test equipment</li><li>Sound level dB meter</li><li>Pressure differential meter</li></ul></div>
      <div><b>Test Documents</b><ul class="tight"><li>CAN/ULC Appendix C – Fire Alarm System Verification Report</li><li>CAN/ULC-S524 – Standard for Installation of Fire Alarm Systems</li><li>CAN/ULC-S537 – Standard for Verification of Fire Alarm Systems</li><li>System document binder including riser diagram, control panel and device literature</li></ul></div></div>
      <b>Exam Procedure</b><ol class="tight"><li>Review the exam panel and test board to be sure you understand the layout and operation.</li><li>Review the verification report and ask any questions you may have regarding the test equipment.</li><li>Perform a fire alarm system verification inspection.</li><li>Inform the invigilator when you have completed the examination.</li></ol>
      <p class="small"><b>SAIT Student Code of Conduct:</b> Academic dishonesty is considered an extremely serious academic offence. Reference Procedure AC.3.4.1 – Student Code of Conduct.</p>
      </details>`,
    header: [
      { key: 'first', label: 'First name' },
      { key: 'last', label: 'Last name' },
      { key: 'reg', label: 'CFAA Reg. No. (Trainee number)' },
      { key: 'date', label: 'Exam date', type: 'date' },
      { key: 'sig', label: 'Student signature (type full name)' }
    ],
    items: [
      I('', 'Have you read all of the instructions?', ['Yes'], [], 'read'),
      I('', 'Do you understand the instructions? (If not, now is the time to ask the invigilator.)', ['Yes'], [], 'understand')
    ]
  },
  {
    id: 'rcover', num: '', title: 'CAN/ULC-S537:2019-REV1 Fire Alarm System Verification Report', short: 'Report Cover',
    type: 'checklist', noBlankCheck: true,
    header: [
      { key: 'company', label: 'Company name' },
      { key: 'caddr', label: 'Company address' }
    ],
    items: []
  },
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
  {
    id: 's28_3', num: '28.3', title: 'Recommendations', type: 'table', noBlankCheck: true, addRowLabel: 'Add recommendation line',
    columns: [
      { key: '_n', label: '#', type: 'auto', w: '2.5rem' },
      { key: 'rec', label: 'Recommendation', type: 'textarea', w: '40rem' }
    ],
    minRows: 7
  },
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
  {
    id: 's32_6', num: '32.6', title: 'Large Scale Network Systems', type: 'checklist', repeatable: true,
    none: 'Section does not apply \u2013 this is not a large scale network system.',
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
  {
    id: 's33_1', num: '33.1', title: 'Field Device Testing – Legends and Notes', short: 'Device Legend', type: 'table', noBlankCheck: true, addRowLabel: 'Add legend line',
    intro: '<p class="small">Add additional line items for each additional type and/or model number of devices forming part of the fire alarm system as necessary to this legend. Refer to Section 13, Verification Procedure – Field Devices.</p>',
    columns: [
      { key: 'abbr', label: 'Device type', w: '5rem' },
      { key: 'desc', label: 'Description', w: '16rem', tr: true },
      { key: 'type', label: 'Type', w: '10rem' },
      { key: 'model', label: 'Model no.', w: '9rem' }
    ],
    rows: [
      { abbr: 'M', desc: 'Manual Station', type: 'Notifier', model: 'N-MPS-SC' },
      { abbr: 'RHT', desc: 'Heat Detector, Restorable', type: 'Thermoflex', model: 'CR135' },
      { abbr: 'HT', desc: 'Heat Detector, Non-restorable' },
      { abbr: 'S', desc: 'Smoke Detector', type: 'System Sensor', model: 'C2W-BA' },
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
      { key: 'svc', label: 'Requires service or missing', type: 'mark', w: '4.2rem' },
      { key: 'addr', label: 'Circuit number or device address', w: '5.5rem' },
      { key: 'zone', label: 'Annunciated fire zone', w: '5.5rem' },
      { key: 'inst', label: 'Correctly installed', type: 'mark', w: '4.2rem' },
      { key: 'meas', label: 'Measurements', w: '7rem' },
      { key: 'alarm', label: 'Alarm / activation confirmed', type: 'mark', w: '4.2rem' },
      { key: 'ann', label: 'Annunciator indication', type: 'mark', w: '4.2rem' },
      { key: 'sup', label: 'Supervised circuit trouble signal', type: 'mark', w: '4.2rem' },
      { key: 'ga', label: 'General alarm circuit (if applicable)', type: 'mark', w: '4.2rem' },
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
  {
    id: 's33_4', num: '33.4', title: 'Circuit Fault Tolerance Test Sheet', type: 'table', repeatable: true, addRowLabel: 'Add test line',
    none: 'Section does not apply \u2013 no circuit fault tolerance testing is required on this system.',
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
   CANADIAN FRENCH TRANSLATIONS (keyed by the English source text)
   ========================================================================== */
const FR = {
 "CFAA Practical Exam – Candidate Information": "Examen pratique ACAI – Renseignements sur le candidat",
 "Candidate Info": "Renseignements du candidat",
 "First name": "Prénom",
 "Last name": "Nom de famille",
 "CFAA Reg. No. (Technician number)": "N° d’inscription ACAI (numéro de technicien)",
 "Exam date": "Date de l’examen",
 "Student signature (type full name)": "Signature de l’étudiant (tapez le nom complet)",
 "Have you read all of the instructions?": "Avez-vous lu toutes les instructions?",
 "Yes": "Oui",
 "Do you understand the instructions? (If not, now is the time to ask the invigilator.)": "Comprenez-vous les instructions? (Sinon, c’est le moment de poser vos questions au surveillant.)",
 "CAN/ULC-S537:2019-REV1 Fire Alarm System Verification Report": "Rapport de vérification du réseau avertisseur d’incendie CAN/ULC-S537:2019-RÉV1",
 "Report Cover": "Page couverture du rapport",
 "Company name": "Nom de l’entreprise",
 "Company address": "Adresse de l’entreprise",
 "Fire Alarm System Verification Report": "Rapport de vérification du réseau avertisseur d’incendie",
 "Verification date (DD/MMM/YYYY)": "Date de la vérification (JJ/MMM/AAAA)",
 "DD/MMM/YYYY": "JJ/MMM/AAAA",
 "Report revision date (DD/MMM/YYYY)": "Date de révision du rapport (JJ/MMM/AAAA)",
 "Building name": "Nom du bâtiment",
 "Address, city, province, postal code": "Adresse, ville, province, code postal",
 "Building owner or representative's name": "Nom du propriétaire du bâtiment ou de son représentant",
 "Building permit no. (if applicable)": "N° de permis de construction (s’il y a lieu)",
 "Electrical permit no. (if applicable)": "N° de permis d’électricité (s’il y a lieu)",
 "System manufacturer": "Fabricant du réseau",
 "Model number": "Numéro de modèle",
 "System provides": "Le réseau assure",
 "Single stage operation": "Un fonctionnement à signal unique",
 "Two stage operation": "Un fonctionnement à double signal",
 "Other": "Autre",
 "Other (describe special operation)": "Autre (décrire le fonctionnement particulier)",
 "This report comprises of ___ pages": "Le présent rapport comprend ___ pages",
 "The entire fire alarm system has been verified in accordance with CAN/ULC-S537, Standard for Verification of Fire Alarm Systems.": "L’ensemble du réseau avertisseur d’incendie a été vérifié conformément à la norme CAN/ULC-S537, Norme sur la vérification des réseaux avertisseurs d’incendie.",
 "No": "Non",
 "This is a partial verification for a partial occupancy.": "Il s’agit d’une vérification partielle pour une occupation partielle.",
 "This is a partial verification for a fire alarm system that has been replaced in stages.": "Il s’agit d’une vérification partielle d’un réseau avertisseur d’incendie remplacé par étapes.",
 "This is a verification of a portion of an existing fire alarm system verified in accordance with Section 27, System Modifications.": "Il s’agit de la vérification d’une partie d’un réseau avertisseur d’incendie existant, vérifiée conformément à l’article 27, Modifications du réseau.",
 "Installed in accordance with the design and CAN/ULC-S524, Standard for Installation of Fire Alarm Systems. (If \"No\", provide explanation below)": "Installé conformément à la conception et à la norme CAN/ULC-S524, Norme sur l’installation des réseaux avertisseurs d’incendie. (Si « Non », fournir une explication ci-dessous)",
 "Explanation": "Explication",
 "Record Edition of CAN/ULC-S524 to which this system was verified:": "Indiquer l’édition de la norme CAN/ULC-S524 selon laquelle ce réseau a été vérifié :",
 "Edition": "Édition",
 "Record Edition of Building Code in effect in the Jurisdiction applicable for the Design:": "Indiquer l’édition du code du bâtiment en vigueur dans le territoire de compétence applicable à la conception :",
 "Record Edition of CEC (Canadian Electrical Code) in effect for the Design:": "Indiquer l’édition du CCE (Code canadien de l’électricité) en vigueur pour la conception :",
 "The fire alarm system documentation is on site (per Section 29, Documentation).": "La documentation du réseau avertisseur d’incendie se trouve sur place (selon l’article 29, Documentation).",
 "The fire alarm system sequence of operation specified in the design is confirmed and documentation is provided on site (per Section 29, Documentation).": "La séquence de fonctionnement du réseau avertisseur d’incendie précisée dans la conception est confirmée et la documentation est fournie sur place (selon l’article 29, Documentation).",
 "The fire alarm system is connected to a fire signal receiving centre.": "Le réseau avertisseur d’incendie est relié à un centre de réception des signaux d’incendie.",
 "If connected, indicate the fire signal receiving centre": "S’il est relié, indiquer le centre de réception des signaux d’incendie",
 "The fire alarm system is fully functional (if \"No\" or N/A, provide comments below).": "Le réseau avertisseur d’incendie est entièrement fonctionnel (si « Non » ou S.O., fournir des commentaires ci-dessous).",
 "N/A": "S.O.",
 "Comments:": "Commentaires :",
 "Comments": "Commentaires",
 "A copy of this report will be given to the following, who is the owner or owner's representative for this building:": "Une copie du présent rapport sera remise à la personne suivante, qui est le propriétaire ou le représentant du propriétaire de ce bâtiment :",
 "Name": "Nom",
 "During Verification, were any Deficiencies Identified? (See 28.2, if applicable)": "Des déficiences ont-elles été relevées pendant la vérification? (Voir 28.2, s’il y a lieu)",
 "As of the following Date (M/D/Y) all identified Deficiencies have been corrected:": "À la date suivante (M/J/A), toutes les déficiences relevées ont été corrigées :",
 "Date (M/D/Y)": "Date (M/J/A)",
 "During Verification, were any Recommendations Identified? (See 28.3, if applicable)": "Des recommandations ont-elles été formulées pendant la vérification? (Voir 28.3, s’il y a lieu)",
 "Person Responsible for the Verification Report": "Personne responsable du rapport de vérification",
 "Verifier": "Vérificateur",
 "Printed name of verifier": "Nom du vérificateur en lettres moulées",
 "Registration / ID number": "N° d’inscription / d’identification",
 "Signature (type full name)": "Signature (tapez le nom complet)",
 "Company conducting test": "Entreprise effectuant l’essai",
 "Company phone number": "Numéro de téléphone de l’entreprise",
 "Deficiencies": "Déficiences",
 "Add deficiency line": "Ajouter une ligne de déficience",
 "I understand that all Deficiencies noted in the table above have been corrected": "Je comprends que toutes les déficiences indiquées dans le tableau ci-dessus ont été corrigées",
 "Building Owner / Owner's Representative name": "Nom du propriétaire du bâtiment / de son représentant",
 "Building Owner / Owner's Representative signature": "Signature du propriétaire du bâtiment / de son représentant",
 "Date of signature": "Date de la signature",
 "Item #": "N° d’élément",
 "Device type": "Type de dispositif",
 "Device location": "Emplacement du dispositif",
 "Deficiency": "Déficience",
 "CAN/ULC-S537 standard reference clause": "Article de référence de la norme CAN/ULC-S537",
 "Date corrected (M/D/Y)": "Date de correction (M/J/A)",
 "Work order or reference no.": "N° de bon de travail ou de référence",
 "Company which corrected deficiency": "Entreprise ayant corrigé la déficience",
 "Technician name & certificate no.": "Nom du technicien et n° de certificat",
 "Recommendations": "Recommandations",
 "Add recommendation line": "Ajouter une ligne de recommandation",
 "#": "N°",
 "Recommendation": "Recommandation",
 "Documentation": "Documentation",
 "Instructions for resetting the system and silencing alarm signals.": "Instructions pour réenclencher le réseau et mettre en sourdine les signaux d’alarme.",
 "Instructions for silencing the trouble signal and action to be taken when the trouble signal sounds.": "Instructions pour mettre en sourdine le signal de dérangement et mesures à prendre lorsque le signal de dérangement retentit.",
 "Description of the function of each operating control and indicator on the fire alarm unit.": "Description de la fonction de chaque commande et de chaque voyant de l’unité de contrôle du réseau avertisseur d’incendie.",
 "Description of the area or fire zone protected by each alarm detection circuit (this may be in the form of a list or plan drawing).": "Description de l’aire ou de la zone d’alarme protégée par chaque circuit de détection d’alarme (peut prendre la forme d’une liste ou d’un plan).",
 "Description of alarm signal operation.": "Description du fonctionnement du signal d’alarme.",
 "Description of ancillary equipment controlled by the fire alarm system.": "Description de l’équipement auxiliaire commandé par le réseau avertisseur d’incendie.",
 "In systems that provide logical control of a smoke control system, documentation is on site and includes a sequence of operation of the smoke control system.": "Dans les réseaux qui assurent la commande logique d’un système de contrôle des fumées, la documentation se trouve sur place et comprend une séquence de fonctionnement du système de contrôle des fumées.",
 "Building diagrams are on site that clearly indicate the type and location of all smoke-control equipment (fans, dampers, etc.).": "Des plans du bâtiment se trouvent sur place et indiquent clairement le type et l’emplacement de tout l’équipement de contrôle des fumées (ventilateurs, registres, etc.).",
 "Description of fire alarm system: i) Sequence of operation (see 5.9)": "Description du réseau avertisseur d’incendie : i) Séquence de fonctionnement (voir 5.9)",
 "ii) Operating instructions (see 5.9)": "ii) Instructions d’utilisation (voir 5.9)",
 "iii) Description of each type of field device": "iii) Description de chaque type de dispositif de terrain",
 "iv) Details of input to programmed output functions for programmed systems;": "iv) Détails des fonctions entrée-sortie programmées pour les réseaux programmés;",
 "v) Connection to a fire signal receiving centre, if required by applicable codes and regulations;": "v) Raccordement à un centre de réception des signaux d’incendie, si les codes et règlements applicables l’exigent;",
 "vi) Previous verification report(s) if applicable;": "vi) Rapport(s) de vérification antérieur(s), s’il y a lieu;",
 "vii) The as-built drawings of the building fire alarm system (See Annex D.)": "vii) Les dessins d’après exécution du réseau avertisseur d’incendie du bâtiment (voir l’annexe D.)",
 "viii) Copy of the site specific software (if applicable)": "viii) Copie du logiciel propre au site (s’il y a lieu)",
 "Indicate location and format of documentation:": "Indiquer l’emplacement et le format de la documentation :",
 "Location / format": "Emplacement / format",
 "Individual Field Device, Related Circuits and Circuit Fault Tolerance – Test and Inspection": "Dispositifs de terrain individuels, circuits connexes et tolérance aux défauts des circuits – Essai et inspection",
 "Field Device & Circuits": "Dispositifs de terrain et circuits",
 "Correct field termination, conductor type and wire gauge, in accordance with CSA C22.1, Canadian Electrical Code, Section 32.": "Raccordement sur le terrain, type de conducteur et calibre des fils conformes à la norme CSA C22.1, Code canadien de l’électricité, section 32.",
 "Correct field termination, conductor type and wire gauge, in accordance with equipment manufacturer's installation instructions at all system termination points.": "Raccordement sur le terrain, type de conducteur et calibre des fils conformes aux instructions d’installation du fabricant de l’équipement à tous les points de raccordement du réseau.",
 "Correct circuit polarities.": "Polarités des circuits correctes.",
 "An open circuit fault on a conventional device circuit causes a trouble signal.": "Un défaut de circuit ouvert sur un circuit de dispositifs conventionnels déclenche un signal de dérangement.",
 "Removal of any active or supporting field device circuit causes a trouble signal.": "Le retrait de tout circuit de dispositif de terrain actif ou de soutien déclenche un signal de dérangement.",
 "One contact device and one non-contact device tested for operation and annunciation at the control unit or transponder, when using a field verifying device.": "Un dispositif à contact et un dispositif sans contact ont été essayés pour le fonctionnement et l’annonce à l’unité de contrôle ou au transpondeur, lors de l’utilisation d’un dispositif de vérification sur le terrain.",
 "Class A circuits serving conventional field devices tested for the capability of providing an alarm signal on each side of an open circuit fault condition at an electrically remote point in the circuit.": "Les circuits de classe A desservant des dispositifs de terrain conventionnels ont été essayés quant à leur capacité à produire un signal d’alarme de chaque côté d’un défaut de circuit ouvert à un point électriquement éloigné du circuit.",
 "Ground fault indications occur when tested at the electrically furthest field device, and do not result in normal to off-normal status change conditions.": "Les indications de défaut à la terre se produisent lors de l’essai au dispositif de terrain électriquement le plus éloigné et n’entraînent pas de changement d’état de normal à anormal.",
 "Field device at the electrically furthest point from the power source (in every circuit) receives rated power in accordance with manufacturer's specifications.": "Le dispositif de terrain situé au point électriquement le plus éloigné de la source d’alimentation (dans chaque circuit) reçoit la puissance nominale conformément aux spécifications du fabricant.",
 "Replaceable over-current devices are of correct rating.": "Les dispositifs de protection contre les surintensités remplaçables ont la bonne valeur nominale.",
 "Where multiple strand optical fibre cable is not dedicated to the fire alarm system, the fire alarm system continues to function as required despite any impairment to other systems which share the cable.": "Lorsqu’un câble à fibres optiques multibrins n’est pas réservé au réseau avertisseur d’incendie, le réseau avertisseur d’incendie continue de fonctionner comme prévu malgré toute défaillance des autres systèmes qui partagent le câble.",
 "Confirm circuit fault tolerance operation under OPEN CIRCUIT FAULT conditions (Record individual operation in 33.2, Individual Device Record and 33.4, Circuit Fault Tolerance Test Sheet).": "Confirmer la tolérance aux défauts des circuits en condition de DÉFAUT DE CIRCUIT OUVERT (consigner le fonctionnement individuel dans 33.2, Registre des dispositifs individuels, et 33.4, Fiche d’essai de tolérance aux défauts des circuits).",
 "Confirm circuit fault tolerance operation under SHORT CIRCUIT FAULT conditions (Record individual operation in 33.2, Individual Device Record and 33.4, Circuit Fault Tolerance Test Sheet).": "Confirmer la tolérance aux défauts des circuits en condition de DÉFAUT DE COURT-CIRCUIT (consigner le fonctionnement individuel dans 33.2, Registre des dispositifs individuels, et 33.4, Fiche d’essai de tolérance aux défauts des circuits).",
 "Confirm circuit fault tolerance operation under GROUND FAULT conditions (Record individual operation in 33.2, Individual Device Record and 33.4, Circuit Fault Tolerance Test Sheet).": "Confirmer la tolérance aux défauts des circuits en condition de DÉFAUT À LA TERRE (consigner le fonctionnement individuel dans 33.2, Registre des dispositifs individuels, et 33.4, Fiche d’essai de tolérance aux défauts des circuits).",
 "Where suite fault isolators are provided, confirm in-suite signal circuit fault tolerance operation under SHORT CIRCUIT FAULT conditions (Record individual operation in 33.2 and 33.4).": "Lorsque des isolateurs de défaut de suite sont installés, confirmer la tolérance aux défauts du circuit de signalisation dans la suite en condition de DÉFAUT DE COURT-CIRCUIT (consigner le fonctionnement individuel dans 33.2 et 33.4).",
 "Under an alarm condition, confirm device operation on the source side of each shorted residential suite isolation module. (Confirm individual operation in 33.2 and 33.4).": "En condition d’alarme, confirmer le fonctionnement des dispositifs du côté source de chaque module d’isolation de suite résidentielle en court-circuit. (Confirmer le fonctionnement individuel dans 33.2 et 33.4).",
 "Where voice communication systems are used to broadcast messages not related to life safety (e.g., general paging), fault detection for signaling busses or circuits is maintained while broadcasting. (Confirm operation in 32.4, Non-life Safety Message Circuit Supervision Test).": "Lorsque des systèmes de communication phonique servent à diffuser des messages non liés à la sécurité des personnes (p. ex. radiomessagerie générale), la détection des défauts des bus ou circuits de signalisation est maintenue pendant la diffusion. (Confirmer le fonctionnement dans 32.4, Essai de supervision des circuits de messages non liés à la sécurité des personnes).",
 "Operation Test Circuit Fault Tolerance": "Essai de fonctionnement – Tolérance aux défauts des circuits",
 "There are no Data Communication Links on this system.": "Il n’y a aucune liaison de communication de données sur ce réseau.",
 "Data communication link": "Liaison de communication de données",
 "Control unit or transponder location": "Emplacement de l’unité de contrôle ou du transpondeur",
 "Control unit or transponder identification": "Identification de l’unité de contrôle ou du transpondeur",
 "Data communication link identification": "Identification de la liaison de communication de données",
 "Each system abnormal condition specified in Table 3.1, Abnormal System Conditions, tested for each data communication link at the control unit or transponder.": "Chaque condition anormale du réseau précisée au tableau 3.1, Conditions anormales du réseau, a été essayée pour chaque liaison de communication de données à l’unité de contrôle ou au transpondeur.",
 "Tests for alarm and trouble received under a single ground fault condition conducted on each conductor of that data communication link independently.": "Les essais de réception d’alarme et de dérangement sous une condition de défaut à la terre unique ont été effectués indépendamment sur chaque conducteur de cette liaison de communication de données.",
 "Each conductor in a data communication link, Class A (DCLA) tested for the capability of providing an alarm signal on each side of a single open circuit fault condition.": "Chaque conducteur d’une liaison de communication de données de classe A (LCDA) a été essayé quant à sa capacité à produire un signal d’alarme de chaque côté d’un défaut de circuit ouvert unique.",
 "Where data communication link(s) are installed without fault isolation, impose a wire-to-wire short circuit fault on each data communication link during a non-fire alarm condition and confirm receipt of trouble and alarm condition from each adjacent data communication link (Record results in 33.4).": "Lorsque des liaisons de communication de données sont installées sans isolation des défauts, imposer un court-circuit fil à fil sur chaque liaison de communication de données en l’absence d’alarme incendie et confirmer la réception des conditions de dérangement et d’alarme de chaque liaison adjacente (consigner les résultats dans 33.4).",
 "Where fault isolators are installed in data communication links serving field devices, impose wire-to-wire short on the isolated side during non-fire alarm condition, confirm annunciation of the fault, and then operate a device on the source side, and confirm activation at the control unit or transponder (Record results in 33.4).": "Lorsque des isolateurs de défaut sont installés dans des liaisons de communication de données desservant des dispositifs de terrain, imposer un court-circuit fil à fil du côté isolé en l’absence d’alarme incendie, confirmer l’annonce du défaut, puis actionner un dispositif du côté source et confirmer l’activation à l’unité de contrôle ou au transpondeur (consigner les résultats dans 33.4).",
 "Where fault isolation in data communication links is provided between control units or transponders, the field wiring shorted between each pair of control units or transponders, in turn, annunciation of the fault confirmed and operation outside the shorted section confirmed (Record results in 33.4).": "Lorsque l’isolation des défauts des liaisons de communication de données est assurée entre les unités de contrôle ou transpondeurs, le câblage de terrain a été court-circuité entre chaque paire d’unités de contrôle ou de transpondeurs, à tour de rôle, l’annonce du défaut a été confirmée et le fonctionnement hors de la section court-circuitée a été confirmé (consigner les résultats dans 33.4).",
 "Control Unit or Transponder Inspection": "Inspection de l’unité de contrôle ou du transpondeur",
 "Control unit / transponder": "Unité de contrôle / transpondeur",
 "Input circuit designations correctly identified in relation to connected field devices.": "Désignations des circuits d’entrée correctement identifiées par rapport aux dispositifs de terrain raccordés.",
 "Output circuit designations correctly identified in relation to connected field devices.": "Désignations des circuits de sortie correctement identifiées par rapport aux dispositifs de terrain raccordés.",
 "Correct designations for common control functions and indicators.": "Désignations correctes des fonctions de commande communes et des voyants.",
 "Plug-in components and modules securely in place.": "Composants et modules enfichables bien en place.",
 "Plug-in cables securely in place.": "Câbles enfichables bien en place.",
 "Record the date, revision and version of firmware and software program.": "Consigner la date, la révision et la version du micrologiciel et du logiciel.",
 "Date": "Date",
 "Rev": "Rév.",
 "Ver": "Ver.",
 "Control unit and transponder are clean and free of dust and dirt.": "L’unité de contrôle et le transpondeur sont propres et exempts de poussière et de saleté.",
 "Fuses in accordance with manufacturer's specification.": "Fusibles conformes aux spécifications du fabricant.",
 "Control unit or transponder lock functional.": "Le verrou de l’unité de contrôle ou du transpondeur fonctionne.",
 "Termination points from wiring to field devices secure.": "Points de raccordement du câblage aux dispositifs de terrain bien fixés.",
 "Control unit or transponder power disconnects in accordance with CSA C22.1, Safety Standard for Electrical Installations, Canadian Electrical Code, Part I.": "Dispositifs de sectionnement de l’alimentation de l’unité de contrôle ou du transpondeur conformes à la norme CSA C22.1, Code de sécurité relatif aux installations électriques, Code canadien de l’électricité, Première partie.",
 "Field wiring entry points for the various circuits and circuit separations are in accordance with the manufacturer's installation instructions.": "Les points d’entrée du câblage de terrain pour les divers circuits et la séparation des circuits sont conformes aux instructions d’installation du fabricant.",
 "Main power supply feed wiring in accordance with manufacturer's specifications.": "Câblage d’alimentation principale conforme aux spécifications du fabricant.",
 "Control units or transponders with stand alone capability serve the same area for both input circuits and output circuits.": "Les unités de contrôle ou transpondeurs à fonctionnement autonome desservent la même aire pour les circuits d’entrée et de sortie.",
 "Control units or transponders which operate with stand alone capability have signal silence, reset, and trouble silence switches with visual indicators, degraded mode capability and stand alone capability indicators.": "Les unités de contrôle ou transpondeurs à fonctionnement autonome comportent des commutateurs de mise en sourdine des signaux, de réenclenchement et de mise en sourdine des dérangements avec voyants, ainsi qu’une capacité de mode dégradé et des voyants de fonctionnement autonome.",
 "Each control unit or transponder furnished with operating and maintenance instructions, and installation instructions.": "Chaque unité de contrôle ou transpondeur est accompagné d’instructions d’utilisation et d’entretien ainsi que d’instructions d’installation.",
 "Control unit or transponder visual indicators comply with Table 8.1, Visual Indicators – Colour Code.": "Les voyants de l’unité de contrôle ou du transpondeur sont conformes au tableau 8.1, Voyants – Code de couleurs.",
 "Control Unit or Transponder Test": "Essai de l’unité de contrôle ou du transpondeur",
 "Power 'ON' visual indicator operates.": "Le voyant de mise sous tension fonctionne.",
 "Time and date indication corresponds with local time and date.": "L’heure et la date affichées correspondent à l’heure et à la date locales.",
 "Common visual trouble signal operates.": "Le signal visuel de dérangement commun fonctionne.",
 "Common audible trouble signal operates.": "Le signal sonore de dérangement commun fonctionne.",
 "Trouble signal silence switch operates.": "Le commutateur de mise en sourdine du signal de dérangement fonctionne.",
 "Main power supply failure trouble signal operates.": "Le signal de dérangement de panne de l’alimentation principale fonctionne.",
 "Trouble signal operates during positive and negative ground fault tests.": "Le signal de dérangement fonctionne pendant les essais de défaut à la terre positif et négatif.",
 "Alert signal operates.": "Le signal d’alerte fonctionne.",
 "Alarm signal operates.": "Le signal d’alarme fonctionne.",
 "Automatic transfer from alert signal to alarm signal operates.": "Le passage automatique du signal d’alerte au signal d’alarme fonctionne.",
 "Time": "Temps",
 "Manual transfer from alert signal to alarm signal operates.": "Le passage manuel du signal d’alerte au signal d’alarme fonctionne.",
 "Automatic transfer from alert signal to alarm signal cancel (acknowledge) feature operates on a two-stage system.": "La fonction d’annulation (accusé de réception) du passage automatique du signal d’alerte au signal d’alarme fonctionne sur un réseau à double signal.",
 "Alarm signal silence inhibit function operates.": "La fonction d’inhibition de la mise en sourdine du signal d’alarme fonctionne.",
 "Alarm signal manual silence operates.": "La mise en sourdine manuelle du signal d’alarme fonctionne.",
 "Alarm signal silence visual indication operates.": "L’indication visuelle de mise en sourdine du signal d’alarme fonctionne.",
 "Alarm signals when silenced, automatically reinitiate only upon subsequent alarm from another NBC required fire alarm zone.": "Une fois mis en sourdine, les signaux d’alarme se réactivent automatiquement uniquement lors d’une alarme subséquente provenant d’une autre zone d’alarme incendie exigée par le CNB.",
 "Duration of alarm signal prior to automatic silence.": "Durée du signal d’alarme avant la mise en sourdine automatique.",
 "Audible and visual alarm signals programmed and operate per design and specification.": "Les signaux d’alarme sonores et visuels sont programmés et fonctionnent selon la conception et le devis.",
 "Input circuit, alarm and supervisory operation, including audible and visual indication operates.": "Le fonctionnement des circuits d’entrée en alarme et en surveillance, y compris l’indication sonore et visuelle, est adéquat.",
 "Input circuit supervision fault causes a trouble indication.": "Un défaut de supervision d’un circuit d’entrée déclenche une indication de dérangement.",
 "Output circuit alarm indicators operate.": "Les voyants d’alarme des circuits de sortie fonctionnent.",
 "Output circuit supervision fault causes a trouble indication.": "Un défaut de supervision d’un circuit de sortie déclenche une indication de dérangement.",
 "Visual indicator test (lamp test) operates.": "L’essai des voyants (essai des lampes) fonctionne.",
 "Coded signal sequences operate not less than the required number of times and the correct alarm signal operates thereafter.": "Les séquences de signaux codés se répètent au moins le nombre de fois exigé et le bon signal d’alarme fonctionne ensuite.",
 "Coded signal sequences are not interrupted by subsequent alarms.": "Les séquences de signaux codés ne sont pas interrompues par des alarmes subséquentes.",
 "Ancillary device by-pass results in a trouble signal.": "La mise hors circuit d’un dispositif auxiliaire déclenche un signal de dérangement.",
 "Input circuit to output circuit operation, including ancillary device circuits, for correct program operation, as per design and specification.": "Fonctionnement des circuits d’entrée vers les circuits de sortie, y compris les circuits de dispositifs auxiliaires, pour une programmation correcte, selon la conception et le devis.",
 "System Reset operates.": "Le réenclenchement du réseau fonctionne.",
 "Record reset time": "Consigner le temps de réenclenchement",
 "Main power supply to emergency power supply transfer operates.": "Le transfert de l’alimentation principale à l’alimentation de secours fonctionne.",
 "Control unit or transponder bonded to ground.": "L’unité de contrôle ou le transpondeur est mis à la terre (continuité des masses).",
 "Status change confirmation feature (smoke detectors only) verified.": "La fonction de confirmation de changement d’état (détecteurs de fumée seulement) a été vérifiée.",
 "Voice Communication Test": "Essai de communication phonique",
 "There are no Voice Communication Capabilities on this system.": "Il n’y a aucune capacité de communication phonique sur ce réseau.",
 "Power 'ON' indicator operates.": "Le voyant de mise sous tension fonctionne.",
 "All-call voice paging, including visual indicator, operates.": "La radiomessagerie phonique générale, y compris le voyant, fonctionne.",
 "Output circuits for selective voice paging, including visual indication, operates.": "Les circuits de sortie de radiomessagerie phonique sélective, y compris l’indication visuelle, fonctionnent.",
 "Output circuits for selective voice paging trouble operation, including visual indication, operates.": "Le fonctionnement en dérangement des circuits de sortie de radiomessagerie phonique sélective, y compris l’indication visuelle, est adéquat.",
 "Microphone, including press to talk switch, operates.": "Le microphone, y compris le bouton « appuyer pour parler », fonctionne.",
 "Operation of voice paging does not interfere with initial inhibit time of alert signal or alarm signal.": "L’utilisation de la radiomessagerie phonique ne nuit pas au délai d’inhibition initial du signal d’alerte ou du signal d’alarme.",
 "All-call voice paging operates (on emergency power supply).": "La radiomessagerie phonique générale fonctionne (sur l’alimentation de secours).",
 "Upon failure of one amplifier, system automatically transfers to backup amplifier(s).": "En cas de défaillance d’un amplificateur, le réseau passe automatiquement au(x) amplificateur(s) de secours.",
 "Circuits for emergency telephone call-in operation, including audible and visual indication, operates.": "Les circuits d’appel des téléphones d’urgence, y compris l’indication sonore et visuelle, fonctionnent.",
 "Circuits for emergency telephones for operation, including two-way voice communication, operates.": "Les circuits des téléphones d’urgence, y compris la communication phonique bidirectionnelle, fonctionnent.",
 "Circuits for emergency telephone trouble operation, including visual indication, operates.": "Le fonctionnement en dérangement des circuits des téléphones d’urgence, y compris l’indication visuelle, est adéquat.",
 "Emergency telephone verbal communication operates.": "La communication verbale par téléphone d’urgence fonctionne.",
 "Emergency telephone operable or in-use tone at handset operates.": "La tonalité de disponibilité ou d’utilisation au combiné du téléphone d’urgence fonctionne.",
 "In standby mode, a short, or open on a paging, alert, alarm, or emergency telephone voice communication buss results in a buss specific trouble condition.": "En mode veille, un court-circuit ou une ouverture sur un bus de communication phonique de radiomessagerie, d’alerte, d’alarme ou de téléphone d’urgence entraîne une condition de dérangement propre à ce bus.",
 "Where the voice paging system is also used for non life safety related messages, the life safety related messages take precedence.": "Lorsque le système de radiomessagerie phonique sert aussi à des messages non liés à la sécurité des personnes, les messages liés à la sécurité des personnes ont priorité.",
 "Non-Life Safety Message Circuit Supervision Test": "Essai de supervision des circuits de messages non liés à la sécurité des personnes",
 "Non-Life Safety Msg Supervision": "Supervision des messages non liés à la sécurité",
 "Not applicable – no non-life safety audio broadcast on this system.": "Sans objet – aucune diffusion audio non liée à la sécurité des personnes sur ce réseau.",
 "Speaker circuit fault test location – area served by speaker circuit to which fault was introduced and confirmed during NON-FIRE ALARM audio broadcast": "Emplacement de l’essai de défaut du circuit de haut-parleurs – aire desservie par le circuit de haut-parleurs sur lequel le défaut a été introduit et confirmé pendant une diffusion audio HORS ALARME INCENDIE",
 "Circuit number (identify circuit serving area)": "Numéro de circuit (identifier le circuit desservant l’aire)",
 "Short": "Court-circuit",
 "Ground": "Terre",
 "Open": "Ouvert",
 "Fault annunciation confirmed at FACP": "Annonce du défaut confirmée au panneau de contrôle (FACP)",
 "Required System Response Times": "Temps de réponse exigés du réseau",
 "Audible signal devices and visible signal devices within the same manually initiated fire alarm zone operated within 5 s.": "Les dispositifs de signalisation sonores et visuels de la même zone d’alarme incendie déclenchée manuellement ont fonctionné en moins de 5 s.",
 "Audible signal devices and visible signal devices operated within 10 s, and": "Les dispositifs de signalisation sonores et visuels ont fonctionné en moins de 10 s, et",
 "Subsequent input operated within 10 s.": "L’entrée subséquente a fonctionné en moins de 10 s.",
 "Remote connection operated within 10 s.": "La connexion à distance a fonctionné en moins de 10 s.",
 "Releasing device start of sequence operated within 10 s.": "Le début de séquence du dispositif de déclenchement a fonctionné en moins de 10 s.",
 "Required annunciation operated within 10 s, and": "L’annonce exigée a fonctionné en moins de 10 s, et",
 "Subsequent input operation within 10 s.": "Fonctionnement de l’entrée subséquente en moins de 10 s.",
 "Required central alarm and control facility operated within 10 s, and": "L’installation centrale d’alarme et de commande exigée a fonctionné en moins de 10 s, et",
 "Ancillary circuits operated within 10 s, and": "Les circuits auxiliaires ont fonctionné en moins de 10 s, et",
 "Subsequent input operation within 30 s.": "Fonctionnement de l’entrée subséquente en moins de 30 s.",
 "Large Scale Network Systems": "Réseaux de grande envergure",
 "Control units or transponders serve the same area for both input circuits and output circuits.": "Les unités de contrôle ou transpondeurs desservent la même aire pour les circuits d’entrée et de sortie.",
 "Control units or transponders with stand alone capability have signal silence, reset, and trouble silence switches with visual indicators, degraded mode capability and stand alone capability indicators.": "Les unités de contrôle ou transpondeurs à fonctionnement autonome comportent des commutateurs de mise en sourdine des signaux, de réenclenchement et de mise en sourdine des dérangements avec voyants, ainsi qu’une capacité de mode dégradé et des voyants de fonctionnement autonome.",
 "A single open circuit fault, wire-to-wire short circuit fault, or ground fault on the network results in a trouble signal and continued alarm receipt capability at each node under these conditions.": "Un défaut unique de circuit ouvert, de court-circuit fil à fil ou de défaut à la terre sur le réseau entraîne un signal de dérangement et le maintien de la capacité de réception des alarmes à chaque nœud dans ces conditions.",
 "Under data communication link failure condition, each control unit or transponder with stand-alone capability is capable of receiving an alarm initiation and provides output operation in the area as served by the control unit or transponder.": "En cas de défaillance d’une liaison de communication de données, chaque unité de contrôle ou transpondeur à fonctionnement autonome peut recevoir un déclenchement d’alarme et assure le fonctionnement des sorties dans l’aire qu’il dessert.",
 "E – Under multiple data communication link failure conditions which create two network segments, each control unit or transponder with degraded mode capability for each segment of the network provides the following operations:": "E – En cas de défaillances multiples des liaisons de communication de données créant deux segments de réseau, chaque unité de contrôle ou transpondeur doté d’un mode dégradé assure, pour chaque segment du réseau, les fonctions suivantes :",
 "i) Signals operate in accordance with the system sequence of operation;": "i) Les signaux fonctionnent conformément à la séquence de fonctionnement du réseau;",
 "ii) Alert signals and alarm signals are synchronized throughout each separate network segment;": "ii) Les signaux d’alerte et d’alarme sont synchronisés dans chaque segment de réseau distinct;",
 "iii) Ancillary device controls continue to operate within each network segment;": "iii) Les commandes des dispositifs auxiliaires continuent de fonctionner dans chaque segment de réseau;",
 "iv) Acknowledge, signal silence, reset and trouble silence switches with visual indicators, degraded mode capability and stand alone capability indicators, function for each network segment.": "iv) Les commutateurs d’accusé de réception, de mise en sourdine des signaux, de réenclenchement et de mise en sourdine des dérangements avec voyants, ainsi que les voyants de mode dégradé et de fonctionnement autonome, fonctionnent pour chaque segment de réseau.",
 "Power Supply Inspection": "Inspection de l’alimentation électrique",
 "Control unit / transponder / power supply": "Unité de contrôle / transpondeur / bloc d’alimentation",
 "Circuit disconnect means or breaker location": "Emplacement du dispositif de sectionnement ou du disjoncteur du circuit",
 "Circuit disconnect means or breaker identification": "Identification du dispositif de sectionnement ou du disjoncteur du circuit",
 "Conforms with the requirements of CAN/ULC-S524, Standard for Installation of Fire Alarm Systems; and CSA C22.1, Safety Standard for Electrical Installations, Canadian Electrical Code, Part I, Section 32.": "Conforme aux exigences de la norme CAN/ULC-S524, Norme sur l’installation des réseaux avertisseurs d’incendie, et de la norme CSA C22.1, Code de sécurité relatif aux installations électriques, Code canadien de l’électricité, Première partie, section 32.",
 "Fused in accordance with the manufacturer's marked rating of the system.": "Protégé par fusibles selon la valeur nominale indiquée par le fabricant du réseau.",
 "The primary supply is equipped with the identified disconnect means.": "L’alimentation primaire est munie du dispositif de sectionnement identifié.",
 "Adequate to meet the requirements of the system.": "Suffisante pour répondre aux exigences du réseau.",
 "Power for ancillary devices is taken from a source separate from the fire alarm system control unit or transponder power supply.": "L’alimentation des dispositifs auxiliaires provient d’une source distincte de l’alimentation de l’unité de contrôle ou du transpondeur du réseau avertisseur d’incendie.",
 "Power for ancillary devices is taken from the control unit or transponder that is designed to provide such power.": "L’alimentation des dispositifs auxiliaires provient de l’unité de contrôle ou du transpondeur conçu pour fournir une telle alimentation.",
 "Ancillary devices, which are powered from control unit or transponder, are recorded.": "Les dispositifs auxiliaires alimentés par l’unité de contrôle ou le transpondeur sont consignés.",
 "Emergency Power Supply Verification": "Vérification de l’alimentation de secours",
 "Emergency power supply": "Alimentation de secours",
 "Emergency power supply location": "Emplacement de l’alimentation de secours",
 "Emergency power supply identification": "Identification de l’alimentation de secours",
 "Emergency power supply provided by": "Alimentation de secours fournie par",
 "Batteries": "Batteries",
 "Generator": "Génératrice",
 "UPS": "ASC (alimentation sans coupure)",
 "Combination": "Combinaison",
 "NBC required full load alarm operation time": "Durée de fonctionnement en alarme à pleine charge exigée par le CNB",
 "30 min": "30 min",
 "5 min": "5 min",
 "Installed batteries – Qty.": "Batteries installées – Qté",
 "Installed batteries – V dc": "Batteries installées – V c.c.",
 "Installed batteries – A•h": "Batteries installées – A•h",
 "BATTERY TESTS (Reference: 10.4)": "ESSAIS DES BATTERIES (référence : 10.4)",
 "Correct battery type as recommended by manufacturer.": "Type de batterie conforme à la recommandation du fabricant.",
 "Correct battery rating as determined by battery calculations based on full system load.": "Capacité nominale de la batterie conforme aux calculs de batterie fondés sur la pleine charge du réseau.",
 "Battery voltage with main power supply 'ON'.": "Tension de la batterie avec l’alimentation principale « EN FONCTION ».",
 "Voltage (V dc)": "Tension (V c.c.)",
 "Current (A)": "Courant (A)",
 "Battery voltage and current with main power supply 'OFF' and fire alarm system in supervisory condition.": "Tension et courant de la batterie avec l’alimentation principale « HORS FONCTION » et le réseau avertisseur d’incendie en condition de surveillance.",
 "Battery voltage and current with main power supply 'OFF' and fire alarm system in full load alarm condition.": "Tension et courant de la batterie avec l’alimentation principale « HORS FONCTION » et le réseau avertisseur d’incendie en condition d’alarme à pleine charge.",
 "Free of physical damage.": "Exempte de dommages physiques.",
 "Terminals cleaned and lubricated.": "Bornes nettoyées et lubrifiées.",
 "Terminals clamped tightly.": "Bornes bien serrées.",
 "Correct electrolyte level.": "Niveau d’électrolyte correct.",
 "Specific gravity of electrolyte is within manufacturer's specifications.": "La densité de l’électrolyte est conforme aux spécifications du fabricant.",
 "Free of electrolyte leakage.": "Exempte de fuite d’électrolyte.",
 "Adequately ventilated.": "Ventilation adéquate.",
 "Battery manufacturer's date code.": "Code de date du fabricant de la batterie.",
 "Disconnection of battery causes trouble signal at the fire alarm control unit.": "Le débranchement de la batterie déclenche un signal de dérangement à l’unité de contrôle du réseau avertisseur d’incendie.",
 "O – Indicate type of battery tests performed:": "O – Indiquer le type d’essai de batterie effectué :",
 "i) Required supervisory load for 24 h followed by the required full load operation; or": "i) Charge de surveillance exigée pendant 24 h suivie du fonctionnement à pleine charge exigé; ou",
 "ii) Silent accelerated test (Refer to Annex C1, New Silent Accelerated Test Method); or": "ii) Essai accéléré silencieux (voir l’annexe C1, Nouvelle méthode d’essai accéléré silencieux); ou",
 "iii) Battery manufacturer's method (Refer to Annex C1).": "iii) Méthode du fabricant de la batterie (voir l’annexe C1).",
 "Specify": "Préciser",
 "Record calculated battery capacity (Refer to Annex C2.1(c)).": "Consigner la capacité calculée de la batterie (voir l’annexe C2.1(c)).",
 "Record battery terminal voltage after completion of tests.": "Consigner la tension aux bornes de la batterie à la fin des essais.",
 "V dc": "V c.c.",
 "Confirm battery voltage not less than 85% of its rating after the tests.": "Confirmer que la tension de la batterie n’est pas inférieure à 85 % de sa valeur nominale après les essais.",
 "Battery charging current.": "Courant de charge de la batterie.",
 "EMERGENCY POWER GENERATOR TESTS (Reference: 10.5)": "ESSAIS DE LA GÉNÉRATRICE DE SECOURS (référence : 10.5)",
 "Generator provides power to the AC circuit serving the fire alarm system.": "La génératrice alimente le circuit c.a. desservant le réseau avertisseur d’incendie.",
 "Trouble condition at the emergency generator shall result in an audible common trouble signal and a visual indication at the required annunciator.": "Une condition de dérangement à la génératrice de secours doit entraîner un signal sonore de dérangement commun et une indication visuelle à l’annonciateur exigé.",
 "Generator Run condition at the emergency generator shall result in an audible common trouble signal and a visual indication at the required annunciator.": "La condition de marche de la génératrice de secours doit entraîner un signal sonore de dérangement commun et une indication visuelle à l’annonciateur exigé.",
 "Emergency power supply identification:": "Identification de l’alimentation de secours :",
 "Identification": "Identification",
 "Testing coordinated with emergency power generator tests.": "Essais coordonnés avec les essais de la génératrice de secours.",
 "Low Fuel Level trouble results in an audible trouble signal and a visual indication at the required annunciator.": "Le dérangement de bas niveau de carburant entraîne un signal sonore de dérangement et une indication visuelle à l’annonciateur exigé.",
 "Generator fueled by:": "Carburant de la génératrice :",
 "Diesel": "Diesel",
 "Natural Gas": "Gaz naturel",
 "Fuel level – % of full capacity / estimated run time:": "Niveau de carburant – % de la pleine capacité / autonomie estimée :",
 "% of full capacity": "% de la pleine capacité",
 "Estimated run time (hours)": "Autonomie estimée (heures)",
 "Low Fuel Level set-point:": "Point de consigne de bas niveau de carburant :",
 "Gallons": "Gallons",
 "Litres": "Litres",
 "Set-point": "Point de consigne",
 "Annunciator Inspection": "Inspection de l’annonciateur",
 "Annunciator": "Annonciateur",
 "Annunciator location": "Emplacement de l’annonciateur",
 "Annunciator identification": "Identification de l’annonciateur",
 "Power 'on' indicator operates.": "Le voyant de mise sous tension fonctionne.",
 "Individual alarm and supervisory zone designation labels are properly identified.": "Les étiquettes de désignation des zones d’alarme et de surveillance individuelles sont correctement identifiées.",
 "Where individual devices are annunciated confirm the individual alarm and supervisory indications are properly identified.": "Lorsque des dispositifs individuels sont annoncés, confirmer que les indications individuelles d’alarme et de surveillance sont correctement identifiées.",
 "Where active and supporting field devices are utilized, the device location and programmed device label/descriptor shall be confirmed.": "Lorsque des dispositifs de terrain actifs et de soutien sont utilisés, l’emplacement du dispositif et l’étiquette ou le descripteur programmé du dispositif doivent être confirmés.",
 "Common trouble signal operates.": "Le signal de dérangement commun fonctionne.",
 "Input wiring from control unit or transponder is supervised and of the correct type and gauge in accordance with the equipment manufacturer's installation wiring requirements.": "Le câblage d’entrée provenant de l’unité de contrôle ou du transpondeur est supervisé et du type et du calibre corrects conformément aux exigences de câblage du fabricant de l’équipement.",
 "Alarm signal silence visual indicator operates.": "Le voyant de mise en sourdine du signal d’alarme fonctionne.",
 "Switches for ancillary functions operate as per design and specification.": "Les commutateurs des fonctions auxiliaires fonctionnent selon la conception et le devis.",
 "Ancillary function visual indicators operate.": "Les voyants des fonctions auxiliaires fonctionnent.",
 "Manual activation of alarm signal and indication operates.": "L’activation manuelle du signal d’alarme et de l’indication fonctionne.",
 "Displays are visible in installed location.": "Les affichages sont visibles à l’emplacement d’installation.",
 "Operates on emergency power.": "Fonctionne sur l’alimentation de secours.",
 "Visual indicators comply with Table 8.1, Visual Indicators – Colour Code.": "Les voyants sont conformes au tableau 8.1, Voyants – Code de couleurs.",
 "Multi-line sequential display operates as per 32.10 (Annunciators or Sequential Displays), where utilized.": "L’affichage séquentiel multiligne fonctionne conformément à 32.10 (Annonciateurs ou affichages séquentiels), s’il est utilisé.",
 "Annunciators or Sequential Displays": "Annonciateurs ou affichages séquentiels",
 "There are no annunciators or sequential displays on this system.": "Il n’y a aucun annonciateur ni affichage séquentiel sur ce réseau.",
 "Annunciator / sequential display": "Annonciateur / affichage séquentiel",
 "Annunciator or sequential display location": "Emplacement de l’annonciateur ou de l’affichage séquentiel",
 "Annunciator or sequential display identification": "Identification de l’annonciateur ou de l’affichage séquentiel",
 "Where individual devices are also annunciated confirm the individual alarm and supervisory indications are properly identified.": "Lorsque des dispositifs individuels sont aussi annoncés, confirmer que les indications individuelles d’alarme et de surveillance sont correctement identifiées.",
 "Input wiring from control unit or transponder is supervised.": "Le câblage d’entrée provenant de l’unité de contrôle ou du transpondeur est supervisé.",
 "Remote Trouble Signal Unit Test and Inspection": "Essai et inspection du dispositif de signalisation de dérangement à distance",
 "Remote Trouble Signal Unit": "Signalisation de dérangement à distance",
 "There are no remote trouble signal units on this system.": "Il n’y a aucun dispositif de signalisation de dérangement à distance sur ce réseau.",
 "Remote trouble signal unit": "Dispositif de signalisation de dérangement à distance",
 "Remote trouble signal unit location": "Emplacement du dispositif de signalisation de dérangement à distance",
 "Remote trouble signal unit identification": "Identification du dispositif de signalisation de dérangement à distance",
 "Visual trouble signal operates.": "Le signal visuel de dérangement fonctionne.",
 "Audible trouble signal operates.": "Le signal sonore de dérangement fonctionne.",
 "Audible trouble signal silence operates.": "La mise en sourdine du signal sonore de dérangement fonctionne.",
 "Printer Test": "Essai de l’imprimante",
 "There are no printers on this system.": "Il n’y a aucune imprimante sur ce réseau.",
 "Printer": "Imprimante",
 "Printer location": "Emplacement de l’imprimante",
 "Printer identification": "Identification de l’imprimante",
 "Operates as per design and specification.": "Fonctionne selon la conception et le devis.",
 "Zone of each alarm initiating device is correctly printed.": "La zone de chaque dispositif de déclenchement d’alarme est correctement imprimée.",
 "Ancillary Device Circuit Test": "Essai des circuits de dispositifs auxiliaires",
 "Not applicable – no ancillary device circuits on this system.": "Sans objet – aucun circuit de dispositif auxiliaire sur ce réseau.",
 "Specific type of ancillary circuit": "Type précis de circuit auxiliaire",
 "Powered by FAS*": "Alimenté par le RAI*",
 "Powered by others (specify)": "Alimenté par d’autres (préciser)",
 "Operation of ancillary circuit confirmed": "Fonctionnement du circuit auxiliaire confirmé",
 "Method of confirmation (see Annex A, A32.13)": "Méthode de confirmation (voir l’annexe A, A32.13)",
 "Interconnection to the Fire Signal Receiving Centre": "Interconnexion avec le centre de réception des signaux d’incendie",
 "Interconnection to FSRC": "Interconnexion avec le CRSI",
 "There are no interconnections to a Fire Signal Receiving Centre on this system.": "Il n’y a aucune interconnexion avec un centre de réception des signaux d’incendie sur ce réseau.",
 "Transmitter": "Transmetteur",
 "The fire signal receiving centre transmitter is integral to the fire alarm control unit.": "Le transmetteur vers le centre de réception des signaux d’incendie est intégré à l’unité de contrôle du réseau avertisseur d’incendie.",
 "Receipt of the alarm transmission to the fire signal receiving centre.": "Réception de la transmission d’alarme au centre de réception des signaux d’incendie.",
 "Receipt of the supervisory transmission to the fire signal receiving centre.": "Réception de la transmission de surveillance au centre de réception des signaux d’incendie.",
 "Receipt of the trouble transmission to the fire signal receiving centre.": "Réception de la transmission de dérangement au centre de réception des signaux d’incendie.",
 "Disabling or disconnecting the fire signal receiving centre transmitter results in a specific trouble signal at the control unit or transmitter and also transmits a trouble signal to the fire signal receiving centre.": "La désactivation ou le débranchement du transmetteur vers le centre de réception des signaux d’incendie entraîne un signal de dérangement particulier à l’unité de contrôle ou au transmetteur et transmet aussi un signal de dérangement au centre de réception des signaux d’incendie.",
 "Disabling or disconnecting the fire signal receiving centre transmitter transmits a trouble signal to the fire signal receiving centre.": "La désactivation ou le débranchement du transmetteur vers le centre de réception des signaux d’incendie transmet un signal de dérangement au centre de réception des signaux d’incendie.",
 "Record the company name and telephone number of the fire signal receiving centre.": "Consigner le nom de l’entreprise et le numéro de téléphone du centre de réception des signaux d’incendie.",
 "Telephone": "Téléphone",
 "Field Device Testing – Legends and Notes": "Essais des dispositifs de terrain – Légendes et notes",
 "Device Legend": "Légende des dispositifs",
 "Add legend line": "Ajouter une ligne de légende",
 "Smoke detector – sensitivity test method or test equipment (Model/Method)": "Détecteur de fumée – méthode d’essai de sensibilité ou appareil d’essai (modèle/méthode)",
 "Smoke detector – manufacturer sensitivity range (CAN/ULC-S529 required range is 0.5 to 4.0 %/ft obscuration; see Table 16.1)": "Détecteur de fumée – plage de sensibilité du fabricant (la plage exigée par la norme CAN/ULC-S529 est de 0,5 à 4,0 %/pi d’obscurcissement; voir le tableau 16.1)",
 "Description": "Description",
 "Type": "Type",
 "Model no.": "N° de modèle",
 "Manual Station": "Avertisseur manuel",
 "Heat Detector, Restorable": "Détecteur de chaleur, réarmable",
 "Heat Detector, Non-restorable": "Détecteur de chaleur, non réarmable",
 "Smoke Detector": "Détecteur de fumée",
 "Sounder base": "Socle avec sonnerie",
 "Remote Indicator Unit": "Indicateur à distance",
 "Duct Smoke Detector": "Détecteur de fumée de conduit",
 "Other Type of Detector": "Autre type de détecteur",
 "Supporting Field Device (Monitor)": "Dispositif de terrain de soutien (module de surveillance)",
 "Sprinkler Flow Switch": "Détecteur de débit d’eau (gicleurs)",
 "Sprinkler Supervisory Device": "Dispositif de surveillance des gicleurs",
 "Other Supervisory Device (Low Pressure, Low Water, Low Temperature, Power Loss, etc.)": "Autre dispositif de surveillance (basse pression, bas niveau d’eau, basse température, perte d’alimentation, etc.)",
 "Fault isolator": "Isolateur de défaut",
 "Bell": "Cloche",
 "Horn": "Klaxon",
 "Visible Signal Device": "Dispositif de signalisation visuelle",
 "Cone Type Speaker": "Haut-parleur à cône",
 "Horn Type Speaker": "Haut-parleur à pavillon",
 "Suite Silencing Switch": "Interrupteur de mise en sourdine de suite",
 "Suite Silencing Audible Device": "Dispositif sonore de suite avec mise en sourdine",
 "Ancillary Device": "Dispositif auxiliaire",
 "Emergency Telephone": "Téléphone d’urgence",
 "End-of-Line Device": "Dispositif de fin de ligne",
 "Individual Device Record": "Registre des dispositifs individuels",
 "Device record page": "Page du registre des dispositifs",
 "Add device line": "Ajouter une ligne de dispositif",
 "Annunciated device label / LCD text": "Étiquette du dispositif annoncée / texte de l’écran ACL",
 "Device type (abbr.)": "Type de dispositif (abrév.)",
 "Requires service or missing": "Nécessite un entretien ou manquant",
 "Circuit number or device address": "Numéro de circuit ou adresse du dispositif",
 "Annunciated fire zone": "Zone d’incendie annoncée",
 "Correctly installed": "Correctement installé",
 "Measurements": "Mesures",
 "Alarm / activation confirmed": "Alarme / activation confirmée",
 "Annunciator indication": "Indication à l’annonciateur",
 "Supervised circuit trouble signal": "Signal de dérangement du circuit supervisé",
 "General alarm circuit (if applicable)": "Circuit d’alarme générale (s’il y a lieu)",
 "Subsequent Alarm (Alarm Resound) Control Panel Test Sheet": "Fiche d’essai au panneau de contrôle – alarme subséquente (réactivation de l’alarme)",
 "Subsequent Alarm (Resound)": "Alarme subséquente (réactivation)",
 "Initial fire alarm input zone – NBC zone designation where initial fire alarm condition was activated": "Zone d’entrée de l’alarme incendie initiale – désignation de la zone du CNB où l’alarme incendie initiale a été déclenchée",
 "Field device label – fire alarm device used to initiate alarm signals": "Étiquette du dispositif de terrain – dispositif d’alarme incendie utilisé pour déclencher les signaux d’alarme",
 "Subsequent alarm activation (following signal silence) – NBC zone designation": "Activation d’une alarme subséquente (après la mise en sourdine) – désignation de la zone du CNB",
 "Field device label – subsequent device activated in same NBC zone following signal silence": "Étiquette du dispositif de terrain – dispositif subséquent activé dans la même zone du CNB après la mise en sourdine",
 "Alarm signals remain silent": "Les signaux d’alarme restent silencieux",
 "Circuit Fault Tolerance Test Sheet": "Fiche d’essai de tolérance aux défauts des circuits",
 "Add test line": "Ajouter une ligne d’essai",
 "Circuit fault test location – device location where circuit fault was introduced and description of affected NBC fire alarm zone or area": "Emplacement de l’essai de défaut de circuit – emplacement du dispositif où le défaut a été introduit et description de la zone d’alarme incendie du CNB ou de l’aire touchée",
 "Isolation results – NBC zone or area where devices failed due to fault condition": "Résultats de l’isolation – zone du CNB ou aire où des dispositifs ont cessé de fonctionner en raison du défaut",
 "Non-faulted circuit location – individual device tested for operation in non-faulted zone or area": "Emplacement d’un circuit non en défaut – dispositif individuel essayé dans une zone ou une aire non en défaut",
 "Pass / Fail": "Réussite / échec",
 "Pass": "Réussite",
 "Fail": "Échec",
 "Signaling Device Sound Level Measurement": "Mesure du niveau sonore des dispositifs de signalisation",
 "Sound Level Measurement": "Mesure du niveau sonore",
 "Add measurement line": "Ajouter une ligne de mesure",
 "Zone": "Zone",
 "Location": "Emplacement",
 "Ambient dBA": "dBA ambiant",
 "Alarm signal dBA": "dBA du signal d’alarme",
 "Manual Stations": "Avertisseurs manuels",
 "Test alarm by pulling the station lever, not by opening the station and operating the switch": "Essayer l’alarme en tirant le levier de l’avertisseur, et non en ouvrant l’avertisseur pour actionner l’interrupteur",
 "Test for supervision": "Essai de supervision",
 "Flow Switch": "Détecteur de débit",
 "Test for alarm operation within 90 sec.": "Essai du déclenchement de l’alarme en moins de 90 s",
 "Perform all EOL checks": "Effectuer toutes les vérifications de fin de ligne",
 "Rate of Rise Detector": "Détecteur thermovélocimétrique",
 "Test alarm by heating the detector using the correct tool": "Essayer l’alarme en chauffant le détecteur avec l’outil approprié",
 "Sensitivity testing (is it in range?)": "Essai de sensibilité (est-elle dans la plage?)",
 "Alarm test by smoke gas": "Essai d’alarme au gaz fumigène",
 "End of Line": "Fin de ligne",
 "Is the cover labelled": "Le couvercle est-il étiqueté?",
 "Shorting the terminals for alarm": "Court-circuiter les bornes pour l’alarme",
 "Ground fault testing (negative and positive)": "Essai de défaut à la terre (négatif et positif)",
 "Measurement of DET cct voltage": "Mesure de la tension du circuit de détection",
 "Measurement of SIG cct voltage (activated)": "Mesure de la tension du circuit de signalisation (activé)",
 "Strobe (Class B)": "Stroboscope (classe B)",
 "Test for alarm operation": "Essai du déclenchement de l’alarme",
 "FSRC": "CRSI",
 "Confirmed system is offline with FSRC": "Confirmation auprès du CRSI que le réseau est hors ligne",
 "Confirmed trouble signal with FSRC": "Signal de dérangement confirmé auprès du CRSI",
 "Confirmed supervisory signal with FSRC": "Signal de surveillance confirmé auprès du CRSI",
 "Confirmed alarm signal with FSRC": "Signal d’alarme confirmé auprès du CRSI",
 "Duct Detector": "Détecteur de conduit",
 "Alarm test by smoke": "Essai d’alarme à la fumée",
 "Air pressure differential test": "Essai de pression différentielle d’air",
 "EOL is mounted inside device – check for label": "La fin de ligne est installée dans le dispositif – vérifier l’étiquette",
 "Sprinkler Valve": "Robinet de gicleurs",
 "Test for supervisory alarm within 2 turns": "Essai de l’alarme de surveillance en moins de 2 tours",
 "dB Meter Test": "Essai au sonomètre (dB)",
 "Test for ambient": "Mesure du niveau ambiant",
 "Test for alarm": "Mesure du niveau en alarme",
 "Battery Calculation": "Calcul des batteries",
 "Test for voltage and current with main power supply on": "Mesure de la tension et du courant avec l’alimentation principale en fonction",
 "Test for voltage and current with main power supply off": "Mesure de la tension et du courant avec l’alimentation principale hors fonction",
 "Test for voltage upon completion of test": "Mesure de la tension à la fin de l’essai",
 "Minor Issue": "Problème mineur",
 "Major Issue": "Problème majeur",
 "Missed Deficiency": "Déficience manquée",
 "Missed Device Test": "Essai de dispositif manqué",
 "Incorrect Field Habit": "Mauvaise pratique sur le terrain",
 "Incorrect Test Equipment": "Mauvais équipement d’essai",
 "Catastrophic Failure": "Défaillance catastrophique",
 "Valid Recommendation (Bonus)": "Recommandation valable (prime)",
 "Comment Only (no deduction)": "Commentaire seulement (aucune déduction)",
 "Testing Methodology": "Méthodologie d’essai",
 "Performed all required tests on each device": "A effectué tous les essais exigés sur chaque dispositif",
 "Tested in the proper manner": "A effectué les essais de la bonne façon",
 "Utilized the correct equipment for each test": "A utilisé le bon équipement pour chaque essai",
 "Missed no more than 2 required device tests": "N’a pas manqué plus de 2 essais de dispositifs exigés",
 "Demonstrated no more than 2 incorrect Field Habits": "N’a pas démontré plus de 2 mauvaises pratiques sur le terrain",
 "Missed more than 2 required device tests": "A manqué plus de 2 essais de dispositifs exigés",
 "Demonstrated more than 2 incorrect Field Habits": "A démontré plus de 2 mauvaises pratiques sur le terrain",
 "Utilized the incorrect equipment for any test": "A utilisé le mauvais équipement pour un essai",
 "Catastrophic failure of a device or panel caused by technician": "Défaillance catastrophique d’un dispositif ou du panneau causée par le technicien",
 "Report Filling": "Remplissage du rapport",
 "Verification Report completed with no more than 4 unique Minor Issues": "Rapport de vérification rempli avec au plus 4 problèmes mineurs distincts",
 "System was flagged as deficient": "Le réseau a été signalé comme déficient",
 "All deficiencies were identified": "Toutes les déficiences ont été relevées",
 "Verification Report has no more than 12 Minor Issues": "Le rapport de vérification comporte au plus 12 problèmes mineurs",
 "No more than 1 unique Major Issue": "Au plus 1 problème majeur distinct",
 "No more than 2 missed deficiencies": "Au plus 2 déficiences manquées",
 "Verification Report has more than 12 unique Minor Issues": "Le rapport de vérification comporte plus de 12 problèmes mineurs distincts",
 "More than 1 unique Major Issue": "Plus de 1 problème majeur distinct",
 "Missed more than 2 deficiencies": "A manqué plus de 2 déficiences",
 "Passed a deficient system": "A approuvé un réseau déficient",
 "Entire sections of Verification Report left blank": "Des sections entières du rapport de vérification ont été laissées vides",
 "Missed all deficiencies in the system": "A manqué toutes les déficiences du réseau",
 "Demonstrates a strong understanding of fire alarm systems and the verification inspection process.": "Démontre une solide compréhension des réseaux avertisseurs d’incendie et du processus d’inspection de vérification.",
 "Demonstrates an adequate understanding of fire alarm and the verification inspection process.": "Démontre une compréhension adéquate des réseaux avertisseurs d’incendie et du processus d’inspection de vérification.",
 "Demonstrates a need to further develop their knowledge of fire alarm and the verification inspection process. Further study and work experience is recommended.": "Démontre un besoin d’approfondir ses connaissances des réseaux avertisseurs d’incendie et du processus d’inspection de vérification. Des études et une expérience de travail supplémentaires sont recommandées.",
 "Caused a catastrophic failure on the system, was unable to complete the inspection, and/or passed a deficient system.": "A causé une défaillance catastrophique du réseau, n’a pas pu terminer l’inspection ou a approuvé un réseau déficient.",
 "File does not contain report data.": "Le fichier ne contient pas de données de rapport.",
 "This is not a CFAA practical report file.": "Ce fichier n’est pas un rapport d’examen pratique ACAI.",
 "Could not open the file.": "Impossible d’ouvrir le fichier.",
 "The file could not be read.": "Le fichier n’a pas pu être lu.",
 "General (not tied to a specific field)": "Général (non lié à un champ précis)",
 "whole section": "section entière",
 "Row {0}": "Ligne {0}",
 "Item {0}": "Élément {0}",
 "Merged (original location not found)": "Fusionné (emplacement d’origine introuvable)",
 "Mark an error or leave a comment": "Signaler une erreur ou laisser un commentaire",
 "Mark error: {0}": "Signaler une erreur : {0}",
 "Edit": "Modifier",
 "Delete": "Supprimer",
 "{0}, row {1}": "{0}, ligne {1}",
 "Mark": "Signaler",
 "Remove": "Retirer",
 "Remove this line": "Retirer cette ligne",
 "Remove line {0}": "Retirer la ligne {0}",
 "Section {0}": "Section {0}",
 "Remove this {0}": "Retirer cette fiche ({0})",
 "Whole section": "Section entière",
 "Add another {0}": "Ajouter une autre fiche : {0}",
 "CFAA Practical Exam – CAN/ULC-S537 Verification Report": "Examen pratique ACAI – Rapport de vérification CAN/ULC-S537",
 "CFAA Practical Exam – CAN/ULC-S537:2019 Fire Alarm System Verification Report": "Examen pratique ACAI – Rapport de vérification du réseau avertisseur d’incendie CAN/ULC-S537:2019",
 "Instructor": "Instructeur",
 "Instructor Panel": "Panneau de l’instructeur",
 "Testing Methodology Sheet": "Fiche de méthodologie d’essai",
 "Marking Rubric": "Grille d’évaluation",
 "Verification Report": "Rapport de vérification",
 "Candidate:": "Candidat :",
 "Instructor mode": "Mode instructeur",
 "Student mode": "Mode étudiant",
 "System:": "Réseau :",
 "Marked": "Corrigé",
 "File saved {0}": "Fichier enregistré à {0}",
 "Autosaved {0}": "Enregistrement automatique à {0}",
 "Unsaved marking": "Correction non enregistrée",
 "Instructor mode.": "Mode instructeur.",
 "Student entries are read-only. Select ⚑ beside any field, item, table line or whole section to record an error or comment – the rubric populates automatically.": "Les réponses de l’étudiant sont en lecture seule. Sélectionnez ⚑ à côté d’un champ, d’un élément, d’une ligne de tableau ou d’une section entière pour consigner une erreur ou un commentaire – la grille d’évaluation se remplit automatiquement.",
 "This report has been marked and is locked.": "Ce rapport a été corrigé et est verrouillé.",
 "It can only be reviewed or changed in instructor mode.": "Il ne peut être consulté ou modifié qu’en mode instructeur.",
 "Device Test Checklist": "Liste de vérification des essais de dispositifs",
 "Student answered “No” to “During Verification, were any Deficiencies Identified?” (Section 28).": "L’étudiant a répondu « Non » à « Des déficiences ont-elles été relevées pendant la vérification? » (section 28).",
 "Student answered “{0}” to deficiencies identified (Section 28).": "L’étudiant a répondu « {0} » à la question sur les déficiences relevées (section 28).",
 "Deficiencies-identified question in Section 28 was not answered.": "La question sur les déficiences relevées de la section 28 est restée sans réponse.",
 "{0} section(s) with no student entries: {1}.": "{0} section(s) sans aucune réponse de l’étudiant : {1}.",
 "No completely blank sections detected.": "Aucune section entièrement vide n’a été détectée.",
 "{0} of {1} planted deficiencies marked as missed; {2} deficiency line(s) entered in 28.2.": "{0} des {1} déficiences implantées marquées comme manquées; {2} ligne(s) de déficience saisie(s) en 28.2.",
 "Enter the number of planted deficiencies in the Instructor Panel to enable auto-detection.": "Indiquez le nombre de déficiences implantées dans le panneau de l’instructeur pour activer la détection automatique.",
 "Catastrophic failure recorded ({0}).": "Défaillance catastrophique consignée ({0}).",
 "Missed device tests: {0} (more than 2).": "Essais de dispositifs manqués : {0} (plus de 2).",
 "Incorrect field habits: {0} (more than 2).": "Mauvaises pratiques sur le terrain : {0} (plus de 2).",
 "Incorrect test equipment used: {0}.": "Mauvais équipement d’essai utilisé : {0}.",
 "Missed device tests: {0} (no more than 2).": "Essais de dispositifs manqués : {0} (au plus 2).",
 "Incorrect field habits: {0} (no more than 2).": "Mauvaises pratiques sur le terrain : {0} (au plus 2).",
 "No missed tests, incorrect field habits or incorrect equipment recorded.": "Aucun essai manqué, aucune mauvaise pratique et aucun mauvais équipement consigné.",
 "Passed a deficient system.": "A approuvé un réseau déficient.",
 "Entire section(s) of the report left blank.": "Des sections entières du rapport ont été laissées vides.",
 "Missed all deficiencies in the system.": "A manqué toutes les déficiences du réseau.",
 "Unique minor issues: {0} (more than 12).": "Problèmes mineurs distincts : {0} (plus de 12).",
 "Unique major issues: {0} (more than 1).": "Problèmes majeurs distincts : {0} (plus de 1).",
 "Missed deficiencies: {0} (more than 2).": "Déficiences manquées : {0} (plus de 2).",
 "Unique minor issues: {0} (5–12).": "Problèmes mineurs distincts : {0} (5 à 12).",
 "Unique major issues: {0}.": "Problèmes majeurs distincts : {0}.",
 "Missed deficiencies: {0}.": "Déficiences manquées : {0}.",
 "System was not flagged as deficient in Section 28.": "Le réseau n’a pas été signalé comme déficient à la section 28.",
 "≤ 4 unique minor issues, no major issues, system flagged deficient, no missed deficiencies.": "≤ 4 problèmes mineurs distincts, aucun problème majeur, réseau signalé comme déficient, aucune déficience manquée.",
 "Candidate name": "Nom du candidat",
 "CFAA number": "Numéro ACAI",
 "Invigilator name": "Nom du surveillant",
 "Instructor only": "Instructeur seulement",
 "Load student file…": "Charger le fichier de l’étudiant…",
 "Merge marking file…": "Fusionner un fichier de correction…",
 "Save marked file": "Enregistrer le fichier corrigé",
 "Highlight unanswered items": "Surligner les éléments sans réponse",
 "Merged marking files:": "Fichiers de correction fusionnés :",
 "Export to PDF": "Exporter en PDF",
 "PDF 1 – Verification Report": "PDF 1 – Rapport de vérification",
 "PDF 2 – Testing Methodology (Internal Rubric)": "PDF 2 – Méthodologie d’essai (grille interne)",
 "PDF 3 – Candidate Rubric": "PDF 3 – Grille du candidat",
 "Each button opens the print dialog with only that document and the file name above. Set the destination to Save as PDF (or Microsoft Print to PDF) and save. Turn on “Background graphics” to keep the colour highlights.": "Chaque bouton ouvre la fenêtre d’impression avec seulement ce document et le nom de fichier ci-dessus. Choisissez la destination Enregistrer au format PDF (ou Microsoft Print to PDF) et enregistrez. Activez « Graphiques d’arrière-plan » pour conserver les surlignements en couleur.",
 "System files (systems folder)": "Fichiers de réseaux (dossier systems)",
 "Students pick a system from the drop-down at the top of the report. Put system .json files in a folder named “systems” beside index.html. To create one, fill in the system information in a blank report, use Save report, then rename the file (the file name becomes the title in the list). Hosts that do not allow folder listing (such as Brightspace) also need a systems.json list in that folder:": "Les étudiants choisissent un réseau dans la liste déroulante en haut du rapport. Placez les fichiers .json des réseaux dans un dossier nommé « systems » à côté de index.html. Pour en créer un, remplissez les renseignements du réseau dans un rapport vierge, utilisez Enregistrer le rapport, puis renommez le fichier (le nom du fichier devient le titre dans la liste). Les hébergeurs qui ne permettent pas l’affichage du contenu des dossiers (comme Brightspace) exigent aussi une liste systems.json dans ce dossier :",
 "Create systems.json from a folder…": "Créer systems.json à partir d’un dossier…",
 "Change instructor password": "Changer le mot de passe de l’instructeur",
 "Passwords are checked against a SHA-256 hash stored in app.js. Type a new password, then replace the value of INSTRUCTOR_PASSWORD_HASH in app.js with the generated hash and re-upload the file.": "Les mots de passe sont vérifiés à l’aide d’un hachage SHA-256 enregistré dans app.js. Tapez un nouveau mot de passe, puis remplacez la valeur de INSTRUCTOR_PASSWORD_HASH dans app.js par le hachage généré et téléversez de nouveau le fichier.",
 "New password": "Nouveau mot de passe",
 "Generate hash": "Générer le hachage",
 "Generated hash": "Hachage généré",
 "Hash appears here": "Le hachage s’affiche ici",
 "Not recorded": "Non consigné",
 "Testing Methodology Summary": "Sommaire de la méthodologie d’essai",
 "Tests recorded:": "Essais consignés :",
 "Missed device tests:": "Essais de dispositifs manqués :",
 "Incorrect field habits:": "Mauvaises pratiques sur le terrain :",
 "Incorrect equipment:": "Mauvais équipement :",
 "Catastrophic failures:": "Défaillances catastrophiques :",
 "Testing Methodology level": "Niveau de méthodologie d’essai",
 "Level {0}": "Niveau {0}",
 "instructor override": "dérogation de l’instructeur",
 "Basis": "Fondement",
 "Other testing observations (marked on the report)": "Autres observations sur les essais (signalées dans le rapport)",
 "Practical Exam Device Test Checklist – Testing Methodology": "Liste de vérification des essais de dispositifs de l’examen pratique – Méthodologie d’essai",
 "Record each test as you observe it. Results of Missed, Incorrect method (field habit) or Wrong equipment are added to the Testing Methodology rubric automatically, with your comment.": "Consignez chaque essai au fur et à mesure de vos observations. Les résultats Manqué, Mauvaise méthode (pratique sur le terrain) ou Mauvais équipement sont ajoutés automatiquement à la grille de méthodologie d’essai, avec votre commentaire.",
 "Result:": "Résultat :",
 "Comment (appears on rubric)": "Commentaire (paraît dans la grille)",
 "Comment for {0}": "Commentaire pour {0}",
 "Auto level: {0}": "Niveau automatique : {0}",
 "Override": "Dérogation",
 "Auto": "Automatique",
 "Reason for override": "Motif de la dérogation",
 "Level overridden by instructor to Level {0}": "Niveau modifié par l’instructeur au niveau {0}",
 "Auto ({0})": "Automatique ({0})",
 "{0} pts": "{0} pts",
 "CFAA Practical Exam – Marking Rubric": "Examen pratique ACAI – Grille d’évaluation",
 "Criteria": "Critères",
 "Score": "Note",
 "Total": "Total",
 "Bonus points for valid recommendations": "Points en prime pour recommandations valables",
 "Practical Exam Final Mark (maximum 100)": "Note finale de l’examen pratique (maximum 100)",
 "PASS": "RÉUSSITE",
 "BELOW 80% PASS MARK": "SOUS LA NOTE DE PASSAGE DE 80 %",
 "Overall Assessment": "Évaluation globale",
 "Testing Methodology – evidence": "Méthodologie d’essai – preuves",
 "No testing methodology errors recorded.": "Aucune erreur de méthodologie d’essai consignée.",
 "Report Filling – evidence": "Remplissage du rapport – preuves",
 "Unique minor issues:": "Problèmes mineurs distincts :",
 "Unique major issues:": "Problèmes majeurs distincts :",
 "Missed deficiencies:": "Déficiences manquées :",
 "System flagged deficient:": "Réseau signalé comme déficient :",
 "Level 1 conditions": "Conditions du niveau 1",
 "No report filling errors recorded.": "Aucune erreur de remplissage du rapport consignée.",
 "Bonus – valid recommendations": "Prime – recommandations valables",
 "No bonus recommendations credited.": "Aucune recommandation en prime accordée.",
 "No general comments.": "Aucun commentaire général.",
 "Add mark not tied to a specific field": "Ajouter une note non liée à un champ précis",
 "Invigilator signature:": "Signature du surveillant :",
 "Issue counts are unique: marks that share the same “issue tag” count once. Final mark is capped at 100.": "Les problèmes sont comptés une seule fois : les notes qui partagent la même « étiquette de problème » ne comptent qu’une fois. La note finale est plafonnée à 100.",
 "Instructor login": "Connexion de l’instructeur",
 "Password": "Mot de passe",
 "Cancel": "Annuler",
 "Unlock": "Déverrouiller",
 "Instructor tools unlocked.": "Outils de l’instructeur déverrouillés.",
 "Incorrect password.": "Mot de passe incorrect.",
 "Edit mark": "Modifier la note",
 "Mark error / comment": "Signaler une erreur / un commentaire",
 "Existing marks on this target": "Notes existantes pour cet élément",
 "Category": "Catégorie",
 "Bonus points": "Points en prime",
 "Issue tag": "Étiquette de problème",
 "(optional – marks sharing a tag count as one unique issue)": "(facultatif – les notes partageant une étiquette comptent comme un seul problème distinct)",
 "e.g. Date format, EOL voltage not recorded": "p. ex. Format de date, tension de fin de ligne non consignée",
 "Comment": "Commentaire",
 "Save changes": "Enregistrer les modifications",
 "Add mark": "Ajouter la note",
 "Enter bonus points of 0 or more.": "Indiquez un nombre de points en prime égal ou supérieur à 0.",
 "Please enter a comment so the rubric explains this mark.": "Veuillez saisir un commentaire afin que la grille explique cette note.",
 "Merge marking file": "Fusionner un fichier de correction",
 "Loaded candidate report": "Rapport du candidat chargé",
 "Marking file": "Fichier de correction",
 "Candidate": "Candidat",
 "Warning: the candidate in the marking file does not match the loaded report.": "Attention : le candidat du fichier de correction ne correspond pas au rapport chargé.",
 "The marking file contains: {0} error mark(s)/comment(s), {1} device checklist result(s), {2} instructor detail(s).": "Le fichier de correction contient : {0} note(s)/commentaire(s), {1} résultat(s) de la liste de vérification des dispositifs, {2} renseignement(s) de l’instructeur.",
 "Include": "Inclure",
 "Error marks and comments on the report": "Notes d’erreur et commentaires sur le rapport",
 "Device test checklist (testing methodology)": "Liste de vérification des essais de dispositifs (méthodologie d’essai)",
 "Instructor details, rubric overrides and Level 1 settings": "Renseignements de l’instructeur, dérogations de la grille et paramètres du niveau 1",
 "Existing marking in the loaded report": "Correction existante dans le rapport chargé",
 "Combine – keep existing marking and add the marking file": "Combiner – conserver la correction existante et ajouter le fichier de correction",
 "Replace – discard existing marking for the selected parts": "Remplacer – supprimer la correction existante pour les parties sélectionnées",
 "When both have a different value": "Lorsque les deux ont une valeur différente",
 "Keep the loaded report’s value": "Conserver la valeur du rapport chargé",
 "Use the marking file’s value": "Utiliser la valeur du fichier de correction",
 "Merge": "Fusionner",
 "Merge complete": "Fusion terminée",
 "Error marks/comments added: {0}": "Notes/commentaires ajoutés : {0}",
 "Skipped (already in the report): {0}": "Ignorés (déjà dans le rapport) : {0}",
 "Matched to the same position in this report: {0}": "Associés à la même position dans ce rapport : {0}",
 "Location not found – added to Comments / general marks: {0}": "Emplacement introuvable – ajoutés aux commentaires / notes générales : {0}",
 "Device checklist results merged: {0}": "Résultats de la liste de vérification fusionnés : {0}",
 "Instructor details and rubric settings merged: {0}": "Renseignements de l’instructeur et paramètres de la grille fusionnés : {0}",
 "Values that differed: {0}": "Valeurs différentes : {0}",
 "Review the rubric, then use Save marked file to keep the merged result.": "Vérifiez la grille, puis utilisez Enregistrer le fichier corrigé pour conserver le résultat fusionné.",
 "OK": "OK",
 "Technician number (CFAA Reg. No.)": "Numéro de technicien (n° d’inscription ACAI)",
 "The PDF file name will be incomplete. Missing on the Candidate Information page:": "Le nom du fichier PDF sera incomplet. Renseignements manquants à la page Renseignements sur le candidat :",
 "File name will be: {0}": "Nom du fichier : {0}",
 "Export anyway?": "Exporter quand même?",
 "CFAA Practical Exam": "Examen pratique ACAI",
 "— Select a system —": "— Choisir un réseau —",
 "— No system files found —": "— Aucun fichier de réseau trouvé —",
 "System data can only be imported into a report that has not been marked.": "Les données d’un réseau ne peuvent être importées que dans un rapport qui n’a pas été corrigé.",
 "This file contains instructor marking and cannot be used as a system file.": "Ce fichier contient une correction de l’instructeur et ne peut pas servir de fichier de réseau.",
 "Could not import “{0}”.": "Impossible d’importer « {0} ».",
 "Import “{0}”?": "Importer « {0} »?",
 "This replaces everything in the report sections (28 through 33.5) with the system data. The Candidate Information page is kept.": "Cette action remplace tout le contenu des sections du rapport (28 à 33.5) par les données du réseau. La page Renseignements sur le candidat est conservée.",
 "System “{0}” imported.": "Réseau « {0} » importé.",
 "No .json files in that folder.": "Aucun fichier .json dans ce dossier.",
 "systems.json created with {0} file(s). Place it in the systems folder.": "systems.json créé avec {0} fichier(s). Placez-le dans le dossier systems.",
 "Remove this {0} and everything entered in it?": "Retirer cette fiche ({0}) et tout ce qui y a été saisi?",
 "Remove this line and its contents?": "Retirer cette ligne et son contenu?",
 "Delete this mark?": "Supprimer cette note?",
 "You have unsaved marking on the loaded student file. Lock anyway and discard it?": "Le fichier de l’étudiant chargé contient une correction non enregistrée. Verrouiller quand même et l’abandonner?",
 "Instructor tools locked.": "Outils de l’instructeur verrouillés.",
 "This report has been marked. Start a new, blank report? The marked report will be cleared from this browser (make sure it has been saved to a file).": "Ce rapport a été corrigé. Commencer un nouveau rapport vierge? Le rapport corrigé sera effacé de ce navigateur (assurez-vous qu’il a été enregistré dans un fichier).",
 "Start a new blank report? Anything not saved to a file will be lost.": "Commencer un nouveau rapport vierge? Tout ce qui n’a pas été enregistré dans un fichier sera perdu.",
 "This report has been marked. Only an instructor can save it (Instructor mode → Save marked file).": "Ce rapport a été corrigé. Seul un instructeur peut l’enregistrer (mode instructeur → Enregistrer le fichier corrigé).",
 "The student first and last name on the Candidate Information page are blank. Save anyway?": "Le prénom et le nom de l’étudiant sont vides à la page Renseignements sur le candidat. Enregistrer quand même?",
 "Report saved to your downloads.": "Rapport enregistré dans vos téléchargements.",
 "You have unsaved marking. Load another file and discard it?": "Vous avez une correction non enregistrée. Charger un autre fichier et l’abandonner?",
 "Marked file saved to your downloads.": "Fichier corrigé enregistré dans vos téléchargements.",
 "Use at least 6 characters.": "Utilisez au moins 6 caractères.",
 "Restored the last report in this browser.": "Le dernier rapport de ce navigateur a été restauré.",
 "Your autosaved draft has been restored.": "Votre brouillon enregistré automatiquement a été restauré.",
 "This file has been marked by an instructor and can only be opened in Instructor mode.": "Ce fichier a été corrigé par un instructeur et ne peut être ouvert qu’en mode instructeur.",
 "Replace the report currently on screen with this file?": "Remplacer le rapport affiché par ce fichier?",
 "Draft loaded for {0}.": "Brouillon chargé pour {0}.",
 "Draft loaded.": "Brouillon chargé.",
 "Loaded report for {0}.": "Rapport chargé pour {0}.",
 "Report loaded.": "Rapport chargé.",
 "This file does not contain any marking to merge.": "Ce fichier ne contient aucune correction à fusionner.",
 "{0} system file(s) found in the “systems” folder.": "{0} fichier(s) de réseau trouvé(s) dans le dossier « systems ».",
 "Could not read the “systems” folder automatically – use “Browse folder…”.": "Impossible de lire automatiquement le dossier « systems » – utilisez « Parcourir le dossier… ».",
 "Searching…": "Recherche…",
 "{0} system file(s) loaded from the selected folder.": "{0} fichier(s) de réseau chargé(s) à partir du dossier sélectionné.",
 "✓ Done": "✓ Fait",
 "Missed": "Manqué",
 "Incorrect method": "Mauvaise méthode",
 "Wrong equipment": "Mauvais équipement",
 "report": "rapport",
 "Candidate Rubric": "Grille du candidat",
 "Skip to report": "Passer au rapport",
 "Show sections": "Afficher les sections",
 "CAN/ULC-S537:2019 Fire Alarm System Verification Report": "Rapport de vérification du réseau avertisseur d’incendie CAN/ULC-S537:2019",
 "New": "Nouveau",
 "Open draft…": "Ouvrir un brouillon…",
 "Save report": "Enregistrer le rapport",
 "Print": "Imprimer",
 "Merge marking…": "Fusionner une correction…",
 "PDF: Report": "PDF : Rapport",
 "PDF: Testing": "PDF : Essais",
 "PDF: Rubric": "PDF : Grille",
 "Lock instructor tools": "Verrouiller les outils de l’instructeur",
 "Fire alarm system": "Réseau avertisseur d’incendie",
 "Import into report": "Importer dans le rapport",
 "Refresh list": "Actualiser la liste",
 "Browse folder…": "Parcourir le dossier…",
 "Report sections": "Sections du rapport",
 "Add line": "Ajouter une ligne",
 "Candidate identity verified by": "Identité du candidat vérifiée par",
 "Entire sections of the report left blank": "Des sections entières du rapport laissées vides",
 "Examiner": "Examinateur",
 "Examiner notes": "Notes de l’examinateur",
 "Invigilator comments": "Commentaires du surveillant",
 "Marking date": "Date de correction",
 "Number of deficiencies planted on the test board": "Nombre de déficiences implantées sur la planche d’essai",
 "Exam timer": "Minuterie de l’examen",
 "Time remaining": "Temps restant",
 "Time is up – over by": "Temps écoulé – dépassement de",
 "15 minutes remaining. Remember to save your report.": "Il reste 15 minutes. N’oubliez pas d’enregistrer votre rapport.",
 "5 minutes remaining. Save your report now.": "Il reste 5 minutes. Enregistrez votre rapport maintenant.",
 "Time is up": "Temps écoulé",
 "The {0}-minute exam time has ended. Save your report now and inform the invigilator.": "La durée de {0} minutes de l’examen est écoulée. Enregistrez votre rapport maintenant et avisez le surveillant.",
 "Close": "Fermer",
 "Save report now": "Enregistrer le rapport maintenant",
 "Start the exam timer?": "Démarrer la minuterie de l’examen?",
 "You will have {0} minutes. Once started, the timer cannot be paused, stopped or reset – it keeps running even if the page is closed or reloaded.": "Vous disposerez de {0} minutes. Une fois démarrée, la minuterie ne peut être ni mise en pause, ni arrêtée, ni réinitialisée – elle continue même si la page est fermée ou rechargée.",
 "Save your report regularly. You will be warned if you try to reload or leave the page with unsaved changes.": "Enregistrez votre rapport régulièrement. Vous serez averti si vous tentez de recharger ou de quitter la page alors que des modifications ne sont pas enregistrées.",
 "Start timer": "Démarrer la minuterie",
 "Start exam timer": "Démarrer la minuterie",
 "Report not saved": "Rapport non enregistré",
 "The exam timer is running and your report has unsaved changes. Save your report before reloading or leaving this page. The timer will not stop.": "La minuterie de l’examen est en marche et votre rapport contient des modifications non enregistrées. Enregistrez votre rapport avant de recharger ou de quitter cette page. La minuterie ne s’arrêtera pas.",
 "Stay on page": "Rester sur la page",
 "Exam timer:": "Minuterie de l’examen :",
 "not started": "non démarrée",
 "started {0}": "démarrée le {0}",
 "last saved by student {0}": "dernier enregistrement par l’étudiant le {0}",
 "time used {0} of {1}:00": "temps utilisé {0} sur {1}:00",
 "OVER TIME by {0}": "TEMPS DÉPASSÉ de {0}",
 "no save recorded after the timer started": "aucun enregistrement après le démarrage de la minuterie",
 "Exam timer started.": "Minuterie de l’examen démarrée.",
 "The exam timer is running. A new report cannot be started until the exam has been saved and marked.": "La minuterie de l’examen est en marche. Un nouveau rapport ne peut pas être commencé tant que l’examen n’a pas été enregistré et corrigé.",
 "Section does not apply – this is not a large scale network system.": "La section ne s’applique pas – il ne s’agit pas d’un réseau de grande envergure.",
 "Section does not apply – no circuit fault tolerance testing is required on this system.": "La section ne s’applique pas – aucun essai de tolérance aux défauts des circuits n’est exigé sur ce réseau.",
 "Merge student report…": "Fusionner un rapport d’étudiant…",
 "Merge student…": "Fusionner un étudiant…",
 "Merge student report": "Fusionner un rapport d’étudiant",
 "Merged student reports:": "Rapports d’étudiants fusionnés :",
 "Opened instructor report": "Rapport de l’instructeur ouvert",
 "Student report": "Rapport de l’étudiant",
 "Warning: the candidate in the student report does not match the opened instructor report.": "Attention : le candidat du rapport de l’étudiant ne correspond pas au rapport de l’instructeur ouvert.",
 "The student file already contains marking. Only its report answers will be used; its marking is ignored.": "Le fichier de l’étudiant contient déjà une correction. Seules ses réponses seront utilisées; sa correction est ignorée.",
 "The opened instructor report contains: {0} error mark(s)/comment(s), {1} device checklist result(s), {2} instructor detail(s). All of this marking is kept.": "Le rapport de l’instructeur ouvert contient : {0} note(s)/commentaire(s), {1} résultat(s) de la liste de vérification des dispositifs, {2} renseignement(s) de l’instructeur. Toute cette correction est conservée.",
 "The student’s answers (Candidate Information and sections 28 to 33.5) replace the report content in the opened report. Each mark is re-attached to the same field, item, table line or section in the student’s report.": "Les réponses de l’étudiant (Renseignements sur le candidat et sections 28 à 33.5) remplacent le contenu du rapport ouvert. Chaque note est rattachée au même champ, élément, ligne de tableau ou section dans le rapport de l’étudiant.",
 "Marks whose location is not in the student report": "Notes dont l’emplacement est absent du rapport de l’étudiant",
 "Keep them as general marks (still counted on the rubric)": "Les conserver comme notes générales (toujours comptées dans la grille)",
 "Remove them": "Les supprimer",
 "Student report answers merged into the opened instructor report.": "Les réponses du rapport de l’étudiant ont été fusionnées dans le rapport de l’instructeur ouvert.",
 "Error marks/comments re-attached: {0}": "Notes/commentaires rattachés : {0}",
 "Location not found – kept as general marks: {0}": "Emplacement introuvable – conservées comme notes générales : {0}",
 "Location not found – removed: {0}": "Emplacement introuvable – supprimées : {0}",
 "Device checklist results kept: {0}": "Résultats de la liste de vérification conservés : {0}",
 "Instructor details kept: {0}": "Renseignements de l’instructeur conservés : {0}",
 "Your report has unsaved changes.": "Votre rapport contient des modifications non enregistrées."
};
/* French versions of the HTML notes / instructions shown in each section */
const FR_HTML = {
  cover: `
      <div class="exam-meta"><div><b>Total des points :</b> 100</div><div><b>Durée allouée :</b> 120 minutes</div><div><b>Note de passage :</b> 80 %</div></div>
      <details open><summary>Instructions générales et particulières</summary>
      <ol class="tight">
        <li>Toutes les parties de l’examen doivent être remises après la rédaction et aussi après la révision.</li>
        <li>La salle d’examen peut être filmée pendant l’examen.</li>
      </ol>
      <ol type="A" class="tight">
        <li>Le présent examen pratique est exigé pour la certification de technicien de l’ACAI.</li>
        <li>L’examen compte 100 points au total et la note de passage est de 80 %. Des points en prime sont accordés pour les recommandations valables.</li>
        <li>Vous serez évalué sur votre capacité à effectuer une vérification CAN/ULC-S537 d’un réseau avertisseur d’incendie conventionnel.</li>
        <li>Le centre d’examen fournit tous les outils et l’équipement d’essai nécessaires pour réaliser l’examen. Les candidats peuvent toutefois utiliser leurs propres outils et équipement d’essai.</li>
        <li>La durée maximale de cet examen pratique est de 120 minutes, y compris le temps nécessaire à l’évaluation par l’instructeur.</li>
        <li>Vous pouvez écrire dans ce rapport.</li>
        <li>Si vous avez une question une fois l’examen commencé, levez la main et attendez le surveillant.</li>
      </ol></details>
      <details><summary>Objet de l’examen, équipement et déroulement</summary>
      <p>L’examen consiste à effectuer une vérification CAN/ULC-S537 sur les panneaux d’essai, y compris tous les essais du panneau et des dispositifs. Le rapport de vérification comprend une légende et une page des dispositifs où l’emplacement de tous les dispositifs de terrain est déjà inscrit. Toute la documentation des dispositifs et du panneau est disponible, y compris une séquence de fonctionnement et un schéma de colonne montante du réseau d’essai.</p>
      <p>Vous devrez remplir le formulaire de vérification de l’annexe C de la norme CAN/ULC-S537 et relever et consigner toute déficience ou recommandation, sans avoir à les corriger.</p>
      <div class="cols2"><div><b>Équipement / matériel</b><ul class="tight"><li>Unité de contrôle d’avertisseur d’incendie Notifier</li><li>Panneaux de démonstration</li><li>Tournevis</li><li>Multimètre numérique</li><li>Équipement d’essai SOLO</li><li>Sonomètre (dB)</li><li>Manomètre différentiel</li></ul></div>
      <div><b>Documents d’essai</b><ul class="tight"><li>CAN/ULC, annexe C – Rapport de vérification du réseau avertisseur d’incendie</li><li>CAN/ULC-S524 – Norme sur l’installation des réseaux avertisseurs d’incendie</li><li>CAN/ULC-S537 – Norme sur la vérification des réseaux avertisseurs d’incendie</li><li>Classeur de documentation du réseau, y compris le schéma de colonne montante et la documentation du panneau et des dispositifs</li></ul></div></div>
      <b>Déroulement de l’examen</b><ol class="tight"><li>Examinez le panneau et la planche d’essai pour bien comprendre la disposition et le fonctionnement.</li><li>Examinez le rapport de vérification et posez vos questions sur l’équipement d’essai.</li><li>Effectuez une inspection de vérification du réseau avertisseur d’incendie.</li><li>Avisez le surveillant lorsque vous avez terminé l’examen.</li></ol>
      <p class="small"><b>Code de conduite des étudiants de SAIT :</b> La malhonnêteté scolaire est considérée comme une infraction scolaire extrêmement grave. Référence : procédure AC.3.4.1 – Code de conduite des étudiants.</p>
      </details>`,
  verifier: '<p class="small">La personne suivante est chargée de s’assurer que les renseignements contenus dans le présent rapport de vérification du réseau avertisseur d’incendie sont exacts et complets :</p>',
  s28_2: '<p class="small">NOTE : L’emplacement d’installation du réseau et des dispositifs peut différer de celui décrit dans la norme CAN/ULC-S524 si une conception axée sur la performance et des documents de solution de rechange ont été soumis et approuvés par l’autorité compétente pour le réseau à l’essai. À remplir par la principale personne ayant effectué la vérification du réseau avertisseur d’incendie.</p>',
  's28_2:outro': '<p class="small">NOTE : Seul le tableau ci-dessus doit être mis à jour lors de la correction des déficiences. Il n’est pas nécessaire de produire de nouveau tout le rapport.</p>',
  s30: '<p class="small">NOTE 1 : Voir 6.1.3, 6.3.1, 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 10.3 et A6.4.5. NOTE 2 : Lorsqu’un court-circuit survient pendant une condition d’alarme, la signalisation hors de la zone touchée peut être interrompue pendant au plus 30 s (annexe A, A6.4.5).<br><b>OUI</b> = Essai concluant &nbsp; <b>NON</b> = Essai non concluant (voir les déficiences, 28.2) &nbsp; <b>S.O.</b> = Fonction ou caractéristique non offerte sur ce réseau avertisseur d’incendie.</p>',
  s31: '<p class="small">NOTE 1 : Voir 6.1.3, 5.5, 6.1, 6.2, 6.3, 6.5 et 6.6. Remplir cette section pour chaque liaison de communication de données d’une unité de contrôle ou d’un transpondeur.</p>',
  s32_1: '<p class="small">NOTE 1 : Voir 5.4 et 8.2. NOTE 2 : Remplir cette section pour chaque unité de contrôle ou transpondeur.</p>',
  s32_2: '<p class="small">NOTE 1 : Voir 5.4, 8.3.1 et 7.1. NOTE 2 : Remplir cette section pour chaque unité de contrôle ou transpondeur.</p>',
  s32_3: '<p class="small">NOTE : Voir 5.4 et 8.4.1.</p>',
  s32_4: '<p class="small">NOTE 1 : Voir 8.4.1 et 8.4.2. NOTE 2 : Voir l’annexe A, A8.4.1, pour une explication des exigences de supervision des circuits de haut-parleurs d’alarme incendie lorsqu’ils servent à diffuser de l’audio non lié à l’alarme incendie.</p>',
  s32_5: '<p class="small">NOTE 1 : Voir 5.4, 8.4.1, 8.5.1 et 14.1(d). NOTE 2 : Remplir cette section pour chaque unité de contrôle ou transpondeur. Voir le tableau 6.1 pour les temps de réponse exigés du réseau.</p>',
  s32_6: '<p class="small">NOTE : Voir 5.4 et la section 9.</p>',
  s32_7: '<p class="small">NOTE 1 : Voir 5.4, 10.1 et 10.2. NOTE 2 : Remplir cette section pour chaque unité de contrôle, transpondeur ou bloc d’alimentation.</p>',
  s32_8: '<p class="small">NOTE 1 : Voir 5.4, 10.4, 10.5 et l’annexe C. NOTE 2 : Remplir cette section pour chaque alimentation de secours.</p>',
  s32_9: '<p class="small">NOTE 1 : Voir 11.1. NOTE 2 : Cette section vise l’annonciateur principal exigé par le Code national du bâtiment du Canada.</p>',
  s32_10: '<p class="small">NOTE 1 : Voir la section 11 et 32.9(o). NOTE 2 : Si le réseau avertisseur d’incendie UTILISE des annonciateurs à distance, remplir 32.10 pour chaque annonciateur ou affichage séquentiel.</p>',
  s32_11: '<p class="small">NOTE 1 : Voir 11.3 et 32.9(o). NOTE 2 : Si le réseau avertisseur d’incendie UTILISE un dispositif de signalisation de dérangement à distance, remplir 32.11 pour chacun de ces dispositifs.</p>',
  s32_12: '<p class="small">NOTE 1 : Voir 12.1. NOTE 2 : Si le réseau avertisseur d’incendie UTILISE des imprimantes, remplir 32.12 pour chaque imprimante.</p>',
  s32_13: '<p class="small">NOTE : Voir 8.3.1(aa) et 10.2(f). RAI = réseau avertisseur d’incendie. Les essais consignés dans ce formulaire peuvent ne pas comprendre l’essai de fonctionnement réel des dispositifs auxiliaires, sauf indication contraire dans la colonne Méthode de confirmation. Voir l’annexe A (informative), A32.13.</p>',
  s32_14: '<p class="small">NOTE 1 : Voir 8.3.2. NOTE 2 : Si le réseau avertisseur d’incendie EST interconnecté avec le centre de réception des signaux d’incendie, remplir 32.14 pour chaque transmetteur.</p>',
  s33_1: '<p class="small">Ajouter à cette légende, au besoin, des lignes pour chaque type ou numéro de modèle supplémentaire de dispositif faisant partie du réseau avertisseur d’incendie. Voir la section 13, Procédure de vérification – Dispositifs de terrain.</p>',
  s33_2: `<p class="small">NOTE : Voir 16.1.3, 16.1.4, 16.1.5, 21.1.1(b), 21.2.2(b), 21.2.4, 33.3 Fiche d’essai au panneau de contrôle – alarme subséquente (réactivation de l’alarme) et 33.4 Fiche d’essai de tolérance aux défauts des circuits. Le type de dispositif peut être indiqué par l’abréviation de la légende, 33.1. Cases de résultat : \u2713 = confirmé / oui, \u2717 = non confirmé / non, S.O. = sans objet.</p>
      <details><summary>Notes applicables à 33.2, Registre des dispositifs individuels (notes 1 à 23)</summary><ol class="tight small">
      <li>La lecture de sensibilité du détecteur de fumée confirmée par le panneau de contrôle, ou la mesure obtenue par essai, doit être consignée dans la colonne Mesures.</li>
      <li>La date de nettoyage ou de remplacement du détecteur de fumée doit aussi être consignée dans la colonne Commentaires.</li>
      <li>Le changement d’état, y compris la temporisation, doit être consigné dans la colonne Mesures. Voir A3.78 et l’annexe E.</li>
      <li>La pression différentielle du détecteur de fumée de conduit doit être confirmée et consignée dans la colonne Mesures.</li>
      <li>Le temps de transport du détecteur à échantillonnage d’air doit être confirmé et consigné dans la colonne Mesures.</li>
      <li>Le réglage de temporisation du détecteur de débit d’eau doit être consigné dans la colonne Mesures.</li>
      <li>Les interrupteurs de surveillance des gicleurs déclenchent l’annonce d’une condition de dérangement, mais pas d’une condition d’alarme.</li>
      <li>Les réglages de pression haute et basse des dispositifs de surveillance doivent être consignés dans la colonne Mesures.</li>
      <li>Le réglage de basse température doit être consigné dans la colonne Mesures.</li>
      <li>Indiquer les dispositifs auxiliaires précis dans la colonne Mesures.</li>
      <li>Indiquer le bon fonctionnement du dispositif de terrain (p. ex. alarme, dérangement, surveillance, indication d’annonce).</li>
      <li>Indiquer la zone, le numéro de circuit ou l’adresse.</li>
      <li>Indiquer l’emplacement des dispositifs de terrain conventionnels.</li>
      <li>Indiquer le dispositif de terrain actif et le dispositif de terrain de soutien, la liaison de communication de données (LCD), l’adresse et l’emplacement.</li>
      <li>a) Essayer et confirmer la supervision du câblage des dispositifs de terrain conventionnels au moyen d’un défaut de circuit ouvert. b) Essayer et confirmer la supervision des dispositifs de terrain actifs et de soutien en retirant le dispositif.</li>
      <li>Confirmer que le dispositif de terrain est exempt de dommages.</li>
      <li>Confirmer que le dispositif de terrain est exempt de substances étrangères.</li>
      <li>Confirmer que le dispositif de terrain est supporté mécaniquement indépendamment du câblage.</li>
      <li>Confirmer que les couvercles ou protecteurs antipoussière du dispositif de terrain ont été retirés.</li>
      <li>Essayer et confirmer que les dispositifs de signalisation visuelle servant à aviser les occupants d’une urgence incendie s’éteignent automatiquement lorsque les signaux sonores sont mis en sourdine et se rallument automatiquement lorsque les signaux sonores sont réactivés. Exception : les dispositifs de signalisation visuelle servant à aviser les occupants de ne pas entrer dans une aire, ou à une fin semblable, doivent rester allumés jusqu’au réenclenchement du réseau avertisseur d’incendie.</li>
      <li>La tension de fin de ligne doit être consignée dans la colonne Mesures. ATTENTION : Les essais consignés dans ce formulaire ne comprennent pas l’essai de fonctionnement réel des dispositifs auxiliaires.</li>
      <li>Lors de l’essai des avertisseurs manuels, le temps de réponse du signal doit être confirmé conformément à l’exigence de 5 s du tableau 6.1.</li>
      <li>Les détecteurs de fumée munis de socles avec sonnerie ou qui activent un ou des dispositifs de signalisation sonore locaux, utilisés au lieu d’avertisseurs de fumée, doivent être essayés pour confirmer le fonctionnement de la sonnerie locale et l’annonce au panneau de contrôle, y compris le fonctionnement des dispositifs visuels, s’il y a lieu, et être consignés individuellement.</li>
      </ol></details>`,
  s33_3: '<p class="small">NOTE : Voir 8.3.1(o). Si les signaux se réactivent après leur mise en sourdine à la suite du déclenchement d’un dispositif d’alarme incendie situé dans la même zone du CNB, une note de déficience est exigée – consigner la déficience du réseau à la section 28.2, Déficiences. Lorsque des dispositifs sont ajoutés à un réseau existant conçu et approuvé avec une séquence de réactivation différente et que le fonctionnement des nouveaux dispositifs est conforme à la séquence de fonctionnement d’origine, cela peut ne pas être considéré comme une déficience.</p>',
  s33_4: '<p class="small">NOTE : Voir 6.4.4, 6.4.5, 6.4.6 et 23.4(c). Pour chaque type de défaut, consigner le temps de réponse ou indiquer S.O.</p>',
  s33_5: '<p class="small">NOTE : Voir 23.2, 23.4 et 27.1(f). Les légendes et notes des dispositifs figurent à 33.1, Essais des dispositifs de terrain – Légende et notes.</p>'
};

/* ==========================================================================
   I18N HELPERS
   ========================================================================== */
let LANG = 'en';
try { const l = localStorage.getItem(LANG_KEY); if (l === 'fr' || l === 'en') LANG = l; } catch (e) { /* storage blocked */ }
function T(s) {
  const has = Object.prototype.hasOwnProperty.call(FR, s);
  if (LANG === 'fr' && !has && window.__CFAA_I18N_DEBUG) window.__CFAA_I18N_DEBUG.add(s);
  let r = (LANG === 'fr' && has) ? FR[s] : s;
  for (let n = 1; n < arguments.length; n++) r = r.split('{' + (n - 1) + '}').join(String(arguments[n]));
  return r;
}
const introOf = (sec) => (LANG === 'fr' && FR_HTML[sec.id]) || sec.intro || '';
const outroOf = (sec) => (LANG === 'fr' && FR_HTML[sec.id + ':outro']) || sec.outro || '';
const locale = () => (LANG === 'fr' ? 'fr-CA' : 'en-CA');
const fmtTime = (d) => d.toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' });
const optLabel = (o) => T(o);
const COLON = () => (LANG === 'fr' ? '\u00a0: ' : ': ');   // French typography: space before colon   // stored values stay English, display is translated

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
const entered = (v, base) => hasVal(v) && v !== base;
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
  if (sec.type === 'table') {
    if (additional && sec.blankRowsForNew) {
      inst.rows = [];
      for (let n = 0; n < sec.blankRowsForNew; n++) inst.rows.push({ uid: uid() });
    } else {
      // __sys = pre-printed values (not counted as student entries)
      inst.rows = (sec.rows || []).map((r) => Object.assign({ uid: uid(), __sys: Object.assign({}, r) }, r));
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
    settings: { invigilator: '', examiner: '', verified: '', markDate: '', plantedDef: '', notes: '', invigComments: '' },
    merges: []
  };
}
function newState() {
  const s = { created: new Date().toISOString(), sections: {}, marking: newMarking() };
  SCHEMA.forEach((sec) => { s.sections[sec.id] = [newInstance(sec)]; });
  return s;
}
function normalizeState(s) {
  if (!s || typeof s !== 'object') throw new Error(T('File does not contain report data.'));
  s.sections = s.sections || {};
  SCHEMA.forEach((sec) => {
    const arr = s.sections[sec.id];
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
    merges: Array.isArray(m.merges) ? m.merges : [],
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
function hasMarking(m) {
  return !!(m.started || m.marks.length || Object.keys(m.checklist).some((k) => m.checklist[k] && (m.checklist[k].res || m.checklist[k].comment)));
}
const isMarked = () => hasMarking(state.marking);
const readOnly = () => ui.instructor || isMarked();
const coverOf = (st) => (st.sections.cover[0] || { v: {} }).v;
const coverV = () => coverOf(state);
const studentFirst = () => (coverV()['h.first'] || '').trim();
const studentLast = () => (coverV()['h.last'] || '').trim();
const studentName = () => [studentFirst(), studentLast()].filter(Boolean).join(' ');
const studentReg = () => (coverV()['h.reg'] || '').trim();
const studentDate = () => (coverV()['h.date'] || '').trim();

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
  try { localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(wrap())); ui.lastAuto = new Date(); updateStatus(); } catch (e) { /* storage unavailable */ }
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
const fnPart = (v) => String(v || '').trim().replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, '-');
function fileBase() {
  return [fnPart(studentReg()) || 'NoTechNumber', fnPart(studentLast()) || 'NoLastName', fnPart(studentFirst()) || 'NoFirstName',
    'Practical', fnPart(studentDate()) || new Date().toISOString().slice(0, 10)].join('_');
}
function parseReportText(text) {
  const obj = JSON.parse(text);
  if (!obj || obj.app !== APP_ID || !obj.data) throw new Error(T('This is not a CFAA practical report file.'));
  return normalizeState(obj.data);
}
function readJSONFile(file, cb) {
  const fr = new FileReader();
  fr.onload = () => {
    try { cb(parseReportText(fr.result)); } catch (err) { alert(T('Could not open the file.') + '\n\n' + err.message); }
  };
  fr.onerror = () => alert(T('The file could not be read.'));
  fr.readAsText(file);
}

/* ==========================================================================
   LABELS (computed in the current language)
   ========================================================================== */
function secLabel(sec) { return (sec.num ? sec.num + ' ' : '') + T(sec.short || sec.title); }
function rowPreview(sec, row) {
  const parts = sec.columns.filter((c) => c.type !== 'auto' && c.type !== 'check' && c.type !== 'mark').slice(0, 3)
    .map((c) => (c.tr && row[c.key] === (row.__sys || {})[c.key] ? T(row[c.key]) : row[c.key])).filter(hasVal);
  return parts.length ? ' (' + trunc(parts.join(' / '), 50) + ')' : '';
}
function targetLabel(st, s, i, k) {
  if (s === '_general') return T('General (not tied to a specific field)');
  const sec = SEC[s]; if (!sec) return '';
  const arr = st.sections[s] || [];
  const idx = arr.findIndex((x) => x.uid === i);
  if (idx < 0) return '';
  const inst = arr[idx];
  const base = secLabel(sec) + (sec.repeatable && arr.length > 1 ? ' (#' + (idx + 1) + ')' : '');
  if (k === '_sec') return base + ' \u2013 ' + T('whole section');
  if (k.indexOf('h.') === 0) {
    const f = (sec.header || []).concat(sec.footer || []).find((x) => 'h.' + x.key === k);
    return base + ' \u2013 ' + (f ? T(f.label) : k);
  }
  if (k.indexOf('row:') === 0) {
    const ri = (inst.rows || []).findIndex((r) => r.uid === k.slice(4));
    if (ri < 0) return '';
    return base + ' \u2013 ' + T('Row {0}', ri + 1) + rowPreview(sec, inst.rows[ri]);
  }
  const it = (sec.items || []).find((x) => x.k === k);
  return base + ' \u2013 ' + (it ? (it.code ? T('Item {0}', it.code) + COLON() : '') + trunc(T(it.text), 80) : k);
}
function markLabel(m) {
  if (m.s === '_general') return m.label && m.unplaced ? T('Merged (original location not found)') + COLON() + m.label : T('General (not tied to a specific field)');
  return targetLabel(state, m.s, m.i, m.k) || m.label || '';
}

/* ==========================================================================
   RENDERING – FORM
   ========================================================================== */
function marksFor(s, i, k) { return state.marking.marks.filter((m) => m.s === s && m.i === i && m.k === k); }
function catLabel(c) { return T((CATS[c] || CATS.note).label); }

function flagBtn(s, i, k) {
  if (!ui.instructor) return '';
  const n = marksFor(s, i, k).length;
  const lab = targetLabel(state, s, i, k);
  return `<button type="button" class="flag${n ? ' has' : ''}" data-act="flag" data-s="${esc(s)}" data-i="${esc(i)}" data-k="${esc(k)}" title="${esc(T('Mark an error or leave a comment'))}" aria-label="${esc(T('Mark error: {0}', lab))}">\u2691${n ? '<b>' + n + '</b>' : ''}</button>`;
}
function marksHTML(list) {
  if (!ui.instructor || !list.length) return '';
  return '<div class="marks">' + list.map((m) => {
    const c = CATS[m.cat] || CATS.note;
    return `<div class="mark ${c.cls}"><span class="badge">${esc(catLabel(m.cat))}${m.cat === 'bonus' ? ' +' + esc(m.pts) : ''}</span>${m.tag ? '<span class="tag">' + esc(m.tag) + '</span>' : ''}<span class="mc">${esc(m.comment)}</span><span class="mact"><button type="button" class="lnk" data-act="editMark" data-id="${esc(m.id)}">${esc(T('Edit'))}</button><button type="button" class="lnk danger" data-act="delMark" data-id="${esc(m.id)}">${esc(T('Delete'))}</button></span></div>`;
  }).join('') + '</div>';
}
function toggleGroup(s, i, k, opts, val, ro, r) {
  return '<div class="tg" role="group">' + opts.map((o) =>
    `<button type="button" class="tgb" data-act="opt" data-s="${esc(s)}" data-i="${esc(i)}" data-k="${esc(k)}"${r ? ` data-r="${esc(r)}"` : ''} data-val="${esc(o)}" aria-pressed="${val === o}"${ro ? ' disabled' : ''}>${esc(optLabel(o))}</button>`
  ).join('') + '</div>';
}
function fieldsHTML(sec, inst, fields, ro) {
  if (!fields || !fields.length) return '';
  return '<div class="fields">' + fields.map((f) => {
    const k = 'h.' + f.key;
    const v = inst.v[k];
    const mk = sec.id + '|' + inst.uid + '|' + k;
    const ms = marksFor(sec.id, inst.uid, k);
    const id = 'f_' + inst.uid + '_' + f.key;
    let ctl;
    if (f.type === 'choice') ctl = toggleGroup(sec.id, inst.uid, k, f.options, v, ro);
    else if (f.type === 'textarea') ctl = `<textarea id="${id}" rows="2" data-s="${sec.id}" data-i="${inst.uid}" data-k="${k}"${ro ? ' readonly' : ''}>${esc(v)}</textarea>`;
    else ctl = `<input id="${id}" type="${f.type === 'date' ? 'date' : f.type === 'number' ? 'number' : 'text'}" data-s="${sec.id}" data-i="${inst.uid}" data-k="${k}" value="${esc(v)}"${f.ph ? ` placeholder="${esc(T(f.ph))}"` : ''}${ro ? ' readonly' : ''}>`;
    return `<div class="fld${f.wide || f.type === 'choice' ? ' wide' : ''}${ms.length ? ' flagged' : ''}" data-mk="${esc(mk)}"><div class="fld-h"><label for="${id}">${esc(T(f.label))}</label>${flagBtn(sec.id, inst.uid, k)}</div>${ctl}${marksHTML(ms)}</div>`;
  }).join('') + '</div>';
}
function itemsHTML(sec, inst, ro) {
  const items = sec.items || [];
  if (!items.length) return '';
  let h = `<table class="items"><colgroup><col class="c-code"><col><col class="c-opt">${ui.instructor ? '<col class="c-flag">' : ''}</colgroup><tbody>`;
  const cols = ui.instructor ? 4 : 3;
  items.forEach((it) => {
    if (it.subhead) { h += `<tr class="subhead"><td colspan="${cols}">${esc(T(it.subhead))}</td></tr>`; return; }
    const v = inst.v[it.k];
    const mk = sec.id + '|' + inst.uid + '|' + it.k;
    const ms = marksFor(sec.id, inst.uid, it.k);
    let extras = '';
    if (it.extras.length) {
      extras = '<div class="extras">' + it.extras.map((x) => {
        const xk = it.k + '.' + x.key; const xv = inst.v[xk]; const id = 'x_' + inst.uid + '_' + xk.replace(/\W/g, '_');
        const ctl = x.type === 'textarea'
          ? `<textarea id="${id}" rows="2" data-s="${sec.id}" data-i="${inst.uid}" data-k="${xk}"${ro ? ' readonly' : ''}>${esc(xv)}</textarea>`
          : `<input id="${id}" type="text" data-s="${sec.id}" data-i="${inst.uid}" data-k="${xk}" value="${esc(xv)}"${ro ? ' readonly' : ''}>`;
        return `<div class="xf${x.type === 'textarea' ? ' full' : ''}"><label for="${id}">${esc(T(x.label))}</label>${ctl}</div>`;
      }).join('') + '</div>';
    }
    const blank = it.opts && !hasVal(v) ? ' blank' : '';
    h += `<tr class="item${ms.length ? ' flagged' : ''}${blank}" data-mk="${esc(mk)}"><td class="code">${esc(it.code)}</td><td class="txt">${esc(T(it.text))}${extras}</td><td class="opts">${it.opts ? toggleGroup(sec.id, inst.uid, it.k, it.opts, v, ro) : ''}</td>${ui.instructor ? '<td class="flagc">' + flagBtn(sec.id, inst.uid, it.k) + '</td>' : ''}</tr>`;
    if (ms.length) h += `<tr class="markrow"><td></td><td colspan="${cols - 1}">${marksHTML(ms)}</td></tr>`;
  });
  return h + '</tbody></table>';
}
function cellHTML(sec, inst, c, row, ri, ro) {
  let v = row[c.key];
  if (c.tr && v === (row.__sys || {})[c.key]) v = T(v);     // pre-printed legend text is shown in the active language
  const d = `data-s="${sec.id}" data-i="${inst.uid}" data-r="${row.uid}" data-k="${c.key}"`;
  const lab = ` aria-label="${esc(T('{0}, row {1}', T(c.label), ri + 1))}"`;
  switch (c.type) {
    case 'auto': return `<span class="autonum">${ri + 1}</span>`;
    case 'textarea': return `<textarea rows="2" ${d}${lab}${ro ? ' readonly' : ''}>${esc(v)}</textarea>`;
    case 'check': return `<input type="checkbox" ${d}${lab}${v ? ' checked' : ''}${ro ? ' disabled' : ''}>`;
    case 'choice': return toggleGroup(sec.id, inst.uid, c.key, c.options, v, ro, row.uid);
    case 'mark': return `<select ${d}${lab}${ro ? ' disabled' : ''}>${MK.map((o) => `<option value="${esc(o)}"${(v || '') === o ? ' selected' : ''}>${o ? esc(optLabel(o)) : '\u2014'}</option>`).join('')}</select>`;
    default: return `<input type="text" ${d}${lab} value="${esc(v)}"${ro ? ' readonly' : ''}>`;
  }
}
function gridHTML(sec, inst, ro) {
  const cols = sec.columns;
  const extra = (ui.instructor ? 1 : 0) + (ro ? 0 : 1);
  let h = '<div class="grid-wrap"><table class="grid"><thead><tr>' + cols.map((c) => `<th style="min-width:${c.w || '6rem'}">${esc(T(c.label))}</th>`).join('') +
    (ui.instructor ? `<th class="flagc" aria-label="${esc(T('Mark'))}"></th>` : '') + (ro ? '' : `<th class="delc" aria-label="${esc(T('Remove'))}"></th>`) + '</tr></thead><tbody>';
  inst.rows.forEach((row, ri) => {
    const k = 'row:' + row.uid;
    const mk = sec.id + '|' + inst.uid + '|' + k;
    const ms = marksFor(sec.id, inst.uid, k);
    h += `<tr class="${ms.length ? 'flagged' : ''}" data-mk="${esc(mk)}">` + cols.map((c) => `<td class="t-${c.type || 'text'}">${cellHTML(sec, inst, c, row, ri, ro)}</td>`).join('') +
      (ui.instructor ? '<td class="flagc">' + flagBtn(sec.id, inst.uid, k) + '</td>' : '') +
      (ro ? '' : `<td class="delc"><button type="button" class="icon danger" data-act="delRow" data-s="${sec.id}" data-i="${inst.uid}" data-r="${row.uid}" title="${esc(T('Remove this line'))}" aria-label="${esc(T('Remove line {0}', ri + 1))}">\u00d7</button></td>`) + '</tr>';
    if (ms.length) h += `<tr class="markrow"><td colspan="${cols.length + extra}">${marksHTML(ms)}</td></tr>`;
  });
  h += '</tbody></table></div>';
  if (!ro) h += `<button type="button" class="btn ghost small" data-act="addRow" data-s="${sec.id}" data-i="${inst.uid}">+ ${esc(T(sec.addRowLabel || 'Add line'))}</button>`;
  return h;
}
function instName(sec) { return sec.instLabel ? T(sec.instLabel) : T('Section {0}', sec.num); }
function instanceHTML(sec, inst, idx, total, ro) {
  const mk = sec.id + '|' + inst.uid + '|_sec';
  const ms = marksFor(sec.id, inst.uid, '_sec');
  let h = `<div class="inst${inst.v._none ? ' is-none' : ''}${ms.length ? ' flagged' : ''}" data-i="${inst.uid}" data-mk="${esc(mk)}">`;
  if (sec.repeatable || ui.instructor) {
    h += '<div class="inst-h">' + (sec.repeatable ? `<span class="inst-t">${esc(instName(sec))} #${idx + 1}</span>` : '<span class="inst-t"></span>') +
      '<span class="inst-a">' + (sec.repeatable && !ro && total > 1 ? `<button type="button" class="btn ghost small danger" data-act="delInst" data-s="${sec.id}" data-i="${inst.uid}">${esc(T('Remove this {0}', instName(sec).toLowerCase()))}</button>` : '') +
      (ui.instructor ? `<span class="flag-l">${esc(T('Whole section'))}</span>` + flagBtn(sec.id, inst.uid, '_sec') : '') + '</span></div>';
  }
  h += marksHTML(ms);
  if (sec.none) h += `<label class="none"><input type="checkbox" data-s="${sec.id}" data-i="${inst.uid}" data-k="_none"${inst.v._none ? ' checked' : ''}${ro ? ' disabled' : ''}> ${esc(T(sec.none))}</label>`;
  h += '<div class="inst-body">';
  h += fieldsHTML(sec, inst, sec.header, ro);
  if (sec.type === 'table') h += gridHTML(sec, inst, ro);
  else h += itemsHTML(sec, inst, ro);
  h += fieldsHTML(sec, inst, sec.footer, ro);
  h += '</div></div>';
  return h;
}
function sectionHTML(sec) {
  const insts = state.sections[sec.id];
  const ro = readOnly();
  let h = `<section class="card sec" id="sec-${sec.id}"><header class="sec-h"><h2>${sec.num ? '<span class="num">' + esc(sec.num) + '</span>' : ''}${esc(T(sec.title))}</h2></header>${introOf(sec)}`;
  insts.forEach((inst, idx) => { h += instanceHTML(sec, inst, idx, insts.length, ro); });
  if (sec.repeatable && !ro) h += `<button type="button" class="btn ghost" data-act="addInst" data-s="${sec.id}">+ ${esc(T('Add another {0}', instName(sec).toLowerCase()))}</button>`;
  h += outroOf(sec) + '</section>';
  return h;
}
function rerenderSection(id) {
  const el = document.getElementById('sec-' + id); if (!el) return;
  const t = document.createElement('div'); t.innerHTML = sectionHTML(SEC[id]);
  el.replaceWith(t.firstElementChild);
}

/* ==========================================================================
   RENDERING – NAV / STATUS / STATIC TEXT
   ========================================================================== */
function applyStatic() {
  document.documentElement.lang = LANG === 'fr' ? 'fr-CA' : 'en-CA';
  document.title = T('CFAA Practical Exam – CAN/ULC-S537 Verification Report');
  $$('[data-i18n]').forEach((el) => { el.textContent = T(el.dataset.i18n); });
  $$('[data-i18n-title]').forEach((el) => { el.title = T(el.dataset.i18nTitle); });
  $$('[data-i18n-aria]').forEach((el) => { el.setAttribute('aria-label', T(el.dataset.i18nAria)); });
  const lb = $('#langBtn');
  if (lb) {
    lb.textContent = LANG === 'fr' ? 'English' : 'Français';
    lb.setAttribute('lang', LANG === 'fr' ? 'en' : 'fr');
    lb.setAttribute('aria-label', LANG === 'fr' ? 'Switch to English' : 'Passer au français');
  }
  $('#printHead').textContent = T('CFAA Practical Exam – CAN/ULC-S537:2019 Fire Alarm System Verification Report');
}
function renderNav() {
  let h = '';
  if (ui.instructor) {
    const ev = evidence();
    h += `<div class="nav-group"><div class="nav-t">${esc(T('Instructor'))}</div>` +
      `<button type="button" class="nav-l" data-act="gotoEl" data-el="ip-panel">${esc(T('Instructor Panel'))}</button>` +
      `<button type="button" class="nav-l" data-act="gotoEl" data-el="ip-check">${esc(T('Testing Methodology Sheet'))}</button>` +
      `<button type="button" class="nav-l" data-act="gotoEl" data-el="ip-rubric">${esc(T('Marking Rubric'))} <span class="cnt">${ev.length}</span></button></div>`;
  }
  h += `<div class="nav-group"><div class="nav-t">${esc(T('Verification Report'))}</div>`;
  SCHEMA.forEach((sec) => {
    const n = ui.instructor ? state.marking.marks.filter((m) => m.s === sec.id).length : 0;
    h += `<button type="button" class="nav-l" data-act="gotoEl" data-el="sec-${sec.id}">${sec.num ? '<span class="nnum">' + esc(sec.num) + '</span>' : ''}${esc(T(sec.short || sec.title))}${n ? ' <span class="cnt">' + n + '</span>' : ''}</button>`;
  });
  $('#nav').innerHTML = h + '</div>';
}
function updateStatus() {
  if (!state) return;
  const pn = $('#pdfNames'); if (pn) pn.innerHTML = pdfNamesHTML();
  const parts = [];
  parts.push('<b>' + esc(T('Candidate:')) + '</b> ' + esc(studentName() || '\u2014'));
  parts.push(ui.instructor ? '<span class="pill inst">' + esc(T('Instructor mode')) + '</span>' : '<span class="pill">' + esc(T('Student mode')) + '</span>');
  if (state.system && state.system.title) parts.push('<b>' + esc(T('System:')) + '</b> ' + esc(state.system.title));
  if (isMarked()) parts.push('<span class="pill warn">' + esc(T('Marked')) + '</span>');
  if (ui.lastSaved) parts.push(esc(T('File saved {0}', fmtTime(ui.lastSaved))));
  else if (ui.lastAuto && !ui.loadedByInstructor) parts.push(esc(T('Autosaved {0}', fmtTime(ui.lastAuto))));
  if (ui.dirty && (ui.instructor || ui.loadedByInstructor)) parts.push('<span class="pill warn">' + esc(T('Unsaved marking')) + '</span>');
  $('#status').innerHTML = parts.join(' &nbsp;\u00b7&nbsp; ');
  const banner = $('#banner');
  if (ui.instructor) {
    banner.className = 'banner inst';
    banner.innerHTML = '<b>' + esc(T('Instructor mode.')) + '</b> ' + esc(T('Student entries are read-only. Select \u2691 beside any field, item, table line or whole section to record an error or comment \u2013 the rubric populates automatically.'));
  } else if (isMarked()) {
    banner.className = 'banner warn';
    banner.innerHTML = '<b>' + esc(T('This report has been marked and is locked.')) + '</b> ' + esc(T('It can only be reviewed or changed in instructor mode.'));
  } else { banner.className = 'banner hidden'; banner.innerHTML = ''; }
}

/* ==========================================================================
   MARKING / RUBRIC LOGIC
   ========================================================================== */
const CL_RES = [['ok', '\u2713 Done'], ['missed', 'Missed'], ['habit', 'Incorrect method'], ['equip', 'Wrong equipment']];
const CL_MAP = { missed: 'missedTest', habit: 'habit', equip: 'equip' };
function clLabel(gi, ti) { const g = DEVICE_CHECKLIST[gi]; return T('Device Test Checklist') + ' \u2013 ' + T(g.g) + COLON() + T(g.items[ti]); }
function evidence() {
  const list = state.marking.marks.map((m) => Object.assign({ src: 'form' }, m, { label: markLabel(m) }));
  DEVICE_CHECKLIST.forEach((g, gi) => g.items.forEach((t, ti) => {
    const e = state.marking.checklist[gi + '.' + ti];
    if (e && CL_MAP[e.res]) list.push({ id: 'cl:' + gi + '.' + ti, src: 'checklist', el: 'cl-' + gi + '-' + ti, cat: CL_MAP[e.res], label: clLabel(gi, ti), comment: e.comment || '', tag: '' });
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
      why: defsAns === 'No' ? T('Student answered \u201cNo\u201d to \u201cDuring Verification, were any Deficiencies Identified?\u201d (Section 28).')
        : defsAns ? T('Student answered \u201c{0}\u201d to deficiencies identified (Section 28).', optLabel(defsAns)) : T('Deficiencies-identified question in Section 28 was not answered.')
    },
    sectionsBlank: {
      v: blanks.length > 0,
      why: blanks.length ? T('{0} section(s) with no student entries: {1}.', blanks.length, blanks.join('; ')) : T('No completely blank sections detected.')
    },
    missedAllDef: {
      v: planted > 0 && (n.missedDef >= planted || defRows === 0),
      why: planted > 0 ? T('{0} of {1} planted deficiencies marked as missed; {2} deficiency line(s) entered in 28.2.', n.missedDef, planted, defRows)
        : T('Enter the number of planted deficiencies in the Instructor Panel to enable auto-detection.')
    }
  };
  const flags = {};
  Object.keys(auto).forEach((k) => { const f = state.marking.flags[k]; flags[k] = f === 'yes' ? true : f === 'no' ? false : auto[k].v; });
  const flaggedDeficient = defsAns === 'Yes';

  let tl; const tWhy = [];
  if (n.catastrophic > 0) { tl = 1; tWhy.push(T('Catastrophic failure recorded ({0}).', n.catastrophic)); }
  else if (n.missedTest > 2 || n.habit > 2 || n.equip > 0) {
    tl = 2;
    if (n.missedTest > 2) tWhy.push(T('Missed device tests: {0} (more than 2).', n.missedTest));
    if (n.habit > 2) tWhy.push(T('Incorrect field habits: {0} (more than 2).', n.habit));
    if (n.equip > 0) tWhy.push(T('Incorrect test equipment used: {0}.', n.equip));
  } else if (n.missedTest > 0 || n.habit > 0) {
    tl = 3;
    if (n.missedTest) tWhy.push(T('Missed device tests: {0} (no more than 2).', n.missedTest));
    if (n.habit) tWhy.push(T('Incorrect field habits: {0} (no more than 2).', n.habit));
  } else { tl = 4; tWhy.push(T('No missed tests, incorrect field habits or incorrect equipment recorded.')); }

  let rl; const rWhy = [];
  if (flags.passedDeficient || flags.sectionsBlank || flags.missedAllDef) {
    rl = 1;
    if (flags.passedDeficient) rWhy.push(T('Passed a deficient system.'));
    if (flags.sectionsBlank) rWhy.push(T('Entire section(s) of the report left blank.'));
    if (flags.missedAllDef) rWhy.push(T('Missed all deficiencies in the system.'));
  } else if (n.minor > 12 || n.major > 1 || n.missedDef > 2) {
    rl = 2;
    if (n.minor > 12) rWhy.push(T('Unique minor issues: {0} (more than 12).', n.minor));
    if (n.major > 1) rWhy.push(T('Unique major issues: {0} (more than 1).', n.major));
    if (n.missedDef > 2) rWhy.push(T('Missed deficiencies: {0} (more than 2).', n.missedDef));
  } else if (n.minor > 4 || n.major > 0 || n.missedDef > 0 || !flaggedDeficient) {
    rl = 3;
    if (n.minor > 4) rWhy.push(T('Unique minor issues: {0} (5\u201312).', n.minor));
    if (n.major > 0) rWhy.push(T('Unique major issues: {0}.', n.major));
    if (n.missedDef > 0) rWhy.push(T('Missed deficiencies: {0}.', n.missedDef));
    if (!flaggedDeficient) rWhy.push(T('System was not flagged as deficient in Section 28.'));
  } else { rl = 4; rWhy.push(T('\u2264 4 unique minor issues, no major issues, system flagged deficient, no missed deficiencies.')); }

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
  return `<div class="fld${type === 'textarea' ? ' wide' : ''}"><div class="fld-h"><label for="${id}">${esc(T(label))}</label></div>${ctl}</div>`;
}
function candTable() {
  const st = state.marking.settings;
  return `<table class="cand"><tbody>
    <tr><th>${esc(T('Candidate name'))}</th><td>${esc(studentName() || '\u2014')}</td><th>${esc(T('CFAA number'))}</th><td>${esc(studentReg() || '\u2014')}</td></tr>
    <tr><th>${esc(T('Invigilator name'))}</th><td>${esc(st.invigilator || '\u2014')}</td><th>${esc(T('Date'))}</th><td>${esc(st.markDate || studentDate() || '\u2014')}</td></tr>
  </tbody></table>`;
}
function pdfNamesHTML() {
  return ['report', 'test', 'rubric'].map((k) => '<li><code>' + esc(pdfName(k)) + '.pdf</code></li>').join('');
}
function panelHTML() {
  const merges = state.marking.merges || [];
  return `<section class="card ip" id="ip-panel"><header class="sec-h"><h2>${esc(T('Instructor Panel'))} <span class="pill inst">${esc(T('Instructor only'))}</span></h2></header>
  <div class="btnrow">
    <button type="button" class="btn" data-act="loadStudent">${esc(T('Load student file\u2026'))}</button>
    <button type="button" class="btn" data-act="mergeStart">${esc(T('Merge student report\u2026'))}</button>
    <button type="button" class="btn" data-act="saveMarked">${esc(T('Save marked file'))}</button>
    <button type="button" class="btn ghost" data-act="toggleBlank" aria-pressed="${document.body.classList.contains('hl-blank')}">${esc(T('Highlight unanswered items'))}</button>
  </div>
  ${timerInfoHTML()}
  ${merges.length ? `<div class="mergelog small"><b>${esc(T('Merged student reports:'))}</b> ${merges.map((x) => esc(x.file) + ' (' + esc(new Date(x.at).toLocaleString(locale())) + ')').join('; ')}</div>` : ''}
  <div class="export">
    <div class="export-t">${esc(T('Export to PDF'))}</div>
    <div class="btnrow">
      <button type="button" class="btn pdf" data-act="exportPDF" data-kind="report">${esc(T('PDF 1 \u2013 Verification Report'))}</button>
      <button type="button" class="btn pdf" data-act="exportPDF" data-kind="test">${esc(T('PDF 2 \u2013 Testing Methodology (Internal Rubric)'))}</button>
      <button type="button" class="btn pdf" data-act="exportPDF" data-kind="rubric">${esc(T('PDF 3 \u2013 Candidate Rubric'))}</button>
    </div>
    <ul class="small fnames" id="pdfNames">${pdfNamesHTML()}</ul>
    <p class="small muted">${esc(T('Each button opens the print dialog with only that document and the file name above. Set the destination to Save as PDF (or Microsoft Print to PDF) and save. Turn on \u201cBackground graphics\u201d to keep the colour highlights.'))}</p>
  </div>
  <div class="fields">
    ${msetInput('invigilator', 'Invigilator name')}
    ${msetInput('examiner', 'Examiner')}
    ${msetInput('verified', 'Candidate identity verified by')}
    ${msetInput('markDate', 'Marking date', 'date')}
    ${msetInput('plantedDef', 'Number of deficiencies planted on the test board', 'number', ' min="0" step="1"')}
    ${msetInput('notes', 'Examiner notes', 'textarea')}
  </div>
  <details class="pw"><summary>${esc(T('System files (systems folder)'))}</summary>
    <p class="small">${esc(T('Students pick a system from the drop-down at the top of the report. Put system .json files in a folder named \u201csystems\u201d beside index.html. To create one, fill in the system information in a blank report, use Save report, then rename the file (the file name becomes the title in the list). Hosts that do not allow folder listing (such as Brightspace) also need a systems.json list in that folder:'))}</p>
    <div class="btnrow"><button type="button" class="btn small" data-act="sysManifest">${esc(T('Create systems.json from a folder\u2026'))}</button></div>
  </details>
  <details class="pw"><summary>${esc(T('Change instructor password'))}</summary>
    <p class="small">${esc(T('Passwords are checked against a SHA-256 hash stored in app.js. Type a new password, then replace the value of INSTRUCTOR_PASSWORD_HASH in app.js with the generated hash and re-upload the file.'))}</p>
    <div class="btnrow"><input type="password" id="newPw" placeholder="${esc(T('New password'))}" aria-label="${esc(T('New password'))}"><button type="button" class="btn small" data-act="genHash">${esc(T('Generate hash'))}</button></div>
    <input type="text" id="newHash" readonly aria-label="${esc(T('Generated hash'))}" placeholder="${esc(T('Hash appears here'))}">
  </details></section>`;
}
function clResText(res) { const f = CL_RES.find((x) => x[0] === res); return f ? T(f[1]) : T('Not recorded'); }
function testSummaryHTML() {
  const r = compute();
  const formTest = r.ev.filter((m) => m.src === 'form' && CATS[m.cat] && CATS[m.cat].crit === 'test');
  let done = 0, total = 0;
  DEVICE_CHECKLIST.forEach((g, gi) => g.items.forEach((t, ti) => { total++; const e = state.marking.checklist[gi + '.' + ti]; if (e && e.res) done++; }));
  const ov = state.marking.overrides.test;
  return `<h3>${esc(T('Testing Methodology Summary'))}</h3>
    <div class="counts"><span>${esc(T('Tests recorded:'))} <b>${done}</b> / ${total}</span><span>${esc(T('Missed device tests:'))} <b>${r.n.missedTest}</b></span><span>${esc(T('Incorrect field habits:'))} <b>${r.n.habit}</b></span><span>${esc(T('Incorrect equipment:'))} <b>${r.n.equip}</b></span><span>${esc(T('Catastrophic failures:'))} <b>${r.n.catastrophic}</b></span></div>
    <table class="cand"><tbody><tr><th>${esc(T('Testing Methodology level'))}</th><td><b>${esc(T('Level {0}', r.tFinal))}</b> \u2013 ${r.testPts}/50${ov.level !== 'auto' ? ' (' + esc(T('instructor override')) + (ov.reason ? COLON() + esc(ov.reason) : '') + ')' : ''}</td></tr>
    <tr><th>${esc(T('Basis'))}</th><td>${esc(r.tWhy.join(' '))}</td></tr></tbody></table>
    ${formTest.length ? '<h3>' + esc(T('Other testing observations (marked on the report)')) + '</h3>' + evidenceList(formTest, '') : ''}`;
}
function checklistHTML() {
  let h = `<section class="card ip" id="ip-check"><header class="sec-h"><h2>${esc(T('Practical Exam Device Test Checklist \u2013 Testing Methodology'))} <span class="pill inst">${esc(T('Instructor only'))}</span></h2></header>
  <div class="print-only" id="clCand">${candTable()}</div>
  <p class="small no-print">${esc(T('Record each test as you observe it. Results of Missed, Incorrect method (field habit) or Wrong equipment are added to the Testing Methodology rubric automatically, with your comment.'))}</p><div class="cl-grid">`;
  DEVICE_CHECKLIST.forEach((g, gi) => {
    h += `<div class="cl-group"><h3>${esc(T(g.g))}</h3>`;
    g.items.forEach((t, ti) => {
      const id = gi + '.' + ti;
      const e = state.marking.checklist[id] || {};
      h += `<div class="cl-item${e.res && e.res !== 'ok' ? ' flagged' : ''}${e.res === 'ok' ? ' ok' : ''}" id="cl-${gi}-${ti}"><div class="cl-t">${esc(T(t))}</div><div class="tg sm no-print" role="group">` +
        CL_RES.map(([val, lab]) => `<button type="button" class="tgb" data-act="cl" data-id="${id}" data-val="${val}" aria-pressed="${e.res === val}">${esc(T(lab))}</button>`).join('') +
        `</div><div class="print-only cl-res"><b>${esc(T('Result:'))}</b> ${esc(clResText(e.res))}</div><input type="text" class="cl-cmt" data-cl="${id}" data-f="comment" value="${esc(e.comment || '')}" placeholder="${esc(T('Comment (appears on rubric)'))}" aria-label="${esc(T('Comment for {0}', T(t)))}"></div>`;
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
    const actions = m.src === 'form' ? `<span class="mact no-print"><button type="button" class="lnk" data-act="editMark" data-id="${esc(m.id)}">${esc(T('Edit'))}</button><button type="button" class="lnk danger" data-act="delMark" data-id="${esc(m.id)}">${esc(T('Delete'))}</button></span>` : '';
    return `<li><span class="badge ${c.cls}">${esc(catLabel(m.cat))}${m.cat === 'bonus' ? ' +' + esc(m.pts) : ''}</span> ${go ? `<button type="button" class="lnk loc" ${go}>${esc(m.label)}</button>` : `<span class="loc">${esc(m.label)}</span>`}${m.tag ? ' <span class="tag">' + esc(m.tag) + '</span>' : ''}${m.comment ? '<div class="ecmt">' + esc(m.comment) + '</div>' : ''}${actions}</li>`;
  }).join('') + '</ol>';
}
function rubricRow(key, R, autoLvl, finalLvl, pts, why) {
  const ov = state.marking.overrides[key];
  const cells = [4, 3, 2, 1].map((lv, idx) => `<td class="lv${finalLvl === lv ? ' sel' : ''}"><ul>${R.levels[idx].map((t) => '<li>' + esc(T(t)) + '</li>').join('')}</ul></td>`).join('');
  return `<tr><th scope="row" class="crit">${esc(T(R.title))}</th>${cells}<td class="score"><b>${pts}</b>/50</td></tr>
  <tr class="why"><td colspan="6"><b>${esc(T('Auto level: {0}', autoLvl))}</b> \u2013 ${esc(why.join(' '))}
    <span class="ovr"><label>${esc(T('Override'))} <select data-ov="${key}" data-f="level">${['auto', '4', '3', '2', '1'].map((o) => `<option value="${o}"${ov.level === o ? ' selected' : ''}>${o === 'auto' ? esc(T('Auto')) : esc(T('Level {0}', o))}</option>`).join('')}</select></label>
    <input type="text" data-ov="${key}" data-f="reason" value="${esc(ov.reason)}" placeholder="${esc(T('Reason for override'))}" aria-label="${esc(T('Reason for override'))}"></span>
    ${ov.level !== 'auto' ? `<div class="ovnote">${esc(T('Level overridden by instructor to Level {0}', ov.level))}${ov.reason ? COLON() + esc(ov.reason) : '.'}</div>` : ''}</td></tr>`;
}
function rubricHTML() {
  const r = compute();
  const sel = (k) => state.marking.flags[k];
  const flagCtl = (k, label) => `<div class="l1flag${r.flags[k] ? ' on' : ''}"><label>${esc(T(label))} <select data-flagsel="${k}">${[['auto', T('Auto ({0})', r.auto[k].v ? T('Yes') : T('No'))], ['yes', T('Yes')], ['no', T('No')]].map(([v, l]) => `<option value="${v}"${sel(k) === v ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label><div class="small">${esc(r.auto[k].why)}</div></div>`;
  const repCats = r.ev.filter((m) => CATS[m.cat] && CATS[m.cat].crit === 'report');
  const testCats = r.ev.filter((m) => CATS[m.cat] && CATS[m.cat].crit === 'test');
  const bonus = r.ev.filter((m) => m.cat === 'bonus');
  const notes = r.ev.filter((m) => m.cat === 'note');
  const pts = (n) => T('{0} pts', n);
  return `<section class="card ip rubric" id="ip-rubric"><header class="sec-h"><h2>${esc(T('CFAA Practical Exam \u2013 Marking Rubric'))} <span class="pill inst">${esc(T('Instructor only'))}</span></h2></header>
  ${candTable()}
  <div class="grid-wrap"><table class="rub"><thead><tr><th>${esc(T('Criteria'))}</th><th>${esc(T('Level {0}', 4))}<br><span>${esc(pts(50))}</span></th><th>${esc(T('Level {0}', 3))}<br><span>${esc(pts(40))}</span></th><th>${esc(T('Level {0}', 2))}<br><span>${esc(pts(30))}</span></th><th>${esc(T('Level {0}', 1))}<br><span>${esc(pts(0))}</span></th><th>${esc(T('Score'))}</th></tr></thead><tbody>
    ${rubricRow('test', RUBRIC.test, r.tl, r.tFinal, r.testPts, r.tWhy)}
    ${rubricRow('report', RUBRIC.report, r.rl, r.rFinal, r.repPts, r.rWhy)}
    <tr class="tot"><th colspan="5">${esc(T('Total'))}</th><td><b>${r.total}</b>/100</td></tr>
    <tr class="tot"><th colspan="5">${esc(T('Bonus points for valid recommendations'))}</th><td>+${r.bonusPts}</td></tr>
    <tr class="tot final"><th colspan="5">${esc(T('Practical Exam Final Mark (maximum 100)'))} \u2013 ${r.pass ? '<span class="passmk">' + esc(T('PASS')) + '</span>' : '<span class="failmk">' + esc(T('BELOW 80% PASS MARK')) + '</span>'}</th><td><b>${r.final}</b>/100</td></tr>
  </tbody></table></div>
  <h3>${esc(T('Overall Assessment'))}</h3>
  <div class="grid-wrap"><table class="overall"><thead><tr>${OVERALL.map((o) => `<th class="${r.overall.lvl === o.lvl ? 'sel' : ''}">${o.range}<br>${esc(T('Level {0}', o.lvl))}</th>`).join('')}</tr></thead><tbody><tr>${OVERALL.map((o) => `<td class="${r.overall.lvl === o.lvl ? 'sel' : ''}">${esc(T(o.text))}</td>`).join('')}</tr></tbody></table></div>

  <h3>${esc(T('Testing Methodology \u2013 evidence'))}</h3>
  <div class="counts"><span>${esc(T('Missed device tests:'))} <b>${r.n.missedTest}</b></span><span>${esc(T('Incorrect field habits:'))} <b>${r.n.habit}</b></span><span>${esc(T('Incorrect equipment:'))} <b>${r.n.equip}</b></span><span>${esc(T('Catastrophic failures:'))} <b>${r.n.catastrophic}</b></span></div>
  ${evidenceList(testCats, T('No testing methodology errors recorded.'))}

  <h3>${esc(T('Report Filling \u2013 evidence'))}</h3>
  <div class="counts"><span>${esc(T('Unique minor issues:'))} <b>${r.n.minor}</b></span><span>${esc(T('Unique major issues:'))} <b>${r.n.major}</b></span><span>${esc(T('Missed deficiencies:'))} <b>${r.n.missedDef}</b></span><span>${esc(T('System flagged deficient:'))} <b>${esc(r.flaggedDeficient ? T('Yes') : T('No'))}</b></span></div>
  <div class="l1"><div class="l1-t">${esc(T('Level 1 conditions'))}</div>${flagCtl('passedDeficient', 'Passed a deficient system')}${flagCtl('sectionsBlank', 'Entire sections of the report left blank')}${flagCtl('missedAllDef', 'Missed all deficiencies in the system')}</div>
  ${evidenceList(repCats, T('No report filling errors recorded.'))}

  <h3>${esc(T('Bonus \u2013 valid recommendations'))}</h3>
  ${evidenceList(bonus, T('No bonus recommendations credited.'))}
  <h3>${esc(T('Comments'))}</h3>
  ${evidenceList(notes, T('No general comments.'))}
  <div class="btnrow no-print"><button type="button" class="btn ghost small" data-act="addGeneral">+ ${esc(T('Add mark not tied to a specific field'))}</button></div>
  <div class="fields">${msetInput('invigComments', 'Invigilator comments', 'textarea')}</div>
  <div class="print-only sigs"><div>${esc(T('Invigilator signature:'))} ______________________________</div><div>${esc(T('Date'))}: ________________</div></div>
  <p class="small muted">${esc(T('Issue counts are unique: marks that share the same \u201cissue tag\u201d count once. Final mark is capped at 100.'))}</p>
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
  applyStatic();
  document.body.classList.toggle('mode-instructor', ui.instructor);
  document.body.classList.toggle('locked', !ui.instructor && isMarked());
  const sb = $('#sysbar'); if (sb) sb.hidden = readOnly();
  fillSysSelect();
  $('#doc').innerHTML = SCHEMA.map(sectionHTML).join('');
  renderInstructor();
  renderNav();
  updateStatus();
  renderTimer();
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
  openModal(`<h3 id="modalTitle">${esc(T('Instructor login'))}</h3>
    <form id="loginForm" autocomplete="off"><label for="pw">${esc(T('Password'))}</label><input type="password" id="pw" autofocus required>
    <p class="err" id="pwErr" role="alert" aria-live="polite"></p>
    <div class="btnrow end"><button type="button" class="btn ghost" data-act="closeModal">${esc(T('Cancel'))}</button><button type="submit" class="btn">${esc(T('Unlock'))}</button></div></form>`, () => {
    $('#loginForm').addEventListener('submit', (e) => {
      e.preventDefault();
      if (sha256($('#pw').value) === INSTRUCTOR_PASSWORD_HASH) {
        closeModal(); ui.instructor = true; renderAll(); toast(T('Instructor tools unlocked.'));
      } else { $('#pwErr').textContent = T('Incorrect password.'); $('#pw').select(); }
    });
  });
}
function markModal(target, editId) {
  const existing = editId ? state.marking.marks.find((m) => m.id === editId) : null;
  const t = existing ? { s: existing.s, i: existing.i, k: existing.k } : target;
  const label = existing ? markLabel(existing) : targetLabel(state, t.s, t.i, t.k);
  const others = existing ? [] : marksFor(t.s, t.i, t.k);
  const tags = Array.from(new Set(state.marking.marks.map((m) => (m.tag || '').trim()).filter(Boolean))).sort();
  const cur = existing || { cat: 'minor', tag: '', comment: '', pts: 1 };
  const opt = (c) => `<option value="${c}"${cur.cat === c ? ' selected' : ''}>${esc(catLabel(c))}</option>`;
  openModal(`<h3 id="modalTitle">${esc(existing ? T('Edit mark') : T('Mark error / comment'))}</h3>
    <p class="target">${esc(label)}</p>
    ${others.length ? '<div class="existing"><div class="small"><b>' + esc(T('Existing marks on this target')) + '</b></div>' + marksHTML(others) + '</div>' : ''}
    <form id="markForm">
      <label for="mCat">${esc(T('Category'))}</label>
      <select id="mCat">
        <optgroup label="${esc(T('Report Filling'))}">${opt('minor')}${opt('major')}${opt('missedDef')}</optgroup>
        <optgroup label="${esc(T('Testing Methodology'))}">${opt('missedTest')}${opt('habit')}${opt('equip')}${opt('catastrophic')}</optgroup>
        <optgroup label="${esc(T('Other'))}">${opt('bonus')}${opt('note')}</optgroup>
      </select>
      <div id="ptsWrap"${cur.cat === 'bonus' ? '' : ' hidden'}><label for="mPts">${esc(T('Bonus points'))}</label><input type="number" id="mPts" min="0" step="0.5" value="${esc(cur.pts == null ? 1 : cur.pts)}"></div>
      <label for="mTag">${esc(T('Issue tag'))} <span class="muted">${esc(T('(optional \u2013 marks sharing a tag count as one unique issue)'))}</span></label>
      <input type="text" id="mTag" list="tagList" value="${esc(cur.tag)}" placeholder="${esc(T('e.g. Date format, EOL voltage not recorded'))}">
      <datalist id="tagList">${tags.map((x) => '<option value="' + esc(x) + '">').join('')}</datalist>
      <label for="mCmt">${esc(T('Comment'))}</label>
      <textarea id="mCmt" rows="4" autofocus>${esc(cur.comment)}</textarea>
      <p class="err" id="mErr" role="alert" aria-live="polite"></p>
      <div class="btnrow end"><button type="button" class="btn ghost" data-act="closeModal">${esc(T('Cancel'))}</button><button type="submit" class="btn">${esc(existing ? T('Save changes') : T('Add mark'))}</button></div>
    </form>`, () => {
    $('#mCat').addEventListener('change', () => { $('#ptsWrap').hidden = $('#mCat').value !== 'bonus'; });
    $('#markForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const cat = $('#mCat').value;
      const comment = $('#mCmt').value.trim();
      const tag = $('#mTag').value.trim();
      let pts = parseFloat($('#mPts').value);
      if (cat === 'bonus' && (!isFinite(pts) || pts < 0)) { $('#mErr').textContent = T('Enter bonus points of 0 or more.'); return; }
      if (!comment && cat !== 'bonus') { $('#mErr').textContent = T('Please enter a comment so the rubric explains this mark.'); $('#mCmt').focus(); return; }
      pts = cat === 'bonus' ? Math.min(pts, 100) : undefined;
      if (existing) Object.assign(existing, { cat, comment, tag, pts, edited: new Date().toISOString() });
      else state.marking.marks.push({ id: uid(), s: t.s, i: t.i, k: t.k, label, cat, comment, tag, pts, at: new Date().toISOString() });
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
   MERGE A STUDENT REPORT INTO THE OPENED INSTRUCTOR REPORT
   The open (instructor) report keeps all of its marking – error marks,
   device test checklist, instructor details, rubric overrides and Level 1
   settings. The student's answers replace the report content, and each
   mark is re-attached to the same position in the student's report.
   ========================================================================== */
function mergeStudentModal(stu, fileName) {
  const sc = coverOf(stu);
  const stuWho = [sc['h.first'], sc['h.last']].filter(Boolean).join(' ') || '\u2014';
  const stuReg = sc['h.reg'] || '\u2014';
  const curWho = studentName() || '\u2014';
  const curReg = studentReg() || '\u2014';
  const norm = (v) => String(v || '').trim().toLowerCase();
  const mismatch = (studentReg() && sc['h.reg'] && norm(studentReg()) !== norm(sc['h.reg'])) ||
    (studentLast() && sc['h.last'] && norm(studentLast()) !== norm(sc['h.last']));
  const m = state.marking;
  const nCl = Object.keys(m.checklist).filter((k) => m.checklist[k] && (m.checklist[k].res || m.checklist[k].comment)).length;
  const nSet = Object.keys(m.settings).filter((k) => hasVal(m.settings[k])).length;
  const stuMarked = hasMarking(stu.marking);
  openModal(`<h3 id="modalTitle">${esc(T('Merge student report'))}</h3>
    <p class="target">${esc(fileName)}</p>
    <table class="cand"><tbody>
      <tr><th></th><th>${esc(T('Opened instructor report'))}</th><th>${esc(T('Student report'))}</th></tr>
      <tr><th>${esc(T('Candidate'))}</th><td>${esc(curWho)}</td><td>${esc(stuWho)}</td></tr>
      <tr><th>${esc(T('CFAA number'))}</th><td>${esc(curReg)}</td><td>${esc(stuReg)}</td></tr>
    </tbody></table>
    ${mismatch ? `<p class="err">${esc(T('Warning: the candidate in the student report does not match the opened instructor report.'))}</p>` : ''}
    ${stuMarked ? `<p class="err">${esc(T('The student file already contains marking. Only its report answers will be used; its marking is ignored.'))}</p>` : ''}
    <p class="small">${esc(T('The opened instructor report contains: {0} error mark(s)/comment(s), {1} device checklist result(s), {2} instructor detail(s). All of this marking is kept.', m.marks.length, nCl, nSet))}</p>
    <p class="small">${esc(T('The student\u2019s answers (Candidate Information and sections 28 to 33.5) replace the report content in the opened report. Each mark is re-attached to the same field, item, table line or section in the student\u2019s report.'))}</p>
    <form id="mergeForm">
      <fieldset><legend>${esc(T('Marks whose location is not in the student report'))}</legend>
        <label class="chk"><input type="radio" name="mgLost" value="general" checked> ${esc(T('Keep them as general marks (still counted on the rubric)'))}</label>
        <label class="chk"><input type="radio" name="mgLost" value="drop"> ${esc(T('Remove them'))}</label>
      </fieldset>
      <div class="btnrow end"><button type="button" class="btn ghost" data-act="closeModal">${esc(T('Cancel'))}</button><button type="submit" class="btn">${esc(T('Merge'))}</button></div>
    </form>`, () => {
    $('#mergeForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const res = doStudentMerge(stu, { lost: $('input[name="mgLost"]:checked').value }, fileName);
      closeModal();
      showMergeResult(res);
    });
  });
}
function mapMarkToStudent(stu, m) {
  // Returns { s, i, k } in the student report, or null when the location cannot be found
  if (m.s === '_general') return { s: '_general', i: '', k: '' };
  const cArr = state.sections[m.s] || [], sArr = stu.sections[m.s] || [];
  const idx = cArr.findIndex((x) => x.uid === m.i);
  let sInst = sArr.find((x) => x.uid === m.i);           // same file lineage – uids match
  let cInst = idx > -1 ? cArr[idx] : null;
  if (!sInst) sInst = idx > -1 ? sArr[idx] : null;        // otherwise match by position
  if (!sInst) return null;
  if (m.k.indexOf('row:') === 0) {
    const rid = m.k.slice(4);
    if ((sInst.rows || []).some((r) => r.uid === rid)) return { s: m.s, i: sInst.uid, k: m.k };
    const ri = cInst ? (cInst.rows || []).findIndex((r) => r.uid === rid) : -1;
    const sRow = ri > -1 ? (sInst.rows || [])[ri] : null;
    return sRow ? { s: m.s, i: sInst.uid, k: 'row:' + sRow.uid } : null;
  }
  return { s: m.s, i: sInst.uid, k: m.k };
}
function doStudentMerge(stu, o, fileName) {
  const tm = state.marking;
  const res = { kept: 0, remapped: 0, unplaced: 0, dropped: 0, cl: 0, set: 0 };
  const newMarks = [];
  tm.marks.forEach((m) => {
    const tgt = mapMarkToStudent(stu, m);
    const nm = Object.assign({}, m);
    if (!tgt) {
      if (o.lost === 'drop') { res.dropped++; return; }
      nm.label = markLabel(m) || m.label || '';
      nm.unplaced = true; Object.assign(nm, { s: '_general', i: '', k: '' }); res.unplaced++;
    } else {
      if (tgt.i !== m.i || tgt.k !== m.k) res.remapped++; else res.kept++;
      Object.assign(nm, tgt);
    }
    newMarks.push(nm);
  });
  res.cl = Object.keys(tm.checklist).filter((k) => tm.checklist[k] && (tm.checklist[k].res || tm.checklist[k].comment)).length;
  res.set = Object.keys(tm.settings).filter((k) => hasVal(tm.settings[k])).length;
  tm.marks = newMarks;
  // Student answers replace the report content; instructor marking stays.
  state.sections = stu.sections;
  if (stu.system) state.system = stu.system; else delete state.system;
  if (stu.timer) state.timer = stu.timer; else delete state.timer;
  if (stu.savedAt) state.savedAt = stu.savedAt;
  tm.started = true;
  tm.merges = (tm.merges || []).concat([{ file: fileName, at: new Date().toISOString(), type: 'student' }]);
  ui.loadedByInstructor = true;                         // never overwrite the browser's student autosave
  markDirty();
  renderAll();
  return res;
}
function showMergeResult(r) {
  const li = (s) => '<li>' + esc(s) + '</li>';
  openModal(`<h3 id="modalTitle">${esc(T('Merge complete'))}</h3><ul>
    ${li(T('Student report answers merged into the opened instructor report.'))}
    ${li(T('Error marks/comments re-attached: {0}', r.kept + r.remapped))}
    ${r.unplaced ? li(T('Location not found \u2013 kept as general marks: {0}', r.unplaced)) : ''}
    ${r.dropped ? li(T('Location not found \u2013 removed: {0}', r.dropped)) : ''}
    ${li(T('Device checklist results kept: {0}', r.cl))}
    ${li(T('Instructor details kept: {0}', r.set))}
  </ul><p class="small">${esc(T('Review the rubric, then use Save marked file to keep the merged result.'))}</p>
  <div class="btnrow end"><button type="button" class="btn" data-act="closeModal">${esc(T('OK'))}</button></div>`);
}

/* ==========================================================================
   PDF EXPORT (print-to-PDF, one document per export)
   ========================================================================== */
const PDF_KINDS = {
  report: { cls: 'pdf-report', suffix: 'VIReport',        label: 'Verification Report' },
  test:   { cls: 'pdf-test',   suffix: 'InternalRubric',  label: 'Testing Methodology Sheet' },
  rubric: { cls: 'pdf-rubric', suffix: 'CandidateRubric', label: 'Candidate Rubric' }
};
/* File name format: TechnicianNumber_LastName_FirstName_<Type>_ExamDate */
function pdfName(kind) {
  const exam = studentDate() || state.marking.settings.markDate || '';
  return [fnPart(studentReg()) || 'NoTechNumber', fnPart(studentLast()) || 'NoLastName', fnPart(studentFirst()) || 'NoFirstName',
    PDF_KINDS[kind].suffix, fnPart(exam) || 'NoExamDate'].join('_');
}
function missingNameParts() {
  const miss = [];
  if (!studentReg()) miss.push(T('Technician number (CFAA Reg. No.)'));
  if (!studentLast()) miss.push(T('Last name'));
  if (!studentFirst()) miss.push(T('First name'));
  if (!studentDate() && !state.marking.settings.markDate) miss.push(T('Exam date'));
  return miss;
}
let pdfCleanup = null;
function exportPDF(kind) {
  const k = PDF_KINDS[kind]; if (!k || !ui.instructor) return;
  if (pdfCleanup) pdfCleanup();
  const miss = missingNameParts();
  if (miss.length && !confirm(T('The PDF file name will be incomplete. Missing on the Candidate Information page:') + '\n\n\u2022 ' + miss.join('\n\u2022 ') + '\n\n' + T('File name will be: {0}', pdfName(kind) + '.pdf') + '\n\n' + T('Export anyway?'))) return;
  if (kind === 'test' || kind === 'rubric') renderRubric();
  const oldTitle = document.title;
  document.title = pdfName(kind);           // browsers use the title as the default PDF file name
  $('#printHead').textContent = T('CFAA Practical Exam') + ' \u2013 ' + T(k.label) + (studentName() ? ' \u2013 ' + studentName() : '');
  const wasBlank = document.body.classList.contains('hl-blank');
  document.body.classList.remove('hl-blank');
  document.body.classList.add('pdf-mode', k.cls);
  let done = false;
  pdfCleanup = () => {
    if (done) return; done = true;
    document.body.classList.remove('pdf-mode', k.cls);
    if (wasBlank) document.body.classList.add('hl-blank');
    document.title = oldTitle;
    $('#printHead').textContent = T('CFAA Practical Exam – CAN/ULC-S537:2019 Fire Alarm System Verification Report');
    window.removeEventListener('afterprint', pdfCleanup);
    pdfCleanup = null;
  };
  window.addEventListener('afterprint', pdfCleanup);
  setTimeout(() => {
    window.print();
    setTimeout(() => { if (pdfCleanup) pdfCleanup(); }, 1000);
  }, 60);
}

/* ==========================================================================
   SYSTEM FILES (pre-built system data imported into the active report)
   ========================================================================== */
const sysFiles = { list: [], local: {}, msg: null };
const sysTitle = (name) => decodeURIComponent(String(name).split('/').pop()).replace(/\.json$/i, '');
function setSysMsg(key, n) { sysFiles.msg = key ? [key, n] : null; const m = $('#sysMsg'); if (m) m.textContent = key ? T(key, n) : ''; }
function fillSysSelect() {
  const sel = $('#sysSel'); if (!sel) return;
  const cur = sel.value;
  sel.innerHTML = '<option value="">' + esc(sysFiles.list.length ? T('\u2014 Select a system \u2014') : T('\u2014 No system files found \u2014')) + '</option>' +
    sysFiles.list.map((f) => `<option value="${esc(f.id)}">${esc(f.title)}</option>`).join('');
  if (sysFiles.list.some((f) => f.id === cur)) sel.value = cur;
  $('#sysImport').disabled = !sel.value;
  if (sysFiles.msg) setSysMsg(sysFiles.msg[0], sysFiles.msg[1]);
}
async function discoverSystems() {
  const found = [];
  const add = (href) => {
    const name = decodeURIComponent(href.split('?')[0].split('#')[0].split('/').pop());
    if (!/\.json$/i.test(name) || name.toLowerCase() === SYSTEMS_MANIFEST) return;
    const url = SYSTEMS_DIR + encodeURIComponent(name);
    if (!found.some((f) => f.url === url)) found.push({ id: 'u:' + url, title: sysTitle(name), url });
  };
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
  if (!found.length) {
    try {
      const r = await fetch(SYSTEMS_DIR, { cache: 'no-store' });
      if (r.ok) {
        const html = await r.text();
        const re = /href\s*=\s*["']([^"']+\.json)["']/gi; let m;
        while ((m = re.exec(html))) add(m[1]);
      }
    } catch (e) { /* listing not available */ }
  }
  found.sort((a, b) => a.title.localeCompare(b.title));
  const locals = sysFiles.list.filter((f) => f.file);
  sysFiles.list = found.concat(locals.filter((l) => !found.some((f) => f.title === l.title)));
  if (found.length) setSysMsg('{0} system file(s) found in the \u201csystems\u201d folder.', found.length);
  else if (!locals.length) setSysMsg('Could not read the \u201csystems\u201d folder automatically \u2013 use \u201cBrowse folder\u2026\u201d.');
  fillSysSelect();
}
function addLocalSystems(files) {
  const json = Array.from(files).filter((f) => /\.json$/i.test(f.name) && f.name.toLowerCase() !== SYSTEMS_MANIFEST);
  json.forEach((f) => {
    const id = 'f:' + (f.webkitRelativePath || f.name);
    sysFiles.local[id] = f;
    if (!sysFiles.list.some((x) => x.id === id)) sysFiles.list.push({ id, title: sysTitle(f.name), file: true });
  });
  sysFiles.list.sort((a, b) => a.title.localeCompare(b.title));
  setSysMsg(json.length ? '{0} system file(s) loaded from the selected folder.' : 'No .json files in that folder.', json.length);
  fillSysSelect();
}
function readSystemText(entry) {
  if (entry.url) return fetch(entry.url, { cache: 'no-store' }).then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); });
  const f = sysFiles.local[entry.id];
  return new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = () => rej(new Error(T('The file could not be read.'))); fr.readAsText(f); });
}
function reportHasEntries() {
  return SCHEMA.some((sec) => sec.id !== 'cover' && state.sections[sec.id].some((inst) => instanceAnswered(sec, inst)));
}
async function importSystem() {
  if (readOnly()) { alert(T('System data can only be imported into a report that has not been marked.')); return; }
  const entry = sysFiles.list.find((f) => f.id === $('#sysSel').value); if (!entry) return;
  let sys;
  try {
    sys = parseReportText(await readSystemText(entry));
    if (hasMarking(sys.marking)) throw new Error(T('This file contains instructor marking and cannot be used as a system file.'));
  } catch (err) { alert(T('Could not import \u201c{0}\u201d.', entry.title) + '\n\n' + err.message); return; }
  if (reportHasEntries() && !confirm(T('Import \u201c{0}\u201d?', entry.title) + '\n\n' + T('This replaces everything in the report sections (28 through 33.5) with the system data. The Candidate Information page is kept.'))) return;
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
  toast(T('System \u201c{0}\u201d imported.', entry.title));
}
function buildManifest(files) {
  const names = Array.from(files).map((f) => f.name).filter((n) => /\.json$/i.test(n) && n.toLowerCase() !== SYSTEMS_MANIFEST).sort();
  if (!names.length) { alert(T('No .json files in that folder.')); return; }
  download(SYSTEMS_MANIFEST, JSON.stringify(names, null, 1));
  toast(T('systems.json created with {0} file(s). Place it in the systems folder.', names.length));
}

/* ==========================================================================
   EXAM TIMER (120 min, cannot be paused; based on the recorded start time so
   reloading the page does not reset it)
   ========================================================================== */
const EXAM_MS = EXAM_MINUTES * 60000;
let timerTick = null;
const timerStarted = () => !!(state && state.timer && state.timer.startedAt);
const timerElapsed = () => (timerStarted() ? Date.now() - Date.parse(state.timer.startedAt) : 0);
const timerRunning = () => timerStarted() && !ui.instructor && !ui.loadedByInstructor && !isMarked();
function fmtDur(ms) {
  const t = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(t / 60), sec = t % 60;
  return m + ':' + String(sec).padStart(2, '0');
}
function renderTimer() {
  const box = $('#timer'); if (!box) return;
  const show = !ui.instructor && !ui.loadedByInstructor && !isMarked();
  box.hidden = !show;
  if (!show) return;
  const clock = $('#timerClock'), btn = $('#timerStart'), lab = $('#timerLabel');
  if (!timerStarted()) {
    clock.textContent = fmtDur(EXAM_MS); btn.hidden = false; box.className = 'timer';
    lab.textContent = T('Exam timer'); return;
  }
  btn.hidden = true;
  const left = EXAM_MS - timerElapsed();
  if (left > 0) {
    clock.textContent = fmtDur(left);
    lab.textContent = T('Time remaining');
    box.className = 'timer run' + (left <= 5 * 60000 ? ' crit' : left <= 15 * 60000 ? ' warn' : '');
  } else {
    clock.textContent = '+' + fmtDur(-left);
    lab.textContent = T('Time is up \u2013 over by');
    box.className = 'timer over';
  }
}
function timerLoop() {
  clearInterval(timerTick);
  renderTimer();
  if (!timerStarted()) return;
  const t = state.timer;
  timerTick = setInterval(() => {
    renderTimer();
    if (!timerRunning()) return;
    const left = EXAM_MS - timerElapsed();
    if (left <= 15 * 60000 && left > 5 * 60000 && !t.w15) { t.w15 = true; toast(T('15 minutes remaining. Remember to save your report.')); }
    if (left <= 5 * 60000 && left > 0 && !t.w5) { t.w5 = true; toast(T('5 minutes remaining. Save your report now.')); }
    if (left <= 0 && !t.expiredShown) {
      t.expiredShown = true; t.expiredAt = t.expiredAt || new Date().toISOString(); markDirty();
      openModal(`<h3 id="modalTitle">${esc(T('Time is up'))}</h3><p>${esc(T('The {0}-minute exam time has ended. Save your report now and inform the invigilator.', EXAM_MINUTES))}</p>
        <div class="btnrow end"><button type="button" class="btn ghost" data-act="closeModal">${esc(T('Close'))}</button><button type="button" class="btn" data-act="saveFromModal">${esc(T('Save report now'))}</button></div>`);
    }
  }, 1000);
}
function startTimer() {
  if (timerStarted() || ui.instructor || isMarked()) return;
  openModal(`<h3 id="modalTitle">${esc(T('Start the exam timer?'))}</h3>
    <p>${esc(T('You will have {0} minutes. Once started, the timer cannot be paused, stopped or reset \u2013 it keeps running even if the page is closed or reloaded.', EXAM_MINUTES))}</p>
    <p class="small">${esc(T('Save your report regularly. You will be warned if you try to reload or leave the page with unsaved changes.'))}</p>
    <div class="btnrow end"><button type="button" class="btn ghost" data-act="closeModal">${esc(T('Cancel'))}</button><button type="button" class="btn" data-act="timerConfirm">${esc(T('Start timer'))}</button></div>`);
}
function leaveGuardActive() { return timerRunning() && ui.dirty; }
function leaveBlockedModal() {
  openModal(`<h3 id="modalTitle" class="errt">${esc(T('Report not saved'))}</h3>
    <p>${esc(T('The exam timer is running and your report has unsaved changes. Save your report before reloading or leaving this page. The timer will not stop.'))}</p>
    <div class="btnrow end"><button type="button" class="btn ghost" data-act="closeModal">${esc(T('Stay on page'))}</button><button type="button" class="btn" data-act="saveFromModal">${esc(T('Save report now'))}</button></div>`);
}
function timerInfoHTML() {
  const t = state.timer;
  if (!t || !t.startedAt) return `<div class="timerinfo small"><b>${esc(T('Exam timer:'))}</b> ${esc(T('not started'))}</div>`;
  const st = new Date(t.startedAt);
  const used = t.lastSavedAt ? Date.parse(t.lastSavedAt) - st.getTime() : null;
  const over = used != null && used > EXAM_MS;
  return `<div class="timerinfo small${over ? ' over' : ''}"><b>${esc(T('Exam timer:'))}</b> ${esc(T('started {0}', st.toLocaleString(locale())))}` +
    (used != null ? ` &nbsp;\u00b7&nbsp; ${esc(T('last saved by student {0}', new Date(t.lastSavedAt).toLocaleString(locale())))} &nbsp;\u00b7&nbsp; <b>${esc(T('time used {0} of {1}:00', fmtDur(used), EXAM_MINUTES))}</b>${over ? ' \u2013 ' + esc(T('OVER TIME by {0}', fmtDur(used - EXAM_MS))) : ''}` : ' &nbsp;\u00b7&nbsp; ' + esc(T('no save recorded after the timer started'))) + '</div>';
}

/* ==========================================================================
   ACTIONS
   ========================================================================== */
const ACTIONS = {
  lang() {
    LANG = LANG === 'fr' ? 'en' : 'fr';
    try { localStorage.setItem(LANG_KEY, LANG); } catch (e) { /* ignore */ }
    const y = window.scrollY;
    renderAll();
    window.scrollTo(0, y);
  },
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
    if (!confirm(T('Remove this {0} and everything entered in it?', instName(SEC[s]).toLowerCase()))) return;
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
    if (filled && !confirm(T('Remove this line and its contents?'))) return;
    inst.rows = inst.rows.filter((x) => x.uid !== r); markDirty(); rerenderSection(s);
  },
  flag(b) { if (ui.instructor) markModal({ s: b.dataset.s, i: b.dataset.i, k: b.dataset.k }); },
  editMark(b) { if (ui.instructor) markModal(null, b.dataset.id); },
  delMark(b) {
    if (!ui.instructor) return;
    const m = state.marking.marks.find((x) => x.id === b.dataset.id); if (!m) return;
    if (!confirm(T('Delete this mark?') + '\n\n' + catLabel(m.cat) + COLON() + m.comment)) return;
    state.marking.marks = state.marking.marks.filter((x) => x.id !== m.id);
    markDirty(); afterMarkChange(m.s);
    if (!$('#modal').hidden) closeModal();
  },
  addGeneral() { if (ui.instructor) markModal({ s: '_general', i: '', k: '' }); },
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
    const pr = box.querySelector('.cl-res'); if (pr) pr.innerHTML = '<b>' + esc(T('Result:')) + '</b> ' + esc(clResText(e.res));
    renderRubric(); renderNav(); updateStatus();
  },
  closeModal() { closeModal(); },
  timerStart() { startTimer(); },
  timerConfirm() {
    if (timerStarted()) { closeModal(); return; }
    state.timer = { startedAt: new Date().toISOString(), minutes: EXAM_MINUTES };
    closeModal(); markDirty(); autosave(); timerLoop(); toast(T('Exam timer started.'));
  },
  saveFromModal() { closeModal(); ACTIONS.saveStudent(); },
  login() { loginModal(); },
  lock() {
    if (ui.loadedByInstructor) {
      if (ui.dirty && !confirm(T('You have unsaved marking on the loaded student file. Lock anyway and discard it?'))) return;
      state = readAutosave() || newState(); ui.loadedByInstructor = false; ui.dirty = false; ui.lastSaved = null;
    }
    ui.instructor = false; document.body.classList.remove('hl-blank'); renderAll(); window.scrollTo(0, 0); toast(T('Instructor tools locked.'));
  },
  newReport() {
    if (timerRunning()) { alert(T('The exam timer is running. A new report cannot be started until the exam has been saved and marked.')); return; }
    if (!ui.instructor && isMarked()) { if (!confirm(T('This report has been marked. Start a new, blank report? The marked report will be cleared from this browser (make sure it has been saved to a file).'))) return; }
    else if (!confirm(T('Start a new blank report? Anything not saved to a file will be lost.'))) return;
    state = newState(); ui.dirty = false; ui.lastSaved = null; ui.loadedByInstructor = false; clearAutosave(); renderAll(); window.scrollTo(0, 0);
  },
  saveStudent() {
    if (isMarked()) { alert(T('This report has been marked. Only an instructor can save it (Instructor mode \u2192 Save marked file).')); return; }
    if (!studentName() && !confirm(T('The student first and last name on the Candidate Information page are blank. Save anyway?'))) return;
    state.savedAt = new Date().toISOString();
    if (timerStarted()) state.timer.lastSavedAt = state.savedAt;
    download(fileBase() + '.json', JSON.stringify(wrap(), null, 1));
    ui.dirty = false; ui.lastSaved = new Date(); autosave(); updateStatus(); toast(T('Report saved to your downloads.'));
  },
  loadDraft() { $('#fileStudent').value = ''; $('#fileStudent').click(); },
  loadStudent() {
    if (!ui.instructor) return;
    if (ui.dirty && ui.loadedByInstructor && !confirm(T('You have unsaved marking. Load another file and discard it?'))) return;
    $('#fileInstructor').value = ''; $('#fileInstructor').click();
  },
  mergeStart() { if (ui.instructor) { $('#fileMerge').value = ''; $('#fileMerge').click(); } },
  saveMarked() {
    if (!ui.instructor) return;
    state.marking.markedAt = new Date().toISOString();
    download(fileBase() + '_MARKED.json', JSON.stringify(wrap(), null, 1));
    ui.dirty = false; ui.lastSaved = new Date(); autosave(); updateStatus(); toast(T('Marked file saved to your downloads.'));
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
    if (pw.length < 6) { $('#newHash').value = T('Use at least 6 characters.'); return; }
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
  if (restored) toast(isMarked() ? T('Restored the last report in this browser.') : T('Your autosaved draft has been restored.'));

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
  setSysMsg('Searching\u2026'); discoverSystems();

  $('#fileStudent').addEventListener('change', (e) => {
    const f = e.target.files[0]; if (!f) return;
    readJSONFile(f, (s) => {
      if (hasMarking(s.marking)) { alert(T('This file has been marked by an instructor and can only be opened in Instructor mode.')); return; }
      if (ui.dirty && !confirm(T('Replace the report currently on screen with this file?'))) return;
      const cur = state.timer && state.timer.startedAt ? state.timer : null;
      const inc = s.timer && s.timer.startedAt ? s.timer : null;
      if (cur && (!inc || Date.parse(cur.startedAt) < Date.parse(inc.startedAt))) s.timer = Object.assign({}, cur);   // timer can never be reset by opening a file
      state = s; ui.dirty = false; ui.lastSaved = null; autosave(); renderAll(); window.scrollTo(0, 0);
      toast(studentName() ? T('Draft loaded for {0}.', studentName()) : T('Draft loaded.'));
    });
  });
  $('#fileInstructor').addEventListener('change', (e) => {
    const f = e.target.files[0]; if (!f || !ui.instructor) return;
    readJSONFile(f, (s) => {
      state = s; ui.loadedByInstructor = true; ui.dirty = false; ui.lastSaved = null; renderAll(); window.scrollTo(0, 0);
      toast(studentName() ? T('Loaded report for {0}.', studentName()) : T('Report loaded.'));
    });
  });
  $('#fileMerge').addEventListener('change', (e) => {
    const f = e.target.files[0]; if (!f || !ui.instructor) return;
    readJSONFile(f, (s) => mergeStudentModal(s, f.name));
  });
  window.addEventListener('beforeunload', (e) => {
    // Browsers show their own standard "Leave site?" message; custom text is not allowed.
    if (leaveGuardActive() || (ui.dirty && (ui.instructor || ui.loadedByInstructor || !ui.lastAuto))) {
      e.preventDefault(); e.returnValue = T('Your report has unsaved changes.'); return e.returnValue;
    }
  });
  document.addEventListener('keydown', (e) => {
    const k = (e.key || '').toLowerCase();
    const reload = k === 'f5' || ((e.ctrlKey || e.metaKey) && k === 'r') || (e.altKey && k === 'arrowleft') || (e.metaKey && k === '[');
    if (reload && leaveGuardActive()) { e.preventDefault(); e.stopPropagation(); leaveBlockedModal(); }
  }, true);
  timerLoop();
  $('#navToggle').addEventListener('click', () => {
    const open = document.body.classList.toggle('nav-open');
    $('#navToggle').setAttribute('aria-expanded', String(open));
  });
  $('#nav').addEventListener('click', (e) => { if (e.target.closest('.nav-l')) { document.body.classList.remove('nav-open'); $('#navToggle').setAttribute('aria-expanded', 'false'); } });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
