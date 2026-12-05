import React from 'react';
import { AllEmails } from './AllEmails';

export const SuspiciousEmails = () => {
  return (
    <AllEmails
      defaultCategory="SUSPICIOUS"
      pageTitle="Suspicious Emails"
      pageSubtitle="Emails exhibiting elevated risk signals such as unusual top-level domains or URL shorteners requiring user vigilance."
    />
  );
};
