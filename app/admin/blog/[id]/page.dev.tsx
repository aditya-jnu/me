import PostEditor from "@/components/admin/PostEditor";

export default async function AdminPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PostEditor key={id === "new" ? "new" : "edit"} id={id} />;
}
