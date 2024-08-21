"use client";

import { createNetworkConfig, SuiClientProvider, WalletProvider } from "@mysten/dapp-kit";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "@mysten/dapp-kit/dist/index.css";

import { MVMT_DEVNET_JSON_RPC } from "@/constant";

const queryClient = new QueryClient();

// Config options for the networks you want to connect to
// @ts-ignore
const { networkConfig } = createNetworkConfig({ testnet: { url: MVMT_DEVNET_JSON_RPC } });

export default function SuiKit({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <SuiClientProvider networks={networkConfig} defaultNetwork="testnet">
        <WalletProvider>{children}</WalletProvider>
      </SuiClientProvider>
    </QueryClientProvider>
  );
}
