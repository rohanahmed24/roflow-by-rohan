"use client";

import { useState, useCallback, useRef } from "react";
import { FolderUp, Loader2, CheckCircle } from "lucide-react";

interface FileUploadProps {
    onFilesSelected: (files: FileList) => void;
    isProcessing: boolean;
}

export default function FileUpload({ onFilesSelected, isProcessing }: FileUploadProps) {
    const [dragActive, setDragActive] = useState(false);
    const [folderName, setFolderName] = useState<string | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleDrag = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    }, []);

    const handleDrop = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault();
            e.stopPropagation();
            setDragActive(false);
            if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                // Simple check if it looks like a folder upload (multiple files or webkitRelativePath)
                const files = e.dataTransfer.files;
                if (files.length > 0) {
                    // We might want to check for folder definition here ideally
                    // but for now just pass it together
                    setFolderName("Uploaded content");
                    onFilesSelected(files);
                }
            }
        },
        [onFilesSelected]
    );

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        e.preventDefault();
        if (e.target.files && e.target.files.length > 0) {
            setFolderName(e.target.files[0].webkitRelativePath.split('/')[0] || "Selected Folder");
            onFilesSelected(e.target.files);
        }
    };

    const onButtonClick = () => {
        inputRef.current?.click();
    };

    return (
        <div className="w-full max-w-2xl mx-auto p-4">
            <div
                className={`relative flex flex-col items-center justify-center w-full h-64 rounded-xl border-2 border-dashed transition-all duration-300 ease-in-out
        ${dragActive
                        ? "border-primary bg-primary/10 scale-[1.02]"
                        : "border-slate-700 bg-slate-800/50 hover:bg-slate-800 hover:border-slate-500"
                    }
        ${isProcessing ? "opacity-50 pointer-events-none" : ""}
        `}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
            >
                <input
                    ref={inputRef}
                    type="file"
                    className="hidden"
                    multiple
                    // @ts-expect-error webkitdirectory is standard in modern browsers but not in TS types
                    webkitdirectory=""
                    directory=""
                    onChange={handleChange}
                />

                <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
                    {isProcessing ? (
                        <>
                            <Loader2 className="w-12 h-12 mb-4 text-primary animate-spin" />
                            <p className="mb-2 text-lg font-semibold text-slate-200">Processing...</p>
                            <p className="text-sm text-slate-400">Analyzing your files</p>
                        </>
                    ) : folderName ? (
                        <>
                            <CheckCircle className="w-12 h-12 mb-4 text-green-500" />
                            <p className="mb-2 text-lg font-semibold text-slate-200">{folderName}</p>
                            <p className="text-sm text-slate-400">Ready to convert</p>
                            <button
                                onClick={(e) => { e.stopPropagation(); setFolderName(null); }}
                                className="mt-4 px-4 py-2 text-xs font-medium text-red-400 hover:text-red-300 backdrop-blur-sm bg-red-400/10 rounded-full transition-colors"
                            >
                                Change Folder
                            </button>
                        </>
                    ) : (
                        <>
                            <FolderUp className={`w-12 h-12 mb-4 transition-colors ${dragActive ? 'text-primary' : 'text-slate-400'}`} />
                            <p className="mb-2 text-lg font-semibold text-slate-200">
                                <span className="font-bold text-primary cursor-pointer hover:underline" onClick={onButtonClick}>Click to upload</span> or drag and drop
                            </p>
                            <p className="text-sm text-slate-400">Upload your website root folder (HTML, CSS)</p>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
