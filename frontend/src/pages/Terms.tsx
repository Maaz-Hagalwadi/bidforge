import { Link } from 'react-router-dom';
import { LegalPage, type LegalSection } from '@/components/landing/LegalPage';

const SECTIONS: LegalSection[] = [
  {
    id: 'about',
    title: 'About BidForge',
    body: (
      <p>
        BidForge is an online marketplace that connects clients who need work done with freelancers who provide it.
        BidForge provides the tools — job posts, bidding, contracts, milestone escrow, messaging and dispute
        resolution — but is not a party to the agreement between a client and a freelancer.
      </p>
    ),
  },
  {
    id: 'accounts',
    title: 'Your account',
    body: (
      <ul>
        <li>You must provide accurate information and keep it up to date.</li>
        <li>You are responsible for keeping your login credentials secure and for all activity on your account.</li>
        <li>Each person may hold one account per role. Accounts may not be shared, sold or transferred.</li>
      </ul>
    ),
  },
  {
    id: 'jobs-and-bids',
    title: 'Jobs, bids and contracts',
    body: (
      <ul>
        <li>Clients must describe jobs honestly and only post work they intend to hire for.</li>
        <li>Freelancers must bid only on work they are able to deliver, at the price and timeline they propose.</li>
        <li>Accepting a bid creates a contract between the client and the freelancer on the terms of the job and the bid.</li>
      </ul>
    ),
  },
  {
    id: 'payments',
    title: 'Milestones and escrow payments',
    body: (
      <>
        <p>
          Clients fund each milestone before work on it begins. Funds are held in escrow and released to the freelancer
          when the client approves the submitted work. Clients may request revisions instead of approving.
        </p>
        <p>
          Payments are processed by our payment provider. Creating an account is free and there are no subscription
          fees. Any fees that apply to a transaction will be shown before you confirm it.
        </p>
      </>
    ),
  },
  {
    id: 'disputes',
    title: 'Disputes',
    body: (
      <p>
        If a client and freelancer cannot agree, either party can open a dispute on the contract. A BidForge
        administrator will review the contract, messages and submitted work, and decide how escrowed funds for the
        disputed milestone are handled. Both parties agree to cooperate in good faith during this process.
      </p>
    ),
  },
  {
    id: 'acceptable-use',
    title: 'Acceptable use',
    body: (
      <>
        <p>You agree not to:</p>
        <ul>
          <li>Post illegal, fraudulent, harassing or misleading content.</li>
          <li>Ask for or make payments outside BidForge to avoid escrow.</li>
          <li>Upload malware or try to disrupt or gain unauthorized access to the platform.</li>
          <li>Infringe anyone’s intellectual property or privacy.</li>
        </ul>
        <p>We may suspend or remove accounts that break these rules.</p>
      </>
    ),
  },
  {
    id: 'ai',
    title: 'AI features',
    body: (
      <p>
        AI tools (such as description and proposal generation or price suggestions) produce suggestions only. You are
        responsible for reviewing anything you publish or send, and AI output may be inaccurate.
      </p>
    ),
  },
  {
    id: 'ip',
    title: 'Content and intellectual property',
    body: (
      <p>
        You keep ownership of the content you post. You give BidForge permission to display it as needed to operate the
        service. Ownership of work delivered under a contract transfers from the freelancer to the client once the
        corresponding milestone is paid, unless the parties agree otherwise in writing.
      </p>
    ),
  },
  {
    id: 'liability',
    title: 'Disclaimers and liability',
    body: (
      <p>
        BidForge is provided “as is”. We do not guarantee the quality, safety or legality of jobs posted or work
        delivered by users. To the extent permitted by law, BidForge is not liable for indirect or consequential
        losses arising from your use of the platform.
      </p>
    ),
  },
  {
    id: 'changes',
    title: 'Changes and termination',
    body: (
      <p>
        We may update these terms from time to time; continued use after changes means you accept them. You can stop
        using BidForge at any time. Our <Link to="/privacy" className="text-secondary font-semibold hover:underline">Privacy Policy</Link>{' '}
        explains how we handle your data.
      </p>
    ),
  },
];

export default function Terms() {
  return (
    <LegalPage
      title="Terms of Service"
      intro="These terms govern your use of BidForge. By creating an account or using the platform, you agree to them."
      updated="November 25, 2026"
      sections={SECTIONS}
    />
  );
}
