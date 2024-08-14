"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function TxToast({ title, digest }: { title: string; digest?: string }) {
  const [url, setUrl] = useState<string>("");

  useEffect(() => {
    setUrl(`https://explorer.devnet.baku.movementlabs.xyz/txblock/${digest}`);
  }, [digest]);

  return (
    <div className="max-w-[300px] flex items-center bg-frame-toast bg-center bg-no-repeat bg-[length:100%_100%] text-sm rounded-xl gap-3 py-3 px-6">
      <div>😃</div>
      <div>
        <p className="line-clamp-2">{title}</p>
        <Link className="text-violet-700 hover:text-violet-600 duration-200" href={url} target="_blank">
          View on Movement Explorer
        </Link>
        .
      </div>
    </div>
  );
}
