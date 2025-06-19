"use client";
import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAction, useMutation } from "convex/react";
import { Loader2Icon, Upload, File, X } from "lucide-react";
import { api } from "../../../../convex/_generated/api";
import uuid4 from "uuid4";
import { useUser } from "@clerk/nextjs";
import axios from "axios";

function UploadPdf({ children }) {
  const generateUploadUrl = useMutation(api.fileStorage.generateUploadUrl);
  const addFileEntry = useMutation(api.fileStorage.AddfileEntry);
  const getFileUrl = useMutation(api.fileStorage.getFileUrl);
  const embeddDocument = useAction(api.myAction.ingest);
  const { user } = useUser();
  const [file, setFile] = useState();
  const [loading, setLoading] = useState(false);
  const [fileName, setfileName] = useState("");
  const [open, setOpen] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile?.type === "application/pdf") {
      setFile(droppedFile);
      setfileName(droppedFile.name.replace(".pdf", ""));
    }
  };

  const OnFileSelect = (event) => {
    const selectedFile = event.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setfileName(selectedFile.name.replace(".pdf", ""));
    }
  };

  const clearFile = (e) => {
    e.stopPropagation();
    setFile(null);
    setfileName("");
  };

  const OnUpLoad = async () => {
    if (!file || !fileName.trim()) return;
    setLoading(true);
    setLoadingStep(0);

    try {
      // Step 1: Prepare file
      setLoadingStep(0);
      const postUrl = await generateUploadUrl();

      // Step 2: Upload PDF
      setLoadingStep(1);
      const result = await fetch(postUrl, {
        method: "POST",
        headers: { "Content-Type": file?.type },
        body: file,
      });
      const { storageId } = await result.json();

      const fileId = uuid4();
      const fileUrl = await getFileUrl({ storageId });

      // Step 3: Process document
      setLoadingStep(2);
      await addFileEntry({
        fileId,
        storageId,
        fileName: fileName.trim(),
        createdBy: user?.primaryEmailAddress?.emailAddress,
        fileUrl,
      });

      const Apiresp = await axios.get("/api/pdf-loader?pdfUrl=" + fileUrl);

      // Step 4: Generate embeddings
      setLoadingStep(3);
      await embeddDocument({
        splitText: Apiresp.data.result,
        fileId,
      });

      setOpen(false);
    } catch (error) {
      console.error("Upload failed:", error);
    } finally {
      setLoading(false);
      setLoadingStep(0);
      setFile(null);
      setfileName("");
    }
  };


  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button
            onClick={() => setOpen(true)}
            className="group relative overflow-hidden border border-blue-500 text-blue-600 rounded-xl bg-white hover:bg-blue-500 hover:text-white transition px-1 py-6  w-full"
          >
            <div className="relative rounded-lg px-6 py-3 transition-colors group-hover: w-full flex items-center justify-center gap-2">
              <Upload
                size={20}
                className="transition-transform duration-300 group-hover:-translate-y-1"
              />
              <span className="relative z-10 font-medium text-sm ">
                Upload PDF File
              </span>
            </div>
          </Button>
        </DialogTrigger>
        <DialogContent className=" text-white border-gray-700 max-w-md w-full mx-auto p-6">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibol text-black">
              Upload PDF
            </DialogTitle>
            <DialogDescription className="text-black mt-1">
              Upload your PDF file to process and analyze its contents
            </DialogDescription>
          </DialogHeader>

          <div className="mt-6">
            <div
              className={`relative rounded-lg border-2 border-dashed p-6
              ${dragActive ? "border-gray-600 " : "border-gray-700"} 
              ${file ? "" : ""}
              transition-colors duration-200
            `}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <input
                type="file"
                accept="application/pdf"
                onChange={OnFileSelect}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />

              <div className="flex flex-col items-center justify-center gap-3">
                {file ? (
                  <div className="flex items-center gap-2 text-white">
                    <File size={24} className="text-black" />
                    <span className="truncate max-w-[200px] text-black">{file.name}</span>
                    <button
                      onClick={clearFile}
                      className="p-1 hover:bg-gray-400 rounded-full transition-colors"
                    >
                      <X size={16} className="text-black hover:text-white" />
                    </button>
                  </div>
                ) : (
                  <>
                    <Upload size={28} className="text-black" />
                    <div className="text-center">
                      <p className="text-black">
                        Drag and drop your PDF here, or click to browse
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <label className="block text-sm text-black">File Name</label>
              <Input
                value={fileName}
                placeholder="Enter a name for your file"
                onChange={(e) => setfileName(e.target.value)}
                className=" border-gray-700 text-black placeholder-gray-500 h-10"
              />
            </div>
          </div>

          <DialogFooter className="mt-6 flex gap-2">
            <Button
              onClick={() => setOpen(false)}
              className="flex-1 text-white border border-gray-700 h-10"
            >
              Cancel
            </Button>
            <Button
              onClick={OnUpLoad}
              disabled={loading || !file || !fileName.trim()}
              className={`flex-1 h-10 flex items-center justify-center gap-2 ${
                loading || !file || !fileName.trim()
                  ? "bg-gray-400 cursor-not-allowed"
                  : "hover:bg-gray-400"
              } text-white`}
            >
              {loading ? (
                <>
                  <Loader2Icon className="h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                "Upload PDF"
              )}
            </Button>
          </DialogFooter>
          
        </DialogContent>
      </Dialog>
    </>
  );
}

export default UploadPdf;
