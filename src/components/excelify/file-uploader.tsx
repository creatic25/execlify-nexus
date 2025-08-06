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
  const [isHover, setIsHover] = useState(false);
  const { toast } = useToast();

  const onDrop = useCallback(
    (acceptedFiles: File[], fileRejections: FileRejection[]) => {
      setIsHover(false);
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
    onDragEnter: () => setIsHover(true),
    onDragLeave: () => setIsHover(false),
  });

  return (
    <Card
      {...getRootProps()}
      className={`border-2 border-dashed transition-all duration-300 ${
        isDragActive || isHover ? "border-primary bg-primary/10" : "bg-card"
      } cursor-pointer`}
    >
      <input {...getInputProps()} />
      <CardContent className="flex flex-col items-center justify-center p-12 text-center">
        <UploadCloud className={`h-16 w-16 text-muted-foreground transition-transform duration-300 ${isDragActive || isHover ? "scale-110 text-primary" : ""}`} />
        <h3 className="mt-4 text-2xl font-semibold">
          Glissez-déposez vos fichiers ici
        </h3>
        <p className="mt-2 text-muted-foreground">
          ou cliquez pour parcourir votre ordinateur
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Formats pris en charge : .xlsx, .xls, .csv
        </p>
        <Button className="mt-6 bg-accent hover:bg-accent/90 text-accent-foreground" onClick={(e) => e.preventDefault()}>
          Parcourir les fichiers
        </Button>
      </CardContent>
    </Card>
  );
}
