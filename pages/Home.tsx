import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Star,
  Percent,
  Grid,
  Play,
  Sparkles,
  Zap,
  Database,
  BarChart3,
  Send,
  UserPlus,
  Bot,
  CheckCircle2,
  Layers,
  Settings,
  LayoutGrid,
  Sliders,
  Plus,
  TrendingUp
} from 'lucide-react';
import { ApiService } from '../services/api';
import { Product, SiteSettings } from '../types';
import ProductCard from '../components/ProductCard';

const Home = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [settings, setSettings] = useState<SiteSettings>({
    heroTitle:
      'Turn ideas into <span class="gradient-text-aurora">automated</span> growth.',
    heroDescription:
      'Unlock your potential with unbeatable deals on Canva Pro, Netflix, AI Tools, and custom automation systems. Instant delivery, secure payments, and 24/7 support.'
  });
  const [loading, setLoading] = useState(true);
  const [activeToggles, setActiveToggles] = useState<Record<string, boolean>>({
    support: true,
    leads: true,
    content: false,
    crm: true
  });

  useEffect(() => {
    const fetchData = async () => {
      const [prodRes, settingsRes] = await Promise.all([
        ApiService.request<Product[]>('getProducts', { _t: Date.now() }),
        ApiService.request<SiteSettings>('getSettings', { _t: Date.now() })
      ]);

      if (prodRes.success && prodRes.data) {
        setProducts(prodRes.data);
        const uniqueCats = Array.from(new Set(prodRes.data.map(p => p.category)));
        setCategories(uniqueCats);
      }

      if (settingsRes.success && settingsRes.data && settingsRes.data.heroTitle) {
        setSettings(settingsRes.data);
      }

      setLoading(false);
    };
    fetchData();
  }, []);

  const hotProducts = products.filter(p => p.isHot).slice(0, 3);
  const dealProducts = products.filter(p => p.offerDetails || p.discountCode).slice(0, 3);
  const displayHot = hotProducts.length > 0 ? hotProducts : products.slice(0, 3);

  const createMarkup = (html: string) => {
    return { __html: html };
  };

  const toggleAutomation = (key: string) => {
    setActiveToggles(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="flex flex-col min-h-screen relative bg-[#05060b] text-slate-100">
      {/* Ambient Aurora Background Orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-24 -left-24 w-[34rem] h-[34rem] bg-indigo-600/20 rounded-full blur-[120px] animate-blob" />
        <div className="absolute top-1/4 -right-24 w-[36rem] h-[36rem] bg-cyan-500/15 rounded-full blur-[130px] animate-blob animation-delay-2000" />
        <div className="absolute bottom-0 left-1/3 w-[30rem] h-[30rem] bg-purple-600/15 rounded-full blur-[130px] animate-blob animation-delay-4000" />
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-white/[0.07] z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Column: Copy, CTAs, Stats */}
            <div className="lg:col-span-6 animate-fade-in-up">
              <p className="text-[11px] sm:text-xs font-semibold tracking-[0.25em] uppercase text-slate-400 mb-5">
                AI AUTOMATION &amp; SOFTWARE STORE
              </p>

              <h1
                className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white mb-6 leading-[1.08]"
                dangerouslySetInnerHTML={createMarkup(
                  settings.heroTitle ||
                    'Turn ideas into <span class="gradient-text-aurora">automated</span> growth.'
                )}
              />

              <p className="text-base sm:text-lg text-slate-400 max-w-xl leading-relaxed mb-9">
                {settings.heroDescription}
              </p>

              <div className="flex flex-wrap items-center gap-4 mb-12">
                <Link
                  to="/products"
                  className="inline-flex items-center justify-center px-7 py-3.5 text-sm font-semibold rounded-full text-slate-950 bg-white hover:bg-cyan-300 transition-all shadow-[0_0_30px_rgba(255,255,255,0.2)] hover:scale-[1.02]"
                >
                  Browse Store
                  <ArrowRight className="ml-2" size={16} />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2.5 px-5 py-3.5 text-sm font-medium text-slate-200 hover:text-white transition-all group"
                >
                  <span className="border-b border-white/30 group-hover:border-white pb-0.5 transition">
                    See How It Works
                  </span>
                  <span className="w-7 h-7 rounded-full border border-white/25 bg-white/[0.04] flex items-center justify-center group-hover:border-cyan-400/60 group-hover:bg-cyan-400/10 transition">
                    <Play size={11} className="fill-white text-white ml-0.5" />
                  </span>
                </Link>
              </div>

              {/* 3-Column Metrics Strip */}
              <div className="grid grid-cols-3 gap-4 sm:gap-8 pt-2 max-w-md border-t border-white/[0.07]">
                <div className="pt-4">
                  <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight">50+</div>
                  <div className="text-xs text-slate-400 mt-1 leading-snug">
                    AI Tools &amp; Services
                  </div>
                </div>
                <div className="pt-4 border-l border-white/10 pl-4 sm:pl-6">
                  <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight">3x</div>
                  <div className="text-xs text-slate-400 mt-1 leading-snug">
                    Average Time Saved
                  </div>
                </div>
                <div className="pt-4 border-l border-white/10 pl-4 sm:pl-6">
                  <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight">98%</div>
                  <div className="text-xs text-slate-400 mt-1 leading-snug">
                    Client Satisfaction
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Glowing AI Workflow Diagram */}
            <div className="lg:col-span-6 relative">
              {/* Glowing radial backdrop */}
              <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/20 via-indigo-500/25 to-purple-600/25 rounded-full blur-3xl animate-pulse-glow pointer-events-none" />

              <div className="relative mx-auto max-w-lg rounded-[2rem] p-5 sm:p-7 border border-white/10 bg-gradient-to-br from-[#0e1326]/90 via-[#090c18]/90 to-[#110c24]/90 backdrop-blur-2xl shadow-[0_30px_80px_rgba(0,0,0,0.7)]">
                {/* Workflow Nodes */}
                <div className="relative space-y-5">
                  {/* Node 1: New Request */}
                  <div className="relative flex items-center justify-between gap-4 rounded-2xl p-4 bg-white/[0.04] border border-cyan-400/30 shadow-[0_0_25px_rgba(34,211,238,0.12)] max-w-[280px]">
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-300">
                        <UserPlus size={18} />
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-white">Instant Access</div>
                        <div className="text-xs text-slate-400">Select your AI tool</div>
                      </div>
                    </div>
                    <span className="w-6 h-6 rounded-full bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-cyan-300">
                      <Zap size={12} />
                    </span>
                  </div>

                  {/* Connector Line */}
                  <div className="h-4 w-px bg-gradient-to-b from-cyan-400/60 to-purple-400/60 ml-10" />

                  {/* Middle Row: Node 2 + Floating Integrations Mini-Card */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <div className="flex items-center gap-3.5 rounded-2xl p-4 bg-white/[0.04] border border-purple-400/30 shadow-[0_0_25px_rgba(168,85,247,0.14)] flex-1 w-full">
                      <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-400/35 flex items-center justify-center text-purple-300">
                        <Sparkles size={18} />
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-white">AI Agent</div>
                        <div className="text-xs text-slate-400">
                          Configure, verify &amp; activate
                        </div>
                      </div>
                    </div>

                    {/* Floating Tool Integrations Card */}
                    <div className="rounded-2xl p-3.5 bg-[#090b14]/90 border border-white/10 shadow-xl sm:w-44 w-full">
                      <div className="text-[10px] font-medium text-slate-400 mb-2.5 leading-tight">
                        Integrate with your tools
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <div className="h-8 rounded-lg bg-white/[0.05] border border-white/10 flex items-center justify-center text-cyan-300 text-xs font-bold">
                          AI
                        </div>
                        <div className="h-8 rounded-lg bg-white/[0.05] border border-white/10 flex items-center justify-center text-purple-300">
                          <Bot size={14} />
                        </div>
                        <div className="h-8 rounded-lg bg-white/[0.05] border border-white/10 flex items-center justify-center text-amber-300">
                          <Zap size={14} />
                        </div>
                        <div className="h-8 rounded-lg bg-white/[0.05] border border-white/10 flex items-center justify-center text-emerald-300">
                          <Database size={14} />
                        </div>
                        <div className="h-8 rounded-lg bg-white/[0.05] border border-white/10 flex items-center justify-center text-slate-400">
                          <Plus size={14} />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Connector Line */}
                  <div className="h-4 w-px bg-gradient-to-b from-purple-400/60 to-cyan-400/60 ml-10" />

                  {/* Node 3: Take Action + Handwritten note */}
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 rounded-2xl p-4 bg-white/[0.04] border border-blue-400/30 shadow-[0_0_25px_rgba(59,130,246,0.14)] max-w-[270px] w-full">
                      <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center text-blue-300">
                        <Send size={17} />
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-white">Take Action</div>
                        <div className="text-xs text-slate-400">
                          WhatsApp checkout &amp; instant setup
                        </div>
                      </div>
                    </div>

                    <div className="hidden sm:block text-right pr-2">
                      <p className="font-handwriting text-lg text-slate-300/80 leading-tight -rotate-3">
                        From idea to
                        <br />
                        automation on autopilot.
                      </p>
                    </div>
                  </div>

                  {/* Connector Line */}
                  <div className="h-4 w-px bg-gradient-to-b from-blue-400/60 to-cyan-300/70 ml-20" />

                  {/* Node 4: Real Results */}
                  <div className="ml-auto max-w-[290px] flex items-center gap-3.5 rounded-2xl p-4 bg-gradient-to-r from-cyan-500/15 via-indigo-500/15 to-purple-500/15 border border-cyan-400/40 shadow-[0_0_30px_rgba(56,189,248,0.18)]">
                    <div className="w-10 h-10 rounded-xl bg-cyan-400/20 border border-cyan-300/40 flex items-center justify-center text-cyan-300">
                      <BarChart3 size={18} />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-white">Real Results</div>
                      <div className="text-xs text-slate-300">
                        More time, less busywork
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trusted By Modern Teams Strip */}
      <section className="relative z-10 border-b border-white/[0.07] bg-[#060811]/80 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-[11px] font-semibold tracking-[0.24em] uppercase text-slate-500 mb-7">
            TRUSTED BY MODERN TEAMS &amp; PLATFORMS
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-6 items-center text-slate-300/80">
            {['OpenAI', 'Canva Pro', 'Notion', 'HubSpot', 'Slack', 'Google'].map(brand => (
              <div
                key={brand}
                className="flex items-center gap-2 text-base sm:text-lg font-semibold tracking-tight text-slate-300/75 hover:text-white transition-colors"
              >
                <span className="w-2 h-2 rounded-full bg-gradient-to-r from-cyan-400 to-purple-400 opacity-75" />
                <span>{brand}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3-Column Core Capabilities (Matching Reference Cards) */}
      <section className="relative z-10 py-20 border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link
              to="/products"
              className="glass-card rounded-2xl p-7 relative overflow-hidden group hover:border-cyan-400/40 transition-all duration-300"
            >
              <div className="absolute -right-8 -top-8 w-40 h-40 bg-indigo-500/20 rounded-full blur-2xl group-hover:bg-indigo-500/30 transition" />
              <div className="w-11 h-11 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300 mb-6">
                <Zap size={20} />
              </div>
              <h3 className="text-xl font-bold text-white mb-2.5">Process Automation</h3>
              <p className="text-slate-400 text-sm leading-relaxed mb-6">
                Eliminate repetitive work and streamline your daily operations with ready-to-deploy AI scripts.
              </p>
              <span className="inline-flex items-center text-sm font-medium text-white group-hover:text-cyan-300 transition">
                Learn More <ArrowRight size={15} className="ml-1.5 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>

            <Link
              to="/products"
              className="glass-card rounded-2xl p-7 relative overflow-hidden group hover:border-cyan-400/40 transition-all duration-300"
            >
              <div className="absolute -right-8 -top-8 w-40 h-40 bg-cyan-500/20 rounded-full blur-2xl group-hover:bg-cyan-500/30 transition" />
              <div className="w-11 h-11 rounded-xl bg-cyan-500/20 border border-cyan-400/30 flex items-center justify-center text-cyan-300 mb-6">
                <Database size={20} />
              </div>
              <h3 className="text-xl font-bold text-white mb-2.5">AI Integrations</h3>
              <p className="text-slate-400 text-sm leading-relaxed mb-6">
                Connect your favorite SaaS subscriptions and create powerful workflows tailored to your business.
              </p>
              <span className="inline-flex items-center text-sm font-medium text-white group-hover:text-cyan-300 transition">
                Learn More <ArrowRight size={15} className="ml-1.5 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>

            <Link
              to="/products"
              className="glass-card rounded-2xl p-7 relative overflow-hidden group hover:border-purple-400/40 transition-all duration-300"
            >
              <div className="absolute -right-8 -top-8 w-40 h-40 bg-purple-500/20 rounded-full blur-2xl group-hover:bg-purple-500/30 transition" />
              <div className="w-11 h-11 rounded-xl bg-purple-500/20 border border-purple-400/30 flex items-center justify-center text-purple-300 mb-6">
                <BarChart3 size={20} />
              </div>
              <h3 className="text-xl font-bold text-white mb-2.5">Custom AI Agents</h3>
              <p className="text-slate-400 text-sm leading-relaxed mb-6">
                Access intelligent tools and agents that research, respond, and take action for your team.
              </p>
              <span className="inline-flex items-center text-sm font-medium text-white group-hover:text-cyan-300 transition">
                Learn More <ArrowRight size={15} className="ml-1.5 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Trending Software Section */}
      <section className="py-20 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-cyan-400 mb-2">
                CURATED CATALOG
              </p>
              <h2 className="text-3xl md:text-4xl font-bold text-white flex items-center gap-3">
                <span className="p-2 bg-amber-500/10 border border-amber-400/20 rounded-xl">
                  <Star className="text-amber-400 fill-amber-400 w-6 h-6" />
                </span>
                Trending Software
              </h2>
            </div>
            <Link
              to="/products"
              className="text-slate-300 hover:text-cyan-300 transition text-sm font-medium flex items-center gap-1.5 group"
            >
              View All <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div
                  key={i}
                  className="h-96 glass-card rounded-2xl animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayHot.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Category Sections */}
      {categories.map(category => {
        const catProducts = products.filter(p => p.category === category).slice(0, 3);
        if (catProducts.length === 0) return null;

        return (
          <section key={category} className="py-16 relative z-10 border-t border-white/[0.05]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex items-center justify-between mb-10">
                <h2 className="text-2xl md:text-3xl font-bold text-white flex items-center gap-3">
                  <span className="p-2 bg-cyan-500/10 border border-cyan-400/20 rounded-xl">
                    <Grid className="text-cyan-400 w-6 h-6" />
                  </span>
                  {category}
                </h2>
                <Link
                  to="/products"
                  className="text-slate-300 hover:text-cyan-300 transition text-sm font-medium flex items-center gap-1"
                >
                  View All <ArrowRight size={14} />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {catProducts.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          </section>
        );
      })}

      {/* Deal Products Section */}
      {dealProducts.length > 0 && (
        <section className="py-20 relative z-10 border-t border-white/[0.06] bg-gradient-to-b from-[#090c18]/70 to-[#05060b]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-10">
              <h2 className="text-3xl md:text-4xl font-bold text-white flex items-center gap-3">
                <span className="p-2 bg-rose-500/10 border border-rose-400/20 rounded-xl">
                  <Percent className="text-rose-400 w-6 h-6" />
                </span>
                Special Offers
              </h2>
              <Link
                to="/products"
                className="text-slate-300 hover:text-cyan-300 transition text-sm font-medium flex items-center gap-1"
              >
                View All <ArrowRight size={14} />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {dealProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Case Study / Dashboard Preview Section */}
      <section className="py-24 relative z-10 border-t border-white/[0.07] overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-5">
              <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-slate-400 mb-4">
                FEATURED CASE STUDY
              </p>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white leading-tight mb-5">
                From manual work to{' '}
                <span className="gradient-text-aurora">10x faster</span> operations.
              </h2>
              <p className="text-slate-400 text-base leading-relaxed mb-8">
                See how teams and creators use JINI AI tools and automations to streamline customer support, content generation, and save 20+ hours every week.
              </p>
              <Link
                to="/blogs"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.03] hover:bg-white/[0.08] px-6 py-3 text-sm font-medium text-white transition"
              >
                View Case Studies <ArrowRight size={15} />
              </Link>
            </div>

            {/* Right Interactive Dashboard Mockup */}
            <div className="lg:col-span-7 relative">
              <div className="absolute -inset-6 bg-gradient-to-tr from-indigo-600/25 via-purple-600/20 to-cyan-500/20 rounded-full blur-3xl pointer-events-none" />

              <div className="relative glass-card rounded-2xl overflow-hidden border border-white/15 shadow-2xl">
                <div className="grid grid-cols-1 sm:grid-cols-12">
                  {/* Mock Sidebar */}
                  <div className="sm:col-span-4 bg-[#070912]/90 border-b sm:border-b-0 sm:border-r border-white/[0.08] p-5">
                    <div className="text-xs font-bold tracking-[0.2em] text-white uppercase mb-6">
                      JINI AI
                    </div>
                    <nav className="space-y-2 text-xs">
                      <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-white/10 text-white font-medium">
                        <LayoutGrid size={14} className="text-cyan-300" />
                        Overview
                      </div>
                      <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-slate-400">
                        <Sliders size={14} />
                        Automations
                      </div>
                      <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-slate-400">
                        <Database size={14} />
                        Data
                      </div>
                      <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-slate-400">
                        <Layers size={14} />
                        Integrations
                      </div>
                      <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-slate-400">
                        <Settings size={14} />
                        Settings
                      </div>
                    </nav>
                  </div>

                  {/* Mock Main Panel */}
                  <div className="sm:col-span-8 p-5 sm:p-6 sm:pb-10 bg-[#0b0e1c]/80">
                    <div className="flex items-center justify-between mb-5">
                      <h4 className="text-sm font-semibold text-white">Automations</h4>
                      <Link
                        to="/products"
                        className="inline-flex items-center gap-1 text-[11px] font-medium px-3 py-1 rounded-lg bg-white/[0.06] border border-white/10 text-slate-200 hover:bg-white/10 transition"
                      >
                        Explore <Plus size={12} />
                      </Link>
                    </div>

                    <div className="space-y-3">
                      {[
                        {
                          key: 'support',
                          title: 'Customer Support Agent',
                          desc: 'Auto-responds to inquiries',
                          color: 'bg-indigo-500/20 text-indigo-300 border-indigo-400/30'
                        },
                        {
                          key: 'leads',
                          title: 'Lead Qualification',
                          desc: 'Enriches and scores leads',
                          color: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/30'
                        },
                        {
                          key: 'content',
                          title: 'Content Generation',
                          desc: 'Creates on-brand content',
                          color: 'bg-purple-500/20 text-purple-300 border-purple-400/30'
                        },
                        {
                          key: 'crm',
                          title: 'Subscription & CRM Sync',
                          desc: 'Syncs data across platforms',
                          color: 'bg-blue-500/20 text-blue-300 border-blue-400/30'
                        }
                      ].map(item => (
                        <div
                          key={item.key}
                          className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.07]"
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-8 h-8 rounded-lg border flex items-center justify-center ${item.color}`}
                            >
                              <CheckCircle2 size={15} />
                            </div>
                            <div>
                              <div className="text-xs font-semibold text-white">{item.title}</div>
                              <div className="text-[11px] text-slate-400">{item.desc}</div>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => toggleAutomation(item.key)}
                            aria-label={`Toggle ${item.title}`}
                            className={`w-10 h-5 rounded-full transition-colors p-0.5 flex items-center ${
                              activeToggles[item.key]
                                ? 'bg-cyan-400 justify-end'
                                : 'bg-white/15 justify-start'
                            }`}
                          >
                            <span className="w-4 h-4 rounded-full bg-white shadow" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Stat Badge */}
              <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-6 sm:right-4 glass-card rounded-2xl px-5 py-3.5 border border-purple-400/30 shadow-2xl inline-flex items-center gap-3 z-20">
                <TrendingUp size={18} className="text-cyan-300" />
                <div>
                  <div className="text-lg font-bold text-white leading-none">20+ hours</div>
                  <div className="text-[11px] text-slate-400 mt-1">saved per week</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="relative z-10 border-t border-white/[0.08] bg-gradient-to-r from-[#070914] via-[#0c1024] to-[#080a14] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-slate-400 mb-2">
              READY TO AUTOMATE?
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              Let&apos;s build your AI advantage.
            </h2>
          </div>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 rounded-full bg-white text-slate-950 hover:bg-cyan-300 px-7 py-3.5 text-sm font-semibold transition-all shadow-[0_0_25px_rgba(255,255,255,0.2)]"
          >
            Contact Sales <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
