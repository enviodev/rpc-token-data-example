/*
 * Please refer to https://docs.envio.dev for a thorough guide on all Envio indexer features
 */
import { indexer, UniswapV3Factory, Pool } from "envio";
import { getTokenDetailsEffect } from "./tokenDetails";

indexer.onEvent(
  { contract: "UniswapV3Factory", event: "PoolCreated" },
  async ({ event, context }) => {
  const entity: Pool = {
    id: `${event.chainId}_${event.block.number}_${event.logIndex}`,
    token0_id: event.params.token0,
    token1_id: event.params.token1,
    fee: event.params.fee,
    tickSpacing: event.params.tickSpacing,
    pool: event.params.pool,
  };
  context.Pool.set(entity);

  try {
    const {
      name: name0,
      symbol: symbol0,
      decimals: decimals0,
    } = await context.effect(getTokenDetailsEffect, {
      contractAddress: event.params.token0,
      chainId: event.chainId,
      pool: event.params.pool,
    });
    context.Token.set({
      id: event.params.token0,
      name: name0,
      symbol: symbol0,
      decimals: decimals0,
    });
  } catch (error) {
    context.log.warn("failed token0 with address", error as Error);
  }

  try {
    const {
      name: name1,
      symbol: symbol1,
      decimals: decimals1,
    } = await context.effect(getTokenDetailsEffect, {
      contractAddress: event.params.token1,
      chainId: event.chainId,
      pool: event.params.pool,
    });
    context.Token.set({
      id: event.params.token1,
      name: name1,
      symbol: symbol1,
      decimals: decimals1,
    });
  } catch (error) {
    context.log.warn("failed token1 with address", error as Error);
  }
}
);
