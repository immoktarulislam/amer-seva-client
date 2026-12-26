"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, Link2, Trash2, User } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { fileToProfilePhotoDataUrl } from "@/lib/image";
import { cn } from "@/lib/utils";

interface ProfilePhotoInputProps {
  value: string;
  onChange: (value: string) => void;
  /** Called after a photo is uploaded from the device or a URL is applied. */
  onCommit?: (value: string) => void | Promise<void>;
  label?: string;
  description?: string;
  compact?: boolean;
}

export function ProfilePhotoInput({
  value,
  onChange,
  onCommit,
  label = "Profile Photo",
  description = "Upload a photo directly from your device, or paste a direct image URL.",
  compact = false,
}: ProfilePhotoInputProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [urlInput, setUrlInput] = useState(
    value && !value.startsWith("data:") ? value : ""
  );
  const [processing, setProcessing] = useState(false);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
    if (value.startsWith("data:")) {
      setUrlInput("");
    } else {
      setUrlInput((prev) => (prev === value ? prev : value));
    }
  }, [value]);

  function handleUrlInput(next: string) {
    setUrlInput(next);
    // Keep the form value in sync so "Save Changes" works even without clicking "Use URL".
    onChange(next);
  }

  async function applyUrl() {
    const trimmed = urlInput.trim();
    if (!trimmed) {
      toast.error("Enter an image URL first");
      return;
    }
    if (!/^https?:\/\//i.test(trimmed)) {
      toast.error("Photo URL must start with http:// or https://");
      return;
    }
    onChange(trimmed);
    await onCommit?.(trimmed);
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setProcessing(true);
    try {
      const dataUrl = await fileToProfilePhotoDataUrl(file);
      onChange(dataUrl);
      await onCommit?.(dataUrl);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not process image");
    } finally {
      setProcessing(false);
    }
  }

  async function handleRemove() {
    if (processing) return;
    onChange("");
    setUrlInput("");
    await onCommit?.("");
  }

  return (
    <div className="space-y-3 rounded-xl border border-[hsl(var(--border))] p-4">
      <div>
        <Label>{label}</Label>
        <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">
          {description}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
        <div
          className={cn(
            "rounded-2xl border-2 border-[hsl(var(--border))] bg-slate-100 dark:bg-slate-800 overflow-hidden flex items-center justify-center shrink-0",
            compact ? "h-20 w-20" : "h-24 w-24"
          )}
        >
          {value && !imageError ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt="Profile preview"
              className="h-full w-full object-cover"
              onError={() => setImageError(true)}
            />
          ) : (
            <User className="h-9 w-9 text-slate-400" />
          )}
        </div>

        <div className="flex-1 space-y-2 w-full min-w-0">
          <div className="flex flex-wrap gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="hidden"
              onChange={handleFileChange}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={processing}
              onClick={() => fileInputRef.current?.click()}
            >
              <ImagePlus className="h-4 w-4 mr-1.5" />
              {processing ? "Processing..." : "Upload from Device"}
            </Button>
            {value && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={processing}
                onClick={handleRemove}
              >
                <Trash2 className="h-4 w-4 mr-1.5" />
                Remove
              </Button>
            )}
          </div>

          <div className="flex gap-2">
            <Input
              type="url"
              inputMode="url"
              placeholder="https://example.com/photo.jpg"
              value={urlInput}
              onChange={(e) => handleUrlInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  void applyUrl();
                }
              }}
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="shrink-0"
              disabled={processing || !urlInput.trim()}
              onClick={() => void applyUrl()}
            >
              <Link2 className="h-3.5 w-3.5 mr-1.5" />
              Use URL
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
