import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, MessageSquare, AtSign } from 'lucide-react';
import { useBugs } from '../../context/BugContext';
import { useAuth } from '../../context/AuthContext';
import { useRealtime } from '../../context/RealtimeContext';
import Avatar from './Avatar';
import { timeAgo } from '../../utils/helpers';

const TEAM = ['Alice Admin', 'Dave Dev', 'Tina Tester'];

export default function Comments({ bugId, bugTitle }) {
  const { addComment, getComments } = useBugs();
  const { user } = useAuth();
  const { sendTyping, typingByBug } = useRealtime();
  const [text, setText] = useState('');
  const [showMentions, setShowMentions] = useState(false);
  const [mentionQuery, setMentionQuery] = useState('');
  const inputRef = useRef(null);
  const comments = getComments(bugId);
  const typingUsers = (typingByBug[bugId] || []).filter(u => u !== user?.name);

  const handleInput = (e) => {
    const val = e.target.value;
    setText(val);
    sendTyping(bugId, user?.name || 'Anonymous');
    // Detect @ mention
    const atIdx = val.lastIndexOf('@');
    if (atIdx !== -1 && atIdx === val.length - 1) {
      setShowMentions(true);
      setMentionQuery('');
    } else if (atIdx !== -1 && val.slice(atIdx + 1).match(/^\w+$/)) {
      setShowMentions(true);
      setMentionQuery(val.slice(atIdx + 1).toLowerCase());
    } else {
      setShowMentions(false);
    }
  };

  const insertMention = (name) => {
    const atIdx = text.lastIndexOf('@');
    setText(text.slice(0, atIdx) + `@${name} `);
    setShowMentions(false);
    inputRef.current?.focus();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    addComment(bugId, text.trim(), user?.name || 'Anonymous');
    setText('');
    setShowMentions(false);
  };

  const filteredTeam = TEAM.filter(n =>
    n.toLowerCase().includes(mentionQuery) && n !== user?.name
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <MessageSquare size={16} className="text-zinc-400" />
        <h4 className="font-semibold text-sm text-zinc-900 dark:text-white">
          Comments ({comments.length})
        </h4>
      </div>

      {/* Comment list */}
      <div className="space-y-3 max-h-64 overflow-y-auto">
        <AnimatePresence>
          {comments.length === 0 ? (
            <p className="text-xs text-zinc-400 text-center py-4">No comments yet. Be the first!</p>
          ) : (
            comments.map(c => (
              <motion.div key={c.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                className="flex gap-3">
                <Avatar name={c.author} size="xs" className="mt-0.5 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="bg-zinc-50 dark:bg-zinc-800 rounded-xl rounded-tl-sm px-3 py-2.5">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-semibold text-zinc-900 dark:text-white">{c.author}</span>
                      <span className="text-[10px] text-zinc-400">{timeAgo(c.timestamp)}</span>
                    </div>
                    <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
                      {/* Highlight @mentions */}
                      {c.text.split(/(@\w+)/g).map((part, i) =>
                        part.startsWith('@')
                          ? <span key={i} className="text-primary-600 dark:text-primary-400 font-medium">{part}</span>
                          : part
                      )}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="relative">
        <div className="flex gap-2 items-end">
          <Avatar name={user?.name} size="xs" className="mb-2.5 shrink-0" />
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={text}
              onChange={handleInput}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(e); } }}
              placeholder={`Comment on "${bugTitle}"... Use @ to mention`}
              rows={2}
              className="input resize-none text-xs py-2.5 pr-10"
            />
            <button type="button" onClick={() => { setText(t => t + '@'); setShowMentions(true); inputRef.current?.focus(); }}
              className="absolute right-2.5 bottom-2.5 text-zinc-400 hover:text-primary-600 transition-colors">
              <AtSign size={14} />
            </button>
          </div>
          <motion.button type="submit" disabled={!text.trim()} whileTap={{ scale: 0.9 }}
            className="btn-primary px-3 py-2.5 mb-0.5 disabled:opacity-40">
            <Send size={14} />
          </motion.button>
        </div>

        {/* Mention dropdown */}
        <AnimatePresence>
          {showMentions && filteredTeam.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="absolute bottom-full left-8 mb-1 bg-white dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 shadow-card-lg overflow-hidden z-20">
              {filteredTeam.map(name => (
                <button key={name} type="button" onClick={() => insertMention(name)}
                  className="flex items-center gap-2 w-full px-3 py-2 hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-colors">
                  <Avatar name={name} size="xs" />
                  <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">{name}</span>
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </form>

      {typingUsers.length > 0 && (
        <div className="flex items-center gap-2 text-[11px] text-primary-600 dark:text-primary-400">
          <span className="w-2 h-2 rounded-full bg-primary-500 animate-pulse" />
          <span>{typingUsers.join(', ')} {typingUsers.length === 1 ? 'is' : 'are'} typing…</span>
        </div>
      )}
    </div>
  );
}
