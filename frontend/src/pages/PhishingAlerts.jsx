import React from 'react';
import { AllEmails } from './AllEmails';

export const PhishingAlerts = () => {
  return (
    <AllEmails
      defaultCategory="PHISHING"
      pageTitle="Phishing Threat Alerts"
      pageSubtitle="High-risk malicious emails flagged for brand impersonation, urgent coercion, credential harvesting, or deceptive URLs."
    />
  );
};
