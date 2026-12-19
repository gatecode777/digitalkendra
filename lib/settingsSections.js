// The five pages under Website Setting. `value` is shown until something is saved.
// `secret` fields are never sent back to the browser once saved.
const price = (key, label, value) => ({ key, label, value: String(value), type: 'number' });
const text = (key, label, value, extra) => ({ key, label, value, type: 'text', required: true, ...extra });
const mobile = { mobile: true };

export const settingsSections = {
  general: {
    title: 'Website General Setting',
    columns: 2,
    fields: [
      text('websiteName', 'Website Name', 'superdigitalkendra.xyz'),
      text('whatsappNumber', 'Whatsapp Number', '9982890975', mobile),
      text('whatsappGroup', 'Whatsapp Group', '', { type: 'url' }),
      text('websiteUrl', 'Website Url', '', { type: 'url' }),
      price('minimumAddBalance', 'Minimum Add Balance (Online)', 650),
      price('softwareRecharge', 'Software Recharge', 1499),
      price('locationRecharge', 'Location Recharge', 1785),
      price('mantraDeviceCharge', 'Mantra Device Charge', 50),
      price('morphoDeviceCharge', 'Morpho Device Charge', 4000),
      price('startekDeviceCharge', 'Startek Device Charge', 50),
      price('retailerIdCharge', 'Retailer ID Charge', '199.00'),
      price('distributorIdCharge', 'Distributor ID Charge', '299.00'),
      price('masterDistributorIdCharge', 'Master Distributor ID Charge', '349.00')
    ]
  },
  prices: {
    title: 'All Services Price Setup',
    columns: 4,
    fields: [
      price('newPanApplication', 'New Pan Application', 107),
      price('aadharUpdateViaOtp', 'Aadhar Update Via Otp', 100),
      price('mobileUpdate', 'Mobile Update Charge', 100),
      price('childEnrollment', 'Child Enrollment Charge', 50),
      price('new18Enrollment', 'New18 Enrollment Charge', 100),
      price('addressUpdate', 'Address Update Charge', 100),
      price('dobUpdate', 'DOB Update Charge', 100),
      price('biometricUpdate', 'Biometric Update Charge', 100),
      price('limitcrossUpdate', 'Limitcross Update Charge', 100),
      price('rajasthan10thMarksheet', 'Rajasthan 10th Marksheet', 100),
      price('genderUpdate', 'Gender Update Charge', 100),
      price('nameUpdate', 'Name Update Charge', 100),
      price('westBengalMarksheet', 'West Bengal Marksheet', 50),
      price('odishaBoardMarksheet', 'Odisha Board Marksheet', 50),
      price('cbseMarksheet', 'Cbse Marksheet', 50),
      price('tecCertificate', 'Tec Certificate', 50),
      price('gujaratTribeCertificate', 'Gujarat Tribe Certificate', 50),
      price('computerCertificate', 'Computer Certificate', 50),
      price('niosCertificate', 'Nios Certificate', 50),
      price('passportFee', 'Passport Fee', 50),
      price('nseitCertificate', 'Nseit Certificate', 50),
      price('birthCertificate', 'Birth Certificate', 50),
      price('panFind', 'Pan Find Price', 15),
      price('panDetail', 'Pan Detail Price', 15),
      price('rcPdf', 'Rc Pdf Price', 80),
      price('challanVerification', 'Challan Verification Price', 15),
      price('dlPdf', 'Dl Pdf Price', 80),
      price('eShramPdf', 'E-shram Pdf Price', 80),
      price('voterMobileLink', 'Voter Card Mobile Link Price', 15),
      price('voterOriginalPdf', 'Voter Card Original Pdf Price', 15),
      price('aadharToRationCard', 'Aadhar To Ration Card Price', 100),
      price('aayushmanVerification', 'Aayushman Verification', 50),
      price('familyIdVerification', 'Family ID Verification', 15),
      price('agristackStatus', 'Agristack Status', 15),
      price('agristackVerification', 'Agristack Verification', 15),
      price('approvalCard', 'Approval Card', 15),
      price('addMember', 'Add Member', 3500),
      price('disableCard', 'Disable Card', 1500),
      price('hhidApply', 'HHID Apply', 1500),
      price('withoutListData', 'Without List Data', 1000)
    ]
  },
  whatsapp: {
    title: 'Website Whatsapp Gateway Setting',
    columns: 2,
    fields: [
      text('url', 'Whatsapp Url', '0'),
      text('apiKey', 'Whatsapp Api Key', '', { secret: true }),
      text('senderNumber', 'Whatsapp Sender Number', '0', { mobile: true, unset: '0' })
    ]
  },
  payment: {
    title: 'Website Gateway Setting',
    columns: 2,
    fields: [
      text('url', 'Gateway Url', '', { type: 'url' }),
      text('apiKey', 'Gateway Api Key', '', { secret: true })
    ]
  },
  'print-portal': {
    title: 'Print Portal Api Setting',
    columns: 2,
    fields: [
      text('url', 'Print Portal Api Url', '', { type: 'url' }),
      text('apiKey', 'Print Portal Api Key', '', { secret: true })
    ]
  }
};
