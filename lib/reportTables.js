// Admin Report buttons that open a table, keyed by "card name|button".
// A button that is not listed here only shows a message. Aadhaar columns are left out on purpose.
const t = (title, ...columns) => ({ title, columns: ['#', ...columns] });

const member = ['Name', 'HHID', 'Relation', "Father's Name", 'DOB', 'Gender', 'Address', 'Remark', 'Date'];

export const reportTables = {
  'TEC CERTIFICATE|List': t('TEC Certificate Requests', 'User ID', 'Name', 'Date', 'Action'),
  'GUJARAT TRIBE CERTIFICATE|List': t('Gujarat Tribe Certificate Requests', 'Name', 'User ID', 'Date', 'Action'),
  'COMPUTER CERTIFICATE|List': t('Computer Certificate Requests', 'Name', 'User ID', 'Course Name', 'Action'),
  'NIOS CERTIFICATE|List': t('NIOS Certificate Requests', 'Name', 'User ID', 'Date', 'Action'),
  'PASSPORT SERVICE|List': t('Passport Requests', 'Name', 'User ID', 'Date', 'Action'),
  'LL EXAM SERVICE|List': t('LL Exam Requests', 'Application No', 'DOB', 'State', 'Status', 'Applied By', 'Parent', 'Date', 'Created By', 'Slip', 'Action'),
  'NSEIT TRIBE CERTIFICATE|List': t('NSEIT Requests', 'Name', 'User ID', 'Date', 'Action'),
  'Instant Aadhar to Pan Find|Pan Find List': t('PAN Find Records', 'User ID', 'PAN Number', 'Date'),
  'Instant Pan Verification|Pan Detail List': t('PAN Detail Records', 'User ID', 'PAN Number', 'Name', 'DOB', 'Order ID', 'Date'),
  'Rc Pdf Download|Pdf List': t('RC Verification History', 'User ID', 'Vehicle Number', 'Name', "Father's Name", 'Address', 'Order ID', 'PDF', 'Date'),
  'DL Pdf Download|List': t('DL Verification History', 'User ID', 'DL No', 'DOB', 'PDF', 'Front Image', 'Back Image', 'Date'),
  'E-sharm Pdf Download|List': t('e-Shram Verification History', 'User ID', 'UAN', 'Name', "Father's Name", 'PDF', 'Date'),
  'Voter Card Mobile Link|List': t('Voter Mobile Update History', 'User ID', 'Name', 'EPIC No', 'Mobile', 'State', 'Date'),
  'Aayushman Verification|Aayushman List': t('PMJAY Verification History', 'User ID', 'PMJAY Card No', 'Image', 'Date'),
  'Add Member|Pending List': t('Add Member: Pending', ...member),
  'Add Member|Success List': t('Add Member: Success', ...member),
  'Approve Card|Pending List': t('Approve Card: Pending', 'Family ID', 'Reference No', 'District', 'Date', 'Actions'),
  'Approve Card|Success List': t('Approve Card: Success', 'Family ID', 'Reference No', 'District', 'Remark', 'Date'),
  'HHID Apply|Pending List': t('HHID Apply: Pending', 'Applied By', 'Ration Card / HHID', 'Source', 'Name', 'Father / Husband Name', 'DOB', 'Gender', 'Remark', 'Date')
};
