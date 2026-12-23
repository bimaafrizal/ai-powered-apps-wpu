import { extractReceiptData } from "@/features/ai/multimodal";
import { cn } from "@/lib/utils";
import { useMutation } from "@tanstack/react-query";
import { Loader2Icon, UploadCloudIcon } from "lucide-react";
import { DragEvent, useRef, useState } from "react";
import { UseFormSetValue, UseFormSetValues } from "react-hook-form";
import { toast } from "sonner";

export default function FileDropzoneInput({
  refetch,
  setValues,
}: {
  refetch: () => void;
  setValues: UseFormSetValues<{
    amount: string;
    type: "income" | "expense";
    category: string;
    date: string;
    description: string;
  }>;
}) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { mutate, isPending } = useMutation({
    mutationFn: extractReceiptData,
    onSuccess: (response) => {
      setValues({
        ...response,
        amount: `${response.amount}`,
      });
      // toast.success("Scan receipt successfully!");
      // if (fileInputRef.current) {
      //   fileInputRef.current.value = "";
      // }
      // refetch();
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "Internal Server Error",
      );
    },
  });

  const processFile = async (file: File) => {
    if (
      !file.type.endsWith("pdf") &&
      !file.type.startsWith("image") &&
      !file.type.startsWith("video")
    ) {
      toast.error("File type not supported!");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    mutate(formData);
  };

  const handleDrop = async (e: DragEvent) => {
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer?.files && e.dataTransfer?.files.length > 0) {
      await processFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}

      onDragLeave={() => setIsDragging(false)}

      onClick={() => fileInputRef.current?.click()}

      onDrop={handleDrop}

      className={cn(
        "cursor-pointer rounded-xl border-2 border-dashed p-6 transition-all",
        isDragging
          ? "border-primary bg-primary/10 scale-[1.02]"
          : "border-muted hover:border-primary/50 hover:bg-muted/50",
      )}
    >
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept=".pdf,image/*,video/*"
        onChange={(e) => e.target.files && processFile(e.target.files[0])}
      />
      {isPending ? (
        <div className="flex flex-col items-center">
          <Loader2Icon className="text-primary size-8 animate-spin" />
          <p className="text-muted-foreground text-sm">Scanning receipt...</p>
        </div>
      ) : (
        <div className="flex flex-col items-center">
          <UploadCloudIcon
            className={cn(
              "size-8",
              isDragging ? "text-primary" : "text-muted-foreground",
            )}
          />
          <div className="space-y-1 text-center">
            <p className="text-sm font-medium">Drag & Drop Receipt Here</p>
            <p className="text-muted-foreground text-xs">or click to browse</p>
          </div>
        </div>
      )}
    </div>
  );
}
