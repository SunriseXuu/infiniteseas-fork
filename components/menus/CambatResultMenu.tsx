"use client";

import Image from "next/image";

export default function CambatResultMenu({
  pointsReward,
  collectCaptureAction,
}: {
  pointsReward: number;
  collectCaptureAction: (flag: 0 | 1) => void;
}) {
  const captures = [
    { id: 0, imgUrl: "/frontend/resource/ore.png", count: 0 },
    { id: 1, imgUrl: "/frontend/resource/wood.png", count: 0 },
    { id: 2, imgUrl: "/frontend/resource/seeds.png", count: 0 },
  ];

  return (
    <div className="w-1/2 fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-4">
      <div className="w-full flex items-center gap-6">
        <div className="flex-1 bg-frame-prod bg-center bg-no-repeat bg-[length:100%_100%]">
          <h2 className="text-center text-white text-2xl">Your roster</h2>

          <div className="flex items-center">
            {[0, 1, 2, 3].map((id) => (
              <div
                key={id}
                className="flex-1 aspect-[1] flex justify-center items-center bg-frame-normal bg-center bg-no-repeat bg-[length:100%_100%]"
              >
                <Image
                  className="w-1/2"
                  src="/frontend/resource/boat-sm.png"
                  alt="ship"
                  width={40}
                  height={40}
                  priority
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex-1 bg-frame-prod bg-center bg-no-repeat bg-[length:100%_100%]">
          <h2 className="text-center text-white text-2xl">Enemy&apos;s roster</h2>

          <div className="flex items-center">
            {[0, 1, 2, 3].map((id) => (
              <div
                key={id}
                className="relative flex-1 aspect-[1] flex justify-center items-center bg-frame-normal bg-center bg-no-repeat bg-[length:100%_100%]"
              >
                <div className="w-full h-full absolute top-0 left-0 bg-red-600/50" />

                <Image
                  className="w-1/2"
                  src="/frontend/resource/boat-sm.png"
                  alt="ship"
                  width={40}
                  height={40}
                  priority
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="w-3/4 flex flex-col items-center bg-frame-prod bg-center bg-no-repeat bg-[length:100%_100%]">
        <h1 className="w-full bg-frame-prod bg-center bg-no-repeat bg-[length:100%_100%] text-center text-white text-4xl">
          Victory!
        </h1>

        <h2 className="w-full bg-frame-prod bg-center bg-no-repeat bg-[length:100%_100%] text-center text-white text-2xl">
          Rewards:
        </h2>

        <div className="w-full grid grid-cols-4">
          {captures.map((capture) => (
            <div
              key={capture.id}
              className="relative w-full aspect-[1] flex justify-center items-center bg-frame-normal bg-center bg-no-repeat bg-[length:100%_100%]"
            >
              <p className="absolute bottom-2 right-2 text-white text-2xl">{capture.count}</p>

              <Image className="w-1/2" src={capture.imgUrl} alt="ship" width={60} height={60} priority />
            </div>
          ))}

          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
            <div key={num} className="w-full aspect-[1] bg-frame-normal bg-center bg-no-repeat bg-[length:100%_100%]" />
          ))}
        </div>

        <div className="flex w-full items-center">
          <div
            className="flex-1 bg-frame-btn bg-center bg-no-repeat bg-[length:100%_100%] text-center cursor-pointer py-3"
            onClick={() => collectCaptureAction(1)}
          >
            Take All
          </div>

          <div
            className="flex-1 bg-frame-btn bg-center bg-no-repeat bg-[length:100%_100%] text-center cursor-pointer py-3"
            onClick={() => collectCaptureAction(0)}
          >
            Cancel
          </div>
        </div>
      </div>

      <div className="w-1/2 bg-frame-prod bg-center bg-no-repeat bg-[length:100%_100%] text-center text-white text-2xl">
        Points +{pointsReward}
      </div>
    </div>
  );
}
