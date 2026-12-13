import BlogEditor from "../BlogEditor";

export default async function Page({ searchParams }: { searchParams: Promise<{ ai?: string }> }) {
  const { ai } = await searchParams;
  return <BlogEditor initialAi={ai === "1"} />;
}
