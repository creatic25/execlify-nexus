import Image from 'next/image';

export const ExcelifyLogo = ({ className }: { className?: string }) => (
  <div className={`flex flex-col items-center justify-center ${className}`}>
    <Image
      src="https://i.imgur.com/D4yhFEO.png"
      alt="Excelify Logo"
      width={100}
      height={100}
      className="object-contain"
    />
    <p className="text-xs text-muted-foreground mt-1">By Creatic-Technologies</p>
  </div>
);
