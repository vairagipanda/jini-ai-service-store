import React, { useEffect, useState } from 'react';
import { ApiService } from '../services/api';
import { Blog } from '../types';
import { Calendar, ChevronDown, ChevronUp, RefreshCw } from 'lucide-react';

const Blogs = () => {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedBlog, setExpandedBlog] = useState<string | null>(null);

  const fetchBlogs = async () => {
    setLoading(true);
    // Add timestamp to prevent caching
    const response = await ApiService.request<Blog[]>('getBlogs', { _t: Date.now() });
    if (response.success && response.data) {
      setBlogs(response.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  const toggleExpand = (id: string) => {
    setExpandedBlog(expandedBlog === id ? null : id);
  };

  if (loading) {
    return (
        <div className="min-h-screen bg-[#05060b] flex flex-col items-center justify-center text-slate-400 gap-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400"></div>
            <p>Loading insights...</p>
        </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#05060b] py-16 px-4 relative overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/15 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-600/15 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="max-w-4xl mx-auto relative z-10">
        <div className="flex justify-between items-center mb-12">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.24em] uppercase text-cyan-400 mb-2">
                RESOURCES &amp; CASE STUDIES
              </p>
              <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight">
                  Latest <span className="gradient-text-aurora">Insights</span>
              </h1>
            </div>
            <button onClick={fetchBlogs} className="p-2.5 bg-white/[0.05] border border-white/10 rounded-full hover:bg-white/10 transition" title="Refresh">
                <RefreshCw size={18} className="text-slate-300" />
            </button>
        </div>
        
        {blogs.length === 0 ? (
            <div className="text-slate-500 text-center py-20 glass-card rounded-2xl">
                <p className="text-xl font-medium">No articles posted yet.</p>
                <p className="text-sm mt-2 opacity-60">Check back later for updates.</p>
            </div>
        ) : (
            <div className="space-y-10">
            {blogs.map((blog, index) => (
                <article 
                    key={blog.id} 
                    className="glass-card rounded-3xl overflow-hidden hover:border-cyan-400/35 transition duration-300 shadow-2xl animate-fade-in-up"
                    style={{ animationDelay: `${index * 100}ms` }}
                >
                <div className="relative h-64 overflow-hidden group">
                    <img 
                        src={blog.imageUrl} 
                        alt={blog.title} 
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        onError={(e) => {(e.target as HTMLImageElement).src = 'https://picsum.photos/800/400?grayscale'}}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#090b14] to-transparent opacity-85"></div>
                    <div className="absolute bottom-4 left-6">
                         <div className="flex items-center gap-2 text-cyan-300 text-xs font-semibold bg-cyan-500/10 px-3 py-1 rounded-full backdrop-blur-md border border-cyan-400/20 w-fit mb-2">
                            <Calendar size={13} />
                            {new Date(blog.date).toLocaleDateString()}
                        </div>
                    </div>
                </div>
                
                <div className="p-8">
                    <h2 className="text-2xl md:text-3xl font-bold text-white mb-4 hover:text-cyan-300 cursor-pointer transition" onClick={() => toggleExpand(blog.id)}>
                        {blog.title}
                    </h2>
                    <p className="text-slate-300 text-base md:text-lg leading-relaxed mb-6 opacity-90">
                        {blog.excerpt}
                    </p>
                    
                    {expandedBlog === blog.id && (
                        <div className="mt-8 pt-8 border-t border-white/10 text-slate-300 prose prose-invert max-w-none animate-fade-in-up">
                             <p className="whitespace-pre-line leading-relaxed text-base md:text-lg">{blog.content}</p>
                        </div>
                    )}

                    <button 
                        onClick={() => toggleExpand(blog.id)}
                        className="mt-4 text-white text-sm font-semibold border-b-2 border-cyan-400 pb-1 hover:text-cyan-300 transition flex items-center gap-2 group"
                    >
                        {expandedBlog === blog.id ? 'Read Less' : 'Read Full Article'}
                        {expandedBlog === blog.id ? <ChevronUp size={18} /> : <ChevronDown size={18} className="group-hover:translate-y-1 transition-transform" />}
                    </button>
                </div>
                </article>
            ))}
            </div>
        )}
      </div>
    </div>
  );
};

export default Blogs;