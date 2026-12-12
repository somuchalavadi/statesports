import { event, money } from "../config/event";
import { DocumentsNotice } from "./documents-notice";
import { ContactButtons } from "./interactions";
import { RegisterLink } from "./register-link";

export function Registration() {
  const fee = money(event.entryFee);

  return <section id="register" className="section wash" aria-labelledby="registration-heading">
    <div className="wrap">
      <h2 id="registration-heading">Register for the championship</h2>
      <div className="registration-grid">
        <aside className="fee-card dark">
          <span>Entry fee</span>
          <strong>Only {fee}</strong>
          <p>Pay {fee} by scanning the QR code inside the registration form.</p>
        </aside>
        <div className="card registration-guide">
          <ol className="registration-steps">
            <li>Open the registration form.</li>
            <li>Fill in your name, phone number, gender and native place, then choose your category.</li>
            <li>Pay {fee} using the QR code shown in the form.</li>
            <li>Upload the payment screenshot and submit.</li>
            <li><DocumentsNotice text={event.registrationDocumentsNotice} /></li>
          </ol>
          <p>Choose the category that matches your date of birth.</p>
          <RegisterLink className="red">Open registration form · {fee}</RegisterLink>
          <p className="registration-note">You need to sign in with a Google account to upload the payment screenshot.</p>
          <div className="registration-help"><strong>Need help?</strong><ContactButtons /></div>
        </div>
      </div>
    </div>
  </section>;
}
