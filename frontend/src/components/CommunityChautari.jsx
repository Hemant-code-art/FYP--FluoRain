import { useLanguage } from "../context/LanguageContext";
import React, { useState } from 'react';
import { 
  MessageSquare, 
  Send, 
  Flag, 
  Lock, 
  Plus, 
  Filter,
  Heart,
  Users,
  Lightbulb
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';

export default function CommunityChautari() {
  const { t: translate } = useLanguage();
  const { posts, postsError, createPost, reactToPost, addComment, reportPost } = useApp();
  const { user, isAnonymous, activeInitials } = useAuth();

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showCreateModal, setShowCreateModal] = useState(false);
  
  // New post form state
  const [postTitle, setPostTitle] = useState('');
  const [postContent, setPostContent] = useState('');
  const [postCategory, setPostCategory] = useState('Academic Stress');
  const [postAnonymously, setPostAnonymously] = useState(true);
  const [savingPost, setSavingPost] = useState(false);
  const [replyPending, setReplyPending] = useState({});

  // Active expanded comments
  const [expandedComments, setExpandedComments] = useState({});
  const [commentInputs, setCommentInputs] = useState({});

  const categories = [
    'All',
    'Academic Stress',
    'Career & Life Decisions',
    'Family & Expectations',
    'Overcoming Stigma',
    'Relationships'
  ];

  const filteredPosts = selectedCategory === 'All' 
    ? posts 
    : posts.filter(p => p.category === selectedCategory);

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!postTitle.trim() || !postContent.trim() || savingPost) return;
    setSavingPost(true);
    const saved = await createPost({
      title: postTitle.trim(),
      content: postContent.trim(),
      category: postCategory,
      isAnonymous: postAnonymously,
      authorAlias: postAnonymously ? user.anonymousAlias : user.fullName,
      initials: postAnonymously ? (user.anonymousAlias ? user.anonymousAlias.substring(0, 2).toUpperCase() : 'AN') : user.fullName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
    });
    setSavingPost(false);
    if (!saved) return;

    setPostTitle('');
    setPostContent('');
    setShowCreateModal(false);
  };

  const toggleComments = (postId) => {
    setExpandedComments(prev => ({
      ...prev,
      [postId]: !prev[postId]
    }));
  };

  const handleAddComment = async (postId) => {
    const text = (commentInputs[postId] || '').trim();
    if (!text || replyPending[postId]) return;
    setReplyPending((previous) => ({ ...previous, [postId]: true }));
    const saved = await addComment(postId, {
      text,
      authorAlias: isAnonymous ? user.anonymousAlias : user.fullName,
      isAnonymous,
      initials: activeInitials
    });
    setReplyPending((previous) => ({ ...previous, [postId]: false }));
    if (!saved) return;

    setCommentInputs(prev => ({
      ...prev,
      [postId]: prev[postId]?.trim() === text ? '' : prev[postId]
    }));
  };

  return (
    <section id="community" className="fluo-community py-16 sm:py-24 bg-white border-b border-sky-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {postsError && <p role="alert" className="mb-5 text-sm text-rose-700">{postsError}</p>}
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
          <div className="max-w-2xl">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#0F2942] tracking-tight mb-3">
              {translate("Chautari")}
            </h2>
            <p className="text-base sm:text-lg text-slate-600 font-medium">
              {translate("Shared experience and safer discussion. Share what you're holding inside without fear of judgment.")}
            </p>
          </div>

          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-sm shadow-md shadow-sky-300/30 transition-all hover:scale-[1.02] active:scale-[0.98] self-start md:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>{translate("Share Your Experience")}</span>
          </button>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 text-xs font-semibold no-scrollbar">
          <Filter className="w-4 h-4 text-sky-400 flex-shrink-0 mr-1" />
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 rounded-xl whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-sky-500 text-white shadow-xs'
                  : 'bg-sky-50/70 text-sky-800 hover:bg-sky-100 border border-sky-200/60'
              }`}
            >
              {translate(cat)}
            </button>
          ))}
        </div>

        {/* Community Posts Feed */}
        <div className="space-y-6">
          {filteredPosts.map(post => {
            const isCommentsOpen = !!expandedComments[post.id];

            return (
              <div
                key={post.id}
                className="bg-white rounded-2xl border border-sky-200/90 hover:border-sky-300 p-6 shadow-soft transition-all"
              >
                {/* Post Top Bar */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-800 font-bold flex items-center justify-center text-xs border border-sky-200 shadow-inner">
                      {post.initials || 'AN'}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-[#0F2942]">
                          {post.authorAlias}
                        </span>
                        {post.isAnonymous ? (
                          <span className="text-[10px] font-semibold text-sky-700 bg-sky-50 px-2.5 py-0.5 rounded-full border border-sky-200 flex items-center gap-1">
                            <Lock className="w-2.5 h-2.5" />
                            {translate("Anonymous")}
                          </span>
                        ) : (
                          <span className="text-[10px] font-semibold text-sky-800 bg-sky-100/70 px-2.5 py-0.5 rounded-full border border-sky-200">
                            {translate("Public Member")}
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-slate-400">{post.timeAgo}</span>
                    </div>
                  </div>

                  <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-sky-50 text-sky-800 border border-sky-100">
                    {translate(post.category)}
                  </span>
                </div>

                {/* Post Content */}
                <h3 className="text-lg font-bold text-[#0F2942] mb-2">
                  {post.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line mb-5">
                  {post.content}
                </p>

                {/* Post Interaction Footer with Clean Vector Icons */}
                <div className="flex flex-wrap items-center justify-between pt-4 border-t border-sky-100 gap-3 text-xs">
                  
                  {/* Reaction Buttons */}
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => reactToPost(post.id, 'care')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition ${
                        post.userReacted === 'care'
                          ? 'bg-sky-100 border-sky-300 text-sky-800 font-bold'
                          : 'bg-white border-sky-200 text-slate-600 hover:bg-sky-50'
                      }`}
                      title={translate("Send empathy")}
                    >
                      <Heart className="w-3.5 h-3.5 text-sky-500 fill-sky-400" />
                      <span>{post.reactions?.care || 0}</span>
                      <span className="hidden sm:inline">{translate("You're not alone")}</span>
                    </button>

                    <button
                      onClick={() => reactToPost(post.id, 'hugs')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition ${
                        post.userReacted === 'hugs'
                          ? 'bg-sky-100 border-sky-300 text-sky-800 font-bold'
                          : 'bg-white border-sky-200 text-slate-600 hover:bg-sky-50'
                      }`}
                      title={translate("Send support")}
                    >
                      <Users className="w-3.5 h-3.5 text-sky-500" />
                      <span>{post.reactions?.hugs || 0}</span>
                      <span className="hidden sm:inline">{translate("Support")}</span>
                    </button>

                    <button
                      onClick={() => reactToPost(post.id, 'insightful')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition ${
                        post.userReacted === 'insightful'
                          ? 'bg-sky-100 border-sky-300 text-sky-800 font-bold'
                          : 'bg-white border-sky-200 text-slate-600 hover:bg-sky-50'
                      }`}
                      title={translate("Insightful discussion")}
                    >
                      <Lightbulb className="w-3.5 h-3.5 text-sky-500" />
                      <span>{post.reactions?.insightful || 0}</span>
                    </button>
                  </div>

                  {/* Comments & Report Actions */}
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => toggleComments(post.id)}
                      className="inline-flex items-center gap-1.5 text-sky-700 hover:text-sky-900 font-semibold px-2 py-1 rounded"
                    >
                      <MessageSquare className="w-4 h-4 text-sky-500" />
                      <span>{post.commentsCount || 0}{' '}{translate("Responses")}</span>
                    </button>

                    <button
                      onClick={() => reportPost(post.id)}
                      className="text-slate-400 hover:text-sky-600 p-1.5 rounded"
                      title={translate("Report harmful content")}
                    >
                      <Flag className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Collapsible Discussion */}
                {isCommentsOpen && (
                  <div className="mt-5 pt-4 border-t border-sky-100 bg-[#F0F8FF]/60 -mx-6 -mb-6 p-6 rounded-b-2xl space-y-4">
                    
                    {post.comments && post.comments.length > 0 ? (
                      <div className="space-y-3">
                        {post.comments.map(c => (
                          <div key={c.id} className="bg-white rounded-xl p-3.5 border border-sky-200 text-xs shadow-2xs">
                            <div className="flex items-center justify-between mb-1">
                              <span className="font-bold text-[#0F2942] flex items-center gap-2">
                                <span className="w-6 h-6 rounded-md bg-sky-100 text-sky-800 font-bold text-[10px] flex items-center justify-center">
                                  {c.initials || 'AN'}
                                </span>
                                <span>{c.authorAlias}</span>
                              </span>
                              <span className="text-[10px] text-slate-400">{c.timeAgo}</span>
                            </div>
                            <p className="text-slate-700 leading-relaxed">{c.text}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-sky-700/70 italic text-center py-2">
                        {translate("No replies yet. Be the first to leave a word of encouragement.")}
                      </p>
                    )}

                    {/* Add reply input */}
                    <div className="flex items-center space-x-2 pt-2">
                      <input
                        type="text"
                        value={commentInputs[post.id] || ''}
                        onChange={(e) =>
                          setCommentInputs(prev => ({
                            ...prev,
                            [post.id]: e.target.value
                          }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleAddComment(post.id);
                        }}
                        placeholder={`Reply with kindness as ${isAnonymous ? user.anonymousAlias : user.fullName}...`}
                        className="flex-1 bg-white border border-sky-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-sky-400/40"
                      />
                      <button
                        onClick={() => handleAddComment(post.id)}
                        disabled={!(commentInputs[post.id] || '').trim()}
                        className="px-3.5 py-2 rounded-xl bg-sky-500 text-white font-bold text-xs hover:bg-sky-600 disabled:opacity-40 transition"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </div>

                  </div>
                )}

              </div>
            );
          })}
        </div>

        {/* Create Post Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-fade-in">
            <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-sky-200">
              
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-xl font-bold text-[#0F2942]">{translate("Share with the Chautari")}</h3>
                  <p className="text-xs text-slate-500">{translate("Your voice is safe and valued here.")}</p>
                </div>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="text-slate-400 hover:text-slate-600 p-1.5 text-sm"
                >
                  {translate("Close")}
                </button>
              </div>

              <form onSubmit={handleCreatePost} className="space-y-4">
                
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {translate("Select Topic Category")}
                  </label>
                  <select
                    value={postCategory}
                    onChange={(e) => setPostCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 text-sm bg-[#F0F8FF]/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-400/40"
                  >
                    <option value="Academic Stress">{translate("Academic Stress (IOE / TU / Board Exams)")}</option>
                    <option value="Career & Life Decisions">{translate("Career & Life Decisions (Abroad / Jobs)")}</option>
                    <option value="Family & Expectations">{translate("Family & Expectations")}</option>
                    <option value="Overcoming Stigma">{translate("Overcoming Stigma (First Time Therapy)")}</option>
                    <option value="Relationships">{translate("Relationships & Social Connection")}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {translate("Headline / Summary of how you feel")}
                  </label>
                  <input
                    type="text"
                    required
                    value={postTitle}
                    onChange={(e) => setPostTitle(e.target.value)}
                    placeholder="e.g. Overwhelmed by semester exams and afraid of disappointing my family"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400/40"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {translate("Your Thoughts")}
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={postContent}
                    onChange={(e) => setPostContent(e.target.value)}
                    placeholder={translate("Express openly what you are holding. You do not need to use perfect words.")}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400/40"
                  />
                </div>

                {/* Anonymous Posting Option */}
                <div className="bg-sky-50 rounded-2xl p-4 border border-sky-200 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-lg bg-sky-200 text-sky-800 flex items-center justify-center text-xs font-bold">
                      {activeInitials}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-sky-900">
                        {postAnonymously ? `Post as Anonymous (${user.anonymousAlias})` : `Post as ${user.fullName}`}
                      </div>
                      <div className="text-[11px] text-sky-700">
                        {postAnonymously ? 'Your real name and profile are completely hidden.' : 'Your profile name will be visible.'}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setPostAnonymously(!postAnonymously)}
                    className="text-xs font-bold underline text-sky-700 hover:text-sky-900"
                  >
                    {postAnonymously ? 'Show my real name' : 'Hide my identity'}
                  </button>
                </div>

                <div className="pt-2 flex items-center justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-800"
                  >
                    {translate("Cancel")}
                  </button>
                  <button
                    type="submit"
                    disabled={savingPost}
                    className="px-6 py-2.5 bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold rounded-xl shadow-md shadow-sky-300/30 transition"
                  >
                  {translate("Publish to Chautari")}
                  </button>
                </div>

              </form>

            </div>
          </div>
        )}

      </div>
    </section>
  );
}
