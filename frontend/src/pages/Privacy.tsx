import { LegalPage, type LegalSection } from '@/components/landing/LegalPage';

const SECTIONS: LegalSection[] = [
  {
    id: 'information-we-collect',
    title: 'Information we collect',
    body: (
      <>
        <p>We collect the information needed to run the marketplace:</p>
        <ul>
          <li><strong>Account details</strong> — your name, email address, role (client or freelancer), profile photo and a securely hashed password. If you sign in with Google, we receive your name, email and Google account ID.</li>
          <li><strong>Profile and portfolio</strong> — skills, portfolio items and any other details you add to your profile.</li>
          <li><strong>Marketplace activity</strong> — jobs you post, bids you place, contracts, milestones, reviews and disputes.</li>
          <li><strong>Messages and files</strong> — chat messages and files you upload or share in contracts.</li>
          <li><strong>Payment records</strong> — milestone funding and release records. Card details are handled by our payment processor (Stripe) and are never stored on our servers.</li>
          <li><strong>Login activity</strong> — when you sign in, we record the sign-in method, IP address, approximate location (city and country) and browser user agent to help keep accounts secure.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'how-we-use-it',
    title: 'How we use your information',
    body: (
      <ul>
        <li>To create and secure your account, including email verification, one-time codes and password resets.</li>
        <li>To show your jobs, bids and profile to other users as the marketplace requires.</li>
        <li>To process escrow payments and keep records of milestones.</li>
        <li>To deliver notifications and messages in real time.</li>
        <li>To detect suspicious sign-ins, prevent abuse and resolve disputes.</li>
        <li>To provide optional AI features when you choose to use them.</li>
      </ul>
    ),
  },
  {
    id: 'sharing',
    title: 'How information is shared',
    body: (
      <>
        <p>We do not sell your personal information. We share it only as needed to operate BidForge:</p>
        <ul>
          <li><strong>Other users</strong> — clients see freelancers’ profiles and bids; freelancers see job posts and the client’s name. Contract parties see each other’s messages and files.</li>
          <li><strong>Service providers</strong> — Stripe (payments), Resend (transactional email), Google (if you use Google sign-in), Groq (AI features, only the text you submit to an AI tool) and our file storage provider.</li>
          <li><strong>Administrators</strong> — BidForge admins can access account and contract data to moderate the platform and resolve disputes.</li>
          <li><strong>Legal reasons</strong> — when required by law or to protect the rights and safety of our users.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'storage',
    title: 'Cookies and local storage',
    body: (
      <p>
        BidForge stores sign-in tokens in your browser’s session and local storage so you stay logged in, and remembers
        preferences such as light or dark theme. We do not use advertising or third-party tracking cookies.
      </p>
    ),
  },
  {
    id: 'retention',
    title: 'Data retention and security',
    body: (
      <>
        <p>
          We keep your information for as long as your account is active, and afterwards only as long as needed for
          legal, accounting or dispute-resolution purposes. Short-lived security data (such as one-time codes and
          password reset links) expires automatically within minutes.
        </p>
        <p>
          Passwords are hashed, connections are encrypted, and access tokens expire after a short time. No system is
          perfectly secure, but we work to protect your information.
        </p>
      </>
    ),
  },
  {
    id: 'your-rights',
    title: 'Your choices and rights',
    body: (
      <ul>
        <li>Update your profile and notification preferences at any time in Settings.</li>
        <li>Request a copy of your data, or ask us to correct or delete it, by contacting us.</li>
        <li>Choose not to use AI features — they only run when you ask them to.</li>
      </ul>
    ),
  },
  {
    id: 'changes',
    title: 'Changes to this policy',
    body: (
      <p>
        We may update this policy as BidForge evolves. When we make significant changes, we will update the date at the
        top of this page and, where appropriate, notify you.
      </p>
    ),
  },
];

export default function Privacy() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro="This policy explains what information BidForge collects, how we use it, and the choices you have."
      updated="November 25, 2026"
      sections={SECTIONS}
    />
  );
}
