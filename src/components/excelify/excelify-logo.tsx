import Image from 'next/image';

export const ExcelifyLogo = ({ className }: { className?: string }) => (
  <div className={`flex items-center justify-center gap-2 ${className}`}>
    <Image
      src="https://i.imgur.com/D4yhFEO.png"
      alt="Excelify Logo"
      width={100}
      height={100}
      className="object-contain h-12 w-12"
    />
    <p className="text-xs text-muted-foreground whitespace-nowrap">By Creatic-Technologies</p>
  </div>
);
