import Image from 'next/image';

export const ExcelifyLogo = ({ className }: { className?: string }) => (
  <div className={`flex items-center justify-center gap-2 ${className}`}>
    <Image
      src="https://i.imgur.com/D4yhFEO.png"
      alt="Excelify Logo"
      width={150}
      height={150}
      className="object-contain h-16 w-auto"
    />
  </div>
);
