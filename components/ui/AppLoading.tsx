import Image from "next/image";

export default function AppLoading({ size }: { size: number }) {
  return (
    <div className="relative flex-1 w-full h-full flex justify-center items-center py-6 z-40">
      <Image src="/frontend/icon/loading.gif" alt="loading" width={size} height={size} priority unoptimized />
    </div>
  );
}
