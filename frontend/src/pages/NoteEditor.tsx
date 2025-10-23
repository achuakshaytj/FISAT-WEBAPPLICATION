import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { notesAPI, apiUtils } from "@/services/api";
import { useToast } from "@/hooks/use-toast";
import { Save, ArrowLeft, Loader2 } from "lucide-react";

const NoteEditor = () => {
  const navigate = useNavigate();
  const params = useParams();
  const id = params.id;
  const { toast } = useToast();

  const isFaculty = apiUtils.isFaculty();

  const [loading, setLoading] = useState<boolean>(!!id);
  const [saving, setSaving] = useState<boolean>(false);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [subject, setSubject] = useState("");
  const [course, setCourse] = useState("");
  const [tags, setTags] = useState<string>("");
  const [isPublished, setIsPublished] = useState<boolean>(true);

  useEffect(() => {
    if (!isFaculty) {
      navigate("/materials");
      return;
    }
    if (id) {
      (async () => {
        try {
          const res = await notesAPI.get(id);
          if (res.success && res.data?.note) {
            const n = res.data.note as any;
            setTitle(n.title || "");
            setContent(n.content || "");
            setSubject(n.subject || "");
            setCourse(n.course || "");
            setTags((n.tags || []).join(", "));
            setIsPublished(!!n.isPublished);
          }
        } catch (e) {
          toast({ title: "Error", description: "Failed to load note", variant: "destructive" });
        } finally {
          setLoading(false);
        }
      })();
    }
  }, [id, isFaculty, navigate, toast]);

  const onSave = async () => {
    if (!title || !content) {
      toast({ title: "Validation", description: "Title and content are required", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title,
        content,
        subject: subject || undefined,
        course: course || undefined,
        tags: tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        isPublished,
      };
      const res = id ? await notesAPI.update(id, payload) : await notesAPI.create(payload);
      if (res.success) {
        toast({ title: "Saved", description: id ? "Material updated" : "Material created" });
        navigate("/materials");
      } else {
        throw new Error(res.message);
      }
    } catch (e) {
      toast({ title: "Error", description: "Failed to save material", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/10 to-background">
      <div className="container mx-auto px-4 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={() => navigate("/materials")} className="gap-2">
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
            <h1 className="text-2xl font-bold">{id ? "Edit Material" : "New Material"}</h1>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={isPublished ? "default" : "secondary"}>{isPublished ? "Published" : "Draft"}</Badge>
            <Button onClick={onSave} disabled={saving} className="gap-2">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save
            </Button>
          </div>
        </div>

        <Card className="p-6 space-y-4">
          {loading ? (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading...
            </div>
          ) : (
            <>
              <Input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
              <div className="grid md:grid-cols-3 gap-3">
                <Input placeholder="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
                <Input placeholder="Course" value={course} onChange={(e) => setCourse(e.target.value)} />
                <Input placeholder="Tags (comma separated)" value={tags} onChange={(e) => setTags(e.target.value)} />
              </div>
              <Textarea placeholder="Content" value={content} onChange={(e) => setContent(e.target.value)} className="min-h-[200px]" />
              <div className="flex items-center gap-2">
                <input id="isPublished" type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} />
                <label htmlFor="isPublished" className="text-sm">Published</label>
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
};

export default NoteEditor;
