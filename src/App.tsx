import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  ArrowRight, 
  ChevronRight, 
  Plus, 
  X, 
  BrainCircuit,
  Loader2,
  ExternalLink,
  BookOpen,
  Code,
  Calendar,
  Clock,
  LayoutDashboard,
  LogOut,
  Moon,
  Sun,
  Mail,
  User,
  TrendingUp,
  DollarSign,
  Briefcase,
  AlertCircle,
  MessageSquare
} from 'lucide-react';
import { cn } from './lib/utils';
import { analyzeCareerPaths, UserProfile, CareerAnalysisResponse, CareerPath } from './services/geminiService';
import { AIChatbot } from './components/AIChatbot';

// --- Components ---

const Button = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'outline' | 'ghost', size?: 'sm' | 'md' | 'lg', type?: 'button' | 'submit' | 'reset' }>(
  ({ className, variant = 'primary', size = 'md', type = 'button', ...props }, ref) => {
    const variants = {
      primary: 'bg-foreground text-background hover:opacity-90 active:scale-[0.98] brutal-shadow-sm',
      secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80 brutal-shadow-sm',
      outline: 'border-2 border-foreground bg-transparent hover:bg-foreground hover:text-background brutal-shadow-sm',
      ghost: 'bg-transparent hover:bg-secondary'
    };
    const sizes = {
      sm: 'px-3 py-1.5 text-xs font-bold uppercase tracking-wider',
      md: 'px-6 py-3 text-sm font-bold uppercase tracking-widest',
      lg: 'px-10 py-5 text-lg font-black uppercase tracking-[0.2em]'
    };
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          'inline-flex items-center justify-center transition-all disabled:opacity-50 disabled:pointer-events-none brutal-border',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);

const Card = ({ children, className, brutal = true }: { children: React.ReactNode, className?: string, brutal?: boolean }) => (
  <div className={cn(
    "bg-card text-card-foreground p-6",
    brutal && "brutal-border brutal-shadow",
    className
  )}>
    {children}
  </div>
);

const Badge = ({ children, className }: { children: React.ReactNode, className?: string }) => (
  <span className={cn("px-3 py-1 text-[10px] font-black uppercase tracking-widest border-2 border-foreground bg-foreground text-background", className)}>
    {children}
  </span>
);

// --- Main App ---

export default function App() {
  const [view, setView] = useState<'landing' | 'login' | 'onboarding' | 'dashboard'>('landing');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("Initializing AI Engine...");
  const [results, setResults] = useState<CareerAnalysisResponse | null>(null);
  const [selectedCareer, setSelectedCareer] = useState<CareerPath | null>(null);
  
  const [formData, setFormData] = useState<UserProfile>({
    name: '',
    email: '',
    skills: [],
    interests: ''
  });

  // Force light/dark mode based on state
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

  const handleStart = () => setView('login');
  
  const handleLoginSubmit = (data: { name: string, email: string }) => {
    setFormData(prev => ({ ...prev, ...data }));
    setView('onboarding');
  };

  const handleOnboardingSubmit = async (data: Partial<UserProfile>) => {
    setLoading(true);
    setLoadingMessage("Analyzing your profile...");
    const updatedProfile = { ...formData, ...data };
    setFormData(updatedProfile);
    
    const messages = [
      "Analyzing your unique skill set...",
      "Matching with current market trends...",
      "Calculating salary benchmarks...",
      "Building your personalized roadmap...",
      "Finding the best learning resources...",
      "Almost there! Finalizing results..."
    ];

    let msgIndex = 0;
    const interval = setInterval(() => {
      setLoadingMessage(messages[msgIndex]);
      msgIndex = (msgIndex + 1) % messages.length;
    }, 2000);

    try {
      const result = await analyzeCareerPaths(updatedProfile);
      setResults(result);
      setView('dashboard');
      if (result.careerPaths.length > 0) {
        setSelectedCareer(result.careerPaths[0]);
      }
    } catch (error) {
      console.error(error);
      alert("Analysis failed. Please check your connection and try again.");
    } finally {
      clearInterval(interval);
      setLoading(false);
    }
  };

  const navigateToLanding = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (view !== 'landing') {
      console.log('Navigating to landing from view:', view);
      setView('landing');
    }
  };

  return (
    <div className={cn("min-h-screen flex flex-col selection:bg-foreground selection:text-background")}>
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 border-b-4 border-foreground bg-background/90 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <button 
            type="button"
            className="flex items-center gap-3 cursor-pointer group outline-none" 
            onClick={navigateToLanding}
          >
            <div className="w-10 h-10 bg-foreground flex items-center justify-center text-background brutal-border group-hover:rotate-12 transition-transform">
              <Sparkles size={20} />
            </div>
            <span className="text-2xl font-black tracking-tighter uppercase font-display">SkillSync</span>
          </button>
          
          <div className="flex items-center gap-6">
            <button 
              type="button"
              onClick={() => setIsChatOpen(!isChatOpen)}
              className="w-10 h-10 flex items-center justify-center brutal-border hover:bg-secondary transition-colors relative"
              title="AI Assistant"
            >
              <MessageSquare size={20} />
              {isChatOpen && (
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-foreground rounded-full border-2 border-background" />
              )}
            </button>
            <button 
              type="button"
              onClick={toggleDarkMode}
              className="w-10 h-10 flex items-center justify-center brutal-border hover:bg-secondary transition-colors"
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            {(view === 'dashboard' || view === 'onboarding') && (
              <div className="flex items-center gap-2 sm:gap-4">
                <div className="flex items-center gap-2 px-2 sm:px-3 py-1.5 brutal-border bg-secondary text-[10px] sm:text-xs font-black uppercase">
                  <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-foreground text-background flex items-center justify-center">
                    <User size={12} className="sm:size-14" />
                  </div>
                  <span className="hidden sm:inline">{formData.name}</span>
                </div>
                <Button variant="outline" size="sm" onClick={navigateToLanding} className="px-2 sm:px-4 gap-2">
                  <LogOut size={14} />
                  <span className="hidden sm:inline">Exit</span>
                </Button>
              </div>
            )}
          </div>
        </div>
      </nav>

      <main className="flex-1 pt-32 pb-20 px-6 max-w-7xl mx-auto w-full">
        <AnimatePresence mode="wait">
          {loading && (
            <LoadingView key="loading" message={loadingMessage} />
          )}

          {!loading && view === 'landing' && (
            <LandingView key="landing" onStart={handleStart} />
          )}

          {!loading && view === 'login' && (
            <LoginView 
              key="login" 
              initialData={{ name: formData.name, email: formData.email }}
              onLogin={handleLoginSubmit} 
              onBack={navigateToLanding}
            />
          )}
          
          {!loading && view === 'onboarding' && (
            <OnboardingView 
              key="onboarding" 
              initialData={formData}
              onSubmit={handleOnboardingSubmit}
              loading={loading}
            />
          )}

          {!loading && view === 'dashboard' && results && (
            <DashboardView 
              key="dashboard" 
              results={results} 
              selectedCareer={selectedCareer}
              setSelectedCareer={setSelectedCareer}
              userProfile={formData}
            />
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="border-t-4 border-foreground py-10 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-6">
          <div className="text-sm font-black uppercase tracking-widest">© 2026 SkillSync AI</div>
          <div className="flex gap-8 text-xs font-bold uppercase tracking-widest opacity-60">
            <a href="#" className="hover:opacity-100">Privacy</a>
            <a href="#" className="hover:opacity-100">Terms</a>
            <a href="#" className="hover:opacity-100">Contact</a>
          </div>
        </div>
      </footer>
      <AIChatbot profile={formData} isOpen={isChatOpen} setIsOpen={setIsChatOpen} />
    </div>
  );
}

// --- Sub-Views ---

function LoadingView({ message }: { message: string }) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-background flex flex-col items-center justify-center p-6"
    >
      <div className="relative w-32 h-32 mb-12">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 brutal-border border-dashed rounded-full"
        />
        <motion.div 
          animate={{ rotate: -360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="absolute inset-4 brutal-border border-4 flex items-center justify-center"
        >
          <Sparkles size={32} className="animate-pulse" />
        </motion.div>
      </div>
      <h2 className="text-3xl font-black font-display uppercase tracking-tighter mb-4 text-center">{message}</h2>
      <div className="w-64 h-2 bg-secondary brutal-border overflow-hidden">
        <motion.div 
          animate={{ x: ["-100%", "100%"] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          className="w-1/2 h-full bg-foreground"
        />
      </div>
    </motion.div>
  );
}

function LandingView({ onStart }: { onStart: () => void }) {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.02 }}
      className="flex flex-col items-center text-center max-w-5xl mx-auto py-10"
    >
      <Badge className="mb-8">Next-Gen Career Intelligence</Badge>
      <h1 className="text-7xl sm:text-9xl font-black font-display mb-10 tracking-tighter uppercase leading-[0.85]">
        Map Your <br />
        <span className="bg-foreground text-background px-6 inline-block mt-2 brutal-shadow">Future</span>
      </h1>
      <p className="text-2xl text-muted-foreground mb-16 max-w-3xl leading-tight font-bold uppercase tracking-tight">
        SkillSync uses advanced AI to bridge the gap between your passion and the professional world. 
        Real-time job mapping in a bold monochrome universe.
      </p>
      
      <Button size="lg" onClick={onStart} className="gap-4 group mb-32">
        Get Started 
        <ArrowRight size={28} className="group-hover:translate-x-2 transition-transform" />
      </Button>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-10 w-full">
        {[
          { icon: <Briefcase size={32} />, title: "Real-time Jobs", desc: "Predict job areas with high market demand and scope." },
          { icon: <DollarSign size={32} />, title: "Salary Insights", desc: "Get expected salary ranges for every suggested path." },
          { icon: <BrainCircuit size={32} />, title: "Gap Analysis", desc: "Identify exactly what to learn to bridge the gap." }
        ].map((feature, i) => (
          <Card key={i} className="text-left hover:-translate-y-2 transition-transform cursor-default">
            <div className="mb-8 p-4 bg-secondary inline-block brutal-border">{feature.icon}</div>
            <h3 className="text-2xl font-black mb-4 uppercase tracking-tighter">{feature.title}</h3>
            <p className="text-muted-foreground leading-tight text-sm font-bold uppercase">{feature.desc}</p>
          </Card>
        ))}
      </div>
    </motion.div>
  );
}

function LoginView({ 
  initialData, 
  onLogin,
  onBack
}: { 
  initialData: { name: string, email: string }, 
  onLogin: (data: { name: string, email: string }) => void,
  onBack: () => void
}) {
  const [name, setName] = useState(initialData.name);
  const [email, setEmail] = useState(initialData.email);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin({ name, email });
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-xl mx-auto"
    >
      <Card className="p-12">
        <div className="mb-12 text-center">
          <h2 className="text-5xl font-black font-display uppercase tracking-tighter mb-4">Login</h2>
          <p className="text-muted-foreground font-bold uppercase tracking-widest text-xs">Identity Verification Required</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-3">
            <label className="block text-xs font-black uppercase tracking-[0.2em]">Full Name</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
              <input 
                type="text" 
                required
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full pl-12 pr-4 py-5 brutal-border bg-transparent focus:bg-secondary outline-none transition-all font-bold text-lg text-foreground"
                placeholder="E.G. JOHN DOE"
              />
            </div>
          </div>
          <div className="space-y-3">
            <label className="block text-xs font-black uppercase tracking-[0.2em]">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
              <input 
                type="email" 
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full pl-12 pr-4 py-5 brutal-border bg-transparent focus:bg-secondary outline-none transition-all font-bold text-lg text-foreground"
                placeholder="JOHN@EXAMPLE.COM"
              />
            </div>
          </div>
          <div className="flex flex-col gap-4">
            <Button type="submit" size="lg" className="w-full">
              Continue
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={onBack} className="w-full">
              Back to Landing
            </Button>
          </div>
        </form>
      </Card>
    </motion.div>
  );
}

function OnboardingView({ 
  initialData, 
  onSubmit,
  loading 
}: { 
  initialData: UserProfile, 
  onSubmit: (data: Partial<UserProfile>) => void,
  loading: boolean
}) {
  const [step, setStep] = useState(1);
  const [skillInput, setSkillInput] = useState('');
  const [skills, setSkills] = useState<string[]>(initialData.skills);
  const [interests, setInterests] = useState(initialData.interests);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const suggestedSkills = [
    "React", "Python", "JavaScript", "TypeScript", "Node.js", 
    "UI/UX Design", "Data Analysis", "Machine Learning", 
    "AWS", "Docker", "SQL", "Project Management", "Marketing",
    "Figma", "Java", "C++", "Go", "Kubernetes", "Tailwind CSS",
    "Git", "Agile", "Scrum", "Cybersecurity", "Cloud Computing"
  ];

  const addSkill = (skill?: string) => {
    const skillToAdd = (skill || skillInput).trim();
    if (skillToAdd && !skills.includes(skillToAdd)) {
      setSkills(prev => [...prev, skillToAdd]);
      setSkillInput('');
      setShowSuggestions(false);
    } else if (!skillToAdd && !skill) {
      setShowSuggestions(!showSuggestions);
    }
  };

  const removeSkill = (skill: string) => {
    setSkills(prev => prev.filter(s => s !== skill));
  };

  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ skills, interests });
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-3xl mx-auto"
    >
      <Card className="p-12">
        <div className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <span className="text-xs font-black uppercase tracking-[0.3em]">Step {step} of 2</span>
            <div className="flex gap-2">
              {[1, 2].map(s => (
                <div key={s} className={cn("h-2 w-16 brutal-border transition-colors", s <= step ? "bg-foreground" : "bg-secondary")} />
              ))}
            </div>
          </div>
          <h2 className="text-5xl font-black font-display uppercase tracking-tighter">
            {step === 1 && "Your Skills"}
            {step === 2 && "Interests"}
          </h2>
        </div>

        <form onSubmit={handleFinalSubmit}>
          {step === 1 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
              <div className="space-y-4">
                <label className="block text-xs font-black uppercase tracking-[0.2em]">Add Skills (Press Enter or click + for suggestions)</label>
                <div className="flex gap-4">
                  <input 
                    type="text" 
                    value={skillInput}
                    onChange={e => setSkillInput(e.target.value)}
                    onKeyPress={e => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                    className="flex-1 px-6 py-4 brutal-border bg-transparent focus:bg-secondary outline-none transition-all font-bold text-foreground"
                    placeholder="E.G. REACT, PYTHON, DESIGN"
                  />
                  <Button type="button" onClick={() => addSkill()} variant="secondary" className="px-6">
                    <Plus size={24} className={cn("transition-transform", showSuggestions && "rotate-45")} />
                  </Button>
                </div>

                <AnimatePresence>
                  {showSuggestions && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="p-4 brutal-border bg-secondary/50 space-y-3">
                        <span className="text-[10px] font-black uppercase tracking-widest opacity-50">Suggested Skills</span>
                        <div className="flex flex-wrap gap-2">
                          {suggestedSkills.filter(s => !skills.includes(s)).map(skill => (
                            <button
                              key={skill}
                              type="button"
                              onClick={() => addSkill(skill)}
                              className="px-3 py-1 text-[10px] font-bold uppercase brutal-border bg-background hover:bg-foreground hover:text-background transition-colors"
                            >
                              {skill}
                            </button>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex flex-wrap gap-3 pt-4">
                  {skills.map(skill => (
                    <div key={skill} className="px-4 py-2 brutal-border bg-foreground text-background flex items-center gap-3 text-xs font-black uppercase tracking-widest">
                      {skill}
                      <button type="button" onClick={() => removeSkill(skill)} className="hover:scale-125 transition-transform">
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                  {skills.length === 0 && (
                    <div className="text-muted-foreground text-xs font-bold uppercase italic">No skills added yet...</div>
                  )}
                </div>
              </div>
              <Button type="button" onClick={() => setStep(2)} className="w-full" disabled={skills.length < 1}>
                Next Step
              </Button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
              <div className="space-y-4">
                <label className="block text-xs font-black uppercase tracking-[0.2em]">What are your interests?</label>
                <textarea 
                  required
                  value={interests}
                  onChange={e => setInterests(e.target.value)}
                  className="w-full px-6 py-4 brutal-border bg-transparent focus:bg-secondary outline-none transition-all min-h-[120px] font-bold text-foreground"
                  placeholder="E.G. ARTIFICIAL INTELLIGENCE, SUSTAINABLE ENERGY..."
                />
              </div>
              <div className="flex gap-6">
                <Button type="button" onClick={() => setStep(1)} variant="outline" className="flex-1" disabled={loading}>Back</Button>
                <Button type="submit" className="flex-1 gap-3" disabled={loading || !interests}>
                  {loading ? <Loader2 className="animate-spin" size={24} /> : <Sparkles size={24} />}
                  {loading ? "Analyzing..." : "Find Opportunities"}
                </Button>
              </div>
            </motion.div>
          )}
        </form>
      </Card>
    </motion.div>
  );
}

function DashboardView({ 
  results, 
  selectedCareer, 
  setSelectedCareer,
  userProfile 
}: { 
  results: CareerAnalysisResponse, 
  selectedCareer: CareerPath | null,
  setSelectedCareer: (c: CareerPath) => void,
  userProfile: UserProfile
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
      {/* Sidebar */}
      <div className="lg:col-span-4 space-y-8">
        <div className="flex items-center gap-4 mb-6">
          <LayoutDashboard size={32} />
          <h2 className="text-3xl font-black font-display uppercase tracking-tighter">Results</h2>
        </div>
        <div className="space-y-4">
          {results.careerPaths.map((career, i) => (
            <button
              key={i}
              onClick={() => setSelectedCareer(career)}
              className={cn(
                "w-full text-left p-8 transition-all brutal-border",
                selectedCareer?.title === career.title
                  ? "bg-foreground text-background brutal-shadow"
                  : "bg-card text-card-foreground hover:bg-secondary"
              )}
            >
              <div className="flex justify-between items-start mb-4">
                <h3 className="font-black text-xl uppercase tracking-tighter leading-tight">{career.title}</h3>
                <ChevronRight size={24} />
              </div>
              <p className={cn(
                "text-xs font-bold uppercase tracking-tight line-clamp-2",
                selectedCareer?.title === career.title ? "opacity-70" : "text-muted-foreground"
              )}>
                {career.matchReason}
              </p>
            </button>
          ))}
        </div>

        <Card className="p-8 space-y-6">
          <h4 className="font-black text-xs uppercase tracking-[0.3em] flex items-center gap-3">
            <User size={16} />
            Verified Profile
          </h4>
          <div className="space-y-4 text-sm font-bold uppercase tracking-widest">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] opacity-50">Identity</span>
              {userProfile.name}
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[10px] opacity-50">Contact</span>
              {userProfile.email}
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              {userProfile.skills.map(s => (
                <span key={s} className="text-[9px] brutal-border px-2 py-1 bg-secondary">{s}</span>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Main Content */}
      <div className="lg:col-span-8">
        <AnimatePresence mode="wait">
          {selectedCareer ? (
            <motion.div
              key={selectedCareer.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-12"
            >
              {/* Header */}
              <div className="space-y-8">
                <div className="flex flex-wrap gap-4">
                  <Badge>Real-Time Job</Badge>
                  <Badge className="bg-secondary text-secondary-foreground">High Growth</Badge>
                </div>
                <h1 className="text-6xl sm:text-8xl font-black font-display uppercase tracking-tighter leading-[0.85]">{selectedCareer.title}</h1>
                <p className="text-2xl text-muted-foreground leading-tight font-bold uppercase tracking-tight">
                  {selectedCareer.matchReason}
                </p>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <Card className="p-8 border-l-[12px] border-l-foreground">
                  <div className="flex items-center gap-4 mb-4 text-muted-foreground">
                    <TrendingUp size={24} />
                    <span className="text-xs font-black uppercase tracking-[0.2em]">Market Scope</span>
                  </div>
                  <p className="text-2xl font-black uppercase tracking-tighter">{selectedCareer.scope}</p>
                </Card>
                <Card className="p-8 border-l-[12px] border-l-foreground">
                  <div className="flex items-center gap-4 mb-4 text-muted-foreground">
                    <DollarSign size={24} />
                    <span className="text-xs font-black uppercase tracking-[0.2em]">Salary Range</span>
                  </div>
                  <p className="text-2xl font-black uppercase tracking-tighter">{selectedCareer.salaryRange}</p>
                </Card>
              </div>

              {/* Skill Gap */}
              <section className="space-y-6">
                <div className="flex items-center gap-4">
                  <BrainCircuit size={32} />
                  <h2 className="text-3xl font-black uppercase tracking-tighter">Skill Gap Analysis</h2>
                </div>
                <Card className="p-10 bg-foreground text-background brutal-shadow">
                  <p className="text-2xl font-black mb-10 italic leading-tight uppercase tracking-tight">
                    "{selectedCareer.skillGapExplanation}"
                  </p>
                  <div className="space-y-6">
                    <h3 className="text-xs font-black uppercase tracking-[0.3em] opacity-60">Missing Skills to Master</h3>
                    <div className="flex flex-wrap gap-3">
                      {selectedCareer.missingSkills.map((skill, i) => (
                        <div key={i} className="px-5 py-2 border-2 border-background text-xs font-black uppercase tracking-widest">
                          {skill}
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>
              </section>

              {/* Roadmap */}
              <section className="space-y-8">
                <div className="flex items-center gap-4">
                  <Calendar size={32} />
                  <h2 className="text-3xl font-black uppercase tracking-tighter">Job Readiness Roadmap</h2>
                </div>
                <div className="space-y-6">
                  {selectedCareer.roadmap.map((step, i) => (
                    <div key={i} className="flex gap-8">
                      <div className="flex flex-col items-center">
                        <div className="w-12 h-12 brutal-border flex items-center justify-center font-black text-xl bg-foreground text-background">
                          {i + 1}
                        </div>
                        {i !== selectedCareer.roadmap.length - 1 && (
                          <div className="w-1 flex-1 bg-foreground my-4" />
                        )}
                      </div>
                      <Card className="flex-1 p-8">
                        <div className="flex justify-between items-start mb-6">
                          <h3 className="font-black text-2xl uppercase tracking-tighter">{step.stage}</h3>
                          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-muted-foreground">
                            <Clock size={16} />
                            {step.duration}
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-3">
                          {step.topics.map((topic, j) => (
                            <span key={j} className="text-[10px] font-black uppercase tracking-widest border-2 border-foreground px-3 py-1 bg-secondary">
                              {topic}
                            </span>
                          ))}
                        </div>
                      </Card>
                    </div>
                  ))}
                </div>
              </section>

              {/* Resources */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <section className="space-y-6">
                  <div className="flex items-center gap-4">
                    <BookOpen size={28} />
                    <h2 className="text-2xl font-black uppercase tracking-tighter">Suggested Courses</h2>
                  </div>
                  <div className="space-y-4">
                    {selectedCareer.courses.map((course, i) => (
                      <a 
                        key={i} 
                        href={course.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="block group"
                      >
                        <Card className="p-6 group-hover:bg-foreground group-hover:text-background transition-all brutal-shadow-sm">
                          <div className="flex justify-between items-center">
                            <div>
                              <h4 className="font-black text-lg uppercase tracking-tighter">{course.name}</h4>
                              <p className="text-[10px] uppercase font-black tracking-widest opacity-60">{course.platform}</p>
                            </div>
                            <ExternalLink size={20} />
                          </div>
                        </Card>
                      </a>
                    ))}
                  </div>
                </section>

                <section className="space-y-6">
                  <div className="flex items-center gap-4">
                    <Code size={28} />
                    <h2 className="text-2xl font-black uppercase tracking-tighter">Hands-on Projects</h2>
                  </div>
                  <div className="space-y-4">
                    {selectedCareer.projects.map((project, i) => (
                      <Card key={i} className="p-6">
                        <h4 className="font-black text-lg uppercase tracking-tighter mb-3">{project.title}</h4>
                        <p className="text-xs text-muted-foreground font-bold uppercase tracking-tight leading-tight">{project.description}</p>
                      </Card>
                    ))}
                  </div>
                </section>
              </div>
            </motion.div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-20 brutal-border border-dashed">
              <AlertCircle size={64} className="mb-6 opacity-20" />
              <h3 className="text-2xl font-black uppercase tracking-tighter opacity-40">Select an opportunity to view details</h3>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
