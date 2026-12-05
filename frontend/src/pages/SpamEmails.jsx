import React from 'react';
import { AllEmails } from './AllEmails';

export const SpamEmails = () => {
  return (
    <AllEmails
      defaultCategory="SPAM"
      pageTitle="Spam Emails"
      pageSubtitle="Messages categorized as bulk commercial solicitation, lottery schemes, or low-quality solicitations by the AI classifier."
    />
  );
};
