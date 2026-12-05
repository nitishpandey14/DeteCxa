import React from 'react';
import { AllEmails } from './AllEmails';

export const SafeEmails = () => {
  return (
    <AllEmails
      defaultCategory="SAFE"
      pageTitle="Safe & Verified Emails"
      pageSubtitle="Messages evaluated with low threat profile and legitimate communication patterns. Note: SAFE indicates high probability of legitimacy, not an absolute guarantee."
    />
  );
};
