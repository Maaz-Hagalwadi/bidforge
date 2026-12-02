import { Link } from 'react-router-dom';
import { BidForgeLogo } from '@/components/ui/BidForgeLogo';

export function PublicFooter() {
  return (
    <footer className="bg-white border-t border-slate-200 text-slate-500">
      <div className="max-w-8xl mx-auto px-6 py-14">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-12">
          <div className="col-span-2">
            <BidForgeLogo variant="dark" />
            <p className="text-sm text-slate-500 mt-3 leading-relaxed max-w-xs">
              A freelance marketplace with milestone escrow, real-time collaboration and AI tools built in.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-4">Platform</h4>
            <ul className="flex flex-col gap-2.5 text-sm">
              <li><Link to="/browse" className="text-slate-500 hover:text-secondary transition-colors">Browse Jobs</Link></li>
              <li><Link to="/register?role=CLIENT" className="text-slate-500 hover:text-secondary transition-colors">Post a Job</Link></li>
              <li><Link to="/#product" className="text-slate-500 hover:text-secondary transition-colors">Product</Link></li>
              <li><Link to="/#how-it-works" className="text-slate-500 hover:text-secondary transition-colors">How It Works</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-4">Account</h4>
            <ul className="flex flex-col gap-2.5 text-sm">
              <li><Link to="/login" className="text-slate-500 hover:text-secondary transition-colors">Log In</Link></li>
              <li><Link to="/register" className="text-slate-500 hover:text-secondary transition-colors">Sign Up</Link></li>
              <li><Link to="/register?role=FREELANCER" className="text-slate-500 hover:text-secondary transition-colors">Join as Freelancer</Link></li>
              <li><Link to="/#faq" className="text-slate-500 hover:text-secondary transition-colors">FAQ</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-200 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-slate-400">© {new Date().getFullYear()} BidForge. All rights reserved.</p>
          <div className="flex items-center gap-5 text-xs">
            <Link to="/privacy" className="text-slate-400 hover:text-secondary transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="text-slate-400 hover:text-secondary transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
