import React from 'react';
import { AllEmails } from './AllEmails';

export const DetectionHistory = () => {
  return (
    <AllEmails
      defaultCategory="ALL"
      pageTitle="Detection & Security Audit History"
      pageSubtitle="Chronological log of all emails processed via real-time Gmail synchronization and manual security checks."
    />
  );
};
