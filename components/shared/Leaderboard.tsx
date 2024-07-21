"use client";

export default function Leaderboard() {
  const rankings = [
    { ranking: "01", playerName: "Steve", points: 9763 },
    { ranking: "02", playerName: "Kathy", points: 9647 },
    { ranking: "03", playerName: "Sejun", points: 9623 },
    { ranking: "04", playerName: "Kinas", points: 9545 },
    { ranking: "05", playerName: "Xqch", points: 9540 },
    { ranking: "06", playerName: "Josh", points: 9503 },
    { ranking: "07", playerName: "Kdawl", points: 9320 },
    { ranking: "08", playerName: "Iluvu", points: 9306 },
  ];

  return (
    <div className="fixed top-1/2 right-4 -translate-y-1/2 w-[240px] bg-frame-prod bg-center bg-no-repeat bg-[length:100%_100%] text-white z-30">
      <div className="bg-frame-btn bg-center bg-no-repeat bg-[length:100%_100%]">
        <h1 className="text-center text-2xl py-3">Leaderboard</h1>
      </div>

      <div className="flex justify-between items-center border-b-[1px] border-b-yellow-600 px-6 py-1">
        <p>Ranking</p>
        <p>Player</p>
        <p>Points</p>
      </div>

      <div className="flex flex-col items-center min-h-[240px] max-h-[260px] overflow-y-auto scrollbar-hidden font-medium">
        {rankings.map((rank, index) => (
          <div
            key={index}
            className="w-full flex justify-between items-center border-b-[1px] border-b-yellow-600 px-9 py-1.5"
          >
            <p>{rank.ranking}</p>
            <p>{rank.playerName}</p>
            <p>{rank.points}</p>
          </div>
        ))}
      </div>

      <div className="flex justify-between items-center border-t-[1px] border-t-yellow-600 text-yellow-400 font-semibold px-9 pt-2 pb-6 mx-1 z-40">
        <p>123</p>
        <p>You</p>
        <p>7809</p>
      </div>
    </div>
  );
}
