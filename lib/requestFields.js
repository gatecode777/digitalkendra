import { emailProps, indianMobileProps } from './validation';

// Fields for each request form. No Aadhaar, password or fingerprint fields on purpose.
// PAN is asked only where a bank account form needs it.
const f = (key, label, more = {}) => ({ key, label, ...more });
const req = (key, label, more = {}) => f(key, label, { required: true, ...more });
const select = (key, label, options) => req(key, label, { options });
const date = (key, label) => req(key, label, { type: 'date' });
const file = (key, label) => f(key, label, { type: 'file', accept: '.pdf,.jpg,.jpeg,.png' });

const states = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'];

const mobile = req('mobile', 'Mobile Number', indianMobileProps);
const email = f('email', 'Email', emailProps);
const gender = select('gender', 'Gender', ['Male', 'Female', 'Transgender']);
const father = req('fatherName', "Father's Name");
const mother = req('motherName', "Mother's Name");
const address = [
  req('address', 'House / Village'), f('post', 'Post Office'), req('district', 'District'),
  select('state', 'State', states), req('pincode', 'PIN Code', { inputMode: 'numeric', maxLength: 6, pattern: '[0-9]{6}', title: 'Enter a 6-digit PIN code' })
];
const opt = (key, label) => f(key, label);
const optDate = (key, label) => f(key, label, { type: 'date' });
const purpose = (...options) => select('purpose', 'Purpose', options);
const hindi = (key, label) => f(key, label, { lang: 'hi' });
const post = [req('village', 'Village'), req('post', 'Post Office')];
const [, , district, state, pincode] = address;
const locality = [...post, opt('landmark', 'Landmark'), district, state, pincode];
const photo = file('photo', 'Candidate Photo');
const addressProof = file('addressProof', 'Address Proof (optional)');
const name = req('name', 'Full Name');
const optFather = opt('fatherName', "Father's Name");

// Field order for the Aadhaar update forms.
const aadhaar = {
  'Mobile & Email Update': [name, optFather, mobile, email, purpose('Mobile number update', 'Email ID update', 'Mobile and email update')],
  'Child Enrollment (0-5 Yrs)': [req('name', 'Child Name'), hindi('nameHindi', 'Child Name in Hindi'), gender, date('dob', 'Date of Birth'), mobile, req('parentName', "Father's / Mother's Name"), hindi('parentNameHindi', "Parent's Name in Hindi"), ...locality, file('birthCertificate', 'Birth Certificate'), file('photo', 'Child Photo (white background)'), addressProof, purpose('Child enrollment')],
  'New Enrollment (5-18 Yrs)': [name, date('dob', 'Date of Birth'), gender, mobile, req('careOf', 'C/O Name'), ...post, district, state, pincode, purpose('New enrollment'), file('photo', 'Photo'), file('identityProof', 'Proof of Identity'), file('addressProof', 'Proof of Address')],
  'Aadhar Address Update': [name, hindi('nameHindi', 'Name in Hindi'), gender, optDate('dob', 'Date of Birth'), mobile, optFather, opt('spouseName', "Husband's Name"), ...locality, file('document', 'Document'), photo, addressProof, purpose('Address update')],
  'Aadhar DOB Update': [name, optDate('oldDob', 'Old Date of Birth'), date('newDob', 'New Date of Birth'), gender, mobile, optFather, ...locality, photo, file('document', 'Documents'), addressProof, purpose('Date of birth update')],
  'Aadhar Biometric Update': [name, optFather, mobile, email, file('photo', 'Photo'), purpose('Biometric update', 'Biometric and mobile update', 'Biometric and email update')],
  'Aadhar LimitCross': [req('name', 'Name as on Aadhaar'), opt('newName', 'New Name'), date('dob', 'Date of Birth'), optDate('newDob', 'New Date of Birth'), gender, mobile, req('careOf', 'C/O Name'), ...post, district, state, pincode, purpose('Date of birth limit', 'Name limit'), select('documentType', 'Document Type', ['Indian passport', 'Birth certificate', 'Board marksheet or certificate']), file('document', 'Document')],
  'Aadhar Name Update': [req('name', 'Old Name'), req('newName', 'New Name'), hindi('newNameHindi', 'New Name in Hindi'), gender, optDate('dob', 'Date of Birth'), mobile, optFather, ...locality, photo, file('document', 'Documents'), addressProof, purpose('Name update')],
  'Aadhar Gender Update': [req('name', 'Name as on Aadhaar'), optDate('dob', 'Date of Birth'), mobile, select('currentGender', 'Current Gender', ['Male', 'Female', 'Transgender']), select('newGender', 'New Gender', ['Male', 'Female', 'Transgender']), file('document', 'Document'), f('otherDocument', 'Other Document (optional)', { type: 'file', accept: '.pdf,.jpg,.jpeg,.png' }), addressProof, purpose('Gender update', 'Gender and mobile number update')]
};

const marksheet = [
  req('name', 'Student Name'), father, mother, date('dob', 'Date of Birth'), req('school', 'School Name'),
  req('year', 'Examination Year', { type: 'number', min: 1970, max: 2100 }), req('roll', 'Roll Number'),
  select('reason', 'Reason', ['Lost', 'Damaged', 'Correction needed']), mobile, file('proof', 'Old Marksheet Copy')
];

const applicant = [req('name', 'Full Name'), father, date('dob', 'Date of Birth'), gender, mobile, email, ...address];
const certificate = [...applicant, file('photo', 'Photo'), file('proof', 'Supporting Document')];

const byService = {
  ...aadhaar,
  'Mobile Number Link Visit': [name, mobile, email, date('visitDate', 'Preferred Visit Date'), purpose('Add mobile number', 'Change mobile number')],
  'Biometric Exception Request': [name, mobile, date('visitDate', 'Preferred Visit Date'), select('difficulty', 'Difficulty', ['Worn fingerprints', 'Missing or injured fingers', 'Other']), purpose('Iris authentication at centre', 'Face authentication at centre')],
  'Family Head Address Update': [name, mobile, req('headName', "Family Head's Name"), select('relation', 'Relation to Family Head', ['Father', 'Mother', 'Husband', 'Wife', 'Son', 'Daughter', 'Other']), ...locality, file('relationProof', 'Proof of Relationship'), purpose('Address update with family head consent')],
  'New Birth Certificate': [req('name', 'Child Name'), date('dob', 'Date of Birth'), gender, req('place', 'Place of Birth'), father, mother, mobile, ...address, file('proof', 'Hospital Birth Record')],
  'New Death Certificate': [req('name', 'Name of Deceased'), date('dod', 'Date of Death'), gender, req('place', 'Place of Death'), req('applicant', 'Applicant Name'), req('relation', 'Relation to Deceased'), mobile, ...address, file('proof', 'Hospital Death Record')],
  'Rajasthan Marksheet': marksheet,
  'West Bengal Marksheet': marksheet,
  'Odisha Marksheet': marksheet,
  'CBSE Marksheet': marksheet,
  'TEC Certificate': certificate,
  'Gujarat Tribe Certificate': [...certificate, req('tribe', 'Tribe Name')],
  'Computer Certificate': [...applicant, req('course', 'Course Name'), req('institute', 'Institute Name'), file('photo', 'Photo')],
  'NIOS Certificate': [...certificate, req('enrollment', 'Enrollment Number')],
  'NSEIT Tribe Certificate': [...certificate, req('exam', 'Exam / Module')],
  'Passport Service': [req('name', 'First Name'), req('surname', 'Surname'), date('dob', 'Date of Birth'), { ...gender, options: [...gender.options, 'Other'] }, req('birthPlace', 'Place of Birth'), req('issuePlace', 'Place of Issue'), father, mother, opt('spouse', "Spouse's Name"), req('house', 'House Number'), opt('city', 'City'), state, pincode, file('signature', 'Signature'), file('photo', 'Photo'), addressProof],
  'LL Exam Service': [req('applicationNo', 'Application Number'), date('dob', 'Date of Birth'), state, mobile],
  'Ayushman Help Request': [name, mobile, req('village', 'Village'), district, state, select('helpType', 'Type of Help', ['Card download', 'Eligibility question', 'Correction', 'New member']), f('remarks', 'Remarks', { multiline: true, full: true, maxLength: 200 })]
};

// Paid applications. 299 is the least that can be entered.
const amount = req('amount', 'Amount (₹)', { type: 'number', min: 299, step: 1, placeholder: 'Minimum 299' });
byService['Birth Certificate Application'] = [...byService['New Birth Certificate'], amount];
byService['Driving Licence Application'] = [
  name, father, date('dob', 'Date of Birth'), gender, mobile, email,
  select('licenceType', 'Application Type', ["Learner's licence", 'New permanent licence', 'Renewal', 'Duplicate']),
  select('vehicleClass', 'Vehicle Class', ['Two wheeler', 'Car (LMV)', 'Two wheeler and car', 'Transport vehicle']),
  opt('bloodGroup', 'Blood Group'), ...address,
  file('photo', 'Photo'), file('ageProof', 'Age Proof'), addressProof, amount
];

// Bank account forms, one per bank. "full" takes the whole row.
const dob = date('dob', 'Date of Birth');
const panLook = { maxLength: 10, pattern: '[A-Za-z]{5}[0-9]{4}[A-Za-z]', title: 'PAN looks like ABCDE1234F', style: { textTransform: 'uppercase' } };
const pan = req('pan', 'PAN Number', panLook);
const occupation = { ...select('occupation', 'Occupation', ['Salaried', 'Self Employed', 'Business', 'Farmer', 'Student', 'Homemaker', 'Retired', 'Other']), full: true };
const bankForms = {
  'Airtel Payments Bank': [name, mobile, dob, pan, req('address', 'Residential Address', { multiline: true, full: true })],
  'Fino Payments Bank': [name, mobile, dob, f('pan', 'PAN Number', panLook), { ...select('accountType', 'Account Type', ['Regular Savings', 'Basic Savings']), radio: true, full: true }],
  'India Post Payments Bank': [name, mobile, dob, { ...gender, options: [...gender.options, 'Other'] }, f('postOffice', 'Nearest Post Office', { placeholder: 'Search for post office', full: true })],
  'NSDL Payments Bank': [name, mobile, dob, pan, occupation],
  'Kotak Mahindra Bank': [name, mobile, dob, pan, { ...occupation, options: ['Salaried', 'Self Employed', 'Professional', 'Business', 'Farmer', 'Student', 'Homemaker', 'Retired', 'Other'] }, req('address', 'Residential Address', { multiline: true, full: true })]
};
Object.assign(byService, bankForms);

const byKind = {
  bank: [name, mobile, dob, req('address', 'Residential Address')],
  device: [req('name', 'Customer Name'), mobile, req('quantity', 'Quantity', { type: 'number', min: 1, max: 20 }), ...address]
};

export function fieldsFor(service, kind) {
  return byService[service] || byKind[kind] || [req('name', 'Customer Name'), mobile];
}
