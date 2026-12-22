import { useLanguage } from "../context/LanguageContext";
import React from 'react';
import { BadgeCheck } from 'lucide-react';

export default function CounselorCard({ counselor, onBook }) {
  const { t: translate } = useLanguage();
  const verified = counselor.verificationStatus === 'Verified';
  const fee = counselor.feeNpr ? 'NPR ' + counselor.feeNpr.toLocaleString('en-NP') + ' / session' : 'Fee not set';
  return (
    <article className={'directory-card' + (verified ? '' : ' directory-card-pending')}>
      <div className="stitch-profile">
        <span aria-hidden="true">{counselor.initials}</span>
        <div>
          <h3>{counselor.name} {verified && <BadgeCheck size={15} className="inline text-teal-700" aria-label={translate("Verified")} />}</h3>
          <p>{[counselor.title, counselor.location].filter(Boolean).join(' · ')}</p>
        </div>
      </div>
      <p className="directory-bio">{counselor.bio}</p>
      {counselor.specialties.length > 0 && <p className="directory-meta">{counselor.specialties.join(' · ')}</p>}
      <p className="directory-meta">{[counselor.languages.length && 'Languages: ' + counselor.languages.join(', '), ...counselor.consultationModes].filter(Boolean).join(' · ')}</p>
      {!verified && <p className="directory-status">{translate("Verification pending")}</p>}
      {verified && !counselor.profileReady && <p className="directory-status">{translate("Schedule incomplete")}</p>}
      <div className="directory-booking">
        <strong>{fee}</strong>
        <button type="button" className="directory-book" disabled={!counselor.profileReady} onClick={() => onBook(counselor)}>
          {counselor.profileReady ? translate("Book session") : translate("Not ready yet")}
        </button>
      </div>
    </article>
  );
}
