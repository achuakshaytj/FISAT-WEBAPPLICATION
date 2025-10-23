import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { linkweeAPI, apiUtils, dmAPI } from "@/services/api";
import { useToast } from "@/hooks/use-toast";
import { Image as ImageIcon, MessageCircle, Send, User2, Heart, Loader2, Mail } from "lucide-react";
import { Base64Image, fetchImageAsBase64 } from "@/utils/imageUtils";

interface PostItem {
  _id: string;
  imageUrl: string;
  caption?: string;
  createdBy?: { _id: string; username: string; userType: string; profile?: { name?: string } };
  createdAt: string;
  likesCount?: number;
  commentsCount?: number;
  likedByMe?: boolean;
}

// Extract image path from URL for base64 conversion
const extractImagePath = (src?: string): string | null => {
  if (!src || src.trim() === '') return null;
  
  // If it's already a data URL, return null (no conversion needed)
  if (src.startsWith('data:')) return null;
  
  // If it's a full URL, extract the path
  if (src.startsWith('http')) {
    try {
      const url = new URL(src);
      let path = url.pathname;
      // Remove /uploads/ prefix if present
      if (path.startsWith('/uploads/')) {
        path = path.replace('/uploads/', '');
      }
      return path;
    } catch {
      return null;
    }
  }
  
  // For relative URLs, clean them up
  const cleanSrc = src.startsWith('/uploads/') ? src.replace('/uploads/', '') : src;
  return cleanSrc.startsWith('/') ? cleanSrc.slice(1) : cleanSrc;
};

interface CommentItem {
  _id: string;
  text: string;
  parentComment?: string | null;
  createdBy?: { username: string; userType: string; profile?: { name?: string } };
  createdAt: string;
}

interface MessageItem {
  _id: string;
  text: string;
  parentMessage?: string | null;
  createdBy?: { username: string; userType: string; profile?: { name?: string } };
  createdAt: string;
}

const Linkwee = () => {
  const { toast } = useToast();
  const isStudent = apiUtils.isStudent();
  const isFaculty = apiUtils.isFaculty();
  const canPost = isStudent || isFaculty; // posts allowed for students and faculty
  const currentUserId = apiUtils.getCurrentUser()?.id || apiUtils.getCurrentUser()?._id;
  const [filter, setFilter] = useState<'all' | 'student' | 'faculty'>('all');

  // Feed state
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loadingFeed, setLoadingFeed] = useState(false);
  const [newImageUrl, setNewImageUrl] = useState("");
  const [newCaption, setNewCaption] = useState("");
  const [composerFocus, setComposerFocus] = useState(false);
  const [showComposer, setShowComposer] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>("");
  const [commentTextByPost, setCommentTextByPost] = useState<Record<string, string>>({});
  const [showCommentsFor, setShowCommentsFor] = useState<Record<string, boolean>>({});
  const [commentsByPost, setCommentsByPost] = useState<Record<string, CommentItem[]>>({});
  const [loadingCommentsFor, setLoadingCommentsFor] = useState<Record<string, boolean>>({});

  // Messages state (student broadcast)
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [replyByMessage, setReplyByMessage] = useState<Record<string, string>>({});
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [commentsModalPostId, setCommentsModalPostId] = useState<string | null>(null);
  // DM modal state
  const [showDMModal, setShowDMModal] = useState(false);
  const [dmThreadId, setDmThreadId] = useState<string>("");
  const [dmWithUser, setDmWithUser] = useState<{ id: string; name: string }|null>(null);
  const [dmMessages, setDmMessages] = useState<Array<{ _id: string; text: string; sender?: { _id?: string; id?: string; username?: string; profile?: { name?: string } }; createdAt: string }>>([]);
  const [dmText, setDmText] = useState("");
  const [loadingDM, setLoadingDM] = useState(false);

  const loadFeed = async (opts: { reset?: boolean } = {}) => {
    try {
      setLoadingFeed(true);
      const currentPage = opts.reset ? 1 : page;
      const res = await linkweeAPI.listPosts({ page: currentPage, limit: 10 });
      if (res.success && res.data) {
        const newPosts = (res.data.posts as any) as PostItem[];
        setPages(res.data.pagination.pages);
        setPosts((prev) => (opts.reset ? newPosts : [...prev, ...newPosts]));
      }
    } catch {
      toast({ title: "Error", description: "Failed to load posts", variant: "destructive" });
    } finally {
      setLoadingFeed(false);
    }
  };

  const filteredPosts = useMemo(() => {
    if (filter === 'all') return posts;
    return posts.filter((p) => (p.createdBy?.userType || '').toLowerCase() === filter);
  }, [posts, filter]);

  const initials = (name?: string, fallback?: string) => {
    const n = (name || fallback || 'U').trim();
    const parts = n.split(' ').filter(Boolean);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  };

  const loadMessages = async () => {
    try {
      const res = await linkweeAPI.listMessages();
      if (res.success && res.data) setMessages(res.data.messages as any);
    } catch {
      toast({ title: "Error", description: "Failed to load messages", variant: "destructive" });
    }
  };

  useEffect(() => {
    loadFeed({ reset: true });
    loadMessages();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadMore = () => {
    if (page < pages && !loadingFeed) {
      const next = page + 1;
      setPage(next);
      // after state set, call load for next page
      setTimeout(() => loadFeed(), 0);
    }
  };

  const groupedMessages = useMemo(() => {
    const roots = (messages || []).filter((m) => !m.parentMessage);
    const repliesMap: Record<string, MessageItem[]> = {};
    (messages || []).forEach((m) => {
      if (m.parentMessage) {
        repliesMap[m.parentMessage] = repliesMap[m.parentMessage] || [];
        repliesMap[m.parentMessage].push(m);
      }
    });
    return { roots, repliesMap };
  }, [messages]);

  const openDMForUser = async (userId?: string, displayName?: string) => {
    if (!userId) return;
    try {
      setLoadingDM(true);
      const th = await dmAPI.getOrCreateThread(userId);
      const threadId = (th.data as any)?.thread?._id || (th as any)?.data?.thread?._id;
      if (!threadId) throw new Error('No thread');
      setDmThreadId(threadId);
      setDmWithUser({ id: userId, name: displayName || 'User' });
      const msgs = await dmAPI.listMessages(threadId);
      setDmMessages(((msgs.data as any)?.messages || []) as any);
      setShowDMModal(true);
    } catch {
      toast({ title: "Error", description: "Failed to open chat", variant: "destructive" });
    } finally {
      setLoadingDM(false);
    }
  };

  const sendDM = async () => {
    try {
      const text = dmText.trim();
      if (!text || !dmThreadId) return;
      const res = await dmAPI.sendMessage(dmThreadId, text);
      if (res.success && (res.data as any)?.message) {
        setDmMessages((prev) => [...prev, (res.data as any).message]);
        setDmText("");
      }
    } catch {
      toast({ title: "Error", description: "Failed to send message", variant: "destructive" });
    }
  };

  const submitPost = async () => {
    if (!canPost) return;
    try {
      let imageUrl = newImageUrl.trim();
      if (file) {
        const upload = await linkweeAPI.uploadImage(file);
        if (!upload.success || !upload.data) throw new Error(upload.message || 'Upload failed');
        imageUrl = upload.data.absoluteUrl || upload.data.imageUrl;
      }
      if (!imageUrl) {
        toast({ title: "Validation", description: "Please select an image to upload", variant: "destructive" });
        return;
      }
      const res = await linkweeAPI.createPost({ imageUrl, caption: newCaption.trim() || undefined });
      if (res.success) {
        setNewImageUrl("");
        setNewCaption("");
        setFile(null);
        setPreview("");
        setPage(1);
        await loadFeed({ reset: true });
        toast({ title: "Posted", description: "Your achievement was posted" });
      } else {
        throw new Error(res.message);
      }
    } catch {
      toast({ title: "Error", description: "Failed to create post", variant: "destructive" });
    }
  };

  const addComment = async (postId: string, parentComment?: string) => {
    const text = (commentTextByPost[postId] || "").trim();
    if (!text) return;
    try {
      const res = await linkweeAPI.addComment(postId, { text, parentComment });
      if (res.success) {
        setCommentTextByPost((p) => ({ ...p, [postId]: "" }));
        toast({ title: "Comment added" });
        // reload comments if visible
        if (showCommentsFor[postId]) await fetchComments(postId);
      }
    } catch {
      toast({ title: "Error", description: "Failed to add comment", variant: "destructive" });
    }
  };

  const fetchComments = async (postId: string) => {
    try {
      setLoadingCommentsFor((m) => ({ ...m, [postId]: true }));
      const res = await linkweeAPI.listComments(postId);
      if (res.success && res.data) {
        setCommentsByPost((m) => ({ ...m, [postId]: res.data.comments as any }));
      }
    } finally {
      setLoadingCommentsFor((m) => ({ ...m, [postId]: false }));
    }
  };

  const toggleComments = async (postId: string) => {
    setShowCommentsFor((m) => ({ ...m, [postId]: !m[postId] }));
    const willShow = !showCommentsFor[postId];
    if (willShow) await fetchComments(postId);
  };

  const toggleLike = async (postId: string, likedByMe?: boolean) => {
    try {
      // optimistic update
      setPosts((prev) => prev.map((p) => p._id === postId ? { ...p, likedByMe: !likedByMe, likesCount: Math.max(0, (p.likesCount || 0) + (likedByMe ? -1 : 1)) } : p));
      const res = likedByMe ? await linkweeAPI.unlikePost(postId) : await linkweeAPI.likePost(postId);
      if (!res.success) throw new Error('Failed');
    } catch {
      // revert on failure by reloading the first page (cheap fix for now)
      await loadFeed({ reset: true });
      toast({ title: "Error", description: "Failed to update like", variant: "destructive" });
    }
  };

  const postMessage = async (parentMessage?: string) => {
    if (!isStudent) {
      toast({ title: "Not allowed", description: "Only students can post messages" });
      return;
    }
    const text = (parentMessage ? replyByMessage[parentMessage] : newMessage).trim();
    if (!text) return;
    try {
      const res = await linkweeAPI.createMessage({ text, parentMessage });
      if (res.success) {
        if (parentMessage) {
          setReplyByMessage((p) => ({ ...p, [parentMessage]: "" }));
        } else {
          setNewMessage("");
        }
        loadMessages();
      }
    } catch {
      toast({ title: "Error", description: "Failed to post message", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/10 to-background">
      {/* Hero Header */}
      <div className="w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white">
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-extrabold mb-2">Welcome to Linkwee</h1>
            <p className="text-white/90 mb-6">Celebrate achievements, inspire others, and build our campus community together.</p>
            {canPost && (
              <Button onClick={() => { setShowComposer(true); }} className="bg-white text-indigo-600 hover:bg-white/90 font-medium">
                <span className="mr-2">+</span> Share Achievement
              </Button>
            )}

      {/* DM Modal */}
      {showDMModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-background rounded-lg shadow-lg w-full max-w-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Chat with {dmWithUser?.name || 'User'}</h3>
              <Button variant="ghost" onClick={() => { setShowDMModal(false); setDmThreadId(''); setDmMessages([]); }}>Close</Button>
            </div>
            <div className="max-h-80 overflow-y-auto space-y-2">
              {loadingDM ? (
                <div className="flex items-center gap-2 text-xs text-muted-foreground"><Loader2 className="h-3 w-3 animate-spin" /> Loading…</div>
              ) : (
                dmMessages.map(m => {
                  const isMe = String(m.sender?._id || m.sender?.id) === String(currentUserId);
                  const senderName = isMe ? 'You' : (m.sender?.profile?.name || m.sender?.username || 'User');
                  return (
                    <div key={m._id} className={`text-sm border rounded p-2 ${isMe ? 'bg-blue-50 ml-4' : 'bg-gray-50 mr-4'}`}>
                      <div className="text-xs text-muted-foreground mb-1">
                        {new Date(m.createdAt).toLocaleString()}
                      </div>
                      <div><strong>{senderName}:</strong> {m.text}</div>
                    </div>
                  );
                })
              )}
              {(!loadingDM && dmMessages.length === 0) && <div className="text-xs text-muted-foreground">No messages yet.</div>}
            </div>
            <div className="flex items-center gap-2">
              <Input placeholder="Type a message" value={dmText} onChange={(e)=>setDmText(e.target.value)} className="h-9 text-sm" />
              <Button size="sm" className="h-9 px-3" onClick={sendDM} disabled={!dmThreadId}>Send</Button>
            </div>
          </div>
        </div>
      )}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 space-y-6">

        <Tabs defaultValue="feed" className="space-y-6">
          <TabsList>
            <TabsTrigger value="feed">Feed</TabsTrigger>
            <TabsTrigger value="messages">Messages</TabsTrigger>
          </TabsList>

          <TabsContent value="feed" className="space-y-4">
            {/* Filter Chips */}
            <div className="flex justify-center">
              <div className="inline-flex items-center gap-2 bg-secondary/40 rounded-full p-1">
                <Button size="sm" variant={filter==='all'?'default':'ghost'} className="rounded-full" onClick={()=>setFilter('all')}>All Posts</Button>
                <Button size="sm" variant={filter==='student'?'default':'ghost'} className="rounded-full" onClick={()=>setFilter('student')}>Students</Button>
                <Button size="sm" variant={filter==='faculty'?'default':'ghost'} className="rounded-full" onClick={()=>setFilter('faculty')}>Faculty</Button>
              </div>
            </div>
            {canPost && showComposer && (
              <Card className="p-4 space-y-3">
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Input type="file" accept="image/*" onChange={(e)=>{
                      const f = e.target.files?.[0] || null;
                      setFile(f);
                      setPreview(f ? URL.createObjectURL(f) : "");
                    }} />
                    <Input placeholder="Caption (optional)" value={newCaption} onChange={(e) => setNewCaption(e.target.value)} />
                  </div>
                  {preview && (
                    <div className="rounded-md overflow-hidden border">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={preview} alt="preview" className="max-h-72 w-full object-cover" />
                    </div>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button onClick={submitPost} className="gap-2"><Send className="h-4 w-4" /> Post</Button>
                  <Button variant="outline" onClick={()=>{ setShowComposer(false); setFile(null); setPreview(""); setNewCaption(""); setNewImageUrl(""); }}>Cancel</Button>
                </div>
              </Card>
            )}

            {filteredPosts.map((p) => (
              <Card key={p._id} className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-secondary/60 flex items-center justify-center text-xs font-semibold text-foreground">
                      {initials(p.createdBy?.profile?.name, p.createdBy?.username)}
                    </div>
                    <div className="leading-tight">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-foreground">{p.createdBy?.profile?.name || p.createdBy?.username || 'User'}</span>
                        <Badge variant="secondary" className="text-xs capitalize">{p.createdBy?.userType}</Badge>
                      </div>
                      <div className="text-xs text-muted-foreground">{new Date(p.createdAt).toLocaleString()}</div>
                    </div>
                  </div>
                  {p.createdBy?._id && String(p.createdBy._id) !== String(currentUserId) && (
                    <button onClick={() => openDMForUser(p.createdBy?._id, p.createdBy?.profile?.name || p.createdBy?.username)} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
                      <Mail className="h-4 w-4" /> Message
                    </button>
                  )}
                </div>
                <div>
                  <Base64Image
                    imagePath={extractImagePath(p.imageUrl) || ''}
                    alt={p.caption || "post"}
                    className="w-full rounded-md border"
                    fallbackSrc="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmNGY2Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5YTNhZiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkltYWdlIG5vdCBhdmFpbGFibGU8L3RleHQ+PC9zdmc+"
                  />
                </div>
                {p.caption && <div className="text-sm">{p.caption}</div>}

                <div className="flex items-center gap-4 text-sm">
                  <button onClick={() => toggleLike(p._id, p.likedByMe)} className={`inline-flex items-center gap-1 ${p.likedByMe ? 'text-red-600' : 'text-muted-foreground'} hover:text-red-600`}>
                    <Heart className={`h-4 w-4 ${p.likedByMe ? 'fill-red-600' : ''}`} />
                    <span>{p.likesCount || 0}</span>
                  </button>
                  <button onClick={() => { setCommentsModalPostId(p._id); toggleComments(p._id); }} className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground">
                    <MessageCircle className="h-4 w-4" />
                    <span>{p.commentsCount || 0} Comments</span>
                  </button>
                </div>
                {/* Inline comments replaced by modal */}
              </Card>
            ))}

            <div className="flex justify-center">
              {page < pages && (
                <Button variant="outline" onClick={loadMore} disabled={loadingFeed} className="gap-2">
                  {loadingFeed ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Load more
                </Button>
              )}
            </div>
          </TabsContent>

          <TabsContent value="messages" className="space-y-4">
            {isStudent && (
              <Card className="p-4 space-y-3">
                <Textarea placeholder="Share with all students" value={newMessage} onChange={(e) => setNewMessage(e.target.value)} />
                <div>
                  <Button onClick={() => postMessage()} className="gap-2"><Send className="h-4 w-4" /> Post</Button>
                </div>
              </Card>
            )}

            {groupedMessages.roots.map((m) => (
              <Card key={m._id} className="p-4 space-y-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <User2 className="h-4 w-4" />
                  <span>{m.createdBy?.profile?.name || m.createdBy?.username || "User"}</span>
                  <Badge variant="outline" className="text-xs">{m.createdBy?.userType}</Badge>
                  <span>• {new Date(m.createdAt).toLocaleString()}</span>
                </div>
                <div className="text-sm">{m.text}</div>
                {/* replies */}
                <div className="pl-4 border-l space-y-2">
                  {(groupedMessages.repliesMap[m._id] || []).map((r) => (
                    <div key={r._id} className="text-sm">
                      <span className="text-muted-foreground">{r.createdBy?.profile?.name || r.createdBy?.username}: </span>
                      {r.text}
                    </div>
                  ))}
                  {isStudent && (
                    <div className="grid md:grid-cols-4 gap-2">
                      <div className="md:col-span-3">
                        <Input placeholder="Reply" value={replyByMessage[m._id] || ""} onChange={(e) => setReplyByMessage((p) => ({ ...p, [m._id]: e.target.value }))} />
                      </div>
                      <div>
                        <Button onClick={() => postMessage(m._id)} className="w-full">Reply</Button>
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </TabsContent>
        </Tabs>
      </div>

      {/* Messages Modal */}
      {showMessageModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-background rounded-lg shadow-lg w-full max-w-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Messages</h3>
              <Button variant="ghost" onClick={() => setShowMessageModal(false)}>Close</Button>
            </div>
            <div className="max-h-80 overflow-y-auto space-y-2">
              {groupedMessages.roots.map((m) => (
                <div key={m._id} className="border rounded-md p-2 text-sm">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <User2 className="h-3 w-3" />
                    <span>{m.createdBy?.profile?.name || m.createdBy?.username || 'User'}</span>
                    <span>• {new Date(m.createdAt).toLocaleString()}</span>
                  </div>
                  <div className="mt-1">{m.text}</div>
                </div>
              ))}
              {groupedMessages.roots.length === 0 && (
                <div className="text-xs text-muted-foreground">No messages yet.</div>
              )}
            </div>
            {isStudent && (
              <div className="flex items-center gap-2">
                <Input placeholder="Share with all students" value={newMessage} onChange={(e)=>setNewMessage(e.target.value)} />
                <Button size="sm" onClick={() => postMessage()}>Send</Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Comments Modal */}
      {commentsModalPostId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-background rounded-lg shadow-lg w-full max-w-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Comments</h3>
              <Button variant="ghost" onClick={() => setCommentsModalPostId(null)}>Close</Button>
            </div>
            <div className="max-h-80 overflow-y-auto">
              {loadingCommentsFor[commentsModalPostId] ? (
                <div className="flex items-center gap-2 text-muted-foreground text-xs"><Loader2 className="h-3 w-3 animate-spin" /> Loading comments...</div>
              ) : (
                <div className="space-y-1">
                  {(commentsByPost[commentsModalPostId] || []).map((c) => (
                    <div key={c._id} className="text-xs py-0.5">
                      <span className="text-muted-foreground">{c.createdBy?.profile?.name || c.createdBy?.username}:</span> {c.text}
                    </div>
                  ))}
                  {(commentsByPost[commentsModalPostId] || []).length === 0 && (
                    <div className="text-[11px] text-muted-foreground">No comments yet.</div>
                  )}
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Input placeholder="Add a comment" value={commentTextByPost[commentsModalPostId] || ''} onChange={(e)=>setCommentTextByPost((prev)=>({ ...prev, [commentsModalPostId]: e.target.value }))} className="h-9 text-sm" />
              <Button size="sm" variant="outline" className="h-9 px-3" onClick={() => addComment(commentsModalPostId!)}>Reply</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Linkwee;
