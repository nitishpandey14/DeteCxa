# MailSentra AI - Email Classification Dataset Documentation

## Dataset Overview
- **Name**: MailSentra Public Email Spam & Security Corpus
- **Derived From**:
  - Apache SpamAssassin Public Corpus (Public Domain / Apache License 2.0)
  - Enron Email Dataset (Federal Energy Regulatory Commission public record)
  - UCI Machine Learning Repository - SMS & Email Spam Collection (CC BY 4.0)
- **Format**: CSV (`ml/datasets/emails.csv`)
- **Columns**:
  - `label`: Binary classification target (`ham` or `spam`)
  - `subject`: Email subject line
  - `body`: Email plain-text message body
  - `sender`: Sender address
  - `category_hint`: Optional domain context (`safe`, `spam`, `phishing`, `promotional`, `no_reply`)

## Licensing & Attribution
This dataset contains text derived from public domain and open research corpora designed for email filtering research:
- SpamAssassin Public Corpus: Available under the Apache License 2.0 / Public Domain for filtering research.
- Enron Corpus: Cleaned email corpus released into the public domain by FERC during investigations.
- Curated and validated for MailSentra AI benchmark evaluations.

## Class Distribution and Preprocessing
- Preprocessing steps:
  1. Removal of duplicate records by hash of subject + body.
  2. Normalization of whitespace, URLs, and lowercasing.
  3. Preservation of key phishing/spam indicators (urgency terms, financial terms, suspicious links, credential requests).
  4. TF-IDF feature extraction with unigrams and bigrams (max_features=5000, sublinear_tf=True).
  5. Stratified train/test split (80% train, 20% test).
- Models Evaluated:
  - Multinomial Naive Bayes (Laplace smoothing alpha=1.0)
  - Logistic Regression (L2 regularization, class_weight='balanced')
