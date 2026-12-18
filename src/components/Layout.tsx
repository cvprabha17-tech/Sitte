import { Menu, Plus } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';

interface LayoutProps {
  children: ReactNode;
}

function getBreadcrumbLabel(pathname: string, search: string): string {
  const params = new URLSearchParams(search);
  const category = params.get('category');

  if (pathname === '/') {
    return category && category !== 'All' ? `Dashboard / ${category}` : 'Dashboard / All Notes';
  }
  if (pathname === '/pinned') return 'Workspace / Pinned Notes';
  if (pathname === '/archive') return 'Workspace / Archive';
  if (pathname === '/notes/new') return 'Notes / Create Note';
  if (pathname.endsWith('/edit')) return 'Notes / Edit Note';
  if (pathname.startsWith('/notes/')) return 'Notes / Note Detail';
  return 'Workspace';
}

export function Layout({ children }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const breadcrumb = getBreadcrumbLabel(location.pathname, location.search);
  const isEditorRoute =
    location.pathname === '/notes/new' || location.pathname.endsWith('/edit');

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 -ml-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <nav aria-label="Breadcrumb" className="min-w-0">
              <span className="text-sm font-medium text-slate-600 dark:text-slate-300 truncate block">
                {breadcrumb}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {!isEditorRoute && (
              <Link
                to="/notes/new"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>Create Note</span>
              </Link>
            )}
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
