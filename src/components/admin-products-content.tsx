"use client";

import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp,
} from "firebase/firestore";
import { deleteObject, getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { db, storage } from "@/lib/firebase";
import { useAdminAccess } from "@/components/use-admin-access";

type ProductCategory = "Nail Sets" | "Beauty Products";

type ProductRecord = {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  price: number;
  description: string;
  badge?: string | null;
  imageUrl?: string | null;
  imageUrls?: string[];
  imagePath?: string | null;
  imagePaths?: string[];
  isActive?: boolean;
  createdAt?: Timestamp;
};

type ProductFormState = {
  slug: string;
  name: string;
  category: ProductCategory;
  price: string;
  description: string;
  badge: string;
  imageUrl: string;
};

const initialForm: ProductFormState = {
  slug: "",
  name: "",
  category: "Nail Sets",
  price: "",
  description: "",
  badge: "",
  imageUrl: "",
};

const normalizeSlug = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

const fileToCroppedThumbnail = async (file: File) => {
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const imageElement = new Image();
    const objectUrl = URL.createObjectURL(file);

    imageElement.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(imageElement);
    };

    imageElement.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Unable to read image"));
    };

    imageElement.src = objectUrl;
  });

  const shortestEdge = Math.min(image.width, image.height);
  const cropX = (image.width - shortestEdge) / 2;
  const cropY = (image.height - shortestEdge) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 1200;

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Unable to process image");
  }

  context.drawImage(
    image,
    cropX,
    cropY,
    shortestEdge,
    shortestEdge,
    0,
    0,
    canvas.width,
    canvas.height,
  );

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, "image/jpeg", 0.9);
  });

  if (!blob) {
    throw new Error("Unable to process image");
  }

  return blob;
};

export function AdminProductsContent() {
  const { user, loading, isAdmin, checkingAdmin } = useAdminAccess();
  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [form, setForm] = useState<ProductFormState>(initialForm);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [localPreviewUrls, setLocalPreviewUrls] = useState<string[]>([]);
  const [existingGalleryUrls, setExistingGalleryUrls] = useState<string[]>([]);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [existingImagePaths, setExistingImagePaths] = useState<string[]>([]);
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (imageFiles.length === 0) {
      setLocalPreviewUrls([]);
      return;
    }

    const objectUrls = imageFiles.map((file) => URL.createObjectURL(file));
    setLocalPreviewUrls(objectUrls);

    return () => {
      objectUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [imageFiles]);

  useEffect(() => {
    if (!isAdmin) {
      setProducts([]);
      return;
    }

    const unsubscribe = onSnapshot(
      query(collection(db, "products"), orderBy("createdAt", "desc")),
      (snapshot) => {
        setProducts(
          snapshot.docs.map((item) => {
            const data = item.data() as Omit<ProductRecord, "id">;
            return {
              id: item.id,
              ...data,
            };
          }),
        );
      },
    );

    return () => unsubscribe();
  }, [isAdmin]);

  const canSave = useMemo(
    () =>
      Boolean(
        form.name.trim() && form.description.trim() && form.price.trim() && normalizeSlug(form.slug),
      ),
    [form],
  );

  const resetEditor = () => {
    setEditingProductId(null);
    setExistingImagePaths([]);
    setExistingGalleryUrls([]);
    setImageFiles([]);
    setForm(initialForm);
  };

  const handleSelectedFiles = (files: FileList | null) => {
    const selected = files ? Array.from(files).filter((file) => file.type.startsWith("image/")) : [];
    setImageFiles(selected.slice(0, 6));
  };

  const startEditing = (product: ProductRecord) => {
    setEditingProductId(product.id);
    const galleryUrls = product.imageUrls && product.imageUrls.length > 0
      ? product.imageUrls
      : product.imageUrl
        ? [product.imageUrl]
        : [];
    const galleryPaths = product.imagePaths && product.imagePaths.length > 0
      ? product.imagePaths
      : product.imagePath
        ? [product.imagePath]
        : [];

    setExistingGalleryUrls(galleryUrls);
    setExistingImagePaths(galleryPaths);
    setImageFiles([]);
    setForm({
      slug: product.slug,
      name: product.name,
      category: product.category,
      price: String(product.price),
      description: product.description,
      badge: product.badge ?? "",
      imageUrl: product.imageUrl ?? "",
    });
  };

  const handleCreateProduct = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage(null);

    const slug = normalizeSlug(editingProductId ?? form.slug ?? form.name);
    const price = Number(form.price);

    if (!slug || Number.isNaN(price)) {
      setMessage("Please provide a valid product name, slug, and price.");
      return;
    }

    setSaving(true);

    try {
      let imageUrl = form.imageUrl.trim() || null;
      let imageUrls = imageUrl ? [imageUrl] : [];
      let imagePaths = [...existingImagePaths];
      const previousImagePathsToDelete: string[] = [];

      if (imageFiles.length > 0) {
        const uploadedImageUrls: string[] = [];
        const uploadedImagePaths: string[] = [];

        for (const [index, file] of imageFiles.entries()) {
          const resizedBlob = await fileToCroppedThumbnail(file);
          const storagePath = `products/${slug}-${Date.now()}-${index}.jpg`;
          const imageRef = ref(storage, storagePath);

          await uploadBytes(imageRef, resizedBlob, { contentType: "image/jpeg" });
          uploadedImageUrls.push(await getDownloadURL(imageRef));
          uploadedImagePaths.push(storagePath);
        }

        imageUrls = uploadedImageUrls;
        imageUrl = uploadedImageUrls[0] ?? null;
        previousImagePathsToDelete.push(...existingImagePaths);
        imagePaths = uploadedImagePaths;
      }

      const payload: Record<string, unknown> = {
        slug,
        name: form.name.trim(),
        category: form.category,
        price,
        description: form.description.trim(),
        badge: form.badge.trim() || null,
        imageUrl,
        imageUrls,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      if (imagePaths.length > 0) {
        payload.imagePath = imagePaths[0];
        payload.imagePaths = imagePaths;
      }

      if (!editingProductId) {
        payload.isActive = true;
      }

      await setDoc(doc(db, "products", slug), payload, { merge: true });

      for (const oldPath of previousImagePathsToDelete) {
        if (!imagePaths.includes(oldPath)) {
          try {
            await deleteObject(ref(storage, oldPath));
          } catch {
          }
        }
      }

      resetEditor();
      setMessage(editingProductId ? "Product updated." : "Product saved.");
    } catch {
      setMessage("Could not save product.");
    } finally {
      setSaving(false);
    }
  };

  const toggleProductActive = async (product: ProductRecord) => {
    setMessage(null);

    try {
      await updateDoc(doc(db, "products", product.id), {
        isActive: !product.isActive,
        updatedAt: serverTimestamp(),
      });
      setMessage(`Updated ${product.name}.`);
    } catch {
      setMessage("Could not update product state.");
    }
  };

  const deleteProduct = async (product: ProductRecord) => {
    setMessage(null);

    try {
      const galleryPaths = product.imagePaths && product.imagePaths.length > 0
        ? product.imagePaths
        : product.imagePath
          ? [product.imagePath]
          : [];

      for (const path of galleryPaths) {
        try {
          await deleteObject(ref(storage, path));
        } catch {
        }
      }

      await deleteDoc(doc(db, "products", product.id));

      if (editingProductId === product.id) {
        resetEditor();
      }

      setMessage(`Deleted ${product.name}.`);
    } catch {
      setMessage("Could not delete product.");
    }
  };

  if (loading || checkingAdmin) {
    return <p className="text-sm text-[var(--dream-muted)]">Loading admin access...</p>;
  }

  if (!user) {
    return <p className="text-sm text-[var(--dream-muted)]">Please sign in to continue.</p>;
  }

  if (!isAdmin) {
    return (
      <p className="text-sm text-[var(--dream-muted)]">
        Admin access not found. Create `admins/{user.uid}` in Firestore to grant access.
      </p>
    );
  }

  return (
    <section className="space-y-6 rounded-[2rem] border border-white/70 bg-white/75 p-8 shadow-[0_12px_28px_rgba(96,80,120,0.12)] sm:p-10">
      <div>
        <h2 className="font-display text-4xl text-[var(--dream-ink)]">Product Management</h2>
        <p className="mt-2 text-sm text-[var(--dream-muted)]">
          Add and manage products from your admin panel.
        </p>
      </div>

      {editingProductId ? (
        <div className="rounded-2xl border border-[var(--dream-lilac)]/55 bg-[var(--dream-mist)]/35 px-4 py-3 text-sm text-[var(--dream-ink)]">
          Editing product <span className="font-semibold">{editingProductId}</span>
          <button
            type="button"
            onClick={resetEditor}
            className="ml-3 rounded-full border border-[var(--dream-lilac)] px-3 py-1 text-xs font-semibold tracking-[0.08em] uppercase"
          >
            Cancel
          </button>
        </div>
      ) : null}

      <form onSubmit={handleCreateProduct} className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm text-[var(--dream-ink)]">
          Product name
          <input
            value={form.name}
            onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
            className="mt-2 w-full rounded-xl border border-[var(--dream-lilac)]/75 bg-white px-3 py-2"
            required
          />
        </label>
        <label className="text-sm text-[var(--dream-ink)]">
          Slug
          <input
            value={form.slug}
            onChange={(event) => setForm((prev) => ({ ...prev, slug: event.target.value }))}
            className="mt-2 w-full rounded-xl border border-[var(--dream-lilac)]/75 bg-white px-3 py-2"
            placeholder="aurora-dream-set"
            disabled={Boolean(editingProductId)}
            required
          />
        </label>
        <label className="text-sm text-[var(--dream-ink)]">
          Category
          <select
            value={form.category}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, category: event.target.value as ProductCategory }))
            }
            className="mt-2 w-full rounded-xl border border-[var(--dream-lilac)]/75 bg-white px-3 py-2"
          >
            <option value="Nail Sets">Nail Sets</option>
            <option value="Beauty Products">Beauty Products</option>
          </select>
        </label>
        <label className="text-sm text-[var(--dream-ink)]">
          Price
          <input
            value={form.price}
            onChange={(event) => setForm((prev) => ({ ...prev, price: event.target.value }))}
            className="mt-2 w-full rounded-xl border border-[var(--dream-lilac)]/75 bg-white px-3 py-2"
            type="number"
            min="0"
            step="0.01"
            required
          />
        </label>
        <label className="sm:col-span-2 text-sm text-[var(--dream-ink)]">
          Description
          <textarea
            value={form.description}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, description: event.target.value }))
            }
            className="mt-2 min-h-24 w-full rounded-xl border border-[var(--dream-lilac)]/75 bg-white px-3 py-2"
            required
          />
        </label>
        <label className="text-sm text-[var(--dream-ink)]">
          Badge (optional)
          <input
            value={form.badge}
            onChange={(event) => setForm((prev) => ({ ...prev, badge: event.target.value }))}
            className="mt-2 w-full rounded-xl border border-[var(--dream-lilac)]/75 bg-white px-3 py-2"
          />
        </label>
        <label className="text-sm text-[var(--dream-ink)]">
          Image URL (optional)
          <input
            value={form.imageUrl}
            onChange={(event) => setForm((prev) => ({ ...prev, imageUrl: event.target.value }))}
            className="mt-2 w-full rounded-xl border border-[var(--dream-lilac)]/75 bg-white px-3 py-2"
          />
        </label>
        <label className="text-sm text-[var(--dream-ink)]">
          Upload image (optional)
          <div
            onDragOver={(event) => {
              event.preventDefault();
              setIsDraggingFiles(true);
            }}
            onDragLeave={() => setIsDraggingFiles(false)}
            onDrop={(event) => {
              event.preventDefault();
              setIsDraggingFiles(false);
              handleSelectedFiles(event.dataTransfer.files);
            }}
            className={`mt-2 rounded-xl border border-dashed px-3 py-4 text-sm ${
              isDraggingFiles
                ? "border-[var(--dream-ink)] bg-[var(--dream-mist)]/45"
                : "border-[var(--dream-lilac)]/75 bg-white"
            }`}
          >
            <p className="text-[var(--dream-muted)]">Drag and drop images here, or choose files below.</p>
            <input
              onChange={(event) => {
                handleSelectedFiles(event.target.files);
              }}
              className="mt-3 w-full rounded-xl border border-[var(--dream-lilac)]/75 bg-white px-3 py-2"
              type="file"
              accept="image/*"
              multiple
            />
            <p className="mt-2 text-xs text-[var(--dream-muted)]">Up to 6 images. First image becomes cover.</p>
          </div>
        </label>
        {(localPreviewUrls.length > 0 || existingGalleryUrls.length > 0 || form.imageUrl) ? (
          <div className="sm:col-span-2">
            <p className="text-sm text-[var(--dream-ink)]">Image preview</p>
            <div className="mt-2 grid max-w-3xl gap-3 sm:grid-cols-3">
              {(localPreviewUrls.length > 0
                ? localPreviewUrls
                : existingGalleryUrls.length > 0
                  ? existingGalleryUrls
                  : form.imageUrl
                    ? [form.imageUrl]
                    : []
              ).map((url, index) => (
                <img
                  key={`${url}-${index}`}
                  src={url}
                  alt={`Product preview ${index + 1}`}
                  className="h-40 w-full rounded-2xl object-cover"
                />
              ))}
            </div>
          </div>
        ) : null}
        <button
          type="submit"
          disabled={!canSave || saving}
          className="sm:col-span-2 rounded-full bg-[var(--dream-ink)] px-5 py-3 text-xs font-semibold tracking-[0.1em] text-white uppercase disabled:opacity-70"
        >
          {saving ? "Saving..." : editingProductId ? "Update Product" : "Add Product"}
        </button>
      </form>

      {message ? <p className="text-sm text-[var(--dream-ink)]">{message}</p> : null}

      <div className="space-y-3">
        {products.map((product) => (
          <article
            key={product.id}
            className="rounded-xl border border-[var(--dream-lilac)]/50 bg-white/85 p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[var(--dream-ink)]">{product.name}</p>
                <p className="text-xs text-[var(--dream-muted)]">{product.slug}</p>
              </div>
              {product.imageUrl ? (
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="h-14 w-14 rounded-xl object-cover"
                />
              ) : null}
              {product.imageUrls && product.imageUrls.length > 1 ? (
                <p className="text-xs text-[var(--dream-muted)]">+{product.imageUrls.length - 1} more</p>
              ) : null}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    startEditing(product);
                  }}
                  className="rounded-full border border-[var(--dream-lilac)] px-3 py-2 text-xs font-semibold tracking-[0.08em] text-[var(--dream-ink)] uppercase"
                >
                  Edit
                </button>
                <button
                  onClick={() => {
                    void toggleProductActive(product);
                  }}
                  type="button"
                  className="rounded-full border border-[var(--dream-lilac)] px-3 py-2 text-xs font-semibold tracking-[0.08em] text-[var(--dream-ink)] uppercase"
                >
                  {product.isActive ? "Disable" : "Enable"}
                </button>
                <button
                  onClick={() => {
                    void deleteProduct(product);
                  }}
                  type="button"
                  className="rounded-full border border-rose-300 px-3 py-2 text-xs font-semibold tracking-[0.08em] text-rose-700 uppercase"
                >
                  Delete
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
