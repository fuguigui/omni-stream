import { Bug } from 'lucide-react';

const ISSUE_URL = 'https://github.com/fuguigui/omni-stream/issues/new';

export const ReportIssueButton = () => {
  return (
    <button
      onClick={() => window.open(ISSUE_URL, '_blank', 'noopener,noreferrer')}
      className="fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold bg-white text-black hover:bg-white/90 transition-colors shadow-lg"
      title="Report an issue on GitHub"
    >
      <Bug size={16} /> Report Issue
    </button>
  );
};
