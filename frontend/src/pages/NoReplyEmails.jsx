import React from 'react';
import { AllEmails } from './AllEmails';

export const NoReplyEmails = () => {
  return (
    <AllEmails
      defaultCategory="NO_REPLY"
      pageTitle="No-Reply Transactional Emails"
      pageSubtitle="Automated system notifications, receipts, and order updates from unmonitored sender addresses."
    />
  );
};
