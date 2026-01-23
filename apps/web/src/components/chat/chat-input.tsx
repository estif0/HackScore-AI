import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send, Paperclip, FileText, X } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface UploadedFile {
  id: string;
  name: string;
  size: number;
}

interface ChatInputProps {
  inputValue: string;
  setInputValue: (value: string) => void;
  uploadedFiles: UploadedFile[];
  setUploadedFiles: (files: UploadedFile[]) => void;
  onSend: () => void;
  isEvaluating: boolean;
  sidebarOpen: boolean;
}

export function ChatInput({
  inputValue,
  setInputValue,
  uploadedFiles,
  setUploadedFiles,
  onSend,
  isEvaluating,
  sidebarOpen,
}: ChatInputProps) {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (inputValue.trim()) {
        onSend();
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (files && uploadedFiles.length < 3) {
      Array.from(files).forEach((file) => {
        if (uploadedFiles.length < 3) {
          setUploadedFiles([
            ...uploadedFiles,
            {
              id: Math.random().toString(36).substr(2, 9),
              name: file.name,
              size: file.size,
            },
          ]);
        }
      });
    }
  };

  const removeFile = (id: string) => {
    setUploadedFiles(uploadedFiles.filter((f) => f.id !== id));
  };

  return (
    <div
      className={`border-t border-border bg-card/50 backdrop-blur-sm p-4 shrink-0 transition-all duration-300 ${
        sidebarOpen ? "ml-72" : "ml-0"
      }`}
    >
      <div className="max-w-4xl mx-auto space-y-4">
        {/* Uploaded Files Display */}
        {uploadedFiles.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {uploadedFiles.map((file) => (
              <div
                key={file.id}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-secondary border border-border text-sm"
              >
                <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-foreground truncate max-w-xs">{file.name}</span>
                <button
                  onClick={() => removeFile(file.id)}
                  className="ml-1 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Input Area */}
        <div className="flex gap-3 items-end">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="relative">
                  <input
                    type="file"
                    multiple
                    onChange={handleFileUpload}
                    className="hidden"
                    id="file-upload"
                    disabled={isEvaluating || uploadedFiles.length >= 3}
                  />
                  <label htmlFor="file-upload">
                    <Button
                      variant="outline"
                      size="icon"
                      className="bg-card hover:bg-secondary border-border cursor-pointer"
                      disabled={isEvaluating || uploadedFiles.length >= 3}
                      asChild
                    >
                      <span>
                        <Paperclip className="h-4 w-4" />
                      </span>
                    </Button>
                  </label>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>
                  {uploadedFiles.length >= 3
                    ? "Maximum 3 files"
                    : "Attach files (max 3)"}
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <Textarea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Describe your hackathon project... (Press Enter to send, Shift+Enter for new line)"
            className="resize-none bg-card border-border text-foreground"
            rows={3}
            disabled={isEvaluating}
          />

          <Button
            onClick={onSend}
            disabled={!inputValue.trim() || isEvaluating}
            className="bg-accent hover:bg-accent/80 text-accent-foreground"
            size="icon"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>

        <p className="text-xs text-muted-foreground">
          💡 Tip: Include project details like name, description, tech stack, and GitHub link for better evaluation
        </p>
      </div>
    </div>
  );
}
