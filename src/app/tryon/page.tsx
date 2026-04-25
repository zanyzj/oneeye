"use client";

import { useState, useCallback } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

type ClothingCategory = "top" | "bottom" | "dress";

export default function TryOnPage() {
  const router = useRouter();
  const [modelImage, setModelImage] = useState<string | null>(null);
  const [clothingImage, setClothingImage] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [category, setCategory] = useState<ClothingCategory>("top");
  const [uploading, setUploading] = useState(false);
  const [generating, setGenerating] = useState(false);

  const handleModelUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      setUploading(true);
      try {
        // 上传到 Vercel Blob
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        if (response.ok) {
          const data = await response.json();
          setModelImage(data.url);
        } else {
          throw new Error('Upload failed');
        }
      } catch (error) {
        console.error('Upload error:', error);
        alert('上传失败，请重试');
      } finally {
        setUploading(false);
      }
    },
    []
  );

  const handleClothingUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      setUploading(true);
      try {
        // 上传到 Vercel Blob
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        if (response.ok) {
          const data = await response.json();
          setClothingImage(data.url);
        } else {
          throw new Error('Upload failed');
        }
      } catch (error) {
        console.error('Upload error:', error);
        alert('上传失败，请重试');
      } finally {
        setUploading(false);
      }
    },
    []
  );

  const handleGenerate = useCallback(async () => {
    if (!modelImage || !clothingImage) return;

    setGenerating(true);
    try {
      const res = await fetch("/api/tryon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          modelImage,
          clothingImage,
          category,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setResultImage(data.resultImage);
      } else {
        // 错误处理
        const error = await res.json();
        console.error("Generation error:", error);
        alert("生成失败，请重试");
      }
    } catch (error) {
      console.error("Network error:", error);
      alert("网络错误，请检查连接");
    } finally {
      setGenerating(false);
    }
  }, [modelImage, clothingImage, category]);

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <button onClick={() => router.push("/")} className="text-2xl font-bold">
              oneeye
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold mb-8 text-center">Virtual Try-On</h2>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-white rounded-xl shadow p-6">
            <h3 className="text-lg font-semibold mb-4">1. Your Photo</h3>
            <div className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden mb-4">
              {modelImage ? (
                <Image src={modelImage} alt="Model" fill className="object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  <span className="text-4xl">👤</span>
                </div>
              )}
            </div>
            <label className="cursor-pointer block text-center">
              <input
                type="file"
                accept="image/*"
                onChange={handleModelUpload}
                className="hidden"
                disabled={uploading}
              />
              <span className="inline-block w-full px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50">
                {uploading ? "Uploading..." : "Upload Your Photo"}
              </span>
            </label>
          </div>

          <div className="bg-white rounded-xl shadow p-6">
            <h3 className="text-lg font-semibold mb-4">2. Clothing Photo</h3>
            <div className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden mb-4">
              {clothingImage ? (
                <Image src={clothingImage} alt="Clothing" fill className="object-contain" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  <span className="text-4xl">👕</span>
                </div>
              )}
            </div>
            <label className="cursor-pointer block text-center">
              <input
                type="file"
                accept="image/*"
                onChange={handleClothingUpload}
                className="hidden"
                disabled={uploading}
              />
              <span className="inline-block w-full px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50">
                {uploading ? "Uploading..." : "Upload Clothing"}
              </span>
            </label>
          </div>

          <div className="bg-white rounded-xl shadow p-6">
            <h3 className="text-lg font-semibold mb-4">3. Result</h3>
            <div className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden mb-4">
              {resultImage ? (
                <Image src={resultImage} alt="Result" fill className="object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  <span className="text-4xl">✨</span>
                </div>
              )}
            </div>
            {resultImage && (
              <div className="flex gap-2">
                <a
                  href={resultImage}
                  download
                  className="flex-1 text-center px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200"
                >
                  Download
                </a>
                <button
                  onClick={() => {
                    if (navigator.share) {
                      navigator.share({ url: resultImage });
                    }
                  }}
                  className="flex-1 px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200"
                >
                  Share
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="mt-8 bg-white rounded-xl shadow p-6 max-w-xl mx-auto">
          <h3 className="text-lg font-semibold mb-4">Clothing Category</h3>
          <div className="flex gap-4">
            {(["top", "bottom", "dress"] as ClothingCategory[]).map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`flex-1 py-3 rounded-lg capitalize ${
                  category === cat
                    ? "bg-black text-white"
                    : "bg-gray-100 hover:bg-gray-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 text-center">
          <button
            onClick={handleGenerate}
            disabled={!modelImage || !clothingImage || generating}
            className="px-8 py-4 bg-black text-white text-lg rounded-lg hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {generating ? "Generating..." : "Try It On"}
          </button>
        </div>
      </main>
    </div>
  );
}