import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { CmsPage } from "@/components/site/CmsPage";
import { publicPageFn } from "@/rpc";

export const Route = createFileRoute("/pages/$slug")({
  loader: async ({ params }) => {
    const res = (await publicPageFn({ data: { slug: params.slug } })) as any;
    if (!res?.ok) throw notFound();
    return { page: res.page };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.page.seoTitle || loaderData.page.title} — House of Nihira` },
          {
            name: "description",
            content: loaderData.page.seoDescription || loaderData.page.title,
          },
        ]
      : [],
  }),
  notFoundComponent: () => (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground p-6 text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-4 font-display text-5xl">Page not found</h1>
      <Link to="/" className="mt-8 link-underline text-[11px] uppercase tracking-[0.28em]">
        Return home
      </Link>
    </div>
  ),
  component: PageView,
});

function PageView() {
  const { page } = Route.useLoaderData() as { page: any };
  return <CmsPage page={page} />;
}
