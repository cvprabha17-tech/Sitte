import { Check, Copy, ExternalLink, Github, Linkedin, Save } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { useNotes } from '../context/NotesContext';
import { formatShortDate, isValidHttpUrl } from '../utils/noteUtils';

export function SubmissionLinksPanel() {
  const { projectLinks, saveProjectLinks } = useNotes();
  const [githubUrl, setGithubUrl] = useState(projectLinks.githubUrl);
  const [linkedinUrl, setLinkedinUrl] = useState(projectLinks.linkedinUrl);
  const [error, setError] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);
  const [copiedField, setCopiedField] = useState<'github' | 'linkedin' | null>(null);

  useEffect(() => {
    setGithubUrl(projectLinks.githubUrl);
    setLinkedinUrl(projectLinks.linkedinUrl);
  }, [projectLinks]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (!isValidHttpUrl(githubUrl)) {
      setError('Please enter a valid GitHub URL starting with http:// or https://.');
      return;
    }

    if (!isValidHttpUrl(linkedinUrl)) {
      setError('Please enter a valid LinkedIn post URL starting with http:// or https://.');
      return;
    }

    setError('');
    saveProjectLinks({ githubUrl, linkedinUrl });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  const copyToClipboard = async (value: string, field: 'github' | 'linkedin') => {
    if (!value.trim()) return;
    try {
      await navigator.clipboard.writeText(value.trim());
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <section
      aria-labelledby="submission-links-heading"
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h2
            id="submission-links-heading"
            className="font-display text-base font-semibold text-slate-900 dark:text-slate-100"
          >
            Project Submission Links
          </h2>
          <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
            Save your GitHub repository and LinkedIn post links directly to Local Storage on this dashboard.
          </p>
        </div>

        {projectLinks.updatedAt && (
          <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
            Saved {formatShortDate(projectLinks.updatedAt)}
          </span>
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300"
          >
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* GitHub Repository URL */}
          <div>
            <label
              htmlFor="github-repo-url"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
            >
              GitHub Repository Link
            </label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1 min-w-0">
                <Github className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="github-repo-url"
                  type="url"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/username/notes-app"
                  className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              {githubUrl.trim() && isValidHttpUrl(githubUrl) && (
                <>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(githubUrl, 'github')}
                    aria-label="Copy GitHub link"
                    title="Copy GitHub link"
                    className="w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-800 inline-flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 shrink-0"
                  >
                    {copiedField === 'github' ? (
                      <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                  <a
                    href={githubUrl.trim()}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Open GitHub repository"
                    title="Open GitHub repository"
                    className="w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-800 inline-flex items-center justify-center text-slate-500 hover:text-blue-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-blue-400 dark:hover:bg-slate-800 shrink-0"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </>
              )}
            </div>
          </div>

          {/* LinkedIn Post URL */}
          <div>
            <label
              htmlFor="linkedin-post-url"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
            >
              LinkedIn Post Link
            </label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1 min-w-0">
                <Linkedin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="linkedin-post-url"
                  type="url"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  placeholder="https://www.linkedin.com/posts/..."
                  className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              {linkedinUrl.trim() && isValidHttpUrl(linkedinUrl) && (
                <>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(linkedinUrl, 'linkedin')}
                    aria-label="Copy LinkedIn link"
                    title="Copy LinkedIn link"
                    className="w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-800 inline-flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 shrink-0"
                  >
                    {copiedField === 'linkedin' ? (
                      <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                  <a
                    href={linkedinUrl.trim()}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Open LinkedIn post"
                    title="Open LinkedIn post"
                    className="w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-800 inline-flex items-center justify-center text-slate-500 hover:text-blue-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-blue-400 dark:hover:bg-slate-800 shrink-0"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 pt-1">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {savedNotice ? 'Links saved to Local Storage.' : 'Stored locally in your browser.'}
          </span>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            {savedNotice ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
            <span>{savedNotice ? 'Saved' : 'Save Links'}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
