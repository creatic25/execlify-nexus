"use client";

import { useState, useCallback } from "react";
import { UploadCloud } from "lucide-react";
import { useDropzone, type FileRejection } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

interface FileUploaderProps {
  onFilesUpload: (files: File[]) => void;
}

export function FileUploader({ onFilesUpload }: FileUploaderProps) {
  const { toast } = useToast();

  const onDrop = useCallback(
    (acceptedFiles: File[], fileRejections: FileRejection[]) => {
      if (fileRejections.length > 0) {
        toast({
          title: "Type de fichier non accepté",
          description: "Veuillez ne télécharger que des fichiers .xlsx, .xls ou .csv.",
          variant: "destructive",
        });
        return;
      }
      if(acceptedFiles.length > 0) {
        onFilesUpload(acceptedFiles);
      }
    },
    [onFilesUpload, toast]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/vnd.ms-excel": [".xls"],
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
      "text/csv": [".csv"],
    },
  });

  return (
    <Card
      {...getRootProps()}
      className={`border-2 border-dashed transition-all duration-300 ${
        isDragActive ? "border-primary bg-primary/10" : "border-border"
      } cursor-pointer`}
    >
      <input {...getInputProps()} />
      <CardContent className="flex flex-col items-center justify-center p-12 text-center">
        <div className={`p-4 rounded-full bg-secondary transition-all duration-300 ${isDragActive ? 'scale-110 bg-primary/20' : ''}`}>
          <UploadCloud className={`h-12 w-12 text-muted-foreground transition-all duration-300 ${isDragActive ? "text-primary" : ""}`} />
        </div>
        <h3 className="mt-4 text-2xl font-semibold">
          Glissez-déposez vos fichiers ici
        </h3>
        <p className="mt-2 text-muted-foreground">
          ou cliquez pour parcourir votre ordinateur
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Formats pris en charge : .xlsx, .xls, .csv
        </p>
      </CardContent>
    </Card>
  );
}
