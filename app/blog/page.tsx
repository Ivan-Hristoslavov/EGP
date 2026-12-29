import { BlogList } from "@/components/site/BlogList";
import { PageIntro } from "@/components/site/PageIntro";
import { blogDate, getBlogPosts } from "@/lib/blog";

export const revalidate = 300;

export default async function BlogPage() {
  const posts = await getBlogPosts();

  return (
    <>
      <PageIntro title="Blog" />
      <div className="py-[clamp(19px,2.22vw,36px)]">
        {posts.length > 0 ? (
          <BlogList
            posts={posts.map((post) => ({
              ...post,
              date: blogDate(post.published_at),
            }))}
          />
        ) : (
          <p className="egp-wrap egp-lead">No articles yet.</p>
        )}
      </div>
    </>
  );
}
