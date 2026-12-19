// One place for the mobile and email rules, used by the forms and by the server.
const emailRule = '[^\\s@]+@[^\\s@]+\\.[^\\s@]+';

export const isMobile = (value) => /^\d{10}$/.test(value);
export const isEmail = (value) => new RegExp(`^(?:${emailRule})$`).test(value);

// Letters and anything past the tenth digit are removed as they are typed or pasted.
export const digitsOnly = (e) => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 10); };

export const mobileProps = { type: 'tel', inputMode: 'numeric', maxLength: 10, pattern: '[0-9]{10}', title: 'Enter a 10-digit mobile number', onInput: digitsOnly };
// Customer mobile numbers also have to start with 6, 7, 8 or 9.
export const indianMobileProps = { ...mobileProps, pattern: '[6-9][0-9]{9}' };
export const emailProps = { type: 'email', pattern: emailRule, title: 'Enter an email like name@example.com' };
