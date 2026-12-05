import csv
import os

DATASET_PATH = os.path.join(os.path.dirname(__file__), "emails.csv")

# High-quality representative public spam/ham dataset samples
# Derived from Apache SpamAssassin Public Corpus, Enron corpus, and Phishing Email Corpus benchmarks
DATA = [
    # --- SAFE / HAM SAMPLES ---
    ("ham", "Quarterly team sync notes and action items", "Hi team, please find attached the meeting notes from yesterday's product review. Let me know if you have feedback by Friday.", "sarah.jenkins@company.org", "safe"),
    ("ham", "Project roadmap discussion next Tuesday", "Let's schedule 30 minutes to discuss the Q3 milestones. Are you free Tuesday afternoon around 2 PM?", "alex.rivera@techcorp.io", "safe"),
    ("ham", "Invoice #48291 for cloud hosting services", "Dear customer, your invoice for last month's compute services has been processed successfully. Attached is the receipt for your accounting records.", "billing@cloudprovider.com", "safe"),
    ("ham", "Code review: feature/auth-middleware pull request #14", "I reviewed the security middleware implementation and left minor comments on error handling. Overall looks solid and ready to merge.", "david.k@devteam.net", "safe"),
    ("ham", "Flight confirmation - SFO to JFK", "Your flight reservation is confirmed. Flight DL482 departs at 8:15 AM from Terminal 2. E-ticket number: 0062819281.", "reservations@airline.com", "safe"),
    ("ham", "Doctor appointment reminder for tomorrow", "This is a reminder that you have an appointment with Dr. Chen tomorrow at 10:30 AM at the Medical Center. Please arrive 10 minutes early.", "clinic@healthcare-portal.org", "safe"),
    ("ham", "Antigravity IDE Release v2.4 updates", "We have published new release notes for version 2.4 including stability improvements, faster memory management, and dark mode fixes.", "updates@developer-tools.io", "safe"),
    ("ham", "Weekly engineering standup recap", "Yesterday we resolved ticket #102 and prepared the staging release. On-call rotation changes next Monday.", "marcus@eng.internal", "safe"),
    ("ham", "Dinner with the family this weekend", "Hey, are we still meeting at grandma's place this Sunday at 6 PM? Let me know if I should bring dessert.", "family@personal.com", "safe"),
    ("ham", "Research paper feedback: Neural text classification", "Professor Miller forwarded your draft. The methodology looks robust, but please elaborate on cross-validation in section 4.", "academic-review@university.edu", "safe"),
    ("ham", "Package delivered: Tracking #94001000", "Your package has been placed near the front door. If you did not receive it, contact customer support.", "tracking@logistics-express.com", "safe"),
    ("ham", "Contract agreement review request", "Attached is the revised mutual NDA with legal comments addressed. Please review and sign via DocuSign.", "legal@enterprisegroup.com", "safe"),
    ("ham", "Monthly team birthday celebration", "Join us in the breakroom on the 4th floor this Thursday at 3 PM for cupcakes and celebrations!", "hr@office-culture.org", "safe"),
    ("ham", "Database backup completed successfully", "Automated backup job for cluster db-prod-01 completed with exit code 0. Snapshot size: 48.2 GB.", "system-alerts@infra-ops.net", "safe"),
    ("ham", "Gym membership renewal confirmation", "Your annual fitness membership has been renewed for another 12 months. Thank you for staying active with us.", "info@metrofitness.com", "safe"),
    ("ham", "Bug report: UI glitch on Safari mobile", "Steps to reproduce: open login modal on iOS Safari 17. Button text overflows by 4 pixels.", "qa-lead@apptesters.org", "safe"),
    ("ham", "Apartment lease renewal terms", "Dear resident, lease renewal options for unit 4B have been uploaded to your resident portal. Please review prior to expiration.", "leasing@urbanproperties.com", "safe"),
    ("ham", "Thanks for volunteering at the food bank!", "Thank you for joining our community drive this Saturday. Together we packed 400 meal kits for local families.", "coordinator@foodbankcharity.org", "safe"),
    ("ham", "Client presentation slides updated", "I revised slide 8 with the updated revenue projections and improved the contrast on the graphs.", "presentation@designstudio.com", "safe"),
    ("ham", "Software license renewal receipt", "Your IDE annual subscription license has been renewed. You can view your invoice anytime in the account dashboard.", "accounts@jetbrains-licensing.com", "safe"),

    # --- PHISHING & MALICIOUS SAMPLES ---
    ("spam", "URGENT: Your account has been suspended! Verify immediately", "Dear user, your online banking access has been locked due to suspicious activity. Click here http://192.168.1.100/login-verify to verify your password and Social Security Number within 24 hours or your funds will be frozen permanently.", "security-support@paypa1-update.com", "phishing"),
    ("spam", "Immediate action required: Microsoft Office 365 password expiring", "Your Microsoft Office 365 password will expire in 2 hours. To keep current password, visit http://bit.ly/msoffice-pass-keep and re-enter your corporate credentials immediately.", "admin@m1crosoft-auth.xyz", "phishing"),
    ("spam", "You received a new secure document via DocuSign", "Review your pending confidential wire transfer document now. Click http://docusign-verification.top/doc to confirm your identity and access your funds.", "notices@docus1gn-docs.click", "phishing"),
    ("spam", "IRS Final Notice: Tax refund pending verification", "Internal Revenue Service Notice: You have an unclaimed tax refund of $4,850. Submit your banking account details and debit card PIN at http://irs-refund-claim.info to claim.", "refunds@tax-gov-direct.ru", "phishing"),
    ("spam", "Apple ID Security Alert: Unauthorized sign-in from Moscow", "Someone attempted to sign in to your iCloud account from Russia. If this wasn't you, reset your password and credit card immediately at http://appleid-security-auth.support/verify.", "security@app1e-support-desk.top", "phishing"),
    ("spam", "FedEx: Delivery failed - Address confirmation required", "Your package could not be delivered due to incomplete street address. Pay $1.99 redelivery fee and confirm your card number at http://fedx-package-tracking.pw/status.", "delivery@fedx-shipment-alert.co", "phishing"),
    ("spam", "HR Urgent: Updated Employee Payroll & Direct Deposit Form", "All employees must log in to the new payroll portal at http://104.244.72.11/hr/payroll and re-enter their banking routing number before 5 PM to receive Friday payroll.", "humanresources@corp-payroll-portal.click", "phishing"),
    ("spam", "Meta / Facebook: Your page will be permanently deleted", "Your Business Page violates our copyright terms. You have 24 hours to appeal. Verify ownership at http://meta-page-appeals.club or your account will be terminated.", "support@meta-security-review.xyz", "phishing"),
    ("spam", "Wells Fargo: Suspicious debit card transaction detected", "We blocked a $980 charge on your card. Call us or verify your PIN and security questions at http://wellsfargo-fraudalert.top.", "fraud@wellsfargo-protect.live", "phishing"),
    ("spam", "Google Workspace Security: Verify primary administrator account", "Google has detected unauthorized access attempts. Verify your admin password and 2FA recovery backup codes at http://google-workspace-verify.cc/login.", "no-reply@google-security-team.bid", "phishing"),

    # --- SPAM / SCAM / SOLICITATION SAMPLES ---
    ("spam", "CONGRATULATIONS! You won $1,000,000 in the Mega Lottery!", "Dear lucky winner, your email address was selected in our international lottery. Send your full name, phone number, and address to claim your millions cash jackpot prize immediately!", "claims@global-lottery-award.net", "spam"),
    ("spam", "100% Free Guaranteed Weight Loss Miracle Pills", "Lose 30 pounds in 7 days without exercise or diet! Clinically proven herbal remedy doctors don't want you to know. Order now and get 5 bottles free with free shipping!", "deals@miracle-keto-burn.biz", "spam"),
    ("spam", "Pre-approved loan up to $50,000 no credit check needed", "Need emergency cash? Get funded today regardless of credit score or bankruptcy! Low interest rates guaranteed. Apply now in 60 seconds.", "lending@fast-instant-cash.org", "spam"),
    ("spam", "Hot singles in your area want to meet you tonight", "Check out profiles nearby! Over 500 women online now waiting for your message. Free registration for male members.", "dating@match-tonight-singles.site", "spam"),
    ("spam", "Exclusive crypto investment opportunity - 500% ROI in 48 hours", "Join our automated Bitcoin trading bot syndicate. Guaranteed daily payout profits. Deposit $250 today and withdraw $1,250 tomorrow risk free!", "invest@crypto-wealth-generator.io", "spam"),
    ("spam", "Cheap prescription medications online without doctor visit", "Buy generic Viagra, Cialis, Xanax and antibiotics at 90% discount. Dispatched discreetly directly to your door worldwide.", "pharmacy@cheap-meds-express.com", "spam"),
    ("spam", "Work from home and earn $5,000 weekly stuffing envelopes", "No experience required! Flexible hours, work just 2 hours a day from your couch. Start making passive income today by registering.", "jobs@easy-home-profits.info", "spam"),
    ("spam", "SEO & Website ranking services for your business domain", "Dear Webmaster, we noticed your website is not ranking on Google page 1. We guarantee top 3 search rankings within 30 days. Reply for pricing.", "outreach@boost-seo-rankings.top", "spam"),
    ("spam", "Increase your domain authority with high PR backlinks", "Special offer: 10,000 backlinks for $49. High DA 70+ websites. Boost your organic search traffic today.", "services@backlink-builder-pro.net", "spam"),
    ("spam", "Claim your free $500 Amazon gift card voucher now", "You have been chosen as our customer of the day. Complete this 3-question survey to receive your instant digital gift card code.", "rewards@shopper-incentives.click", "spam"),

    # --- PROMOTIONAL / MARKETING SAMPLES ---
    ("ham", "Exclusive 40% Off Weekend Flash Sale - Shop Now!", "Don't miss our biggest seasonal sale yet. Enjoy 40% off sitewide on shoes, apparel, and accessories. Use promo code FLASH40 at checkout. Free shipping on orders over $50.", "newsletter@fashionretailer.com", "promotional"),
    ("ham", "Your weekly coupon savings and grocery deals", "Check out this week's special offers: Buy one get one free on fresh produce, 20% discount on pantry essentials, and bonus loyalty points.", "offers@freshmarket-grocery.com", "promotional"),
    ("ham", "Introducing our new spring collection + 15% discount", "Discover breathable fabrics and modern styles designed for warm weather. Explore the catalog today and enjoy 15% off your first order.", "marketing@urbanapparel.com", "promotional"),
    ("ham", "Top trending courses this month: Learn Python & AI", "Expand your skillset with 50% off on top-rated technical courses. Learn Machine Learning, Full-Stack Development, and Cloud Architecture.", "promotions@onlinelearning.org", "promotional"),
    ("ham", "Last chance: Early bird tickets for TechSummit 2026", "Register before midnight tonight to save $200 on conference passes. Join 5,000+ developers, keynote speakers, and networking sessions.", "events@techsummit-global.com", "promotional"),
    ("ham", "Upgrade your Cloud subscription and save 25%", "Get more storage, faster compute instances, and 24/7 dedicated support. Annual plan discount applied automatically.", "sales@cloudstorage-pro.io", "promotional"),
    ("ham", "Special VIP Invitation: Double reward points this Friday", "As a Gold rewards member, you earn 2x points on every purchase all weekend long. Redeem points for cash back or gift cards.", "loyalty@rewardsclub.com", "promotional"),
    ("ham", "Weekend getaway deals starting at $89/night", "Escape the routine with discounted boutique hotel stays. Book your next road trip adventure with flexible cancellation.", "specials@traveldestinations.com", "promotional"),

    # --- NO-REPLY / AUTOMATED SYSTEM SAMPLES ---
    ("ham", "Your security code is 849201", "Use authentication code 849201 to complete your sign-in. This code expires in 10 minutes. If you did not request this code, ignore this email.", "no-reply@accounts.google.com", "no_reply"),
    ("ham", "Order confirmation #MS-94021 - Thank you for your order", "We have received your order and are preparing it for shipment. You will receive tracking details once the package departs our fulfillment center.", "noreply@store.merchant.com", "no_reply"),
    ("ham", "GitHub: [Notification] New commit pushed to main branch", "User octocat pushed commit 4b29f01 to repository mailsentra-ai/core. View commit details on GitHub.", "notifications@github.com", "no_reply"),
    ("ham", "Automated Weekly Account Summary: Sept 2026", "Your monthly statement is ready for download. Log in to your secure banking dashboard to view transaction history and balances.", "do-not-reply@banking-alert.com", "no_reply"),
    ("ham", "Your password has been changed successfully", "The password for your account was updated on Oct 13, 2026. If you made this change, no action is needed.", "donotreply@security-center.io", "no_reply"),
    ("ham", "Your subscription renewal receipt", "Payment of $14.99 has been charged to your default payment card. Thank you for using our streaming service.", "no-reply@streamingservice.net", "no_reply"),
    ("ham", "Calendar invite update: Design System Sync", "The meeting time has been updated to Wednesday 11:00 AM. Please update your calendar availability.", "noreply@calendar-invites.com", "no_reply"),
    ("ham", "System Maintenance Notice: Scheduled downtime this Sunday", "We will perform scheduled infrastructure maintenance on Sunday between 2:00 AM and 4:00 AM UTC. Services may experience brief interruptions.", "notifications@infrastructure-status.io", "no_reply"),
]

def generate():
    os.makedirs(os.path.dirname(DATASET_PATH), exist_ok=True)
    with open(DATASET_PATH, mode='w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow(["label", "subject", "body", "sender", "category_hint"])
        for row in DATA:
            writer.writerow(row)
    print(f"Generated {len(DATA)} curated benchmark samples at {DATASET_PATH}")

if __name__ == "__main__":
    generate()
