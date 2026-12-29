import { Poppins } from 'next/font/google';
import Modal from './Modal';
import { site } from '../config/site';

const poppins = Poppins({ weight: ['400', '600', '700'], subsets: ['latin', 'devanagari'] });

// Shown when the website opens — uses configurable client name and logo from Website Settings.
export function NoticeAlert({ onContinue, brand }) {
  const name = brand?.name || site.name;
  const url = brand?.url || site.url;
  const phone = brand?.phone || site.phone;
  const whatsappGroup = brand?.whatsappGroup || site.whatsappGroup;

  return (
    <Modal onClose={onContinue}>
      <div className="alert notice">
        <div className="warn-icon">!</div>
        <h2>Important Notice!</h2>
        <p>Please update your portal link to:<br /><a className="strong" href={url}>{url}</a></p>
        {phone && <p>📞 Helpline Number: <a href={`tel:${phone}`}>{phone}</a></p>}
        <p><b>Note:</b> All users must update their access before continuing to use all services.</p>
        <hr />
        <h3 lang="hi">⚠️ चेतावनी | Warning</h3>
        <p lang="hi">
          किसी को भी व्यक्तिगत रूप से भुगतान न करें।<br />
          सिर्फ <b>{name}</b> के आधिकारिक पोर्टल के माध्यम से ही भुगतान करें।
        </p>
        <p lang="hi">❌ अगर आपने किसी व्यक्ति को निजी तौर पर भुगतान किया, तो उसकी कोई जिम्मेदारी Portal Admin या {name} की नहीं होगी।</p>
        <p lang="hi">अगर कोई आपसे निजी पेमेंट मांगता है, तो तुरंत रिपोर्ट करें।</p>
        <p>
          🔗 <a className="strong" href={whatsappGroup} target="_blank" rel="noreferrer">Join Official WhatsApp Group</a>
        </p>
        <p>– {name} Management</p>
        <button type="button" className="alert-btn" onClick={onContinue}>Okay, Got it!</button>
      </div>
    </Modal>
  );
}

// Shown after clicking Login & Register
export function FraudAlert({ onContinue, brand }) {
  const name = brand?.name || site.name;
  const whatsappGroup = brand?.whatsappGroup || site.whatsappGroup;

  return (
    <Modal onClose={onContinue}>
      <div className={`alert fraud ${poppins.className}`} lang="hi">
        <div className="warn-icon">!</div>
        <h2>🚨 FRAUD ALERT - सावधान रहें!</h2>
        <p>🛡️ <b>{name}</b> की तरफ से एक जरूरी सूचना:</p>
        <div className="contact">
          📱 <b>Official WhatsApp Group:</b> <a href={whatsappGroup} target="_blank" rel="noreferrer">Join Now</a>
        </div>
        <ul>
          <li>🚫 Admin के अलावा किसी और नंबर, नाम या ग्रुप से संपर्क न करें।</li>
          <li>💰 Admin कभी भी पर्सनल QR पर Payment नहीं मांगते।</li>
          <li>🌐 सिर्फ हमारी Official Website पर किया गया Payment ही मान्य होगा।</li>
          <li>⚠️ किसी अन्य माध्यम से Payment करने पर, आपकी जिम्मेदारी स्वयं की होगी।</li>
        </ul>
        <div className="tips">
          🔒 <b>फ्रॉड से बचने के लिए:</b><br />
          ❗ सिर्फ ऊपर दिए गए ग्रुप पर भरोसा करें।<br />
          ❗ किसी अनजान व्यक्ति को भुगतान न करें।<br />
          ❗ Admin की तरफ से कभी कॉल या मैसेज द्वारा पेमेंट की मांग नहीं की जाती।
        </div>
        <p className="stay">🚨 सतर्क रहें, सुरक्षित रहें — यही आपकी सुरक्षा की कुंजी है।</p>
        <button type="button" className="alert-btn" onClick={onContinue}>✅ मैंने पढ़ लिया</button>
      </div>
    </Modal>
  );
}
