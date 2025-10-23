import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { notesAPI, apiUtils } from "@/services/api";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit, Trash2, Search, Tag, BookOpenText, User2, Loader2 } from "lucide-react";

interface NoteItem {
  _id: string;
  title: string;
  content: string;
  subject?: string;
  course?: string;
  tags?: string[];
  isPublished: boolean;
  createdBy: {
    username: string;
    userType: "faculty" | "admin" | "student";
    profile?: { name?: string };
  };
  createdAt: string;
  updatedAt: string;
}

const Materials = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const isFaculty = apiUtils.isFaculty();

  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [q, setQ] = useState("");
  const [subject, setSubject] = useState("");
  const [course, setCourse] = useState("");
  const [tags, setTags] = useState("");

  const loadNotes = async () => {
    try {
      setLoading(true);
      const res = await notesAPI.list({ q, subject, course, tags, limit: 20 });
      if (res.success && res.data) {
        setNotes(res.data.notes as unknown as NoteItem[]);
      }
    } catch (e) {
      toast({ title: "Error", description: "Failed to load materials", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => notes, [notes]);

  const handleDelete = async (id: string) => {
    if (!isFaculty) return;
    const yes = confirm("Delete this material? This action cannot be undone.");
    if (!yes) return;
    try {
      const res = await notesAPI.remove(id);
      if (res.success) {
        toast({ title: "Deleted", description: "Material removed" });
        loadNotes();
      } else {
        throw new Error(res.message);
      }
    } catch (e) {
      toast({ title: "Error", description: "Failed to delete material", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/10 to-background">
      <div className="container mx-auto px-4 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BookOpenText className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold">Materials</h1>
          </div>
          {isFaculty && (
            <Button onClick={() => navigate("/materials/new")} className="gap-2">
              <Plus className="h-4 w-4" /> New Material
            </Button>
          )}
        </div>

        {/* Filters */}
        <Card className="p-4">
          <div className="grid md:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search" className="pl-8" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <Input placeholder="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
            <Input placeholder="Course" value={course} onChange={(e) => setCourse(e.target.value)} />
            <div className="relative">
              <Tag className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Tags (comma separated)" className="pl-8" value={tags} onChange={(e) => setTags(e.target.value)} />
            </div>
          </div>
          <div className="mt-3 flex gap-2">
            <Button size="sm" onClick={loadNotes}>Apply</Button>
            <Button size="sm" variant="outline" onClick={() => { setQ(""); setSubject(""); setCourse(""); setTags(""); }}>Reset</Button>
          </div>
        </Card>

        {/* List */}
        <div className="space-y-3">
          {loading && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading materials...
            </div>
          )}
          {!loading && filtered.length === 0 && (
            <Card className="p-6 text-center text-muted-foreground">No materials found.</Card>
          )}
          {filtered.map((n) => (
            <Card key={n._id} className="p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="text-lg font-semibold">{n.title}</h3>
                  <div className="text-sm text-muted-foreground flex items-center gap-2">
                    {n.subject && <span>{n.subject}</span>}
                    {n.course && <span>• {n.course}</span>}
                    {n.createdBy && (
                      <span className="flex items-center gap-1">• <User2 className="h-3 w-3" /> {n.createdBy.profile?.name || n.createdBy.username}</span>
                    )}
                    <span>• {new Date(n.updatedAt || n.createdAt).toLocaleString()}</span>
                  </div>
                  {n.tags && n.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-1">
                      {n.tags.map((t) => (
                        <Badge key={t} variant="secondary">{t}</Badge>
                      ))}
                    </div>
                  )}
                  <div className="mt-3">
                    <Textarea readOnly value={n.content} className="min-h-[80px]" />
                  </div>
                </div>
                {isFaculty && (
                  <div className="flex gap-2 shrink-0">
                    <Button variant="outline" size="sm" onClick={() => navigate(`/materials/${n._id}/edit`)} className="gap-1">
                      <Edit className="h-4 w-4" /> Edit
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => handleDelete(n._id)} className="gap-1">
                      <Trash2 className="h-4 w-4" /> Delete
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Materials;
