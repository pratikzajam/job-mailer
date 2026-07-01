import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Mail, Sparkles, ShieldCheck, Zap, FileText, Send, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui';

export const Login: React.FC = () => {
  const { isAuthenticated, isLoading, login } = useAuth();

  if (isLoading) {
    return null;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const features = [
    {
      icon: Mail,
      title: 'Official Gmail API Integration',
      description: 'Sends directly from your personal Google account. No third-party SMTP servers or spam flag risks.',
    },
    {
      icon: Zap,
      title: 'Smart Variable Templates',
      description: 'Automatically personalize names, companies, and job positions in seconds with custom delay pacing.',
    },
    {
      icon: FileText,
      title: 'PDF Resume Attachments',
      description: 'Upload multiple resume versions and attach the perfect tailored PDF to each recruiter email.',
    },
    {
      icon: ShieldCheck,
      title: '100% Personal & Secure',
      description: 'Your OAuth tokens are AES-256 encrypted. Every single email can be reviewed before it leaves your outbox.',
    },
  ];

  return (
    <div className="relative min-h-screen flex flex-col justify-between bg-gradient-to-br from-gray-900 via-gray-950 to-indigo-950 text-white overflow-hidden selection:bg-purple-500 selection:text-white">
      {/* Background Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-purple-600/30 via-indigo-600/20 to-pink-500/10 blur-[130px] pointer-events-none rounded-full animate-pulse" />
      <div className="absolute bottom-10 right-10 w-[400px] h-[400px] bg-purple-900/20 blur-[120px] pointer-events-none rounded-full" />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-6 md:px-12 py-6 border-b border-white/10 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 shadow-lg shadow-purple-500/30">
            <Mail className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent">
            JobMailer
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-purple-500/20 px-2.5 py-0.5 text-xs font-semibold text-purple-300 border border-purple-500/30">
            <Sparkles className="w-3 h-3" /> Personal SaaS
          </span>
        </div>
        <div className="text-xs text-gray-400 hidden sm:block">
          Built for high-converting job applications
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-12 md:py-20 max-w-5xl mx-auto text-center w-full self-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-md text-xs font-medium text-purple-300 mb-8 animate-fade-in">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          Stop sending cold applications manually — Automate with precision
        </div>

        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight max-w-4xl leading-[1.1] animate-fade-in-up">
          Land your dream job with{' '}
          <span className="bg-gradient-to-r from-purple-400 via-indigo-300 to-pink-400 bg-clip-text text-transparent">
            personalized
          </span>{' '}
          outreach.
        </h1>

        <p className="mt-6 text-base sm:text-lg text-gray-300 max-w-2xl leading-relaxed animate-fade-in-up stagger-1">
          Automate sending highly tailored job application emails directly from your personal Gmail account. Set custom delays, attach tailored resumes, and track every recruiter reply.
        </p>

        {/* CTA Login Box */}
        <div className="mt-10 p-8 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-2xl max-w-md w-full animate-fade-in-up stagger-2">
          <div className="flex flex-col items-center gap-4">
            <Button
              onClick={login}
              size="lg"
              leftIcon={
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
              }
              rightIcon={<ArrowRight className="w-4 h-4 text-gray-500 shrink-0" />}
              className="w-full py-4 text-base font-semibold bg-white text-gray-900 hover:bg-gray-100 hover:scale-[1.02] shadow-xl shadow-white/10 transition-all border-none"
            >
              Continue with Google
            </Button>

            <p className="text-xs text-gray-400 mt-2">
              Requests Gmail send permission (<code className="text-purple-300">gmail.send</code>) to dispatch emails on your behalf.
            </p>
          </div>
        </div>

        {/* Feature Grid */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full text-left">
          {features.map((f, idx) => {
            const Icon = f.icon;
            return (
              <div
                key={idx}
                className="p-6 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 hover:bg-white/[0.07] transition-all group"
              >
                <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center text-purple-400 mb-4 group-hover:scale-110 transition-transform">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-white text-base mb-2">{f.title}</h3>
                <p className="text-xs text-gray-400 leading-relaxed">{f.description}</p>
              </div>
            );
          })}
        </div>
      </main>

      <footer className="relative z-10 py-6 px-6 text-center text-xs text-gray-500 border-t border-white/5">
        &copy; {new Date().getFullYear()} JobMailer &bull; Developed with love by Pratik Zajam &bull; All data stays on your local server.
      </footer>
    </div>
  );
};
