import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import EditProductForm from "@/components/admin/EditProductForm";

// تُبنى هذه الصفحة من بيانات حيّة في قاعدة البيانات — يجب تعطيل التوليد الثابت
export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: { slug: string } }) {
  const [product, categories] = await Promise.all([
    prisma.product.findUnique({
      where: { slug: params.slug },
      include: { images: { orderBy: { order: "asc" } } }
    }),
    prisma.category.findMany({ orderBy: { order: "asc" } })
  ]);

  if (!product) notFound();

  return (
    <div>
      <h1 style={{ fontSize: 24, marginBottom: 20 }}>تعديل المنتج: {product.title}</h1>
      <EditProductForm
        product={{
          id: product.id,
          slug: product.slug,
          sku: product.sku,
          title: product.title,
          categoryId: product.categoryId,
          price: Number(product.price),
          description: product.description ?? "",
          story: product.story ?? "",
          countryOfOrigin: product.countryOfOrigin ?? "",
          era: product.era ?? "",
          material: product.material ?? "",
          dimensions: product.dimensions ?? "",
          condition: product.condition ?? "",
          stock: product.stock,
          images: (product.images ?? []).map((img) => ({ id: img.id, url: img.url }))
        }}
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
      />
    </div>
  );
}
