// This file is used to adapt the Turnkey wallet to the Stacks.js library.
"use strict";
import { StacksMainnet } from "@stacks/network";
import { bytesToHex, hexToBytes } from "@stacks/common";

const STX_DERIVATION_PATH = `m/44'/5757'/0'/0/0`;

// This function is used to convert a Turnkey wallet to a Stacks.js signer.
export async function walletClientToSigner(client: any) {
  const stxAddress = client.address;

  if (!stxAddress) {
    throw new "Expected STX address to be defined"();
  }

  const getSTXAddress = () => {
    return stxAddress;
  };

  const sign = async (tx: any) => {
    const signable = tx.createTxWithSignature("00".repeat(tx.signature.length));
    const request = {
      type: "stx.transaction",
      data: {
        signable: bytesToHex(signable),
      },
    };
    const signed = await client.sign(request);
    tx.signature = hexToBytes(signed.tx.signature);
    return tx;
  };

  const publicKey = (await client.getPublicKey(STX_DERIVATION_PATH)).publicKey;
  const stacks = new StacksMainnet();

  return {
    network: stacks,
    publicKey,
    stxAddress,
    getSTXAddress,
    sign,
  };
}
