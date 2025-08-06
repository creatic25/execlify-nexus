"use client"

import Image from "next/image";
import { FileUploader } from "@/components/excelify/file-uploader";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Check, Wand2, GitCompareArrows, UploadCloud, ArrowRight } from "lucide-react";

interface LandingPageProps {
  onFilesUpload: (files: File[]) => void;
}

const features = [
    {
        icon: UploadCloud,
        title: "Téléchargement Simplifié",
        description: "Chargez vos fichiers Excel (.xlsx, .xls) et CSV en un clin d'œil grâce au glisser-déposer.",
    },
    {
        icon: GitCompareArrows,
        title: "Comparaison Détaillée",
        description: "Visualisez les différences (ajouts, suppressions, modifications) entre deux versions de vos fichiers.",
    },
    {
        icon: Wand2,
        title: "Analyse & Nettoyage Intelligents",
        description: "Détectez les anomalies et les erreurs de formatage, puis nettoyez vos fichiers en un clic.",
    }
];

export function LandingPage({ onFilesUpload }: LandingPageProps) {
  return (
    <div className="container mx-auto px-4 py-8 md:py-12 lg:py-16">
      <div className="grid lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-primary">
            Transformez vos feuilles de calcul.
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground">
            Excelify est l'outil ultime pour nettoyer, comparer et analyser vos fichiers Excel. Gagnez du temps, éliminez les erreurs et prenez de meilleures décisions basées sur des données fiables.
          </p>
          <div className="flex items-center gap-4">
            <a href="#uploader" className="inline-flex items-center justify-center h-12 px-8 font-semibold text-primary-foreground bg-primary rounded-md shadow-lg hover:bg-primary/90 transition-colors">
                Commencer <ArrowRight className="ml-2 h-5 w-5" />
            </a>
          </div>
        </div>
        <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-primary to-accent rounded-lg blur-2xl opacity-20"></div>
            <Image src="https://placehold.co/600x400.png" data-ai-hint="data analysis" alt="Dashboard Excelify" className="relative rounded-lg shadow-2xl" width={600} height={400} />
        </div>
      </div>

      <div className="my-16 md:my-24">
        <div className="text-center space-y-3">
            <h2 className="text-3xl font-bold tracking-tight">Comment ça marche ?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">Un processus simple en trois étapes pour passer de données brutes à des informations exploitables.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-8 mt-10">
            {features.map((feature, i) => (
                <Card key={i} className="text-center">
                    <CardHeader>
                        <div className="mx-auto bg-primary/10 rounded-full p-3 w-fit">
                            <feature.icon className="h-8 w-8 text-primary" />
                        </div>
                        <CardTitle>{feature.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground">{feature.description}</p>
                    </CardContent>
                </Card>
            ))}
        </div>
      </div>

      <div id="uploader">
        <FileUploader onFilesUpload={onFilesUpload} />
      </div>
    </div>
  )
}
