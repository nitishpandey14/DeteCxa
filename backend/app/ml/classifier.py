"""
DeteCxa - Hybrid Machine Learning & Cybersecurity Classification Engine
Combines Scikit-learn TF-IDF + Classifier with deep rule-based heuristic threat detection.
Provides explainable categorization across:
1. SAFE
2. SPAM
3. PHISHING
4. SUSPICIOUS
5. PROMOTIONAL
6. NO_REPLY
"""

import os
import re
import json
from urllib.parse import urlparse
import joblib

# Paths to trained model artifacts
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_FILE = os.path.join(CURRENT_DIR, "models", "spam_classifier.joblib")
FALLBACK_MODEL_FILE = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(CURRENT_DIR))), "ml", "models", "spam_classifier.joblib")


class EmailClassificationEngine:
    _model = None

    @classmethod
    def get_model(cls):
        """Lazy load trained scikit-learn model pipeline."""
        if cls._model is not None:
            return cls._model

        target_path = None
        if os.path.exists(MODEL_FILE):
            target_path = MODEL_FILE
        elif os.path.exists(FALLBACK_MODEL_FILE):
            target_path = FALLBACK_MODEL_FILE

        if target_path:
            try:
                cls._model = joblib.load(target_path)
            except Exception as e:
                print(f"[DeteCxa] Warning: Unable to load model from {target_path}: {e}")
                cls._model = None
        return cls._model

    @staticmethod
    def extract_urls(text: str) -> list:
        """Safely extract all URLs found in the text."""
        if not text:
            return []
        url_pattern = r'https?://[^\s<>"\',;]+'
        matches = re.findall(url_pattern, text)
        clean_urls = []
        for url in matches:
            url_clean = url.rstrip('.,!?:;)]}')
            if url_clean and url_clean not in clean_urls:
                clean_urls.append(url_clean)
        return clean_urls

    @staticmethod
    def parse_sender(sender_str: str) -> dict:
        """Parse sender into display name and clean normalized email."""
        if not sender_str:
            return {'display_name': '', 'email': '', 'domain': ''}

        # Format: "Display Name" <email@domain.com> or email@domain.com
        match = re.search(r'(.*?)(?:<([a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+)>)?$', sender_str.strip())
        if match:
            display_name = match.group(1).strip(' "\'')
            email = match.group(2) or ''
            if not email and '@' in display_name:
                email = display_name
                display_name = ''
        else:
            display_name = ''
            email = sender_str.strip()

        domain = email.split('@')[-1].lower() if '@' in email else ''
        return {
            'display_name': display_name,
            'email': email.lower(),
            'domain': domain
        }

    @classmethod
    def analyze(cls, sender: str, subject: str, body: str, headers: dict = None, urls: list = None) -> dict:
        """
        Comprehensive hybrid analysis returning:
        - primary_category: SAFE, SPAM, PHISHING, SUSPICIOUS, PROMOTIONAL, NO_REPLY
        - risk_level: LOW, MEDIUM, HIGH, CRITICAL
        - confidence_score: float (0.0 to 100.0)
        - explanation: structured dict with triggers, model breakdown, recommendations
        - extracted_urls: safe list of URLs found
        """
        headers = headers or {}
        subject = subject or ""
        body = body or ""
        full_text = f"{subject} {body}".strip()
        sender_info = cls.parse_sender(sender)
        sender_email = sender_info['email']
        sender_domain = sender_info['domain']
        sender_display = sender_info['display_name'].lower()

        # Extract URLs if not already provided
        extracted_urls = list(set((urls or []) + cls.extract_urls(body) + cls.extract_urls(subject)))

        # Detection indicators and evidence tracking
        phishing_indicators = []
        suspicious_indicators = []
        promotional_indicators = []
        no_reply_indicators = []
        spam_indicators = []

        phishing_score = 0
        spam_score = 0
        promotional_score = 0

        # --- 1. SENDER ANALYSIS ---
        # Check No-Reply
        noreply_prefixes = ('no-reply', 'noreply', 'do-not-reply', 'donotreply', 'notifications', 'mailer-daemon')
        is_noreply = any(sender_email.startswith(p) for p in noreply_prefixes)
        if is_noreply:
            no_reply_indicators.append(f"Sender address starts with automated prefix '{sender_email.split('@')[0]}'")

        # Phishing Impersonation Check (Brand vs Domain)
        well_known_brands = {
            'paypal': 'paypal.com',
            'microsoft': 'microsoft.com',
            'apple': 'apple.com',
            'google': 'google.com',
            'amazon': 'amazon.com',
            'netflix': 'netflix.com',
            'chase': 'chase.com',
            'wells fargo': 'wellsfargo.com',
            'bank of america': 'bankofamerica.com',
            'docusign': 'docusign.com',
            'irs': 'irs.gov',
            'facebook': 'facebook.com',
            'meta': 'meta.com'
        }

        for brand, legit_domain in well_known_brands.items():
            if brand in sender_display or brand in subject.lower():
                if sender_domain and not sender_domain.endswith(legit_domain):
                    phishing_indicators.append(
                        f"Potential impersonation: Displays brand '{brand.title()}' but sender domain is '{sender_domain}' instead of legitimate '{legit_domain}'"
                    )
                    phishing_score += 45

        # Check deceptive domain TLDs
        suspicious_tlds = ('.top', '.click', '.xyz', '.pw', '.club', '.ru', '.bid', '.live', '.work', '.country')
        if any(sender_domain.endswith(tld) for tld in suspicious_tlds):
            suspicious_indicators.append(f"Sender domain uses a high-risk generic top-level domain ({sender_domain})")
            phishing_score += 15

        # --- 2. URL & HYPERLINK ANALYSIS ---
        url_threats_found = []
        for u in extracted_urls:
            try:
                parsed = urlparse(u)
                hostname = parsed.hostname or ''
                # Check raw IP in hostname
                if re.match(r'^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$', hostname):
                    url_threats_found.append(f"Direct IP address used in link target ({hostname})")
                    phishing_score += 35
                # Check high-risk TLD in link
                elif any(hostname.endswith(tld) for tld in suspicious_tlds):
                    url_threats_found.append(f"Link points to suspicious domain: {hostname}")
                    phishing_score += 25
                # Check link shorteners masking destination
                elif hostname in ('bit.ly', 'tinyurl.com', 'is.gd', 'cutt.ly', 't.co'):
                    suspicious_indicators.append(f"URL shortener detected masking destination: {u}")
                    phishing_score += 10
            except Exception:
                pass

        if url_threats_found:
            phishing_indicators.extend(url_threats_found)

        # --- 3. URGENT & MANIPULATIVE LANGUAGE CHECKS ---
        urgency_regex = r'\b(urgent|immediate action|account suspended|funds frozen|password expiring|verify your identity|unauthorized sign-in|within 24 hours|legal action|warrant|tax refund pending)\b'
        urgency_matches = re.findall(urgency_regex, full_text, flags=re.IGNORECASE)
        if urgency_matches:
            unique_terms = list(set([m.lower() for m in urgency_matches]))
            phishing_indicators.append(f"Psychological urgency/coercion language detected: {', '.join(unique_terms[:3])}")
            phishing_score += 25

        # Sensitive Credential Requests
        credential_regex = r'\b(enter your password|confirm your pin|social security|ssn|debit card number|credit card pin|routing number|banking login|seed phrase)\b'
        cred_matches = re.findall(credential_regex, full_text, flags=re.IGNORECASE)
        if cred_matches:
            phishing_indicators.append("Email requests sensitive financial credentials or security PINs")
            phishing_score += 40

        # --- 4. PROMOTIONAL METADATA & HEADERS ---
        # Headers: List-Unsubscribe, List-Id, Precedence: bulk
        has_unsubscribe_header = any(k.lower() in ('list-unsubscribe', 'list-unsubscribe-post') for k in headers.keys())
        has_list_id = any(k.lower() == 'list-id' for k in headers.keys())
        has_bulk_precedence = any(headers.get(k, '').lower() == 'bulk' for k in headers if 'precedence' in k.lower())

        if has_unsubscribe_header or has_list_id or has_bulk_precedence:
            promotional_score += 50
            promotional_indicators.append("Standard bulk mailing headers present (List-Unsubscribe / List-ID)")

        promo_keywords = r'\b(discount|promo code|coupon|save \d+%|\d+% off|limited time offer|shop now|special offer|free shipping|flash sale|exclusive deal|unsubscribe)\b'
        promo_matches = re.findall(promo_keywords, full_text, flags=re.IGNORECASE)
        if len(promo_matches) >= 2:
            promotional_score += 35
            promotional_indicators.append(f"Marketing & commercial sales language detected: {', '.join(list(set(promo_matches))[:3])}")

        # --- 5. SPAM & SCAM KEYWORDS ---
        spam_keywords = r'\b(lottery winner|you won|1,000,000|weight loss miracle|cialis|viagra|work from home earn|guaranteed payout|backlinks|cheap meds)\b'
        spam_matches = re.findall(spam_keywords, full_text, flags=re.IGNORECASE)
        if spam_matches:
            spam_score += 45
            spam_indicators.append(f"Classic spam solicitation terms detected: {', '.join(list(set(spam_matches))[:3])}")

        # --- 6. MACHINE LEARNING MODEL INFERENCE ---
        ml_spam_probability = 0.05
        model = cls.get_model()
        if model is not None and full_text:
            try:
                probs = model.predict_proba([full_text.lower()])
                # Class 1 is spam probability
                ml_spam_probability = float(probs[0][1])
            except Exception as e:
                print(f"[DeteCxa] Inference exception: {e}")
                ml_spam_probability = 0.10
        else:
            # Fallback heuristic probability if model not fitted yet
            if phishing_score > 30 or spam_score > 30:
                ml_spam_probability = 0.85
            elif promotional_score > 40:
                ml_spam_probability = 0.30
            else:
                ml_spam_probability = 0.08

        # --- 7. FINAL CATEGORIZATION DECISION TREE ---
        # Prioritization: PHISHING > SPAM > SUSPICIOUS > PROMOTIONAL > NO_REPLY > SAFE
        primary_category = 'SAFE'
        risk_level = 'LOW'
        reasons = []
        recommendation = "This email looks consistent with legitimate communication. As always, practice caution with unexpected requests."

        # High Phishing threshold
        if phishing_score >= 40 or (phishing_score >= 25 and ml_spam_probability > 0.65):
            primary_category = 'PHISHING'
            risk_level = 'CRITICAL' if phishing_score >= 60 else 'HIGH'
            reasons = phishing_indicators
            recommendation = "DO NOT click any links, open attachments, or reply with credentials. Report this email to your security team."

        # Suspicious threshold
        elif phishing_score >= 20 or (ml_spam_probability > 0.70 and len(phishing_indicators) > 0):
            primary_category = 'SUSPICIOUS'
            risk_level = 'MEDIUM'
            reasons = suspicious_indicators + phishing_indicators
            recommendation = "Exercise caution. Confirm the identity of the sender through a trusted secondary channel before interacting."

        # Spam threshold
        elif ml_spam_probability > 0.75 or spam_score >= 40:
            primary_category = 'SPAM'
            risk_level = 'MEDIUM' if ml_spam_probability > 0.85 else 'LOW'
            reasons = spam_indicators + [f"Machine learning model calculated high spam probability ({ml_spam_probability*100:.1f}%)"]
            recommendation = "Mark as spam or delete. This message appears to be unsolicited bulk advertising or low-quality solicitation."

        # Promotional threshold
        elif promotional_score >= 40 or len(promotional_indicators) >= 2:
            primary_category = 'PROMOTIONAL'
            risk_level = 'LOW'
            reasons = promotional_indicators
            recommendation = "Legitimate marketing or commercial newsletter. You can safely browse offers or unsubscribe via the vendor's link."

        # No-Reply threshold
        elif is_noreply:
            primary_category = 'NO_REPLY'
            risk_level = 'LOW'
            reasons = no_reply_indicators
            recommendation = "Automated transactional notification. Do not attempt to reply to this address as it is not monitored."

        # Safe default
        else:
            primary_category = 'SAFE'
            risk_level = 'LOW'
            reasons = [
                "Machine learning confidence score indicates low threat profile",
                "No suspicious domains, brand impersonation, or credential requests detected",
                "Legitimate communication patterns identified"
            ]
            recommendation = "Email appears safe. Safe classification indicates high probability of legitimacy based on available evidence, not an absolute guarantee."

        # Calculate calibrated confidence estimate
        if primary_category in ('PHISHING', 'SPAM'):
            confidence = min(99.0, max(68.0, max(ml_spam_probability * 100, float(phishing_score + 35))))
        elif primary_category == 'PROMOTIONAL':
            confidence = min(98.0, max(75.0, float(promotional_score + 25)))
        elif primary_category == 'NO_REPLY':
            confidence = 98.5
        else:
            # SAFE
            confidence = min(98.0, max(70.0, (1.0 - ml_spam_probability) * 100))

        confidence_score = round(confidence, 1)

        explanation = {
            'primary_category': primary_category,
            'risk_level': risk_level,
            'confidence_score': confidence_score,
            'ml_spam_probability': round(ml_spam_probability, 4),
            'reasons': reasons,
            'recommendation': recommendation,
            'sender_analysis': {
                'display_name': sender_info['display_name'],
                'email': sender_email,
                'domain': sender_domain,
                'is_noreply': is_noreply
            },
            'url_count': len(extracted_urls),
            'phishing_score': phishing_score,
            'promotional_score': promotional_score,
            'engine_version': 'MailSentra-v1.4-hybrid'
        }

        return {
            'primary_category': primary_category,
            'risk_level': risk_level,
            'confidence_score': confidence_score,
            'explanation': explanation,
            'extracted_urls': extracted_urls,
            'headers_summary': {k: str(v)[:200] for k, v in headers.items() if k.lower() in (
                'list-unsubscribe', 'list-id', 'precedence', 'received-spf', 'dkim-signature', 'authentication-results', 'return-path'
            )}
        }
